import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const joans = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/data/joans',
  }),
  schema: z.object({
    name: z.string(),
    dates: z.string(),
    category: z.enum([
      'rulers-warriors',
      'literature',
      'film-tv-theater',
      'music',
      'science-medicine',
      'art',
      'sports',
      'activism',
      'miscellaneous',
      'fictional',
    ]),
    categoryLabel: z.string(),
    tags: z.array(z.string()),
    significance: z.enum(['major', 'notable', 'standard']),
    wikipedia: z.string().optional(),
    fictional: z.boolean().default(false),
  }),
});

export const collections = { joans };
