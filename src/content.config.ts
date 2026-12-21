import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Documentation Content Collection (`src/content/docs/**\/*.{md,mdx}`)
 * Add any Markdown or MDX file inside `src/content/docs/` and it automatically
 * becomes a routed page, enters the sidebar, builds a Table of Contents, and is
 * indexed by Pagefind for instant offline search.
 */
const docs = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Manual / plugin ID matching an entry in `siteConfig.manuals` (defaults to first manual) */
    manual: z.string().default('kit'),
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
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/changelog' }),
  schema: z.object({
    version: z.string(),
    title: z.string(),
    date: z.coerce.date(),
    engineVersions: z.array(z.string()).default([]),
    tag: z.enum(['release', 'feature', 'fix', 'breaking']).default('release'),
    summary: z.string(),
  }),
});

export const collections = { docs, changelog };
