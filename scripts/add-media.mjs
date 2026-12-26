#!/usr/bin/env node
/**
 * Makes the small web files for one release. Needs ffmpeg on your computer.
 * The originals stay where they are; only the 30 second preview and the silent film are added.
 *
 *   node scripts/add-media.mjs <name> --audio song.wav --start 0:27
 *   node scripts/add-media.mjs <name> --film loop.mov
 *
 * <name> is the folder name in src/content/works. For a release with several tracks,
 * add --track 1, --track 2 and so on. For several films, use --film-number in the same way.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const { positionals, values: v } = parseArgs({
  allowPositionals: true,
  options: {
    audio: { type: 'string' }, start: { type: 'string', default: '0:00' }, track: { type: 'string' },
    film: { type: 'string' }, 'film-number': { type: 'string' },
  },
});
const name = positionals[0];
const folder = `src/content/works/${name}`;
if (!name || !existsSync(folder) || (!v.audio && !v.film)) {
  console.error(`Use: node scripts/add-media.mjs <name> --audio file --start m:ss, or --film file${name ? `\nChecked folder: ${folder}` : ''}`);
  process.exit(1);
}
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { maxBuffer: 1e8 });

if (v.audio) {
  const id = name + (v.track ? `-${v.track}` : '');
  const out = `public/previews/${id}.m4a`;
  const [m, s] = v.start.split(':').map(Number);
  ffmpeg('-ss', String(m * 60 + s), '-t', '30', '-i', v.audio, '-vn', '-map_metadata', '-1',
    '-af', 'afade=t=in:d=0.3,afade=t=out:st=27.5:d=2.5', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out);
  const raw = ffmpeg('-i', out, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-');
  const samples = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
  const size = Math.floor(samples.length / 150);
  const levels = Array.from({ length: 150 }, (_, i) =>
    Math.sqrt(samples.subarray(i * size, (i + 1) * size).reduce((sum, x) => sum + x * x, 0) / size));
  const top = Math.max(...levels) || 1;
  const file = 'src/data/peaks.json';
  const peaks = JSON.parse(readFileSync(file, 'utf8'));
  peaks[id] = levels.map((x) => Math.round((x / top) * 100));
  writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(peaks).sort(([a], [b]) => (a < b ? -1 : 1)))));
  console.log(`Made ${out}. Write previewStart: "${v.start}" in ${folder}/work.yaml`);
}
if (v.film) {
  const n = v['film-number'] ? `-${v['film-number']}` : '';
  const out = `public/loops/${name}${n}.mp4`;
  ffmpeg('-i', v.film, '-an', '-map_metadata', '-1', '-vf', 'scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30,format=yuv420p',
    '-c:v', 'libx264', '-crf', '27', '-maxrate', '2200k', '-bufsize', '4400k', '-movflags', '+faststart', out);
  ffmpeg('-i', out, '-frames:v', '1', '-q:v', '3', `${folder}/still${n}.jpg`);
  console.log(`Made ${out}. Write the number of films as loops: in ${folder}/work.yaml`);
}
