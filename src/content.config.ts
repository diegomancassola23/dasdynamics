import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Mirrors docs/CONTENT-SCHEMA.md. Keep the two in step.
export const TRACKS = ['integrations', 'ai', 'xpp', 'platform'] as const;
export const VERDICTS = ['valid', 'changed', 'historical', 'to-review'] as const;

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z
    .object({
      title: z.string().min(1),
      description: z.string().max(160),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      kind: z.enum(['article', 'note']),
      track: z.enum(TRACKS),
      versions: z.array(z.string()).default([]),
      tags: z.array(z.string()).default([]),
      verdict: z.enum(VERDICTS).optional(),
      verdictNote: z.string().optional(),
      originalUrl: z.url().optional(),
      mergedFrom: z.array(z.url()).default([]),
      series: z.string().optional(),
      seriesPart: z.number().int().positive().optional(),
      pinned: z.boolean().default(false),
      draft: z.boolean().default(false),
    })
    .refine((d) => d.kind !== 'note' || d.verdict !== undefined, {
      message: 'A note needs a verdict (valid | changed | historical | to-review).',
      path: ['verdict'],
    }),
});

// One cover card per article (src/content/covers/<slug>.json). Rendered by scripts/make-covers.mjs.
// See docs/CONTENT-SCHEMA.md, "Covers". In headline/sub, [brackets] mark the highlighted words.
export const COVER_LAYOUTS = ['map', 'receipt', 'number', 'split', 'plan', 'sign', 'photo', 'poster'] as const;
const coverText = z.string().min(1).max(120);
const covers = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/covers' }),
  schema: z
    .object({
      layout: z.enum(COVER_LAYOUTS),
      accent: z.enum(['gold', 'violet', 'magenta']).default('magenta'),
      kicker: z.string().min(1).max(48),
      headline: z.string().min(1).max(70),
      sub: coverText.optional(),
      map: z
        .object({
          nodes: z.array(z.object({ id: z.string(), label: z.string().max(22), x: z.number().min(0).max(1), y: z.number().min(0).max(1), hot: z.boolean().default(false), below: z.boolean().default(false) })).min(3).max(8),
          edges: z.array(z.tuple([z.string(), z.string()]).or(z.tuple([z.string(), z.string(), z.literal('dashed')]))).min(2),
        })
        .optional(),
      receipt: z.object({ title: z.string().max(24), lines: z.array(z.tuple([z.string().max(14), z.string().max(18)])).min(3).max(6), total: z.tuple([z.string().max(10), z.string().max(16)]) }).optional(),
      number: z.object({ value: z.string().max(9), unit: z.string().max(6).optional(), caption: coverText }).optional(),
      split: z.object({ a: z.object({ label: z.string().max(28), big: z.string().max(10), text: coverText }), b: z.object({ label: z.string().max(28), big: z.string().max(10), text: coverText }) }).optional(),
      plan: z.object({ title: z.string().max(28), steps: z.array(z.object({ text: z.string().max(40), done: z.boolean() })).min(3).max(5), buttons: z.array(z.string().max(12)).max(2).default([]) }).optional(),
      sign: z.object({ from: z.string().max(10), to: z.string().max(10), note: z.string().max(24) }).optional(),
      photo: z.object({ src: z.string().startsWith('/images/'), tag: z.string().max(24) }).optional(),
      // A public-domain or own artwork, already cropped to about 4:5, shown as a tilted print.
      poster: z.object({ src: z.string().startsWith('/images/'), credit: z.string().min(1).max(48) }).optional(),
      // Where each text comes from: sentences copied from the article, for the reviewer.
      sources: z.array(z.string().min(1)).min(1),
    })
    .refine((c) => c[c.layout] !== undefined, { message: 'The block named by layout is missing.', path: ['layout'] }),
});

export const collections = { articles, covers };
