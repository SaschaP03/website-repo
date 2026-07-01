import { defineCollection, z } from 'astro:content';

// Diese Collection wird von Decap CMS unter /admin bearbeitet.
// Jede Datei in src/content/news/*.md entspricht einem News-Eintrag.
const news = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.date(),
    image: z.string().optional(),
    summary: z.string().optional(),
  }),
});

export const collections = { news };
