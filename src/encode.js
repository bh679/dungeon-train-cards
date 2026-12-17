'use strict';
// ffmpeg wrapper: timed frames → GIF.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

// Wider than the ~880px store column, so stores show it full width like the 1200px PNGs (Modrinth
// never upscales; 760 sat short of the edge). ~0.8–1.2 MB.
const GIF = { width: 1000, fps: 10, colors: 96 };
const PALETTE = `split[a][b];[a]palettegen=max_colors=${GIF.colors}:stats_mode=diff[p];`
  + '[b][p]paletteuse=dither=none:diff_mode=rectangle';
const SCALE = `fps=${GIF.fps},scale=${GIF.width}:-1:flags=lanczos`;

function ffmpeg(args) {
  try {
    return execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'pipe' });
  } catch (e) {
    throw new Error(`ffmpeg failed: ${String(e.stderr || e.message).slice(0, 2000)}`);
  }
}

// Timed frames (from frames.js) → GIF at true speed, via the concat demuxer's per-frame durations.
function framesToGif(frames, out) {
  if (frames.length < 2) throw new Error(`only ${frames.length} frame(s) for ${out}`);
  const list = path.join(path.dirname(frames[0].file), 'frames.txt');
  const lines = frames.map((f) => `file '${f.file}'\nduration ${Math.max(f.duration, 0.01).toFixed(3)}`);
  lines.push(`file '${frames[frames.length - 1].file}'`); // concat needs the last file twice
  fs.writeFileSync(list, lines.join('\n') + '\n');
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-vf', `${SCALE},${PALETTE}`, '-loop', '0', out]);
}

module.exports = { ffmpeg, framesToGif, GIF };
