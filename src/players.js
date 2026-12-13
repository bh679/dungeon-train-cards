'use strict';
// The "made by players" card: Books, Carriages and Photos as three slanted panels. It moves the
// three real homepage bands into one card, so their live backdrops (the library room, the carriage
// train, the photo lines) come with them.
const { slant } = require('./layouts');

const FIND = `(() => {
  const box = document.createElement('section');
  box.className = 'band dtc-players';
  const ids = { books: 'st-library', carriages: 'st-carriages', photos: 'st-photos' };
  for (const [k, id] of Object.entries(ids)) {
    const s = document.getElementById(id).closest('section');
    s.classList.add('dtc-p', 'dtc-' + k);
    s.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); // the photo lines load lazily
    box.appendChild(s);
  }
  box.querySelector('.dtc-carriages .fig-row .cap').textContent = 'built by players among the infinite train';
  document.querySelector('.bands').appendChild(box);
  return box;
})()`;

const CSS = `
  .dtc-card .dtc-p{position:relative!important;margin:0!important;padding:0!important;border:0!important;overflow:hidden!important;
    display:flex!important;align-items:center;justify-content:center;min-height:0!important}
  .dtc-card .dtc-p>.wrap{display:block!important;max-width:none!important;width:100%!important;position:relative;z-index:2}
  .dtc-card .dtc-p .room,.dtc-card .dtc-p a.more{display:none!important}
  .dtc-card .dtc-p .fig,.dtc-card .dtc-p .fig-head{text-align:center!important;align-items:center!important;margin:0 auto!important}
  .dtc-card .dtc-p .fig .cap{margin:8px auto 0!important;text-align:center!important;max-width:none!important}
  .dtc-card .dtc-p .pairs{justify-content:center!important;margin-top:10px!important}
  .dtc-card .dtc-p .fig .big:not(.word){font-size:76px!important}
  .dtc-card .dtc-p .fig .big.word{font-size:52px!important}
  .dtc-card .dtc-stamp{left:24px!important;bottom:10px!important}

  /* Carriages: text near the top, the train drawn 1.5x along the bottom (the card renders at 2x, so it stays sharp). */
  .dtc-card .dtc-carriages{align-items:flex-start!important;padding-top:44px!important;
    background:radial-gradient(ellipse at 50% 30%,#232a22,#121412 75%)!important}
  .dtc-card .dtc-carriages>.wrap{position:static!important}
  .dtc-card .dtc-carriages .fig{position:relative;z-index:3}
  .dtc-card .dtc-carriages .fig-row{display:block!important}
  .dtc-card .dtc-carriages .fig-row .cap{display:block!important;font-size:15px!important;white-space:nowrap}
  .dtc-card .dtc-carriages .train{position:absolute!important;left:0!important;bottom:-20px!important;width:100%!important;
    height:130px!important;margin:0!important;z-index:1;opacity:.9!important;transform:scale(1.5);transform-origin:50% 100%}
  ${slant(['dtc-books', 'dtc-carriages', 'dtc-photos'])} /* last: its overlap margins beat the panel reset above */
`;

const PLAYERS = {
  file: 'players', kind: 'png', scale: 2,
  find: FIND,
  css: CSS,
  // The photo lines hang their polaroids after fetching the gallery, and the train's cracks grow in
  // over its first frames; on GitHub's software WebGL both take a while.
  waitFor: `(() => {
    const imgs = [...document.querySelectorAll('.dtc-photos .pol img')];
    return imgs.length >= 6 && imgs.every((i) => i.complete && i.naturalWidth > 0)
      && document.querySelector('.dtc-carriages .train.ready');
  })()`,
  settleMs: 9000,
};

module.exports = { PLAYERS };
