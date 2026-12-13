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

module.exports = { LEFT, RIGHT, SPLIT, MID_TEXT, RIGHT_TEXT };
