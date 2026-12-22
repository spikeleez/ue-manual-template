import { useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { useCopy } from '@components/ui/useCopy';
import { useSmoothHeight } from '@components/ui/useSmoothHeight';

export interface CVarItem {
  /** Console variable name (e.g. "r.MyPlugin.Quality") */
  name: string;
  type: 'int' | 'float' | 'bool' | 'string';
  defaultValue: string;
  range?: string;
  category?: string;
  description: string;
}

export interface CVarTableProps {
  items: CVarItem[];
  title?: string;
}

/**
 * Searchable, category-filterable console variable inspector with one-click
 * command copy (`r.MyPlugin.Quality 2`).
 */
export default function CVarTable({ items, title = 'Console variables' }: CVarTableProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const { copied, copy } = useCopy();

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const { category: cat } of items) {
      if (cat) counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return counts.size > 1 ? [...counts] : [];
  }, [items]);

  const q = query.trim().toLowerCase();
  const filtered = items.filter(
    (item) =>
      (!category || item.category === category) &&
      `${item.name} ${item.description} ${item.category ?? ''}`.toLowerCase().includes(q)
  );

  const rootRef = useRef<HTMLElement>(null);
  useSmoothHeight(rootRef, filtered.map((item) => item.name).join());

  return (
    <section ref={rootRef} className="cvars kit-block" aria-label={title}>
      <div className="cvars-bar">
        <strong>{title}</strong>
        <label className="filter-input">
          <Search size={13} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter r.*"
            aria-label={`Filter ${title}`}
          />
        </label>
      </div>

      {categories.length > 0 && (
        <div className="cvars-cats" role="group" aria-label="Category">
          <button type="button" className="pill" aria-pressed={!category} onClick={() => setCategory('')}>
            All ({items.length})
          </button>
          {categories.map(([cat, count]) => (
            <button
              key={cat}
              type="button"
              className="pill"
              aria-pressed={category === cat}
              onClick={() => setCategory(category === cat ? '' : cat)}
            >
              {cat} ({count})
            </button>
          ))}
        </div>
      )}

      <ul className="cvars-list" data-swap="">
        {filtered.map((item) => (
          <li key={item.name}>
            <div className="cvar-main">
              <code>
                <b>{item.name}</b> <span>= {item.defaultValue}</span>
              </code>
              <p>{item.description}</p>
            </div>
            <div className="cvar-side">
              <code className="tag">
                {item.type}
                {item.range ? ` ${item.range}` : ''}
              </code>
              {item.category && <span className="tag">{item.category}</span>}
              <button
                type="button"
                className="copy-btn"
                data-copied={copied === item.name || undefined}
                onClick={() => copy(`${item.name} ${item.defaultValue}`, item.name)}
                aria-label={`Copy ${item.name} ${item.defaultValue}`}
              >
                {copied === item.name ? 'Copied' : 'Copy'}
              </button>
            </div>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="cvars-empty" role="status">
            No variable matches this filter.
            <button
              type="button"
              className="copy-btn"
              onClick={() => {
                setQuery('');
                setCategory('');
              }}
            >
              Clear filters
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
