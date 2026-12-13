'use strict';
// The hero card's backdrop: one of the site's admin-picked ride photos, a different one each UTC day.
// The live homepage plays a player's stream over the backdrop while someone is live, and that
// carries their game UI, so the card always uses a photo instead.
const BASE = 'https://dungeon.training/support/backdrops/';
const NAME = /^[\w.-]+\.(webp|jpe?g|png)$/i;

async function heroPhoto(now, offset = 0) {
  const r = await fetch(BASE + 'manifest.json');
  if (!r.ok) throw new Error(`${r.status} from ${BASE}manifest.json`);
  const images = ((await r.json()).images || []).filter((n) => typeof n === 'string' && NAME.test(n));
  if (!images.length) throw new Error('backdrop manifest lists no photos');
  const day = Math.floor(now.getTime() / 86400000) + offset;
  return `${BASE}hero/${images[day % images.length]}`;
}

module.exports = { heroPhoto };
