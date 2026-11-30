/**
 * Helpers for videos hosted elsewhere and embedded on the site:
 * Vimeo, YouTube and Google Drive (files shared as "Anyone with the link").
 *
 * Thumbnails are fetched at BUILD time. API keys are read from server-side
 * environment variables (no PUBLIC_ prefix), so they never reach the browser:
 *   VIMEO_ACCESS_TOKEN  -> Vimeo API (api.vimeo.com)
 *   YOUTUBE_API_KEY     -> YouTube Data API v3
 * Without them, the build falls back to public endpoints that need no key.
 */

export type EmbedProvider = 'vimeo' | 'youtube' | 'drive';
export type Video = { provider: EmbedProvider; id: string };
export type VideoMeta = {
  thumbnail: string | null;
  /** Duration in seconds, when the API returns it. */
  duration: number | null;
  width: number | null;
  height: number | null;
};

const VIMEO_TOKEN = import.meta.env.VIMEO_ACCESS_TOKEN as string | undefined;
const YOUTUBE_KEY = import.meta.env.YOUTUBE_API_KEY as string | undefined;

let announced = false;
function announceKeys() {
  if (announced) return;
  announced = true;
  console.log(
    `[video] YouTube: ${YOUTUBE_KEY ? 'using YOUTUBE_API_KEY (Data API v3)' : 'no API key, using public thumbnails'} | ` +
      `Vimeo: ${VIMEO_TOKEN ? 'using VIMEO_ACCESS_TOKEN (Vimeo API)' : 'no token, using public oEmbed'}`,
  );
}

/** Player URL for the lightbox / project page. */
export function embedUrl(video: Video, opts: { autoplay?: boolean } = {}) {
  const auto = opts.autoplay ? 1 : 0;
  switch (video.provider) {
    case 'youtube':
      return `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=${auto}&rel=0&modestbranding=1&playsinline=1`;
    case 'vimeo':
      return `https://player.vimeo.com/video/${video.id}?autoplay=${auto}&title=0&byline=0&portrait=0&dnt=1`;
    case 'drive':
      return `https://drive.google.com/file/d/${video.id}/preview`;
  }
}

export function watchUrl(video: Video) {
  switch (video.provider) {
    case 'youtube':
      return `https://www.youtube.com/watch?v=${video.id}`;
    case 'vimeo':
      return `https://vimeo.com/${video.id}`;
    case 'drive':
      return `https://drive.google.com/file/d/${video.id}/view`;
  }
}

const cache = new Map<string, Promise<VideoMeta>>();

/** Thumbnail, size and duration for a video, cached for the whole build. */
export function getVideoMeta(video: Video): Promise<VideoMeta> {
  announceKeys();
  const key = `${video.provider}:${video.id}`;
  let hit = cache.get(key);
  if (!hit) {
    const load =
      video.provider === 'youtube'
        ? youtubeMeta(video.id)
        : video.provider === 'vimeo'
          ? vimeoMeta(video.id)
          : Promise.resolve(fallback(video));
    hit = load.catch((err) => {
      console.warn(`[video] Could not fetch metadata for ${key}: ${err.message}`);
      return fallback(video);
    });
    cache.set(key, hit);
  }
  return hit;
}

function fallback(video: Video): VideoMeta {
  const thumbnail =
    video.provider === 'youtube'
      ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`
      : video.provider === 'drive'
        ? // Drive only serves video thumbnails reliably up to 400px wide.
          `https://drive.google.com/thumbnail?id=${video.id}&sz=w400`
        : null;
  return { thumbnail, duration: null, width: null, height: null };
}

async function getJson(url: string, headers: Record<string, string> = {}) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
  return res.json();
}

async function youtubeMeta(id: string): Promise<VideoMeta> {
  if (!YOUTUBE_KEY) return fallback({ provider: 'youtube', id });
  const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${encodeURIComponent(id)}&key=${encodeURIComponent(YOUTUBE_KEY)}`;
  const data = await getJson(url);
  const item = data.items?.[0];
  if (!item) throw new Error('video not found');
  const t = item.snippet?.thumbnails ?? {};
  const best = t.maxres ?? t.standard ?? t.high ?? t.medium ?? t.default;
  return {
    thumbnail: best?.url ?? fallback({ provider: 'youtube', id }).thumbnail,
    duration: parseIsoDuration(item.contentDetails?.duration),
    width: 16,
    height: 9,
  };
}

async function vimeoMeta(id: string): Promise<VideoMeta> {
  if (VIMEO_TOKEN) {
    const data = await getJson(
      `https://api.vimeo.com/videos/${encodeURIComponent(id)}?fields=duration,width,height,pictures.sizes`,
      {
        Authorization: `bearer ${VIMEO_TOKEN}`,
        Accept: 'application/vnd.vimeo.*+json;version=3.4',
      },
    );
    const sizes: { width: number; link: string }[] = data.pictures?.sizes ?? [];
    const best =
      sizes.filter((s) => s.width <= 1920).sort((a, b) => b.width - a.width)[0] ?? sizes.at(-1);
    return {
      thumbnail: best?.link ?? null,
      duration: data.duration ?? null,
      width: data.width ?? null,
      height: data.height ?? null,
    };
  }
  // No token: Vimeo's public oEmbed endpoint.
  const data = await getJson(
    `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(`https://vimeo.com/${id}`)}&width=1280`,
  );
  return {
    thumbnail: data.thumbnail_url ?? null,
    duration: data.duration ?? null,
    width: data.width ?? null,
    height: data.height ?? null,
  };
}

function parseIsoDuration(iso?: string): number | null {
  if (!iso) return null;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return null;
  return +(m[1] ?? 0) * 3600 + +(m[2] ?? 0) * 60 + +(m[3] ?? 0);
}

export function formatDuration(seconds: number | null) {
  if (!seconds) return null;
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function isoDuration(seconds: number | null) {
  return seconds ? `PT${Math.round(seconds)}S` : undefined;
}
