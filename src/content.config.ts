import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Every Markdown file in src/content/blog/ becomes a post.
// Files starting with "_" are ignored (handy for templates).
const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      excerpt: z.string(),
      date: z.coerce.date(),
      topic: z.enum([
        'Developer tools',
        'Design & frontend',
        'AI engineering',
        'Life & learning',
      ]),
      featured: z.boolean().default(false),
      // Drafts show up in `npm run dev` but are left out of the published site.
      draft: z.boolean().default(false),
      playground: z.boolean().default(false),
      videoId: z
        .string()
        .regex(/^[A-Za-z0-9_-]{11}$/)
        .optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      coverCredit: z.string().optional(),
    }),
});

export const collections = { blog };
