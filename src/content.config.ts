import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { COVERS } from './scripts/covers.js';

const blog = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()),
    readingTime: z.number(),
    cover: z.enum(Object.keys(COVERS) as [string, ...string[]]),
    coverAlt: z.string(),
    note: z.string().optional(),
  }),
});

export const collections = { blog };
