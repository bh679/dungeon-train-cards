'use strict';
// The Streams card. Today's replay clip if it is usable; otherwise yesterday's published card;
// otherwise the band on its own (still a GIF, the badge dot pulses).
const fs = require('fs');
const path = require('path');
const { shoot, captureSeconds } = require('./frames');
const { framesToGif, streamsComposite } = require('./encode');
const { todaysClip, fetchChecked } = require('./replay');
const { LAYOUT } = require('./bands');

const PAGES = 'https://bh679.github.io/dungeon-train-cards/';
const PUBLISHED = `${PAGES}streams.gif`;

const rectOf = (page, selector) => page.evaluate((s) => {
  const el = document.querySelector(`.dtc-card ${s}`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, width: r.width, height: r.height };
}, selector);

// Yesterday's card, but only if it was drawn in today's layout.
async function keepYesterday(out) {
  const published = await (await fetchChecked(`${PAGES}status.json`)).json();
  if (!published || published.layout !== LAYOUT) throw new Error(`published card is layout ${published && published.layout}, not ${LAYOUT}`);
  const res = await fetchChecked(PUBLISHED);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1000) throw new Error('published streams.gif too small');
  fs.writeFileSync(out, buf);
}

async function renderStreams(page, band, work, out) {
  const still = path.join(work, 'streams-still.png');
  await shoot(page, still);
  const screen = await rectOf(page, band.screen);
  const badge = await rectOf(page, band.badge.selector);
  if (!screen || !badge) throw new Error('streams band has no screen or badge');
  try {
    const clip = await todaysClip(path.join(work, 'replay.ts'));
    streamsComposite({ still, clip: clip.file, screen, badge, seconds: clip.seconds }, out);
    return { source: 'today' };
  } catch (e) {
    console.warn(`[streams] today's clip unusable: ${e.message}`);
    try {
      await keepYesterday(out);
      return { source: 'kept-yesterday', reason: e.message };
    } catch (e2) {
      console.warn(`[streams] no published card to keep: ${e2.message}`);
      framesToGif(await captureSeconds(page, path.join(work, 'streams'), band.seconds), out);
      return { source: 'band-only', reason: e.message };
    }
  }
}

module.exports = { renderStreams };
