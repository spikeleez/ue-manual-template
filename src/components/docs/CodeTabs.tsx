import { useMemo, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';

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

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#(?:include|pragma|define|if|endif)[^\n]*|#\s[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:UCLASS|USTRUCT|UENUM|UPROPERTY|UFUNCTION|GENERATED_BODY|BlueprintCallable|BlueprintPure|EditAnywhere|Category|Meta|TEXT|check|ensure)\b|\b(?:class|struct|enum|public|private|protected|virtual|override|const|static|void|return|if|else|for|while|auto|namespace|using|import|export|from|function|async|await|new|true|false|True|False|nullptr|null)\b|\b(?:FName|FString|FVector|FRotator|FTransform|FLinearColor|UWorld|AActor|UObject|UWorldSubsystem|UActorComponent|TArray|TMap|TSoftObjectPtr|float|double|int|int32|uint32|bool|size_t|string|number|boolean|float2|float3|float4)\b|\b\d+(?:\.\d+)?f?\b)/g;

function highlightLine(line: string, lineKey: number): ReactNode[] {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  TOKEN_RE.lastIndex = 0;
  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    let cls = 'syn-plain';

    if (token.startsWith('//') || token.startsWith('/*') || token.startsWith('# ')) {
      cls = 'syn-comment';
    } else if (token.startsWith('#')) {
      cls = 'syn-macro';
    } else if (token.startsWith('"') || token.startsWith("'")) {
      cls = 'syn-string';
    } else if (/^(?:UCLASS|USTRUCT|UENUM|UPROPERTY|UFUNCTION|GENERATED_BODY|Blueprint|EditAnywhere|Category|Meta|TEXT|check|ensure)/.test(token)) {
      cls = 'syn-macro';
    } else if (/^\d/.test(token)) {
      cls = 'syn-number';
    } else if (/^(?:F[A-Z]|U[A-Z]|A[A-Z]|T[A-Z]|float|double|int|uint|bool|size_t|string|number|boolean)/.test(token)) {
      cls = 'syn-type';
    } else {
      cls = 'syn-keyword';
    }

    parts.push(
      <span key={`${lineKey}-${idx++}`} className={cls}>
        {token}
      </span>
    );
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts.length ? parts : [' '];
}

/**
 * IDE-styled multi-workflow code switcher for Unreal C++, Blueprints, HLSL,
 * DefaultEngine.ini, Unity C#, and Shell snippets with syntax coloring,
 * optional filenames, line numbers, and one-click Copy.
 */
export default function CodeTabs({
  items,
  defaultIndex = 0,
  showLineNumbers = true,
}: CodeTabsProps) {
  const [active, setActive] = useState(defaultIndex);
  const [copied, setCopied] = useState(false);

  const current = items[active] || items[0];
  const lines = useMemo(
    () => (current ? current.code.replace(/\n$/, '').split('\n') : []),
    [current]
  );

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

  const lang = (current.language || 'text').toLowerCase();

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

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          {current.filename && (
            <span className="code-filename" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {current.filename}
            </span>
          )}
          <button
            type="button"
            className="code-copy-btn"
            data-copied={copied ? 'true' : undefined}
            onClick={handleCopy}
            aria-label="Copy snippet"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="kit-tabpanel" role="tabpanel">
        <pre className="kit-code-pre" data-line-numbers={showLineNumbers && lang !== 'text' ? 'true' : undefined}>
          <code>
            {lines.map((line, i) => (
              <span key={i} className="kit-code-line">
                {lang === 'text' ? line || ' ' : highlightLine(line, i)}
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
