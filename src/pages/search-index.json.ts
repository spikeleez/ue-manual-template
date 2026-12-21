import type { APIRoute } from 'astro';
import { siteConfig } from '@config/site.config';
import { docHref, getDocManualId, getPublishedDocs } from '@utils/docs';
import { withBase } from '@utils/url';

const sectionLabels = new Map(siteConfig.sidebarSections.map(({ id, label }) => [id, label]));

/**
 * MDX to searchable text. Component props are kept on purpose: CVar names, pin
 * names and FAQ answers live inside them.
 */
function toPlainText(body: string): string {
  return body
    .replace(/^import .*$/gm, ' ')
    .replace(/^```.*$/gm, ' ')
    .replace(/<\/?[A-Za-z][\w.]*|\/?>/g, ' ')
    .replace(/\b(?:client:\w+|style="[^"]*"|class="[^"]*")/g, ' ')
    .replace(/\b\w+:\s*(?=['"\d])|\b\w+=(?=["{])|(?<=['"]),/g, ' ')
    .replace(/[#*_`{}[\]()|'"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 6000);
}

/**
 * Static JSON index: search suggestions in production, full search during
 * `npm run dev` (Pagefind only exists after `npm run build`).
 */
export const GET: APIRoute = async () => {
  const docs = await getPublishedDocs();
  const payload = docs.map((doc) => ({
    url: withBase(docHref(doc.id)),
    title: doc.data.title,
    description: doc.data.description,
    section: doc.data.sectionLabel ?? sectionLabels.get(doc.data.section) ?? doc.data.section,
    manual: getDocManualId(doc),
    body: toPlainText(doc.body ?? ''),
  }));

  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
