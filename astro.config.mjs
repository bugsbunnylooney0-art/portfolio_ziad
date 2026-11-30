// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

// SITE_URL comes from .env locally, or from Vercel's environment variables.
// On Vercel, VERCEL_PROJECT_PRODUCTION_URL is set automatically as a fallback.
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const site =
  env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://example.vercel.app');

// When media lives on Vercel Blob (MEDIA_BASE_URL), don't ship public/media in the build too.
const skipLocalMedia = {
  name: 'skip-local-media',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      if (!env.MEDIA_BASE_URL) return;
      const { rm } = await import('node:fs/promises');
      await rm(new URL('media/', dir), { recursive: true, force: true });
      logger.info('MEDIA_BASE_URL is set, so /media was left out of the build (served from Vercel Blob).');
    },
  },
};

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  redirects: {
    '/': '/en/',
  },
  integrations: [
    skipLocalMedia,
    sitemap({
      filter: (page) => !page.endsWith(`${site}/`),
      i18n: {
        defaultLocale: 'en',
        locales: { en: 'en', ar: 'ar' },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
