import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { contentRoot } from './config/mode';

/**
 * Documentation Content Collection (`src/content/docs/**\/*.{md,mdx}`)
 * Add any Markdown or MDX file inside `src/content/docs/` and it automatically
 * becomes a routed page, enters the sidebar, builds a Table of Contents, and is
 * indexed by Pagefind for instant offline search.
 */
const docs = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: `./${contentRoot}/docs` }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Manual ID from `siteConfig.manuals`. Omitted or unknown ids use the first manual. */
    manual: z.string().optional(),
    /** Section ID matching `siteConfig.sidebarSections` (or any custom ID) */
    section: z.string().default('getting-started'),
    /** Optional custom section display label when using ad-hoc section IDs */
    sectionLabel: z.string().optional(),
    /** Sort order within the section */
    order: z.number().default(100),
    /** Optional badge displayed in the sidebar & header (e.g. "UE 5.5", "C++", "Beta") */
    badge: z.string().optional(),
    /** Optional engine compatibility tags for the page header */
    engineVersions: z.array(z.string()).optional(),
    /** Hide Table of Contents on a specific page */
    hideToc: z.boolean().default(false),
    /** Turn spatial motion off on a specific page */
    still: z.boolean().default(false),
    /** Exclude drafts from navigation and production output */
    draft: z.boolean().default(false),
    /** Last updated ISO date string or Date */
    updatedAt: z.coerce.date().optional(),
  }),
});

/**
 * Changelog / Release Notes Collection (`src/content/changelog/**\/*.{md,mdx}`)
 * Publish Unreal Engine / Unity plugin version updates cleanly.
 */
const changelog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: `./${contentRoot}/changelog` }),
  schema: z.object({
    version: z.string(),
    title: z.string(),
    date: z.coerce.date(),
    engineVersions: z.array(z.string()).default([]),
    tag: z.enum(['release', 'feature', 'fix', 'breaking']).default('release'),
    summary: z.string(),
    /** Itemized changes, rendered as labelled rows. Longer notes go in the body. */
    changes: z
      .array(
        z.object({
          type: z.enum(['added', 'changed', 'fixed', 'removed']),
          /** Plain text; wrap identifiers in `backticks` */
          text: z.string(),
        })
      )
      .default([]),
  }),
});

export const collections = { docs, changelog };
