import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export interface CodeTabItem {
  label: string;
  language?: string;
  code: string;
}

export interface CodeTabsProps {
  items: CodeTabItem[];
  defaultIndex?: number;
}

/**
 * Multi-workflow code switcher ideal for showing C++ alongside Blueprint steps,
 * Unreal `.ini` configuration, HLSL shaders, or Unity C# equivalents.
 */
export default function CodeTabs({ items, defaultIndex = 0 }: CodeTabsProps) {
  const [active, setActive] = useState(defaultIndex);
  const [copied, setCopied] = useState(false);

  const current = items[active] || items[0];
  if (!current) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div className="kit-tabs">
      <div
        className="kit-tablist"
        role="tablist"
        aria-label="Code variants"
        style={{ justifyContent: 'space-between', alignItems: 'center' }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
          {items.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              role="tab"
              className="kit-tab"
              aria-selected={idx === active}
              onClick={() => {
                setActive(idx);
                setCopied(false);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="code-copy-btn"
          style={{ position: 'static' }}
          data-copied={copied ? 'true' : undefined}
          onClick={handleCopy}
          aria-label="Copy snippet"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="kit-tabpanel" role="tabpanel">
        <pre>
          <code>{current.code}</code>
        </pre>
      </div>
    </div>
  );
}
