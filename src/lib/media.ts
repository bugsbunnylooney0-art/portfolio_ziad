/**
 * Locally processed media (see scripts/media.mjs).
 *
 * MEDIA_BASE_URL (set by `npm run media:upload`) points at Vercel Blob storage.
 * Without it, files are served from /media/ inside the site.
 */
import manifest from '../content/media.json';

const BASE = ((import.meta.env.MEDIA_BASE_URL as string | undefined) ?? '').replace(/\/$/, '');
const url = (path: string) => `${BASE}/media/${path}`;

type VideoInfo = { width: number; height: number; duration: number; sizeMB: number };
type DesignInfo = { width: number; height: number };

export function fileVideo(id: string) {
  const info = (manifest.videos as Record<string, VideoInfo>)[id];
  if (!info) throw new Error(`Video "${id}" not found in media.json. Run \`npm run media\`.`);
  return {
    ...info,
    full: url(`v/${id}/full.mp4`),
    preview: url(`v/${id}/preview.mp4`),
    poster: url(`v/${id}/poster.jpg`),
    ratio: info.width / info.height,
  };
}

export function design(id: string) {
  const info = (manifest.designs as Record<string, DesignInfo>)[id];
  if (!info) throw new Error(`Design "${id}" not found in media.json. Run \`npm run media\`.`);
  return {
    ...info,
    large: url(`d/${id}.webp`),
    small: url(`d/${id}-sm.webp`),
    ratio: info.width / info.height,
  };
}
