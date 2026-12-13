#!/usr/bin/env node
'use strict';
// Fails (exit 1) if any card is missing, the wrong size (its own height; most are 480), one flat colour, or a GIF that doesn't move.
// Run before deploying: a failed check publishes nothing, so the stores keep yesterday's cards.
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { BANDS, CARD_W, CARD_H, heightOf } = require('./bands');
const { GIF } = require('./encode');

// The Streams card's band-only fallback (no clip today) is a near-still GIF of ~40 KB; the luma and
// moving-frame checks below are what catch a blank or frozen card.
const BYTES = { png: [15e3, 2e6], gif: [25e3, 1.5e6] };
const MIN_CONTRAST = 60; // luma range across the image; a blank card is ~0

function probe(file, entries) {
  return String(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames',
    '-show_entries', entries, '-of', 'csv=p=0', file])).trim();
}

function lumaRange(file) {
  const run = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-vf', 'signalstats,metadata=print', '-frames:v', '1',
    '-f', 'null', '-'], { encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`ffmpeg could not read ${file}: ${String(run.stderr).slice(-500)}`);
  const log = run.stderr;
  const get = (k) => { const m = log.match(new RegExp(`lavfi\\.signalstats\\.${k}=(\\d+)`)); return m ? +m[1] : 0; };
  return get('YMAX') - get('YMIN');
}

// Distinct frames after dropping near-duplicates: a GIF that never changes counts 1.
function distinctFrames(file) {
  const out = String(execFileSync('ffmpeg', ['-hide_banner', '-i', file, '-vf', 'mpdecimate', '-f', 'framemd5', '-'],
    { stdio: ['ignore', 'pipe', 'pipe'] }));
  return out.split('\n').filter((l) => l && !l.startsWith('#')).length;
}

function checkCard(dir, band) {
  const file = path.join(dir, `${band.file}.${band.kind}`);
  if (!fs.existsSync(file)) return `${band.file}: missing`;
  const size = fs.statSync(file).size;
  const [lo, hi] = BYTES[band.kind];
  if (size < lo || size > hi) return `${band.file}: ${size} bytes, outside ${lo}-${hi}`;
  const [w, h] = probe(file, 'stream=width,height').split(',').map(Number);
  const want = band.kind === 'png' ? [CARD_W, heightOf(band)] : [GIF.width, Math.round((GIF.width * CARD_H) / CARD_W)];
  if (w !== want[0] || Math.abs(h - want[1]) > 1) return `${band.file}: ${w}x${h}, want ${want.join('x')}`;
  if (lumaRange(file) < MIN_CONTRAST) return `${band.file}: looks blank`;
  if (band.kind === 'gif' && distinctFrames(file) < 3) return `${band.file}: GIF doesn't move`;
  return null;
}

function main() {
  const dir = path.resolve(process.argv[2] || 'out');
  const problems = BANDS.map((b) => checkCard(dir, b)).filter(Boolean);
  for (const b of BANDS) if (!problems.some((p) => p.startsWith(`${b.file}:`))) console.log(`[check] ok ${b.file}`);
  if (problems.length) {
    problems.forEach((p) => console.error(`[check] FAIL ${p}`));
    process.exit(1);
  }
  console.log(`[check] all ${BANDS.length} cards ok`);
}

main();
