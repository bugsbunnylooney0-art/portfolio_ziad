/**
 * Upload public/media/ to Vercel Blob so videos don't have to ship inside
 * every deployment (and so GitHub-based deploys work without the files).
 *
 *   npm run media:upload
 *
 * Needs BLOB_READ_WRITE_TOKEN in .env:
 *   Vercel dashboard -> Storage -> Create -> Blob -> your store -> .env.local tab
 *
 * When it finishes it writes MEDIA_BASE_URL into .env. Add the same
 * MEDIA_BASE_URL to Vercel -> Project -> Settings -> Environment Variables
 * if you deploy from GitHub.
 */
import { put, head } from '@vercel/blob';
import { createReadStream, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

loadEnv();
const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) {
  console.error(
    '\nMissing BLOB_READ_WRITE_TOKEN.\n' +
      '1. vercel.com -> Storage -> Create Database -> Blob\n' +
      '2. Open the store -> ".env.local" tab -> copy BLOB_READ_WRITE_TOKEN\n' +
      '3. Paste it into .env\n',
  );
  process.exit(1);
}

const ROOT = 'public';
const FORCE = process.argv.includes('--force');
const files = walk(join(ROOT, 'media'));
if (!files.length) {
  console.error('Nothing in public/media. Run `npm run media` first.');
  process.exit(1);
}

const types = { '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
let base = null;
let uploaded = 0;
let skipped = 0;

for (const file of files) {
  const pathname = relative(ROOT, file).split(sep).join('/'); // media/v/x/full.mp4
  const size = statSync(file).size;

  if (!FORCE) {
    try {
      const existing = await head(pathname, { token });
      if (existing.size === size) {
        base ??= existing.url.slice(0, -pathname.length - 1);
        skipped++;
        continue;
      }
    } catch {
      /* not uploaded yet */
    }
  }

  const ext = file.slice(file.lastIndexOf('.'));
  const res = await put(pathname, createReadStream(file), {
    access: 'public',
    token,
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: types[ext],
    cacheControlMaxAge: 60 * 60 * 24 * 365,
    multipart: size > 20 * 1024 * 1024,
  });
  base ??= res.url.slice(0, -pathname.length - 1);
  uploaded++;
  console.log(`↑ ${pathname} (${(size / 1048576).toFixed(1)} MB)`);
}

console.log(`\nUploaded ${uploaded}, already there ${skipped}.`);
if (base) {
  setEnv('MEDIA_BASE_URL', base);
  console.log(`MEDIA_BASE_URL=${base}  (saved to .env)`);
  console.log('Builds now load media from Vercel Blob and leave /media out of the deployment.');
}

// ---------------------------------------------------------------------------

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
}

function setEnv(key, value) {
  const text = existsSync('.env') ? readFileSync('.env', 'utf8') : '';
  const line = `${key}=${value}`;
  const re = new RegExp(`^${key}=.*$`, 'm');
  writeFileSync('.env', re.test(text) ? text.replace(re, line) : `${text.trimEnd()}\n${line}\n`);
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
