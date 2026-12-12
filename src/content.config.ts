import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { categoryList } from './data/categories';
import { seriesList } from './data/series';

const blog = defineCollection({
  // Load Markdown and MDX files in the `src/content/blog/` directory.
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  // Type-check frontmatter using a schema
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      // Transform string to Date object
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      heroImage: image().optional(),
      heroImageAlt: z.string().optional(),
      lang: z.enum(['ko', 'en']).optional(),
      tags: z.array(z.string()).default([]),
      category: z.enum(categoryList.map(({ slug }) => slug)).default('thought'),
      series: z.enum(seriesList.map(({ slug }) => slug)).optional(),
      seriesOrder: z.number().int().positive().optional(),
      recordType: z
        .enum(['debug-log', 'experiment', 'system-note', 'essay', 'project-log', 'observation'])
        .optional(),
      status: z.enum(['seed', 'growing', 'stable']).optional(),
      problem: z.string().optional(),
      lesson: z.string().optional(),
    }),
});

export const collections = { blog };
