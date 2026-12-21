import { useMemo, useState } from 'react';
import { Check, Copy, Search, Terminal } from 'lucide-react';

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
 * Searchable, category-filterable Console Variable (`CVar`) & Engine Settings
 * inspector with one-click command copy (`r.MyPlugin.Quality 2`).
 */
export default function CVarTable({
  items,
  title = 'Console Variables (CVars)',
}: CVarTableProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category).filter(Boolean) as string[]));
    return unique.length > 1 ? ['All', ...unique] : [];
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return `${item.name} ${item.description} ${item.category || ''}`.toLowerCase().includes(q);
    });
  }, [items, query, category]);

  const copyCommand = async (item: CVarItem) => {
    const cmd = `${item.name} ${item.defaultValue}`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedName(item.name);
      window.setTimeout(() => setCopiedName(null), 1500);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div className="cvar-card">
      <div className="cvar-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
          <Terminal size={15} style={{ color: 'var(--accent)' }} />
          <span>{title}</span>
        </div>

        <div className="cvar-search">
          <Search size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter CVars..."
            aria-label="Filter console variables"
          />
        </div>
      </div>

      {categories.length > 0 && (
        <div className="cvar-cats">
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
      )}

      <div style={{ overflowX: 'auto' }}>
        <table className="param-table">
          <thead>
            <tr>
              <th>Console Variable</th>
              <th>Type / Default</th>
              <th>Description</th>
              <th style={{ width: '92px' }}>Command</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                  No console variables matched &ldquo;{query}&rdquo;.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.name}>
                  <td>
                    <span className="param-name">{item.name}</span>
                    {item.category && (
                      <span className="mono" style={{ display: 'block', fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {item.category}
                      </span>
                    )}
                  </td>
                  <td>
                    <span className="param-type">{item.type}</span>
                    <div className="mono" style={{ fontSize: '0.76rem', marginTop: '4px', color: 'var(--text-primary)' }}>
                      = {item.defaultValue}
                    </div>
                    {item.range && (
                      <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        [{item.range}]
                      </div>
                    )}
                  </td>
                  <td>{item.description}</td>
                  <td>
                    <button
                      type="button"
                      className="code-copy-btn"
                      data-copied={copiedName === item.name ? 'true' : undefined}
                      onClick={() => copyCommand(item)}
                      aria-label={`Copy command ${item.name} ${item.defaultValue}`}
                    >
                      {copiedName === item.name ? <Check size={12} /> : <Copy size={12} />}
                      {copiedName === item.name ? 'Copied' : 'Copy'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
