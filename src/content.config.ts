import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const both = z.object({ en: z.string(), tr: z.string() });
const oneOrBoth = z.union([z.string(), both]);
const time = z.string().regex(/^\d+:\d\d$/, 'Write times as minutes:seconds, for example "3:07"');
const address = z.url().nullish();

/** One folder per release: src/content/works/<name>/work.yaml, en.md, tr.md, cover.jpg */
const works = defineCollection({
  loader: glob({
    base: './src/content/works',
    pattern: '*/work.yaml',
    generateId: ({ entry }) => entry.split('/')[0]!,
  }),
  schema: ({ image }) =>
    z.strictObject({
      title: z.string(),
      titleLang: z.enum(['en', 'tr']).default('en'),
      order: z.number().int(),
      kind: z.enum(['single', 'ep', 'album']),
      with: z.string().optional(),
      strand: z.enum(['santur', 'analog']).default('santur'),
      draft: z.boolean().default(false),
      released: z.coerce.date().nullish(),
      releasedNote: both.optional(),
      links: z.strictObject({ spotify: address, bandcamp: address, apple: address, youtubeMusic: address }),
      cover: image(),
      /** How many films in public/loops belong to this release. 0 means only the cover is shown. */
      loops: z.number().int().default(0),
      print: z.boolean().default(false),
      humanMade: z.boolean().default(false),
      artworkBy: z.string().optional(),
      dedication: both.optional(),
      note: both.optional(),
      tracks: z
        .array(z.strictObject({ title: z.string(), length: time, previewStart: time, text: both.optional() }))
        .optional(),
      length: time.optional(),
      previewStart: time.optional(),
      credits: z.array(
        z.strictObject({
          role: z.enum([
            'madeBy', 'performedBy', 'instruments', 'music', 'coverDesign',
            'artwork', 'artworkAndCover', 'genre', 'label',
          ]),
          name: oneOrBoth,
        }),
      ),
      creditsIncomplete: z.boolean().default(false),
    }),
});

/** The text about each release, in both languages */
const texts = defineCollection({
  loader: glob({ base: './src/content/works', pattern: '*/{en,tr}.md' }),
  schema: z.object({}),
});

export const collections = { works, texts };
