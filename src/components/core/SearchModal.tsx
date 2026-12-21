import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, X, CornerDownLeft, FileText } from 'lucide-react';

interface SearchResult {
  url: string;
  title: string;
  excerpt: string;
  section?: string;
}

interface FallbackEntry {
  url: string;
  title: string;
  description: string;
  section: string;
  body: string;
}

interface SearchModalProps {
  basePath: string;
}

interface PagefindInstance {
  init?: () => Promise<void>;
  search: (query: string) => Promise<{
    results: Array<{
      data: () => Promise<{
        url: string;
        meta?: { title?: string };
        excerpt?: string;
      }>;
    }>;
  }>;
}

function joinBase(basePath: string, path: string): string {
  const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Zero-backend static documentation search.
 * - Production builds: uses Pagefind (`/pagefind/pagefind.js`) for sub-millisecond full-text search.
 * - Dev server fallback: automatically queries `/search-index.json` so search works during `npm run dev`.
 */
export default function SearchModal({ basePath }: SearchModalProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const pagefindRef = useRef<PagefindInstance | null | 'unavailable'>(null);
  const fallbackRef = useRef<FallbackEntry[] | null>(null);

  const openModal = useCallback(() => {
    setOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setOpen(false);
    setQuery('');
    setResults([]);
    setSelectedIndex(0);
  }, []);

  // Global keyboard shortcuts (Cmd/Ctrl+K and Escape) + custom trigger event
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    const onOpenEvent = () => openModal();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('ue-kit:open-search', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('ue-kit:open-search', onOpenEvent);
    };
  }, [openModal]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const loadEngine = useCallback(async () => {
    if (pagefindRef.current === null) {
      try {
        const pfUrl = joinBase(basePath, '/pagefind/pagefind.js');
        const pf = (await import(/* @vite-ignore */ pfUrl)) as PagefindInstance;
        if (pf.init) await pf.init();
        pagefindRef.current = pf;
      } catch {
        pagefindRef.current = 'unavailable';
      }
    }

    if (pagefindRef.current === 'unavailable' && fallbackRef.current === null) {
      try {
        const res = await fetch(joinBase(basePath, '/search-index.json'));
        if (res.ok) {
          fallbackRef.current = (await res.json()) as FallbackEntry[];
        } else {
          fallbackRef.current = [];
        }
      } catch {
        fallbackRef.current = [];
      }
    }
  }, [basePath]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const runSearch = async () => {
      const trimmed = query.trim();
      setLoading(true);
      await loadEngine();
      if (cancelled) return;

      if (!trimmed) {
        if (fallbackRef.current) {
          setResults(
            fallbackRef.current.slice(0, 6).map((item) => ({
              url: item.url,
              title: item.title,
              excerpt: escapeHtml(item.description),
              section: item.section,
            }))
          );
        } else {
          setResults([]);
        }
        setLoading(false);
        return;
      }

      if (pagefindRef.current && pagefindRef.current !== 'unavailable') {
        const search = await pagefindRef.current.search(trimmed);
        const top = await Promise.all(search.results.slice(0, 8).map((r) => r.data()));
        if (!cancelled) {
          setResults(
            top.map((item) => ({
              url: item.url,
              title: item.meta?.title || item.url,
              excerpt: item.excerpt || '',
            }))
          );
          setSelectedIndex(0);
          setLoading(false);
        }
        return;
      }

      const terms = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
      const entries = fallbackRef.current || [];
      const matched = entries
        .filter((entry) => {
          const haystack = `${entry.title} ${entry.description} ${entry.section} ${entry.body}`.toLowerCase();
          return terms.every((term) => haystack.includes(term));
        })
        .slice(0, 8)
        .map((entry) => ({
          url: entry.url,
          title: entry.title,
          excerpt: escapeHtml(entry.description),
          section: entry.section,
        }));

      if (!cancelled) {
        setResults(matched);
        setSelectedIndex(0);
        setLoading(false);
      }
    };

    const timer = window.setTimeout(runSearch, 110);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, query, loadEngine]);

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex((prev) =>
        results.length ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (event.key === 'Enter' && results[selectedIndex]) {
      window.location.href = results[selectedIndex].url;
      closeModal();
    }
  };

  if (!open) return null;

  return (
    <div
      className="search-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Search documentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="search-dialog">
        <div className="search-input-row">
          <Search size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            id="docs-search-input"
            type="search"
            className="search-input"
            placeholder="Search docs, components, Unreal Engine guides..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            autoComplete="off"
          />
          <button
            type="button"
            className="icon-btn"
            aria-label="Close search"
            onClick={closeModal}
          >
            <X size={16} />
          </button>
        </div>

        <div className="search-results">
          {loading ? (
            <div className="search-empty">Searching documentation...</div>
          ) : results.length > 0 ? (
            results.map((item, idx) => (
              <a
                key={`${item.url}-${idx}`}
                href={item.url}
                className="search-result-item"
                data-selected={idx === selectedIndex}
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={closeModal}
              >
                <div className="search-result-title">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                    <FileText size={14} style={{ color: 'var(--accent)' }} />
                    {item.title}
                  </span>
                  {item.section && <span className="kbd-chip">{item.section}</span>}
                </div>
                {item.excerpt && (
                  <p
                    className="search-result-excerpt"
                    dangerouslySetInnerHTML={{ __html: item.excerpt }}
                  />
                )}
              </a>
            ))
          ) : query.trim() ? (
            <div className="search-empty">
              No documentation entries matched <strong>&ldquo;{query}&rdquo;</strong>.
            </div>
          ) : (
            <div className="search-empty">
              Type keywords to search across all docs, API references, and guides.
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.6rem 1rem',
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <CornerDownLeft size={12} /> Enter to open
          </span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
