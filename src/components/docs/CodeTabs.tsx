import { Fragment, useId, useMemo, useRef, useState } from 'react';
import WindowDots from '@components/ui/WindowDots';
import { handleTabKeys } from '@components/ui/tabs';
import { useCopy } from '@components/ui/useCopy';
import { useSmoothHeight } from '@components/ui/useSmoothHeight';
import { useTabMarker } from '@components/ui/useTabMarker';
import { highlightLine } from './highlight';

export interface CodeTabItem {
  label: string;
  language?: string;
  filename?: string;
  code: string;
}

export interface CodeTabsProps {
  items: CodeTabItem[];
  defaultIndex?: number;
  showLineNumbers?: boolean;
}

/**
 * One workflow, several languages: Unreal C++ / Blueprint / INI / HLSL / Unity C#
 * in a single IDE window with keyboard-navigable tabs and copy.
 */
export default function CodeTabs({ items, defaultIndex = 0, showLineNumbers = true }: CodeTabsProps) {
  const [active, setActive] = useState(defaultIndex);
  const { copied, copy } = useCopy();
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  useSmoothHeight(rootRef, active);
  useTabMarker(tabsRef, active);

  const current = items[active] ?? items[0];
  const language = (current?.language ?? 'text').toLowerCase();
  const code = current?.code.replace(/\n$/, '') ?? '';
  const lines = useMemo(
    () => code.split('\n').map((line) => highlightLine(line, language)),
    [code, language]
  );
  if (!current) return null;

  return (
    <div ref={rootRef} className="code-window kit-block">
      <div className="code-head code-head-tabs">
        <WindowDots />
        <div
          ref={tabsRef}
          className="code-tabs"
          role="tablist"
          aria-label="Code variants"
          onKeyDown={handleTabKeys}
        >
          {items.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              role="tab"
              id={`${id}-tab-${idx}`}
              aria-controls={`${id}-panel`}
              aria-selected={item === current}
              tabIndex={item === current ? 0 : -1}
              onClick={() => setActive(idx)}
            >
              {item.label}
            </button>
          ))}
        </div>
        {current.filename && <span className="code-title" data-swap="">{current.filename}</span>}
        <button
          type="button"
          className="copy-btn"
          data-copied={copied ? '' : undefined}
          onClick={() => copy(code)}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <pre
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${items.indexOf(current)}`}
        tabIndex={0}
        data-line-numbers={showLineNumbers && language !== 'text' && language !== 'bash' ? '' : undefined}
      >
        <code data-swap="">
          {lines.map((line, idx) => (
            // The newline sits between lines, as in Shiki, so selecting text copies it once
            <Fragment key={idx}>
              <span className="line">{line}</span>
              {'\n'}
            </Fragment>
          ))}
        </code>
      </pre>
    </div>
  );
}
