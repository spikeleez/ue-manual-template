import { getCollection, type CollectionEntry } from 'astro:content';
import { siteConfig } from '@config/site.config';

export type DocEntry = CollectionEntry<'docs'>;

export interface SidebarItem {
  id: string;
  slug: string;
  title: string;
  badge?: string;
  order: number;
}

export interface SidebarGroup {
  id: string;
  label: string;
  order: number;
  items: SidebarItem[];
}

export function docHref(docId: string): string {
  const clean = docId.replace(/\/index$/, '').replace(/^index$/, '');
  return clean ? `/docs/${clean}` : '/docs';
}

export async function getPublishedDocs(): Promise<DocEntry[]> {
  const entries = await getCollection('docs', ({ data }) => !data.draft);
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

export async function getDocsNavigation(): Promise<{
  groups: SidebarGroup[];
  flat: SidebarItem[];
}> {
  const docs = await getPublishedDocs();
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

export async function getPrevNextDocs(currentId: string): Promise<{
  prev: SidebarItem | null;
  next: SidebarItem | null;
}> {
  const { flat } = await getDocsNavigation();
  const index = flat.findIndex((item) => item.id === currentId);
  if (index === -1) return { prev: null, next: null };

  return {
    prev: index > 0 ? flat[index - 1] : null,
    next: index < flat.length - 1 ? flat[index + 1] : null,
  };
}
