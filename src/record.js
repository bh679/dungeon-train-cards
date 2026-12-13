#!/usr/bin/env node
'use strict';
// Renders every card into out/ (or --out). Usage: node src/record.js [--only echoes,streams] [--out dir]
const fs = require('fs');
const path = require('path');
const { BANDS, heightOf, LAYOUT } = require('./bands');
const { launch, openBand, assertNumber } = require('./page');
const { shoot, captureCycles } = require('./frames');
const { framesToGif } = require('./encode');
const { renderStreams } = require('./streams');
const { writeIndex } = require('./index-page');

function parseArgs(argv) {
  const opts = { out: 'out', only: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out') opts.out = argv[++i];
    else if (argv[i] === '--only') opts.only = argv[++i].split(',');
    else throw new Error(`unknown argument ${argv[i]}`);
  }
  return opts;
}

async function renderBand(browser, band, outDir, workDir, now) {
  const data = band.load ? await band.load(now) : null;
  const page = await openBand(browser, band, now, data);
  try {
    await assertNumber(page, band);
    const out = path.join(outDir, `${band.file}.${band.kind}`);
    if (band.file === 'streams') return await renderStreams(page, band, workDir, out);
    if (band.kind === 'png') { await shoot(page, out, heightOf(band)); return {}; }
    framesToGif(await captureCycles(page, path.join(workDir, band.file), band.cycle), out);
    return {};
  } finally {
    await page.close();
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const bands = BANDS.filter((b) => !opts.only || opts.only.includes(b.file));
  const outDir = path.resolve(opts.out);
  const workDir = path.resolve('frames');
  fs.mkdirSync(outDir, { recursive: true });
  const now = new Date();
  const browser = await launch();
  const status = { updated: now.toISOString(), layout: LAYOUT, cards: {} };
  try {
    for (const band of bands) {
      const t0 = Date.now();
      status.cards[band.file] = { file: `${band.file}.${band.kind}`, ...(await renderBand(browser, band, outDir, workDir, now)) };
      console.log(`[cards] ${band.file}.${band.kind} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    }
  } finally {
    await browser.close();
  }
  fs.writeFileSync(path.join(outDir, 'status.json'), JSON.stringify(status, null, 2) + '\n');
  writeIndex(outDir, bands, status);
}

main().catch((e) => { console.error(`[cards] FAILED: ${e.message}`); process.exit(1); });
