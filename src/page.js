'use strict';
// Opens dungeon.training and turns one homepage band into a card-sized page.
const { chromium } = require('playwright-core');
const { cardCss, heightOf, CARD_W } = require('./bands');

const SITE = 'https://dungeon.training/';
const USER_AGENT = 'dungeon-train-cards/1.0 (+https://github.com/bh679/dungeon-train-cards)';
const SETTLE_MS = 4500; // 3D echoes, item icons and fonts finish loading

// Chrome to drive: CHROME_PATH if set (CI sets it), else the local Playwright cache's Chromium.
function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const home = process.env.HOME;
  return `${home}/Library/Caches/ms-playwright/chromium-1234/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
}

// No GPU on GitHub's runners: WebGL (the 3D echoes) runs on SwiftShader there.
function glArgs() {
  return process.platform === 'linux'
    ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    : ['--use-angle=metal', '--enable-gpu'];
}

async function launch() {
  return chromium.launch({ executablePath: chromePath(), args: glArgs() });
}

function stampText(now) {
  const day = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  return `dungeon.training · updated ${day}`;
}

// Loads the homepage, isolates the band (or builds it, from `data`), applies the card CSS. Throws
// if the band is missing, so a site change fails the run instead of publishing a broken card.
async function openBand(browser, band, now, data = null) {
  // bypassCSP: the site's CSP forbids inline styles, and the card layout is injected as one.
  const page = await browser.newPage({
    viewport: { width: CARD_W, height: 900 }, deviceScaleFactor: band.scale || 1, bypassCSP: true, userAgent: USER_AGENT,
  });
  await page.goto(SITE, { waitUntil: 'networkidle', timeout: 90000 });
  const found = await page.evaluate(({ find, keep, stamp, data }) => {
    const found = (0, eval)(find); // band locator from bands.js (our own constant, never site data)
    const el = typeof found === 'function' ? found(data) : found; // data goes in as an argument, never as code
    if (!el) return false;
    if (keep) document.querySelectorAll(keep).forEach((k) => k.classList.add('dtc-keep'));
    el.scrollIntoView();
    el.classList.add('dtc-card');
    document.body.appendChild(el);
    if (stamp) {
      const s = document.createElement('div');
      s.className = 'dtc-stamp';
      s.textContent = stamp;
      el.appendChild(s);
    }
    return true;
  }, { find: band.find, keep: band.keep || null, stamp: band.stamp === false ? null : stampText(now), data });
  if (!found) throw new Error(`band "${band.file}" not found on ${SITE}`);
  await page.addStyleTag({ content: cardCss(heightOf(band)) + band.css });
  if (band.badge) await setBadge(page, band.badge);
  if (band.waitForImages) await waitForImages(page, band);
  if (band.waitFor) await waitUntil(page, band);
  await page.waitForTimeout(band.settleMs || SETTLE_MS);
  return page;
}

// Every image the card adds (hero photo, mod icons) has loaded; a broken one fails the run.
// `toleratesBrokenImages` bands (the photo lines: players' own uploads, one may be gone) wait but don't fail.
async function waitForImages(page, band) {
  const broken = await page.evaluate(async (selector) => {
    const imgs = [...document.querySelectorAll(selector)];
    const loads = Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; }))));
    await Promise.race([loads, new Promise((r) => setTimeout(r, 20000))]); // a hung image counts as broken
    return imgs.filter((i) => !i.naturalWidth).map((i) => i.src);
  }, band.waitForImages);
  if (broken.length && !band.toleratesBrokenImages) {
    throw new Error(`band "${band.file}": ${broken.length} image(s) failed to load: ${broken.join(', ')}`);
  }
  if (broken.length) console.warn(`[cards] ${band.file}: ${broken.length} image(s) didn't load`);
}

// A band's own "fully drawn" test (a JS expression), polled up to 30 s. Not fatal: GitHub's software
// WebGL is slow, and a card a little short of complete beats no card.
async function waitUntil(page, band) {
  try {
    await page.waitForFunction(band.waitFor, null, { timeout: 30000, polling: 500 });
  } catch (e) {
    console.warn(`[cards] ${band.file}: not fully drawn after 30 s (${e.message.split('\n')[0]})`);
  }
}

async function setBadge(page, { selector, text }) {
  const ok = await page.evaluate(({ selector, text }) => {
    const tag = document.querySelector(`.dtc-card ${selector}`);
    if (!tag) return false;
    const dot = tag.querySelector('.live-dot');
    tag.textContent = '';
    if (dot) tag.appendChild(dot);
    tag.appendChild(document.createTextNode(' ' + text));
    tag.style.width = 'auto';
    return true;
  }, { selector, text });
  if (!ok) throw new Error(`badge ${selector} not found`);
}

// Checks the card shows a real number (the band's big figure), so an empty or loading band fails.
async function assertNumber(page, band) {
  const text = await page.evaluate(() => {
    const big = document.querySelector('.dtc-card .fig .big:not(.word)');
    return big ? big.textContent.trim() : '';
  });
  if (band.number !== false && !/\d/.test(text)) {
    throw new Error(`band "${band.file}" has no number (got "${text}")`);
  }
}

module.exports = { launch, openBand, assertNumber, SITE, USER_AGENT };
