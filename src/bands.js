'use strict';
// The cards, in store order: which homepage band each one copies (or builds), how it is laid out,
// and whether it is a still (png) or an animation (gif). The store descriptions hotlink these
// file names, so renaming one breaks the store pages.
//
// Band fields: file, kind, find (a JS expression run in the page; it may evaluate to a function,
// which is then called with the band's data), css, and optionally height (default CARD_H),
// load (async, returns that data), number:false (no big figure to check), stamp:false.
const { heroPhoto } = require('./hero-photo');
const { modStats } = require('./mods');
const { LEFT, RIGHT, SPLIT, MID_TEXT } = require('./layouts');

// Bumped when the card layouts change, so the Streams card never falls back to a published GIF
// drawn in an older layout (streams.js).
const LAYOUT = 2;

const CARD_W = 1200;
const CARD_H = 480;

// Shared by every card: the band is moved to <body>, everything else hidden, the band pinned to
// the top-left at card size. Site buttons are dropped, they can't be clicked in an image.
const cardCss = (height) => `
  html,body{background:#151816!important;overflow:hidden!important;margin:0!important}
  body>*:not(.dtc-card):not(.dtc-keep){display:none!important}
  .dtc-card{position:fixed!important;left:0!important;top:0!important;width:${CARD_W}px!important;
    height:${height}px!important;margin:0!important;padding:0 64px!important;box-sizing:border-box!important;
    display:flex!important;align-items:center!important;z-index:2147483647!important;overflow:hidden!important;
    background-color:#151816!important;border:0!important;border-radius:0!important;min-height:0!important;max-width:none!important}
  .dtc-card>.wrap{width:100%!important;max-width:none!important;margin:0!important;padding:0!important}
  .dtc-card a.more,.dtc-card [data-live-only]{display:none!important}
  .dtc-card .fig,.dtc-card .fig-head{text-align:left!important;align-items:flex-start!important;margin-left:0!important}
  .dtc-card .fig .big:not(.word){font-size:112px!important;line-height:.86!important}
  .dtc-card .fig .big.word{font-size:84px!important;line-height:.9!important}
  .dtc-stamp{position:absolute;left:64px;bottom:20px;font:600 12px Karla,system-ui,sans-serif;
    letter-spacing:1.5px;color:#9aa395;text-transform:uppercase;z-index:5}
`;

// A card built from scratch (not on the homepage): a <section class="band"> appended to the site's
// bands, so the site's own fonts and styles apply. Text goes in with textContent, never as HTML.
const BUILD = `(build) => (data) => {
  const s = document.createElement('section');
  s.className = 'band';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  s.appendChild(build(data, el));
  document.querySelector('.bands').appendChild(s);
  return s;
}`;

const HERO = {
  file: 'hero', kind: 'png', number: false,
  load: async (now) => ({ photo: await heroPhoto(now) }),
  find: `(data) => {
    const m = document.querySelector('main.hero');
    const p = document.createElement('p');
    p.className = 'dtc-sub';
    p.textContent = 'An indie game, using Minecraft as a game engine.';
    m.querySelector('h1').after(p);
    document.querySelectorAll('.backdrop video,#live-tag').forEach((v) => v.remove());
    document.querySelectorAll('.backdrop img').forEach((i) => { i.src = data.photo; i.style.opacity = '1'; });
    return m;
  }`,
  keep: '.backdrop', // the ride-photo backdrop is its own fixed layer behind the hero
  waitForImages: '.backdrop img',
  css: `
    body>.backdrop.dtc-keep{display:block!important;position:fixed!important;left:0!important;top:0!important;
      width:${CARD_W}px!important;height:${CARD_H}px!important;z-index:2147483646!important}
    body>.backdrop video{display:none!important}
    .dtc-card{background:transparent!important;display:grid!important;grid-template-columns:330px 1fr;
      grid-template-rows:auto auto auto auto;column-gap:48px;align-content:center;text-align:left!important}
    .dtc-card .logo-ring{grid-row:1/5;width:330px!important;height:330px!important;margin:0!important}
    .dtc-card .logo-ring canvas{width:330px!important;height:330px!important}
    .dtc-card .kicker,.dtc-card h1{text-align:left!important;margin:0!important;justify-self:start}
    .dtc-card h1{font-size:120px!important;line-height:.9!important}
    .dtc-card .lede-wrap,.dtc-card .cta,.dtc-card .speed,.dtc-card button{display:none!important}
    .dtc-card .dtc-sub{margin:10px 0 0!important;font:700 28px/1.15 Karla,system-ui,sans-serif;color:#e8d9a8;
      white-space:nowrap;letter-spacing:.2px;text-shadow:0 2px 12px rgba(0,0,0,.6)}
  `,
};

const WORLDS = {
  file: 'worlds', kind: 'png', height: 280, number: false, stamp: false,
  load: async () => ({}),
  find: `(${BUILD})((data, el) => {
    const wrap = el('div', 'wrap');
    const w = wrap.appendChild(el('div', 'dtc-w'));
    w.appendChild(el('p', 'kicker', 'Between worlds'));
    w.appendChild(el('h2', 'dtc-h', 'Your books, builds and characters travel to other players\\u2019 singleplayer worlds.'));
    return wrap;
  })`,
  css: `
    .dtc-card{background:radial-gradient(ellipse at 80% 50%,#25301f 0%,#151816 70%)!important}
    .dtc-w{width:1072px;max-width:none!important}
    .dtc-w .kicker{margin:0 0 14px!important;text-align:left!important}
    .dtc-h{margin:0!important;font-family:var(--display,inherit);font-size:60px!important;line-height:1.02!important;
      color:#f3ead0;max-width:none!important;width:100%}
  `,
};

const MODS = {
  file: 'mods', kind: 'png', height: 240,
  load: () => modStats(),
  find: `(${BUILD})((data, el) => {
    const wrap = el('div', 'wrap');
    const fig = wrap.appendChild(el('div', 'fig'));
    const head = fig.appendChild(el('div', 'fig-head'));
    head.appendChild(el('p', 'big', String(data.own)));
    head.appendChild(el('h2', 'big word', 'Custom mods'));
    fig.appendChild(el('p', 'cap', 'make up ' + data.pct + '% of this pack.'));
    const icons = wrap.appendChild(el('div', 'dtc-icons'));
    for (const t of data.tiles) {
      if (t.icon) { const i = el('img'); i.src = t.icon; i.alt = ''; icons.appendChild(i); }
      else icons.appendChild(el('i', null, t.initials));
    }
    return wrap;
  })`,
  waitForImages: '.dtc-icons img',
  css: `
    ${RIGHT(300)}
    .dtc-card .dtc-stamp{bottom:12px}
    .dtc-card .fig .big:not(.word){font-size:84px!important}
    .dtc-card .fig .big.word{font-size:46px!important}
    .dtc-card .fig .cap{margin-top:6px!important;font-size:18px!important}
    .dtc-icons{display:grid;grid-template-columns:repeat(10,60px);gap:10px;justify-content:start}
    .dtc-icons>*{width:60px;height:60px;border-radius:10px;object-fit:cover;display:block;background:#2a2f2a;
      box-shadow:0 0 0 2px #8cc45e,0 0 14px rgba(140,196,94,.3)}
    .dtc-icons>i{font:700 18px/60px Karla,system-ui,sans-serif;text-align:center;color:#151816;font-style:normal;background:#8cc45e}
  `,
};

// Numbers alternate like the homepage: left, middle, right, middle, left…
const BANDS = [
  HERO,
  { file: 'downloads', kind: 'png', find: `document.getElementById('st-riders').closest('section')`, css: LEFT(444) },
  WORLDS,
  {
    file: 'echoes', kind: 'gif', find: `document.getElementById('st-echoes').closest('section')`,
    css: `
      .dtc-card>.wrap{display:grid!important;grid-template-columns:300px 1fr 200px;align-items:center;gap:28px}
      .dtc-card .eo-stage{order:1;width:300px!important;height:auto!important;margin:0!important;position:relative!important;
        display:flex!important;flex-direction:column;align-items:center;gap:8px;transform:none!important;inset:auto!important}
      .dtc-card .fig{order:2;width:auto!important}
      .dtc-card .eo-items{order:3;position:static!important;margin:0!important}
      .dtc-card .fig .cap{margin:14px auto 0!important;max-width:420px}
      .dtc-card .eo-stage .eo-flat{display:none!important}
      .dtc-card .eo-stage canvas:not(.eo-flat){position:static!important;width:230px!important;height:333px!important;order:2;transform:none!important}
      .dtc-card .eo-plate{position:static!important;order:1;margin:0!important;transform:none!important}
      .dtc-card .eo-traits{position:static!important;order:3;transform:none!important;margin:0!important}
      ${MID_TEXT}
    `,
    // The site swaps to a new echo every few seconds; record whole echoes, start to finish.
    cycle: { selector: '.eo-name', count: 4, maxSeconds: 30 },
  },
  { file: 'books', kind: 'png', find: `document.getElementById('st-library').closest('section')`, css: RIGHT(520) },
  {
    file: 'carriages', kind: 'png', find: `document.getElementById('st-carriages').closest('section')`,
    // Middle: the description on the left of the number, the drifting count on its right, the train below.
    css: `.dtc-card>.wrap{display:flex!important;flex-direction:column;justify-content:center;gap:12px}
      .dtc-card .fig{width:100%!important}
      .dtc-card .fig-row{display:grid!important;grid-template-columns:1fr auto 1fr!important;column-gap:40px!important;align-items:center!important}
      .dtc-card .fig-row>div:not(.fig-head){display:contents!important}
      .dtc-card .fig-head{grid-column:2;grid-row:1;text-align:center!important;align-items:center!important}
      .dtc-card .fig-row .cap{grid-column:1;grid-row:1;text-align:right!important;margin:0!important;max-width:none!important}
      .dtc-card .fig-row .pairs{grid-column:3;grid-row:1;margin:0!important;padding:0!important;justify-content:flex-start!important}`,
  },
  { file: 'photos', kind: 'png', find: `document.getElementById('st-photos').closest('section')`, css: LEFT(520) },
  {
    file: 'streams', kind: 'gif', find: `document.getElementById('st-live').closest('section')`,
    // Middle: today's stream on the left, the hours streamed and watched on the right.
    css: `${SPLIT(440, 170)}
      .dtc-card .live-feed{grid-column:1;grid-row:1/3;grid-template-columns:1fr!important} /* the chat column stays empty otherwise */
      .dtc-card .live-feed,.dtc-card .live-feed .screen{width:440px!important;height:248px!important}
      .dtc-card .live-feed canvas{width:100%!important;height:100%!important}
      .dtc-card .live-feed .chat,.dtc-card .feed-chat{display:none!important}
      .dtc-card .fig .pairs{grid-column:3;grid-row:1/3;align-items:flex-start!important}`,
    // The badge reads "Today's stream": the clip is a replay, not live.
    badge: { selector: '.live-feed .tag', text: "Today's stream" },
    screen: '.live-feed .screen',
    seconds: 4,
  },
  MODS,
  {
    file: 'updates', kind: 'png', find: `document.getElementById('st-updates').closest('section')`,
    // Middle: this week's and month's counts on the left, the latest notable update on the right.
    css: `${SPLIT(200, 400)}
      .dtc-card .fig .pairs{grid-column:1;grid-row:1/3;align-items:flex-end!important;text-align:right!important}
      .dtc-card .uc-nav,.dtc-card .uc-ghost{display:none!important}
      .dtc-card .uc-box{grid-column:3;grid-row:1/3;transform:scale(.8);transform-origin:center;height:auto!important}`,
  },
];

const heightOf = (band) => band.height || CARD_H;

module.exports = { BANDS, cardCss, heightOf, CARD_W, CARD_H, LAYOUT };
