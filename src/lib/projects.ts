import { getCollection, type CollectionEntry } from 'astro:content';
import { embedUrl, getVideoMeta } from './video';
import { design, fileVideo } from './media';
import designOrder from '../content/designs.json';

export type Project = CollectionEntry<'projects'>;

export type ProjectWithMedia = Project & {
  cover: string | null;
  duration: number | null;
  /** width / height */
  ratio: number;
  /** Short muted loop (file videos only). */
  preview: string | null;
  /** What the lightbox plays: an mp4 URL or an embed URL. */
  player: { kind: 'file' | 'embed'; src: string };
};

/** All projects, featured first, then by `order`, then newest. */
export async function getProjects(): Promise<ProjectWithMedia[]> {
  const entries = await getCollection('projects');
  entries.sort(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) ||
      a.data.order - b.data.order ||
      b.data.year - a.data.year,
  );
  return Promise.all(
    entries.map(async (p): Promise<ProjectWithMedia> => {
      const v = p.data.video;
      if (v.provider === 'file') {
        const f = fileVideo(v.id);
        return {
          ...p,
          cover: p.data.thumbnail ?? f.poster,
          duration: f.duration,
          ratio: f.ratio,
          preview: f.preview,
          player: { kind: 'file', src: f.full },
        };
      }
      const meta = await getVideoMeta(v);
      const ratio = p.data.ratio
        ? (([w, h]) => w / h)(p.data.ratio.split(':').map(Number))
        : meta.width && meta.height
          ? meta.width / meta.height
          : 16 / 9;
      return {
        ...p,
        cover: p.data.thumbnail ?? meta.thumbnail,
        duration: meta.duration,
        ratio,
        preview: null,
        player: { kind: 'embed', src: embedUrl(v, { autoplay: true }) },
      };
    }),
  );
}

/** Designs in the same order as src/content/designs.json. */
export async function getDesigns() {
  const entries = await getCollection('designs');
  const order = new Map(designOrder.map((d, i) => [d.id, i]));
  entries.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  return entries.map((d) => ({ ...d, image: design(d.id) }));
}
