import type { APIRoute } from 'astro';
import { getPublishedDocs, docHref } from '@utils/docs';
import { withBase } from '@utils/url';

/**
 * Generates a lightweight static JSON index used as a fallback during `npm run dev`
 * before Pagefind indexes the production `dist/` directory.
 */
export const GET: APIRoute = async () => {
  const docs = await getPublishedDocs();
  const payload = docs.map((doc) => ({
    url: withBase(docHref(doc.id)),
    title: doc.data.title,
    description: doc.data.description,
    section: doc.data.section,
    body: (doc.body || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[#*_`>\[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1200),
  }));

  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
