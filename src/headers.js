'use strict';
// Header cards: a title and subtitle over one fixed ride photo from the site, darkened on the left
// so the text reads. The store description puts a line of plain text under each one.
// The photos are two of the site's admin-picked ride photos; swap one by changing its file name.
const PHOTOS = 'https://dungeon.training/support/backdrops/hero/';
const HEIGHT = 300;

// Builds the card from `data` (textContent only, never HTML). The photo is the card's CSS
// background, and also a hidden <img> so page.js can wait for it and fail the run if it's missing.
const FIND = `(d) => {
  const s = document.createElement('section');
  s.className = 'band';
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const wrap = s.appendChild(el('div', 'wrap'));
  const w = wrap.appendChild(el('div', 'dtc-w'));
  w.appendChild(el('h2', 'dtc-t', d.title));
  w.appendChild(el('p', 'dtc-s', d.sub));
  const img = s.appendChild(el('img', 'dtc-photo'));
  img.src = d.photo;
  img.alt = '';
  s.style.backgroundImage = 'linear-gradient(90deg,rgba(12,14,12,.92) 0%,rgba(12,14,12,.7) 45%,rgba(12,14,12,.15) 100%),url(' + JSON.stringify(d.photo) + ')';
  document.querySelector('.bands').appendChild(s);
  return s;
}`;

const CSS = `
  .dtc-card{background-color:#151816!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important}
  .dtc-card .dtc-photo{display:none!important}
  .dtc-w{width:1072px;max-width:none!important}
  .dtc-t{margin:0!important;font-family:var(--display,inherit);font-size:96px!important;line-height:.92!important;color:#f3ead0;
    text-transform:uppercase;max-width:none!important;text-shadow:0 3px 18px rgba(0,0,0,.6)}
  .dtc-s{margin:12px 0 0!important;font-family:var(--display,inherit);font-size:42px!important;line-height:1!important;color:#8cc45e;
    text-transform:uppercase;max-width:none!important;text-shadow:0 2px 12px rgba(0,0,0,.6)}
`;

const header = (file, title, sub, photo) => ({
  file, kind: 'png', height: HEIGHT, number: false, stamp: false,
  load: async () => ({ title, sub, photo: PHOTOS + photo }),
  find: FIND,
  css: CSS,
  waitForImages: '.dtc-card .dtc-photo',
});

const DIMENSIONS = header('dimensions', 'Endless train', 'Moving between dimensions', 'ride-12.webp');
const WORLDS = header('worlds', 'Moving between worlds', 'Taking your play to other players', 'ride-05.webp');

module.exports = { DIMENSIONS, WORLDS };
