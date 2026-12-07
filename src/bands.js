'use strict';
// The eight cards: which homepage band each one copies, how it is laid out as a 1200x480 card,
// and whether it is a still (png) or an animation (gif). The store descriptions hotlink these
// file names, so renaming one breaks the store pages.

const CARD_W = 1200;
const CARD_H = 480;

// Shared by every card: the band is moved to <body>, everything else hidden, the band pinned to
// the top-left at card size. Site buttons are dropped, they can't be clicked in an image.
const COMMON_CSS = `
  html,body{background:#151816!important;overflow:hidden!important;margin:0!important}
  body>*:not(.dtc-card):not(.dtc-keep){display:none!important}
  .dtc-card{position:fixed!important;left:0!important;top:0!important;width:${CARD_W}px!important;
    height:${CARD_H}px!important;margin:0!important;padding:0 64px!important;box-sizing:border-box!important;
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

const twoColumn = (right) => `
  .dtc-card>.wrap{display:grid!important;grid-template-columns:1fr ${right}px;align-items:center;gap:40px}
`;

const BANDS = [
  {
    file: 'hero', kind: 'png',
    find: `document.querySelector('main.hero')`,
    keep: '.backdrop', // the ride-photo backdrop is its own fixed layer behind the hero
    css: `
      body>.backdrop.dtc-keep{display:block!important;position:fixed!important;left:0!important;top:0!important;
        width:${CARD_W}px!important;height:${CARD_H}px!important;z-index:2147483646!important}
      .dtc-card{background:transparent!important;display:grid!important;grid-template-columns:330px 1fr;
        grid-template-rows:auto auto auto;column-gap:48px;align-content:center;text-align:left!important}
      .dtc-card .logo-ring{grid-row:1/4;width:330px!important;height:330px!important;margin:0!important}
      .dtc-card .logo-ring canvas{width:330px!important;height:330px!important}
      .dtc-card .kicker,.dtc-card h1,.dtc-card .lede-wrap{text-align:left!important;margin:0!important;justify-self:start}
      .dtc-card h1{font-size:120px!important;line-height:.9!important}
      .dtc-card .lede-wrap{margin-top:14px!important;max-width:620px}
      .dtc-card .cta,.dtc-card .speed,.dtc-card button{display:none!important}
    `,
  },
  { file: 'downloads', kind: 'png', find: `document.getElementById('st-riders').closest('section')`, css: twoColumn(444) },
  {
    file: 'echoes', kind: 'gif', find: `document.getElementById('st-echoes').closest('section')`,
    css: `
      .dtc-card>.wrap{display:grid!important;grid-template-columns:1fr 300px 200px;align-items:center;gap:28px}
      .dtc-card .fig{order:1;width:auto!important}
      .dtc-card .fig .cap{margin:14px 0 0!important;max-width:420px;text-align:left!important}
      .dtc-card .eo-stage{order:2;width:300px!important;height:auto!important;margin:0!important;position:relative!important;
        display:flex!important;flex-direction:column;align-items:center;gap:8px;transform:none!important;inset:auto!important}
      .dtc-card .eo-stage .eo-flat{display:none!important}
      .dtc-card .eo-stage canvas:not(.eo-flat){position:static!important;width:230px!important;height:333px!important;order:2;transform:none!important}
      .dtc-card .eo-plate{position:static!important;order:1;margin:0!important;transform:none!important}
      .dtc-card .eo-traits{position:static!important;order:3;transform:none!important;margin:0!important}
      .dtc-card .eo-items{order:3;position:static!important;margin:0!important}
    `,
    // The site swaps to a new echo every few seconds; record whole echoes, start to finish.
    cycle: { selector: '.eo-name', count: 4, maxSeconds: 30 },
  },
  { file: 'books', kind: 'png', find: `document.getElementById('st-library').closest('section')`, css: twoColumn(520) },
  {
    file: 'carriages', kind: 'png', find: `document.getElementById('st-carriages').closest('section')`,
    css: `.dtc-card>.wrap{display:flex!important;flex-direction:column;justify-content:center;gap:12px}
      .dtc-card .fig{width:100%!important}`,
  },
  { file: 'photos', kind: 'png', find: `document.getElementById('st-photos').closest('section')`, css: twoColumn(520) },
  {
    file: 'streams', kind: 'gif', find: `document.getElementById('st-live').closest('section')`,
    css: `${twoColumn(600)}
      .dtc-card .live-feed,.dtc-card .live-feed .screen{width:600px!important;height:338px!important}
      .dtc-card .live-feed canvas{width:100%!important;height:100%!important}
      .dtc-card .live-feed .chat,.dtc-card .feed-chat{display:none!important}`,
    // The badge reads "Today's stream": the clip is a replay, not live.
    badge: { selector: '.live-feed .tag', text: "Today's stream" },
    screen: '.live-feed .screen',
    seconds: 4,
  },
  {
    file: 'updates', kind: 'png', find: `document.getElementById('st-updates').closest('section')`,
    css: `${twoColumn(500)}
      .dtc-card .uc-nav,.dtc-card .uc-ghost{display:none!important}
      .dtc-card .uc-box{transform:scale(.8);transform-origin:center;height:auto!important}`,
  },
];

module.exports = { BANDS, COMMON_CSS, CARD_W, CARD_H };
