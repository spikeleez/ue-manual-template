import { getCollection, type CollectionEntry } from 'astro:content';
import { siteConfig, type ManualProjectConfig } from '@config/site';

export type DocEntry = CollectionEntry<'docs'>;

export interface SidebarItem {
  id: string;
  slug: string;
  title: string;
  badge?: string;
  order: number;
  manual: string;
  description: string;
}

export interface SidebarGroup {
  id: string;
  label: string;
  order: number;
  items: SidebarItem[];
}

/** Route slug of a doc (`guides/index` -> `guides`). A root `index` keeps its own page. */
export function docSlug(docId: string): string {
  return docId.replace(/\/index$/, '');
}

export function docHref(docId: string): string {
  return `/docs/${docSlug(docId)}`;
}

/**
 * Manual a doc belongs to. Docs without `manual`, or pointing to an id that is no
 * longer registered, fall back to the first manual instead of vanishing.
 */
export function getDocManualId(doc: DocEntry): string {
  const { manual } = doc.data;
  if (manual && siteConfig.manuals.some((m) => m.id === manual)) return manual;
  return siteConfig.manuals[0]?.id ?? 'main';
}

/** Path of the source file relative to the `docs` folder, extension included. */
export function docSourcePath(doc: DocEntry): string {
  const filePath = doc.filePath?.replaceAll('\\', '/');
  return filePath?.split('content/docs/')[1] ?? `${doc.id}.mdx`;
}

export function getEditUrl(doc: DocEntry): string | undefined {
  const base = siteConfig.engine.editDocsBaseUrl?.replace(/\/+$/, '');
  return base ? `${base}/${docSourcePath(doc)}` : undefined;
}

/** Frontmatter dates are UTC midnights: formatting in local time can shift them a day back. */
export function formatDate(date: Date): string {
  return date.toLocaleDateString(siteConfig.site.lang, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function getManualConfig(manualId?: string): ManualProjectConfig | undefined {
  if (!siteConfig.manuals.length) return undefined;
  if (!manualId) return siteConfig.manuals[0];
  return siteConfig.manuals.find((m) => m.id === manualId) || siteConfig.manuals[0];
}

export async function getPublishedDocs(manualId?: string): Promise<DocEntry[]> {
  const entries = await getCollection('docs', (doc) => {
    if (doc.data.draft) return false;
    return manualId ? getDocManualId(doc) === manualId : true;
  });

  return entries.sort((a, b) => {
    const orderDiff = a.data.order - b.data.order;
    if (orderDiff !== 0) return orderDiff;
    return a.data.title.localeCompare(b.data.title);
  });
}

function formatSectionLabel(sectionId: string): string {
  return sectionId
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export async function getDocsNavigation(manualId?: string): Promise<{
  groups: SidebarGroup[];
  flat: SidebarItem[];
}> {
  const docs = await getPublishedDocs(manualId);
  const configuredSections = new Map(
    siteConfig.sidebarSections.map((section) => [section.id, section])
  );

  const grouped = new Map<string, SidebarGroup>();

  for (const doc of docs) {
    const sectionId = doc.data.section;
    const configured = configuredSections.get(sectionId);
    let group = grouped.get(sectionId);

    if (!group) {
      group = {
        id: sectionId,
        label: doc.data.sectionLabel || configured?.label || formatSectionLabel(sectionId),
        order: configured?.order ?? 999,
        items: [],
      };
      grouped.set(sectionId, group);
    }

    group.items.push({
      id: doc.id,
      slug: docHref(doc.id),
      title: doc.data.title,
      badge: doc.data.badge,
      order: doc.data.order,
      manual: getDocManualId(doc),
      description: doc.data.description,
    });
  }

  const groups = Array.from(grouped.values())
    .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label))
    .map((group) => ({
      ...group,
      items: group.items.sort(
        (a, b) => a.order - b.order || a.title.localeCompare(b.title)
      ),
    }));

  const flat = groups.flatMap((group) => group.items);
  return { groups, flat };
}

/** Page that opens a manual: the configured one, or the first in its sidebar. */
export async function getManualHref(manual: ManualProjectConfig): Promise<string> {
  if (manual.entryHref) return manual.entryHref;
  return (await getDocsNavigation(manual.id)).flat[0]?.slug ?? '/docs';
}

/** Number of published pages per manual id. */
export async function getDocCounts(): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const doc of await getPublishedDocs()) {
    const id = getDocManualId(doc);
    counts[id] = (counts[id] ?? 0) + 1;
  }
  return counts;
}

export async function getPrevNextDocs(
  currentId: string,
  manualId?: string
): Promise<{
  prev: SidebarItem | null;
  next: SidebarItem | null;
}> {
  const { flat } = await getDocsNavigation(manualId);
  const index = flat.findIndex((item) => item.id === currentId);
  if (index === -1) return { prev: null, next: null };

  return {
    prev: index > 0 ? flat[index - 1] : null,
    next: index < flat.length - 1 ? flat[index + 1] : null,
  };
}
