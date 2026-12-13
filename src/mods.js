'use strict';
// The custom-mods card's data: how many of the modpack's mods are ours, and their icons.
// Read from the public Dungeon Train repo's modpack config, so the count follows the pack.
const RAW = 'https://raw.githubusercontent.com/bh679/dungeon-train-mc/main/';
const UA = { 'User-Agent': 'dungeon-train-cards/1.0 (+https://github.com/bh679/dungeon-train-cards)' };
const OUR_PACKAGE = 'games.brennan';
const MIN_ICONS = 10; // fewer than this means the icon lookups broke: fail rather than publish a bare card

async function get(url, as = 'json') {
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${r.status} from ${url}`);
  return as === 'json' ? r.json() : r.text();
}

const httpsOnly = (u) => (typeof u === 'string' && u.startsWith('https://') ? u : null);

// Every mod in the pack: Dungeon Train, Sable, the config's optional mods, and our jarJar'd modules
// that have no config entry (Sable Mob Paths). Ours = a games.brennan package, or a bh679 jarJar.
function packMods(cfg, gradle) {
  if (!cfg || !Array.isArray(cfg.optional_mods) || !cfg.sable) throw new Error('modpack.config.json has an unexpected shape');
  const listed = new Set(cfg.optional_mods.flatMap((m) => (m.mod_ids || []).map((id) => id.replace(/_/g, ''))));
  const extra = [...gradle.matchAll(/jarJar\(group: 'bh679', name: '([a-z_]+)'/g)].map((m) => m[1])
    .filter((n) => !listed.has(n.replace(/_/g, '')));
  return [
    { name: 'Dungeon Train', modrinth: cfg.dt_modrinth_project, cf: cfg.dt_project_id, ours: true },
    { name: 'Sable', modrinth: cfg.sable.modrinth_project, cf: cfg.sable.project_id, ours: false },
    ...cfg.optional_mods.map((m) => ({
      name: m.name,
      modrinth: m.curseforge_only ? null : m.modrinth_project,
      cf: m.project_id,
      ours: (m.packages || []).some((p) => p.startsWith(OUR_PACKAGE)),
    })),
    ...extra.map((n) => ({ name: n.replace(/_/g, ' '), ours: true })),
  ];
}

// Icons: Modrinth's where the mod is listed there, else CurseForge's (via cfwidget). A mod with no
// listing keeps icon null and is drawn as an initials tile.
async function addIcons(mods) {
  const slugs = mods.filter((m) => m.modrinth).map((m) => m.modrinth);
  const projects = await get(`https://api.modrinth.com/v2/projects?ids=${encodeURIComponent(JSON.stringify(slugs))}`);
  const byKey = new Map(projects.flatMap((p) => [[p.slug, p.icon_url], [p.id, p.icon_url]]));
  return Promise.all(mods.map(async (m) => {
    let icon = m.modrinth ? httpsOnly(byKey.get(m.modrinth)) : null;
    if (!icon && m.cf) {
      try { icon = httpsOnly((await get(`https://api.cfwidget.com/${encodeURIComponent(m.cf)}`)).thumbnail); } catch (e) {
        console.warn(`[mods] no CurseForge icon for ${m.name}: ${e.message}`);
      }
    }
    return { ...m, icon };
  }));
}

const initials = (name) => name.replace(/[^a-z]/gi, '').slice(0, 2).toUpperCase();

// { own, total, pct, tiles: [{ icon } | { initials }] } for our mods only.
async function modStats() {
  const [cfg, gradle] = await Promise.all([get(RAW + 'modpack/modpack.config.json'), get(RAW + 'build.gradle', 'text')]);
  const all = packMods(cfg, gradle);
  const ours = await addIcons(all.filter((m) => m.ours));
  const withIcons = ours.filter((m) => m.icon).length;
  if (withIcons < MIN_ICONS) throw new Error(`only ${withIcons} mod icons loaded, want at least ${MIN_ICONS}`);
  const missing = ours.filter((m) => !m.icon).map((m) => m.name);
  if (missing.length) console.log(`[mods] initials tile for: ${missing.join(', ')}`);
  return {
    own: ours.length,
    total: all.length,
    pct: Math.round((100 * ours.length) / all.length),
    tiles: ours.map((m) => (m.icon ? { icon: m.icon } : { initials: initials(m.name) })),
  };
}

module.exports = { modStats, packMods, MIN_ICONS };
