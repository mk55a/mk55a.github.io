import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Featured projects. One Markdown file each: the frontmatter fills the card on /games,
// the body is the case study at /games/<file name>.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    order: z.number(),
    status: z.string(),
    // Percent done, for a project still being made.
    progress: z.number().min(0).max(100).optional(),
    engine: z.string(),
    platforms: z.array(z.string()),
    tags: z.array(z.string()),
    highlights: z.array(z.string()).max(4),
    cover: z.string(),
    coverAlt: z.string(),
    video: z.string().optional(),
    // Clip that plays when the /games card is hovered. Falls back to `video`.
    clip: z.string().optional(),
    links: z.array(
      z.object({
        label: z.string(),
        url: z.string().url(),
        kind: z.enum(['play', 'source', 'other']).default('other'),
        // Shown with a padlock and no link: not public yet.
        locked: z.boolean().default(false),
      }),
    ),
    // A build that can run inside the case study page, loaded only when the visitor asks for it.
    playable: z
      .object({
        url: z.string().url(),
        label: z.string(),
        orientation: z.enum(['portrait', 'landscape']),
      })
      .optional(),
  }),
});

// Devlog posts. `draft: true` posts show while developing, never in the built site.
const devlog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/devlog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    project: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

// Films and writing for /films. One Markdown file each; the body is not used.
// kind 'film' goes in the filmography (the lowest order is screened at the top);
// kind 'writing' goes in the writing list. `draft: true` entries show only while developing.
const films = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/films' }),
  schema: z.object({
    title: z.string(),
    kind: z.enum(['film', 'writing']),
    form: z.string(),
    year: z.union([z.number(), z.string()]).optional(),
    // Set when the video is a trailer, not the whole film.
    trailer: z.boolean().default(false),
    order: z.number(),
    roles: z.array(z.string()).default([]),
    runtime: z.string().optional(),
    logline: z.string().optional(),
    status: z.string().optional(),
    still: z.string().optional(),
    stillAlt: z.string().optional(),
    video: z.object({ provider: z.enum(['youtube', 'vimeo']), id: z.string() }).optional(),
    link: z.object({ label: z.string(), url: z.string() }).optional(),
    notes: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, devlog, films };
