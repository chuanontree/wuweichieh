import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const works = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/works' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      titleEn: z.string().optional(),
      year: z.string(),
      sort: z.number(),
      category: z.enum(['installation', 'sculpture', 'painting', 'video', 'collaboration', 'identity']),
      type: z.string(),
      size: z.string().optional(),
      materials: z.string().optional(),
      status: z.string().optional(),
      credits: z.string().optional(),
      featured: z.number().optional(),
      youtube: z.string().optional(),
      cover: image().optional(),
      hero: image().optional(),
      coverAlt: z.string().optional(),
      coverNote: z.string().optional(),
      awards: z.array(z.string()).default([]),
      exhibitions: z.array(z.string()).default([]),
      links: z.array(z.object({ label: z.string(), url: z.string().regex(/^(https:\/\/|\/wuweichieh\/)/) })).default([]),
      galleryCols: z.number().optional(),
      gallery: z.array(z.object({ src: image(), alt: z.string(), note: z.string().optional() })).default([]),
      mechanism: z
        .object({ text: z.string(), image: image().optional(), alt: z.string().optional(), note: z.string().optional() })
        .optional(),
      development: z
        .array(z.object({ year: z.string(), title: z.string(), text: z.string().optional(), image: image().optional(), alt: z.string().optional() }))
        .default([]),
      ar: z.string().optional(),
      arLight: z.boolean().optional(),
      xray: z.object({ model: z.string(), yaw: z.number().default(0), pitch: z.number().default(0) }).optional(),
    }),
});

export const collections = { works };
