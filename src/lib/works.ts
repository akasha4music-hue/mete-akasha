import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { site } from '../site';
import peaks from '../data/peaks.json';

export type Work = CollectionEntry<'works'>;

const stills = import.meta.glob<{ default: ImageMetadata }>('../content/works/*/still*.jpg', { eager: true });

/** All releases in the order of the `order` field. Drafts disappear after launch. */
export async function getWorks(): Promise<Work[]> {
  const all = await getCollection('works', ({ data }) => !(site.launched && data.draft));
  return all.sort((a, b) => a.data.order - b.data.order);
}

export async function pickWorks(...ids: string[]): Promise<Work[]> {
  const all = await getWorks();
  return ids.flatMap((id) => all.find((w) => w.id === id) ?? []);
}

const part = (total: number, n: number) => (total > 1 ? `-${n + 1}` : '');

export const loopSrc = (w: Work, n = 0) => `/loops/${w.id}${part(w.data.loops, n)}.mp4`;
export function stillOf(w: Work, n = 0): ImageMetadata {
  const found = stills[`../content/works/${w.id}/still${part(w.data.loops, n)}.jpg`];
  if (!found) throw new Error(`No still image for the film of ${w.id}`);
  return found.default;
}

export function previewOf(w: Work, n = 0) {
  const name = w.id + part(w.data.tracks?.length ?? 1, n);
  const wave = (peaks as Record<string, number[]>)[name];
  if (!wave) throw new Error(`No waveform for ${name}. Run scripts/add-media.mjs for it, see README.md.`);
  return { src: `/previews/${name}.m4a`, wave };
}

export const waveform = (wave: number[]) =>
  wave.map((v, i) => `M${i * 8 + 4} ${48 - Math.max(2, Math.round(v * 0.44))}V${48 + Math.max(2, Math.round(v * 0.44))}`).join('');
