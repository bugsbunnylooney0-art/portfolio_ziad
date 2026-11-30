# Ziad Karama — Portfolio

Interactive portfolio for a motion designer and video editor.
Astro + Tailwind CSS + GSAP. Static, bilingual (English / Arabic RTL), deploys to Vercel.

**What's interactive**
- Hero: a tilted wall of looping reels that leans towards the mouse
- Reels: hover to preview (on phones, the card in the middle of the screen plays), 3D tilt, filter by category, click to watch full-screen with sound (arrow keys / swipe for next)
- Designs: scroll and the gallery slides sideways (swipe on phones), click to view full size
- Custom cursor that says *Play* / *View*, magnetic buttons, smooth scrolling, split-text reveals

If the visitor's system has "reduce motion" on (Windows: Settings → Accessibility → Visual effects → Animation effects off), automatic movement is switched off. Hover previews, the cursor and the viewer still work.

## Run locally

```powershell
npm install
npm run media   # build web versions of the videos/designs (first time only)
npm run dev     # http://localhost:4321
```

## Media: videos and designs

The originals stay in `E:\Ziad Work`. `npm run media` reads `media/sources.json`, and for each item makes:

- a 720p H.264 video with sound, a 6-second muted preview loop and a poster frame
- WebP design images (full size + thumbnail)

Output goes to `public/media/` (~110 MB, committed to the repo so a GitHub → Vercel deploy works with no extra setup). Needs ffmpeg on PATH.

**To add a video:**
1. Add `{ "id": "my-new-video", "src": "client/project/exp/v3/final.mp4" }` to `media/sources.json`
2. `npm run media`
3. Copy an entry in `src/content/projects.json`, set the same `id`, and fill in the EN/AR text.

**To add a Vimeo or Google Drive video** (no processing needed): copy an entry in `src/content/projects.json` and set
`"video": { "provider": "vimeo", "id": "1113512058" }` or `"video": { "provider": "drive", "id": "<file id>" }, "ratio": "9:16"`.
Drive files must be shared as *Anyone with the link*. Drive can't autoplay, so visitors click play twice, and its thumbnails are only 400px wide. Vimeo gives the best result.

**To add a design:** same steps, using `designs` in `media/sources.json` and `src/content/designs.json`.

Optional per-video settings in `sources.json`: `start` (where the preview starts), `poster` (seconds or `"end"`), `bg` (color to put behind transparent logo renders).

## API keys (`.env`)

All keys stay on your computer or in Vercel settings. Nothing is sent to the browser, and `.env` is git-ignored.

| Variable | What it does |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token. `npm run media:upload` uploads the media there |
| `MEDIA_BASE_URL` | Set automatically by `media:upload`; the site then loads media from Vercel Blob |
| `VERCEL_TOKEN` | Lets `npm run deploy` publish to Vercel |
| `SITE_URL` | Your domain, for SEO and share previews |
| `YOUTUBE_API_KEY`, `VIMEO_ACCESS_TOKEN` | Optional, only for projects embedded from YouTube/Vimeo |

This site does not use Claude or any Anthropic API.

## Deploy to Vercel

**Simplest: from your computer**

```powershell
npm run deploy:prod
```

Builds locally (media included) and uploads to Vercel. The first run asks you to link a project.

**Recommended: media on Vercel Blob**

1. Vercel → Storage → Create → **Blob**, open it, copy `BLOB_READ_WRITE_TOKEN` into `.env`
2. `npm run media:upload` uploads `public/media` and writes `MEDIA_BASE_URL` to `.env`
3. `npm run deploy:prod` makes a small deployment, with videos served from Blob

**From GitHub (easiest):** on vercel.com → Add New → Project → import `portfolio_ziad`. Astro is detected automatically and the media is already in the repo. Optionally add `SITE_URL` under Project → Settings → Environment Variables. Every push to `main` redeploys.

## Edit the text

- Name, contact links, hero reels, tools, brands, stats: `src/config/site.ts`
- All interface text in both languages: `src/i18n/ui.ts`
- Colors and fonts: `@theme` in `src/styles/global.css`
