import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const link = z
  .string()
  .trim()
  .refine((value) => {
    if (/[\\\s]/.test(value)) return false;
    if (/^\/(?!\/)/.test(value)) return true;
    try {
      return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }, 'Use an absolute HTTP(S) URL or a site path starting with /');

const publication = {
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
  order: z.number().default(99),
};
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string().optional(),
    description: z.string(),
    descriptionEn: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.string(),
    categoryEn: z.string().optional(),
    series: z.string().optional(),
    seriesEn: z.string().optional(),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    ...publication,
    legacy: z.string().optional(),
  }),
});

const projectSchema = z.object({
  title: z.string(),
  titleEn: z.string().optional(),
  summary: z.string(),
  summaryEn: z.string().optional(),
  stack: z.array(z.string()).default([]),
  ...publication,
  cover: z.union([z.enum(['engine', 'gis', 'map', 'data']), link]).default('engine'),
  url: link.optional(),
  github: link.optional(),
  category: z.string().optional(),
});

const apps = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/apps' }),
  schema: z
    .object({
      ...publication,
      title: z.string().trim().min(1),
      titleEn: z.string().optional(),
      description: z.string().trim().min(1),
      descriptionEn: z.string().optional(),
      category: z.string().default('App'),
      categoryEn: z.string().optional(),
      tags: z.array(z.string()).default([]),
      cover: link.default('/studio/glass.webp'),
      url: link.optional(),
      urlEn: link.optional(),
      github: link.optional(),
      shader: z
        .string()
        .regex(/^[a-z0-9][a-z0-9-]*\.frag$/)
        .optional(),
      status: z.enum(['stable', 'beta', 'experimental']).default('stable'),
    })
    .strict()
    .refine((data) => Boolean(data.url) !== Boolean(data.shader), 'Supply either url or shader'),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: projectSchema,
});

const projectsEn = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects-en' }),
  schema: projectSchema,
});

export const collections = { blog, projects, projectsEn, apps };
