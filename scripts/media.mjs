/**
 * Turns the original renders and design exports into light web versions.
 *
 *   npm run media            -> process anything not built yet
 *   npm run media -- --force -> rebuild everything
 *
 * Reads media/sources.json, writes:
 *   public/media/v/<id>/full.mp4     720p-ish H.264 with sound, fast-start
 *   public/media/v/<id>/preview.mp4  6s muted loop for hover / hero wall
 *   public/media/v/<id>/poster.jpg   poster frame
 *   public/media/d/<id>.webp         design, long side 1600px
 *   public/media/d/<id>-sm.webp      design thumbnail, long side 720px
 *   src/content/media.json           sizes + durations the site reads at build
 *
 * Needs ffmpeg + ffprobe on PATH (or set FFMPEG_PATH / FFPROBE_PATH in .env).
 * Source root: MEDIA_SOURCE_ROOT in .env (default "E:/Ziad Work").
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';

loadEnv();
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe';
const ROOT = process.env.MEDIA_SOURCE_ROOT || 'E:/Ziad Work';
const FORCE = process.argv.includes('--force');
const OUT = 'public/media';
const MANIFEST = 'src/content/media.json';

const sources = JSON.parse(readFileSync('media/sources.json', 'utf8'));
const manifest = existsSync(MANIFEST)
  ? JSON.parse(readFileSync(MANIFEST, 'utf8'))
  : { videos: {}, designs: {} };

let failed = 0;

const resolve = (p) => (isAbsolute(p) ? p : join(ROOT, p));

for (const v of sources.videos) {
  const src = resolve(v.src);
  const dir = join(OUT, 'v', v.id);
  const full = join(dir, 'full.mp4');
  const preview = join(dir, 'preview.mp4');
  const poster = join(dir, 'poster.jpg');
  if (!existsSync(src)) {
    console.error(`✗ ${v.id}: source not found -> ${src}`);
    failed++;
    continue;
  }
  mkdirSync(dir, { recursive: true });
  const done = existsSync(full) && existsSync(preview) && existsSync(poster) && manifest.videos[v.id];
  if (done && !FORCE) {
    console.log(`· ${v.id} (already built)`);
    continue;
  }

  const info = probe(src);
  const dur = info.duration;
  const start = v.start ?? Math.max(0, Math.min(dur * 0.3, dur - 6));
  const posterAt = v.poster === 'end' ? Math.max(0, dur - 0.4) : (v.poster ?? Math.min(dur * 0.45, dur - 0.1));
  // `bg` flattens videos with transparency (e.g. ProRes 4444 logo renders) onto a solid color.
  const flatten = v.bg ? `split[a][b];[a]drawbox=c=${v.bg}:t=fill[bg];[bg][b]overlay,` : '';
  const fit = (max) =>
    `${flatten}scale=w='min(iw,${max})':h='min(ih,${max})':force_original_aspect_ratio=decrease:force_divisible_by=2,format=yuv420p`;

  console.log(`▶ ${v.id} (${info.width}x${info.height}, ${dur.toFixed(1)}s)`);
  ff([
    '-i', src,
    '-vf', fit(1280),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-profile:v', 'high',
    ...(info.audio ? ['-c:a', 'aac', '-b:a', '128k', '-ac', '2'] : ['-an']),
    '-movflags', '+faststart',
    full,
  ]);
  ff([
    '-ss', String(start), '-t', '6', '-i', src,
    '-vf', `${fit(640)},fps=30`,
    '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-profile:v', 'main',
    '-movflags', '+faststart',
    preview,
  ]);
  ff(['-ss', String(posterAt), '-i', src, '-frames:v', '1', '-vf', fit(1280), '-q:v', '4', poster]);

  const out = probe(full);
  manifest.videos[v.id] = {
    width: out.width,
    height: out.height,
    duration: Math.round(out.duration * 10) / 10,
    sizeMB: Math.round((statSync(full).size / 1048576) * 10) / 10,
  };
  writeManifest();
}

for (const d of sources.designs) {
  const src = resolve(d.src);
  const large = join(OUT, 'd', `${d.id}.webp`);
  const small = join(OUT, 'd', `${d.id}-sm.webp`);
  if (!existsSync(src)) {
    console.error(`✗ ${d.id}: source not found -> ${src}`);
    failed++;
    continue;
  }
  mkdirSync(join(OUT, 'd'), { recursive: true });
  if (existsSync(large) && existsSync(small) && manifest.designs[d.id] && !FORCE) {
    console.log(`· ${d.id} (already built)`);
    continue;
  }
  console.log(`▶ ${d.id}`);
  const fit = (max) => `scale=w='min(iw,${max})':h='min(ih,${max})':force_original_aspect_ratio=decrease`;
  ff(['-i', src, '-frames:v', '1', '-vf', fit(1600), '-c:v', 'libwebp', '-quality', '82', large]);
  ff(['-i', src, '-frames:v', '1', '-vf', fit(720), '-c:v', 'libwebp', '-quality', '78', small]);
  const out = probe(large);
  manifest.designs[d.id] = { width: out.width, height: out.height };
  writeManifest();
}

writeManifest();
console.log(failed ? `\nDone with ${failed} missing source(s).` : '\nAll media built.');
process.exit(failed ? 1 : 0);

// ---------------------------------------------------------------------------

function ff(args) {
  const r = spawnSync(FFMPEG, ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${args.at(-1)}`);
}

function probe(file) {
  const json = JSON.parse(
    execFileSync(FFPROBE, ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file], {
      encoding: 'utf8',
    }),
  );
  const video = json.streams.find((s) => s.codec_type === 'video') ?? {};
  let { width = 0, height = 0 } = video;
  const rotate = Math.abs(
    Number(video.tags?.rotate ?? video.side_data_list?.find((s) => s.rotation)?.rotation ?? 0),
  );
  if (rotate === 90 || rotate === 270) [width, height] = [height, width];
  return {
    width,
    height,
    duration: Number(json.format?.duration ?? video.duration ?? 0),
    audio: json.streams.some((s) => s.codec_type === 'audio'),
  };
}

function writeManifest() {
  const sort = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(
    MANIFEST,
    JSON.stringify({ videos: sort(manifest.videos), designs: sort(manifest.designs) }, null, 2) + '\n',
  );
}

function loadEnv() {
  if (!existsSync('.env')) return;
  for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !line.trimStart().startsWith('#') && process.env[m[1]] === undefined && m[2] !== '') {
      process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }
}
