/**
 * Deploy to Vercel using your API tokens from .env.
 *
 *   npm run deploy        -> preview deployment
 *   npm run deploy:prod   -> production deployment
 *
 * The site is built on YOUR machine, so YOUTUBE_API_KEY / VIMEO_ACCESS_TOKEN
 * from .env are used for thumbnails, then only the static output is uploaded.
 * VERCEL_TOKEN authenticates the Vercel CLI. No token is ever printed or uploaded.
 * The first run asks which Vercel project to link (or creates one).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

// Load .env into process.env (without overriding values already set in the shell).
if (existsSync('.env')) {
  for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !line.trimStart().startsWith('#') && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }
}

const token = process.env.VERCEL_TOKEN;
if (!token) {
  console.error(
    '\nMissing VERCEL_TOKEN.\n' +
      '1. Create a token at https://vercel.com/account/tokens\n' +
      '2. Copy .env.example to .env and paste it after VERCEL_TOKEN=\n',
  );
  process.exit(1);
}

const prod = process.argv.includes('--prod');
const env = prod ? 'production' : 'preview';
const keys = ['YOUTUBE_API_KEY', 'VIMEO_ACCESS_TOKEN', 'SITE_URL'].map(
  (k) => `${k}: ${process.env[k] ? 'set' : 'not set'}`,
);
console.log(`\nDeploying (${env}) — ${keys.join(' | ')}\n`);

if (!/^[A-Za-z0-9_-]+$/.test(token)) {
  console.error('VERCEL_TOKEN looks malformed (it should only contain letters, digits, - and _).');
  process.exit(1);
}

const run = (args) => {
  // The token is passed as --token and never printed.
  const r = spawnSync('npx', ['vercel', ...args, '--token', token], {
    stdio: 'inherit',
    shell: true,
    env: process.env,
  });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

run(['pull', '--yes', `--environment=${env}`]);
run(['build', ...(prod ? ['--prod'] : [])]);
run(['deploy', '--prebuilt', ...(prod ? ['--prod'] : [])]);
