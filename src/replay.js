'use strict';
// The newest stream's replay clip: the relay's public /live/public-status `replayUrl`, the same
// clip dungeon.training loops when nobody is live. Rejected if missing, black or nearly still.
const fs = require('fs');
const { execFileSync, spawnSync } = require('child_process');
const { USER_AGENT } = require('./page');

const STATUS_URL = 'https://dungeon.training/api/dp-relay/live/public-status';
const CLIP_URL_RE = /^https:\/\/live\.dungeon\.training\/[A-Za-z0-9/_.-]+\.ts$/;
const MAX_BYTES = 30 * 1024 * 1024;
const MIN_SECONDS = 2;
const MAX_STILL_SHARE = 0.7; // reject a clip that is frozen or black for more than this share

async function fetchChecked(url) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res;
}

async function replayUrl() {
  const status = await (await fetchChecked(STATUS_URL)).json();
  const url = status && status.replayUrl;
  if (typeof url !== 'string' || !CLIP_URL_RE.test(url)) throw new Error(`no usable replayUrl (${url})`);
  return url;
}

async function download(url, file) {
  const buf = Buffer.from(await (await fetchChecked(url)).arrayBuffer());
  if (buf.length === 0 || buf.length > MAX_BYTES) throw new Error(`clip size ${buf.length} out of bounds`);
  fs.writeFileSync(file, buf);
}

function duration(file) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  return parseFloat(String(out)) || 0;
}

// Seconds of the clip that ffmpeg calls frozen or black.
function stillSeconds(file) {
  const run = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-vf',
    'freezedetect=n=0.003:d=0.5,blackdetect=d=0.5:pix_th=0.10', '-an', '-f', 'null', '-'], { encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`ffmpeg could not read the clip: ${String(run.stderr).slice(-500)}`);
  const log = run.stderr;
  const sum = (re) => [...log.matchAll(re)].reduce((s, m) => s + parseFloat(m[1]), 0);
  return Math.max(sum(/freeze_duration:\s*([\d.]+)/g), sum(/black_duration:\s*([\d.]+)/g));
}

// Downloads and vets today's clip. Returns { file, seconds } or throws with the reason.
async function todaysClip(file) {
  const url = await replayUrl();
  await download(url, file);
  const seconds = duration(file);
  if (seconds < MIN_SECONDS) throw new Error(`clip only ${seconds.toFixed(1)} s`);
  const still = stillSeconds(file);
  if (still / seconds > MAX_STILL_SHARE) throw new Error(`clip ${Math.round((100 * still) / seconds)}% still or black`);
  return { file, seconds: Math.min(seconds, 6) };
}

module.exports = { todaysClip, fetchChecked };
