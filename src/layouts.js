'use strict';
// Where a card puts its big number, so the cards zig-zag like the homepage's bands:
// LEFT (number left, picture right), RIGHT (picture left, number right), and the middle layouts.

// Number left, a picture `right` px wide on the right.
const LEFT = (right) => `
  .dtc-card>.wrap{display:grid!important;grid-template-columns:1fr ${right}px;align-items:center;gap:40px}
`;

const RIGHT_TEXT = `
  .dtc-card .fig,.dtc-card .fig .fig-head{text-align:right!important;align-items:flex-end!important;margin-left:auto!important}
  .dtc-card .fig .cap{margin-left:auto!important;text-align:right!important}
  .dtc-card .fig-head{justify-content:flex-end!important}
`;

const MID_TEXT = `
  .dtc-card .fig,.dtc-card .fig .fig-head{text-align:center!important;align-items:center!important;margin-inline:auto!important}
  .dtc-card .fig .cap{margin-inline:auto!important;text-align:center!important}
  .dtc-card .fig-head{justify-content:center!important}
`;

// A picture `left` px wide on the left, the number right-aligned on the right.
const RIGHT = (left) => `
  .dtc-card>.wrap{display:grid!important;grid-template-columns:${left}px 1fr;align-items:center;gap:40px}
  .dtc-card .wrap>.fig{order:2!important}
  ${RIGHT_TEXT}
`;

// Middle: the number and caption centred, with a `left` px column and a `right` px column either
// side. The figure's own parts (head, caption, pairs) become grid items so its small stats can sit
// in a side column; each card says which side gets the stats and which the picture.
const SPLIT = (left, right) => `
  .dtc-card>.wrap{display:grid!important;grid-template-columns:${left}px 1fr ${right}px!important;grid-template-rows:auto auto;
    column-gap:36px!important;row-gap:0!important;align-items:center;align-content:center}
  .dtc-card .wrap>.fig{display:contents!important}
  .dtc-card .fig-head{grid-column:2;grid-row:1;align-self:end;text-align:center!important;align-items:center!important;justify-content:center!important}
  .dtc-card .fig .cap{grid-column:2;grid-row:2;align-self:start;text-align:center!important;margin:12px auto 0!important}
  .dtc-card .fig .pairs{display:flex!important;flex-direction:column!important;gap:14px!important;margin:0!important;padding:0!important}
`;

// Three panels side by side (`.dtc-card` children, classes `panels`), split by slanted lines.
// Each panel is wider than a third and overlaps its neighbour by `overlap` px; clip-paths cut the
// overlap on a slant, leaving a `gap` px line of `line` colour between them.
function slant(panels, { overlap: W = 70, gap: G = 4, line = '#c9b26b', width = 1200 } = {}) {
  const pw = (width + 2 * W) / 3;
  const right = [`calc(100% - ${G / 2}px) 0`, `calc(100% - ${W + G / 2}px) 100%`];
  const left = [`${W + G / 2}px 0`, `${G / 2}px 100%`];
  const poly = (l, r) => {
    const L = l ? left : ['0 0', '0 100%'];
    const R = r ? right : ['100% 0', '100% 100%'];
    return `polygon(${L[0]}, ${R[0]}, ${R[1]}, ${L[1]})`;
  };
  const [a, b, c] = panels;
  return `
    .dtc-card{display:flex!important;padding:0!important;align-items:stretch!important;background:${line}!important}
    .dtc-card .${a},.dtc-card .${b},.dtc-card .${c}{flex:0 0 ${pw}px;width:${pw}px}
    .dtc-card .${b},.dtc-card .${c}{margin-left:-${W}px!important}
    .dtc-card .${a}{clip-path:${poly(false, true)}}
    .dtc-card .${b}{clip-path:${poly(true, true)}}
    .dtc-card .${c}{clip-path:${poly(true, false)}}
    .dtc-card .${a}>.wrap{padding-right:${W}px!important}
    .dtc-card .${b}>.wrap{padding:0 ${W}px!important}
    .dtc-card .${c}>.wrap{padding-left:${W}px!important}
  `;
}

module.exports = { LEFT, RIGHT, SPLIT, MID_TEXT, RIGHT_TEXT, slant };
