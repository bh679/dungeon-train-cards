'use strict';
// ffmpeg wrappers: stills, timed frames → GIF, and the Streams card's clip composite.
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

// The Streams card: the band still with the replay clip playing inside its screen, and the
// badge laid back over the top. Rects come from the page (CSS pixels at card scale).
function streamsComposite({ still, clip, screen, badge, seconds }, out) {
  const r = (n) => Math.round(n);
  const graph = [
    '[0:v]split[bg][b2]',
    `[b2]crop=${r(badge.width)}:${r(badge.height)}:${r(badge.x)}:${r(badge.y)}[tag]`,
    `[1:v]scale=${r(screen.width)}:${r(screen.height)}:force_original_aspect_ratio=increase,`
      + `crop=${r(screen.width)}:${r(screen.height)},setpts=PTS-STARTPTS[v]`,
    `[bg][v]overlay=${r(screen.x)}:${r(screen.y)}:shortest=1[a]`,
    `[a][tag]overlay=${r(badge.x)}:${r(badge.y)}:shortest=1`,
  ].join(';');
  // Two passes: composite to a lossless video, then palette it into the GIF. In one pass the
  // palette waited on the looped still, and a .ts clip whose timestamps start late made the GIF
  // hours long (7.8 MB, minutes to encode) before the size check failed it.
  const video = path.join(path.dirname(still), 'streams-composite.mkv');
  ffmpeg(['-loop', '1', '-t', String(seconds), '-framerate', '20', '-i', still, '-t', String(seconds), '-i', clip,
    '-filter_complex', graph, '-an', '-t', String(seconds), '-c:v', 'ffv1', video]);
  ffmpeg(['-i', video, '-vf', `${SCALE},${PALETTE}`, '-t', String(seconds), '-loop', '0', out]);
}

module.exports = { ffmpeg, framesToGif, streamsComposite, GIF };
