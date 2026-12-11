import { defineCollection, reference } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';
import {
  isOrderedPeriod,
  landmarkSchema,
  localized,
  localizedList,
  yearMonth,
} from './content/schemas';

const profile = defineCollection({
  loader: file('src/content/profile.json'),
  schema: z.object({
    name: z.string(),
    role: localized,
    location: localized,
    headline: localized,
    bio: localizedList,
    stats: z.array(z.object({ value: z.string(), label: localized })).min(1),
    email: z.email(),
    phone: z.string().optional(),
    cv: z.string().startsWith('/'),
    socials: z.array(
      z.object({
        label: z.string(),
        url: z.url(),
        icon: z.enum(['linkedin', 'github', 'credly', 'instagram']),
      })
    ),
  }),
});

const projects = defineCollection({
  loader: file('src/content/projects.json'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number().int(),
      featured: z.boolean().default(false),
      landmark: landmarkSchema,
      image: image(),
      period: z.string().optional(),
      role: localized.optional(),
      summary: localized,
      challenge: localized.optional(),
      solution: localized.optional(),
      outcomes: localizedList.optional(),
      award: localized.optional(),
      tags: z.array(z.string()).default([]),
      links: z.object({ demo: z.url().optional(), github: z.url().optional() }).default({}),
    }),
});

const experience = defineCollection({
  loader: file('src/content/experience.json'),
  schema: z
    .object({
      company: z.string(),
      role: localized,
      location: z.string().optional(),
      start: yearMonth,
      end: yearMonth.nullable(),
      highlights: localizedList,
      project: reference('projects').optional(),
    })
    .refine((d) => isOrderedPeriod(d.start, d.end), { message: 'end must not precede start' }),
});

const skills = defineCollection({
  loader: file('src/content/skills.json'),
  schema: z.object({
    order: z.number().int(),
    title: localized,
    items: z.array(
      z.object({ name: z.string(), level: z.enum(['basic', 'intermediate', 'experienced']) })
    ),
  }),
});

const credentials = defineCollection({
  loader: file('src/content/credentials.json'),
  schema: z
    .object({
      kind: z.enum(['award', 'certification', 'education']),
      name: localized,
      issuer: z.string(),
      issued: yearMonth,
      until: yearMonth.optional(),
      inProgress: z.boolean().default(false),
      url: z.url().optional(),
    })
    .refine((d) => isOrderedPeriod(d.issued, d.until), {
      message: 'until must not precede issued',
    }),
});

const openSource = defineCollection({
  loader: file('src/content/open-source.json'),
  schema: z.object({
    repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/, 'Expected owner/name'),
    url: z.url(),
    role: z.enum(['author', 'contributor']),
    language: z.string(),
    order: z.number().int(),
    summary: localized,
    contributions: z
      .array(
        z.object({
          status: z.enum(['merged', 'proposed', 'reported']),
          title: z.string(),
          url: z.url(),
          note: localized.optional(),
        })
      )
      .default([]),
  }),
});

export const collections = { profile, projects, experience, skills, credentials, openSource };
