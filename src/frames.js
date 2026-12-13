'use strict';
// Captures a card as timed frames, for turning into a GIF. Capture speed varies (software WebGL on
// CI is slow), so each frame's real duration is kept and the GIF plays at true speed.
const fs = require('fs');
const path = require('path');
const { CARD_W, CARD_H } = require('./bands');

const CLIP = { x: 0, y: 0, width: CARD_W, height: CARD_H };

// `height`: the card's own height, for the shorter cards (worlds, mods). GIF cards are all CARD_H.
async function shoot(page, file, height = CARD_H) {
  // scale 'css': a band rendered at 2x (bands.js `scale`) still saves at card size.
  await page.screenshot({ path: file, clip: { ...CLIP, height }, scale: 'css' });
}

// Frames until `done()` says stop. Returns [{ file, duration }] in seconds.
async function captureUntil(page, dir, done) {
  fs.mkdirSync(dir, { recursive: true });
  const frames = [];
  let last = Date.now();
  while (!(await done())) {
    const file = path.join(dir, `f${String(frames.length).padStart(4, '0')}.png`);
    await shoot(page, file);
    const now = Date.now();
    frames.push({ file, duration: (now - last) / 1000 });
    last = now;
  }
  return frames;
}

const nameOf = (page, selector) => page.evaluate((s) => {
  const el = document.querySelector(`.dtc-card ${s}`);
  return el ? el.textContent.trim() : '';
}, selector);

// Whole echoes: wait for the next swap, then record `count` echoes until the swap after the last.
async function captureCycles(page, dir, { selector, count, maxSeconds }) {
  const deadline = Date.now() + maxSeconds * 1000;
  const first = await nameOf(page, selector);
  while ((await nameOf(page, selector)) === first) {
    if (Date.now() > deadline) throw new Error(`echo never changed from "${first}"`);
    await page.waitForTimeout(100);
  }
  let current = await nameOf(page, selector);
  let seen = 0;
  return captureUntil(page, dir, async () => {
    const name = await nameOf(page, selector);
    if (name !== current) { current = name; seen++; }
    if (Date.now() > deadline + count * 5000) throw new Error('echo cycle capture ran too long');
    return seen >= count;
  });
}

async function captureSeconds(page, dir, seconds) {
  const until = Date.now() + seconds * 1000;
  return captureUntil(page, dir, async () => Date.now() >= until);
}

module.exports = { shoot, captureCycles, captureSeconds, CLIP };
