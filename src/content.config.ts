import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(['ai-saas', 'automation', 'troubleshooting']),
    tags: z.array(z.string()).default([]),
    author: z.string().default('Vikara'),
    featuredImage: z.string().optional(),
    featuredImageAlt: z.string().optional(),
    imageSource: z.string().optional(),
    draft: z.boolean().default(false),
    sources: z.array(z.string()).default([]),
    affiliateDisclosure: z.boolean().default(false),
  }),
});

const translations = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/translations',
    // Translation frontmatter slugs are shared across locales; IDs must retain the locale path.
    generateId: ({ entry }) => entry.replace(/\\.(md|mdx)$/i, ''),
  }),
  schema: z.object({
    sourceArticleId: z.string().min(1),
    locale: z.enum(['es', 'pt-BR', 'fr', 'de', 'ja']),
    slug: z.string().min(1).regex(/^[^/]+$/),
    title: z.string(),
    description: z.string(),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(['ai-saas', 'automation', 'troubleshooting']),
    tags: z.array(z.string()).default([]),
    author: z.string().default('Vikara'),
    featuredImage: z.string().optional(),
    featuredImageAlt: z.string().optional(),
    draft: z.boolean().default(true),
    qaStatus: z.enum(['pending', 'approved', 'rejected']).default('pending'),
    sources: z.array(z.string()).default([]),
    affiliateDisclosure: z.boolean().default(false),
  }),
});

export const collections = { articles, translations };
