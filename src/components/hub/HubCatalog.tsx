import { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, Layers, Search } from 'lucide-react';
import type { ManualProjectConfig } from '@config/site.config';
import { withBase } from '@utils/url';

interface HubCatalogProps {
  manuals: ManualProjectConfig[];
  docCounts: Record<string, number>;
}

/**
 * Filterable Multi-Plugin Documentation Hub Directory.
 * Studios and solo plugin authors can host 2 to 50+ plugin manuals in a single
 * GitHub Pages repository with category filters, engine version filters, and search.
 */
export default function HubCatalog({ manuals, docCounts }: HubCatalogProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [engineFilter, setEngineFilter] = useState<string>('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(manuals.map((m) => m.category)))],
    [manuals]
  );

  const engineVersions = useMemo(
    () => ['All', ...Array.from(new Set(manuals.flatMap((m) => m.engineVersions)))],
    [manuals]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return manuals.filter((manual) => {
      if (category !== 'All' && manual.category !== category) return false;
      if (engineFilter !== 'All' && !manual.engineVersions.includes(engineFilter)) return false;
      if (!q) return true;
      const haystack = `${manual.name} ${manual.tagline} ${manual.category} ${manual.engineVersions.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [manuals, query, category, engineFilter]);

  return (
    <div>
      <div className="hub-controls">
        <div className="hub-search-wrap">
          <Search size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            type="search"
            className="hub-search-input"
            placeholder="Filter plugins, tools, or manuals..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter documentation manuals"
          />
        </div>

        <div className="hub-filter-pills" role="group" aria-label="Filter by category">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className="hub-pill"
              data-active={category === cat}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {engineVersions.length > 2 && (
          <select
            className="hub-engine-select"
            value={engineFilter}
            onChange={(e) => setEngineFilter(e.target.value)}
            aria-label="Filter by engine version"
          >
            {engineVersions.map((ver) => (
              <option key={ver} value={ver}>
                {ver === 'All' ? 'All Engine Versions' : ver}
              </option>
            ))}
          </select>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No manuals matched the selected filters.
        </div>
      ) : (
        <div className="hub-grid">
          {filtered.map((manual) => {
            const count = docCounts[manual.id] ?? 0;
            return (
              <article key={manual.id} className="surface-card hub-card" data-interactive="true">
                {manual.coverImage && (
                  <a href={withBase(manual.entryHref)} className="hub-card-media">
                    <img
                      src={withBase(manual.coverImage)}
                      alt={manual.name}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="hub-card-category">{manual.category}</span>
                  </a>
                )}

                <div className="hub-card-body">
                  <div className="hub-card-meta">
                    <span className="compat-tag" data-tone="accent">
                      v{manual.version}
                    </span>
                    {manual.status && manual.status !== 'stable' && (
                      <span className="compat-tag">{manual.status}</span>
                    )}
                    <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                      {count} {count === 1 ? 'page' : 'pages'}
                    </span>
                  </div>

                  <h2 className="hub-card-title">
                    <a href={withBase(manual.entryHref)}>{manual.name}</a>
                  </h2>
                  <p className="hub-card-desc">{manual.tagline}</p>

                  <div className="compat-strip" style={{ marginTop: 'auto', marginBottom: '0.85rem' }}>
                    {manual.engineVersions.map((ver) => (
                      <span key={ver} className="compat-tag">
                        {ver}
                      </span>
                    ))}
                  </div>

                  <div className="hub-card-actions">
                    <a href={withBase(manual.entryHref)} className="btn btn-primary" style={{ flex: 1 }}>
                      <BookOpen size={15} />
                      Open Manual
                    </a>
                    {manual.externalUrl && (
                      <a
                        href={manual.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                        aria-label={`External link for ${manual.name}`}
                      >
                        <ArrowUpRight size={15} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p
        className="mono"
        style={{
          marginTop: '1.5rem',
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.45rem',
        }}
      >
        <Layers size={14} />
        Showing {filtered.length} of {manuals.length} registered documentation manuals from{' '}
        <code>siteConfig.manuals</code>
      </p>
    </div>
  );
}
