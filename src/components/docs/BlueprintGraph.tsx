import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Maximize2,
  Minimize2,
  Play,
  Workflow,
} from 'lucide-react';
import { withBase } from '@utils/url';

export interface BlueprintGraphProps {
  /** Raw Unreal Engine clipboard text (`Ctrl+C` in Blueprint Editor) */
  code?: string;
  /** Path under `public/` to a saved `.txt` or `.bp` clipboard export */
  src?: string;
  /** Remote `blueprintue.com` ID for click-to-load iframe embedding */
  blueprintId?: string;
  /** Toolbar title */
  title?: string;
  /** Optional footer caption */
  caption?: string;
  /** Viewport height in pixels */
  height?: number;
  /** Load remote blueprintue.com iframe immediately instead of click facade */
  autoLoadEmbed?: boolean;
}

interface BueWindow extends Window {
  blueprintUE?: {
    render?: {
      Main: new (
        content: string,
        container: HTMLElement,
        options?: { height?: string }
      ) => { start: () => void };
    };
  };
}

/**
 * Interactive Unreal Engine Blueprint Graph Viewer.
 *
 * Supports three zero-lock-in authoring modes:
 * 1. `code` — Inline raw UE Blueprint clipboard text rendered locally.
 * 2. `src` — External `.txt`/`.bp` file under `public/` rendered locally.
 * 3. `blueprintId` — Remote `blueprintue.com` embed behind a click-to-load facade.
 *
 * Local graphs mount inside an isolated iframe using the bundled MIT-licensed
 * `bue-render` assets so Unreal editor graph CSS never leaks into site styles.
 */
export default function BlueprintGraph({
  code,
  src,
  blueprintId,
  title = 'Unreal Blueprint Graph',
  caption,
  height = 480,
  autoLoadEmbed = false,
}: BlueprintGraphProps) {
  const [graphText, setGraphText] = useState<string>(code ?? '');
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(src && !code));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [rawMode, setRawMode] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [embedLoaded, setEmbedLoaded] = useState(autoLoadEmbed);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isRemote = Boolean(blueprintId && !code && !src);

  useEffect(() => {
    if (code) {
      setGraphText(code);
      setIsLoading(false);
      setErrorMsg(null);
      return;
    }
    if (!src) return;

    let active = true;
    setIsLoading(true);
    setErrorMsg(null);

    fetch(withBase(src))
      .then((response) => {
        if (!response.ok) throw new Error(`Status ${response.status}`);
        return response.text();
      })
      .then((text) => {
        if (active) {
          setGraphText(text);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          const msg = err instanceof Error ? err.message : 'Unknown error';
          setErrorMsg(`Unable to load Blueprint asset (${msg}).`);
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [code, src]);

  useEffect(() => {
    if (!expanded) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [expanded]);

  useEffect(() => {
    if (isRemote || rawMode || !graphText) return;
    const iframe = iframeRef.current;
    if (!iframe) return;

    const doc = iframe.contentDocument;
    if (!doc) return;

    doc.head.replaceChildren();
    doc.body.replaceChildren();

    const styleLink = doc.createElement('link');
    styleLink.rel = 'stylesheet';
    styleLink.href = withBase('/vendor/bue-render/render.css');
    doc.head.appendChild(styleLink);

    const inlineStyle = doc.createElement('style');
    inlineStyle.textContent =
      'html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#14171c;}' +
      '#bp-mount{width:100%;height:100%;}.bue-render{height:100%!important;border:0!important;}';
    doc.head.appendChild(inlineStyle);

    const mount = doc.createElement('div');
    mount.id = 'bp-mount';
    doc.body.appendChild(mount);

    const script = doc.createElement('script');
    script.src = withBase('/vendor/bue-render/render.js');
    script.onload = () => {
      const win = iframe.contentWindow as BueWindow | null;
      const Renderer = win?.blueprintUE?.render?.Main;
      if (Renderer) {
        new Renderer(graphText, mount, { height: '100%' }).start();
      }
    };
    doc.body.appendChild(script);
  }, [graphText, isRemote, rawMode]);

  const handleCopy = async () => {
    if (!graphText) return;
    try {
      await navigator.clipboard.writeText(graphText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const remoteEmbedSrc = blueprintId
    ? `https://blueprintue.com/render/${encodeURIComponent(blueprintId)}/`
    : '';
  const remotePageHref = blueprintId
    ? `https://blueprintue.com/blueprint/${encodeURIComponent(blueprintId)}/`
    : '';

  const stageStyle = expanded
    ? { height: 'calc(100dvh - 54px)' }
    : { height: `${height}px` };

  return (
    <figure className={expanded ? 'bp-graph-frame bp-graph-fullscreen' : 'media-frame bp-graph-frame'}>
      <div className="media-chrome bp-graph-toolbar">
        <div className="bp-graph-title-group">
          <Workflow size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
          <span className="bp-graph-title">{title}</span>
          <span className="compat-tag" style={{ padding: '0.1rem 0.42rem', fontSize: '0.66rem' }}>
            {isRemote ? 'blueprintUE.com' : 'Offline UE Graph'}
          </span>
        </div>

        <div className="bp-graph-actions">
          {!isRemote && graphText && (
            <>
              <button
                type="button"
                className="code-copy-btn"
                data-copied={copied ? 'true' : undefined}
                onClick={handleCopy}
                title="Copy raw Unreal Blueprint nodes (Ctrl+V directly into UE Editor)"
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Copied for UE' : 'Copy for UE'}
              </button>

              <button
                type="button"
                className="code-copy-btn"
                onClick={() => setRawMode((prev) => !prev)}
                aria-pressed={rawMode}
                title="Inspect raw Blueprint text"
              >
                <Code2 size={12} />
                {rawMode ? 'Graph' : 'Raw'}
              </button>
            </>
          )}

          {isRemote && remotePageHref && (
            <a
              href={remotePageHref}
              target="_blank"
              rel="noopener noreferrer"
              className="code-copy-btn"
            >
              <ExternalLink size={12} />
              Open
            </a>
          )}

          <button
            type="button"
            className="code-copy-btn"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label={expanded ? 'Exit fullscreen graph' : 'Expand blueprint graph fullscreen'}
            title={expanded ? 'Exit fullscreen (ESC)' : 'Fullscreen'}
          >
            {expanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
          </button>
        </div>
      </div>

      <div className="bp-graph-stage" style={stageStyle}>
        {isRemote ? (
          embedLoaded ? (
            <iframe
              src={remoteEmbedSrc}
              title={title}
              className="bp-graph-iframe"
              allowFullScreen
            />
          ) : (
            <div className="bp-graph-facade">
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '44ch', textAlign: 'center' }}>
                Interactive Blueprint hosted on <code>blueprintue.com</code>. Click below to load the external viewer.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setEmbedLoaded(true)}
              >
                <Play size={14} fill="currentColor" />
                Load Blueprint Graph
              </button>
            </div>
          )
        ) : isLoading ? (
          <div className="bp-graph-facade">
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Loading Unreal Blueprint graph...
            </span>
          </div>
        ) : errorMsg ? (
          <div className="bp-graph-facade">
            <span style={{ fontSize: '0.84rem', color: 'var(--status-danger)' }}>
              {errorMsg}
            </span>
          </div>
        ) : rawMode ? (
          <pre className="bp-graph-raw">
            <code>{graphText}</code>
          </pre>
        ) : (
          <iframe
            ref={iframeRef}
            title={title}
            className="bp-graph-iframe"
          />
        )}
      </div>

      {caption && !expanded && (
        <figcaption className="media-caption">
          <span>{caption}</span>
          <span style={{ fontSize: '0.74rem', fontWeight: 500 }}>
            Drag to pan · Scroll to zoom
          </span>
        </figcaption>
      )}
    </figure>
  );
}
