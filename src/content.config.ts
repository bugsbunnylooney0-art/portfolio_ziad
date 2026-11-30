import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** A string written in both languages. */
const localized = z.object({
  en: z.string(),
  ar: z.string(),
});

export const CATEGORIES = ['motion-graphics', 'animation', 'video-editing', 'branding'] as const;
export const DESIGN_TYPES = ['social', 'carousel', 'thumbnail', 'identity', 'illustration'] as const;

/**
 * Every video project lives in ONE file: src/content/projects.json
 *
 * video.provider:
 *   "file"    -> a video processed by `npm run media` (id = the id in media/sources.json)
 *   "vimeo"   -> a Vimeo video ID (the number in vimeo.com/123456789)
 *   "drive"   -> a Google Drive file ID, shared as "Anyone with the link"
 *   "youtube" -> a YouTube video ID
 */
const projects = defineCollection({
  loader: file('src/content/projects.json'),
  schema: z.object({
    title: localized,
    client: localized,
    role: localized,
    summary: localized,
    description: localized,
    category: z.enum(CATEGORIES),
    year: z.number().int(),
    tools: z.array(z.string()).min(1),
    video: z.object({
      provider: z.enum(['file', 'vimeo', 'youtube', 'drive']),
      id: z.string().min(1),
    }),
    /** Shape for embedded videos when the host can't tell us, e.g. "9:16", "16:9", "1:1". */
    ratio: z
      .string()
      .regex(/^\d+:\d+$/)
      .optional(),
    /** Optional custom cover image URL. */
    thumbnail: z.string().url().optional(),
    featured: z.boolean().default(false),
    order: z.number().default(100),
  }),
});

/**
 * Design work (posts, carousels, thumbnails, identity, illustration).
 * The image comes from `npm run media` using the same id as media/sources.json.
 */
const designs = defineCollection({
  loader: file('src/content/designs.json'),
  schema: z.object({
    title: localized,
    client: localized,
    type: z.enum(DESIGN_TYPES),
    year: z.number().int(),
  }),
});

export const collections = { projects, designs };
