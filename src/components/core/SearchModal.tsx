import { useCallback, useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { useSmoothHeight } from '@components/ui/useSmoothHeight';

interface SearchResult {
  url: string;
  title: string;
  /** Safe HTML: Pagefind escapes excerpts and only adds <mark> */
  excerpt: string;
  meta?: string;
}

interface IndexEntry {
  url: string;
  title: string;
  description: string;
  section: string;
  manual?: string;
  body: string;
}

interface PagefindSubResult {
  title: string;
  url: string;
  excerpt: string;
}

interface Pagefind {
  init?: () => Promise<void>;
  search: (
    query: string,
    options?: { filters?: Record<string, string> }
  ) => Promise<{
    results: Array<{
      data: () => Promise<{
        url: string;
        excerpt: string;
        meta: { title?: string; section?: string };
        sub_results?: PagefindSubResult[];
      }>;
    }>;
  }>;
}

interface SearchModalProps {
  /** Site base path with a trailing slash */
  basePath: string;
  scopes: Array<{ id: string; name: string }>;
  /** Manual being read: preselected as the search scope */
  activeScope?: string;
}

const ALL = '';
const MAX_RESULTS = 8;

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Snippet around the first matching term, used when Pagefind is not available. */
function buildExcerpt(entry: IndexEntry, terms: string[]): string {
  const at = entry.body.toLowerCase().indexOf(terms[0]);
  const start = Math.max(0, at - 50);
  const text = at === -1 ? entry.description : entry.body.slice(start, at + 130);
  const pattern = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi');
  const html = text
    .split(pattern)
    .map((part, idx) => (idx % 2 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
    .join('');
  return at > 50 ? `…${html}` : html;
}

function toSuggestion(entry: IndexEntry): SearchResult {
  return {
    url: entry.url,
    title: entry.title,
    excerpt: escapeHtml(entry.description),
    meta: entry.section,
  };
}

/**
 * Static search palette. Production uses the Pagefind index written by
 * `npm run build`; `npm run dev` falls back to `/search-index.json`, which also
 * provides the suggestions shown before typing.
 */
export default function SearchModal({ basePath, scopes, activeScope }: SearchModalProps) {
  const hasScopes = scopes.length > 1;
  const [scope, setScope] = useState(hasScopes ? (activeScope ?? ALL) : ALL);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selected, setSelected] = useState(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [open, setOpen] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const pagefindRef = useRef<Promise<Pagefind | null> | null>(null);
  const resetRef = useRef(0);
  const scopeRef = useRef(scope);
  scopeRef.current = scope;
  const indexRef = useRef<Promise<IndexEntry[]> | null>(null);

  const getPagefind = useCallback(() => {
    pagefindRef.current ??= (async () => {
      if (import.meta.env.DEV) return null;
      try {
        const url = `${basePath}pagefind/pagefind.js`;
        const pagefind = (await import(/* @vite-ignore */ url)) as Pagefind;
        await pagefind.init?.();
        return pagefind;
      } catch {
        return null; // `astro build` ran without the Pagefind step
      }
    })();
    return pagefindRef.current;
  }, [basePath]);

  const getIndex = useCallback(() => {
    indexRef.current ??= fetch(`${basePath}search-index.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<IndexEntry[]>;
      })
      .catch((error: unknown) => {
        indexRef.current = null; // allow a retry on the next keystroke
        throw error;
      });
    return indexRef.current;
  }, [basePath]);

  useEffect(() => {
    const show = () => {
      const dialog = dialogRef.current;
      if (!dialog || dialog.open) return;
      // Close the drawer first so focus returns to the page, not to a hidden button
      document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((el) => el.close());
      // Opened again while it was closing: carry on with the same search
      window.clearTimeout(resetRef.current);
      dialog.showModal();
      setOpen(true);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (dialogRef.current?.open) dialogRef.current.close();
        else show();
      }
    };
    // Suggestions are ready before the dialog opens
    const prepare = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('[data-open-search]')) {
        document.removeEventListener('pointerover', prepare);
        getIndex()
          .then((entries) => {
            if (dialogRef.current?.open) return;
            setResults(entries.filter((e) => !scopeRef.current || e.manual === scopeRef.current).slice(0, 6).map(toSuggestion));
          })
          .catch(() => {});
      }
    };
    document.addEventListener('pointerover', prepare, { passive: true });
    window.addEventListener('ue-kit:open-search', show);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerover', prepare);
      window.removeEventListener('ue-kit:open-search', show);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [getIndex]);

  useEffect(() => {
    if (!open) return;
    let stale = false;

    const run = async (): Promise<SearchResult[]> => {
      const term = query.trim();
      const inScope = (entry: IndexEntry) => !scope || entry.manual === scope;

      if (!term) {
        return (await getIndex())
          .filter(inScope)
          .slice(0, 6)
          .map(toSuggestion);
      }

      const pagefind = await getPagefind();
      if (pagefind) {
        const found = await pagefind.search(term, scope ? { filters: { manual: scope } } : undefined);
        const pages = await Promise.all(found.results.slice(0, MAX_RESULTS).map((r) => r.data()));
        return pages.map((page) => {
          const title = page.meta.title ?? page.url;
          // Jump straight to the matching section when it is not the page intro
          const sub = page.sub_results?.[0];
          const deep = sub && sub.title !== title && sub.url.includes('#') ? sub : null;
          return {
            url: deep?.url ?? page.url,
            title: deep ? `${title} › ${deep.title}` : title,
            excerpt: deep?.excerpt ?? page.excerpt,
            meta: page.meta.section,
          };
        });
      }

      const terms = term.toLowerCase().split(/\s+/);
      return (await getIndex())
        .filter(inScope)
        .map((entry) => {
          const title = entry.title.toLowerCase();
          const text = `${title} ${entry.description} ${entry.section} ${entry.body}`.toLowerCase();
          const matches = terms.every((t) => text.includes(t));
          return { entry, score: matches ? 1 + terms.filter((t) => title.includes(t)).length * 5 : 0 };
        })
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_RESULTS)
        .map(({ entry }) => ({
          url: entry.url,
          title: entry.title,
          excerpt: buildExcerpt(entry, terms),
          meta: entry.section,
        }));
    };

    setStatus('loading');
    const timer = window.setTimeout(
      () => {
        run()
          .then((next) => {
            if (stale) return;
            setResults(next);
            setSelected(0);
            setStatus('ready');
          })
          .catch(() => {
            if (stale) return;
            setResults([]);
            setStatus('error');
          });
      },
      query ? 90 : 0
    );
    return () => {
      stale = true;
      window.clearTimeout(timer);
    };
  }, [open, query, scope, getIndex, getPagefind]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  useEffect(() => {
    dialogRef.current
      ?.querySelector('.search-scopes [aria-pressed="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [scope]);

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      // Chrome uses the first Esc to clear a search input, leaving the dialog open
      event.preventDefault();
      dialogRef.current?.close();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length === 0) return;
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      setSelected((selected + delta + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      listRef.current?.querySelector<HTMLAnchorElement>('[aria-selected="true"] a')?.click();
    } else if (event.key === 'Tab' && !event.shiftKey && hasScopes) {
      event.preventDefault();
      const ids = [ALL, ...scopes.map((s) => s.id)];
      setScope(ids[(ids.indexOf(scope) + 1) % ids.length]);
    }
  };

  useSmoothHeight(dialogRef, `${status === 'error'} ${results.map((item) => item.url).join()}`);

  const term = query.trim();
  const scopeName = scopes.find((s) => s.id === scope)?.name;

  return (
    <dialog
      ref={dialogRef}
      className="search"
      aria-label="Search documentation"
      data-lenis-prevent
      data-pagefind-ignore
      onClose={() => {
        setOpen(false);
        // Only once it is out of sight: changing the list earlier shows while it fades
        resetRef.current = window.setTimeout(() => setQuery(''), 450);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      <div className="search-field">
        <Search size={17} aria-hidden="true" />
        <input
          type="search"
          autoFocus
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls="search-results"
          aria-activedescendant={results.length > 0 ? `search-result-${selected}` : undefined}
          aria-label="Search documentation"
          placeholder="Search docs, CVars, nodes…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onInputKeyDown}
          autoComplete="off"
          spellCheck={false}
        />
        <button type="button" className="kbd" aria-label="Close search" onClick={() => dialogRef.current?.close()}>
          ESC
        </button>
      </div>

      {hasScopes && (
        <div className="search-scopes" role="group" aria-label="Search in">
          {[{ id: ALL, name: 'All manuals' }, ...scopes].map((item) => (
            <button
              key={item.id}
              type="button"
              className="pill"
              aria-pressed={scope === item.id}
              onClick={() => setScope(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>
      )}

      <div className="search-results">
        {!term && results.length > 0 && <p className="search-heading">Suggested pages</p>}
        <ul ref={listRef} id="search-results" role="listbox" aria-label="Results">
          {results.map((item, idx) => (
            <li
              key={`${item.url}-${idx}`}
              id={`search-result-${idx}`}
              role="option"
              aria-selected={idx === selected}
              onMouseMove={() => setSelected(idx)}
            >
              <a href={item.url} tabIndex={-1} onClick={() => dialogRef.current?.close()}>
                <strong>{item.title}</strong>
                {item.meta && <small>{item.meta}</small>}
                {item.excerpt && <p dangerouslySetInnerHTML={{ __html: item.excerpt }} />}
              </a>
            </li>
          ))}
        </ul>
        <div role="status">
          {status === 'error' && (
            <p className="search-empty">The search index could not be loaded. Check your connection and try again.</p>
          )}
          {status === 'ready' && !term && results.length === 0 && (
            <p className="search-empty">There are no pages to search yet.</p>
          )}
          {status === 'ready' && term && results.length === 0 && (
            <p className="search-empty">
              Nothing found for “{term}”{scopeName ? ` in ${scopeName}` : ''}.
              {scope && (
                <>
                  {' '}
                  <button type="button" className="copy-btn" onClick={() => setScope(ALL)}>
                    Search all manuals
                  </button>
                </>
              )}
            </p>
          )}
        </div>
      </div>

      <div className="search-foot">
        <span>
          <kbd className="kbd">↑</kbd> <kbd className="kbd">↓</kbd> Navigate
        </span>
        <span>
          <kbd className="kbd">↵</kbd> Open
        </span>
        {hasScopes && (
          <span>
            <kbd className="kbd">Tab</kbd> Switch manual
          </span>
        )}
        <span>Offline index</span>
      </div>
    </dialog>
  );
}
