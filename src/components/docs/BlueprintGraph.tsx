import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import { withBase } from '@utils/url';
import { useCopy } from '@components/ui/useCopy';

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

type BueRenderer = new (
  content: string,
  container: HTMLElement,
  options?: { height?: string }
) => { start: () => void };

interface BueWindow extends Window {
  blueprintUE?: { render?: { Main?: BueRenderer } };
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
  const { copied, copy } = useCopy();
  const [rawMode, setRawMode] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [embedLoaded, setEmbedLoaded] = useState(autoLoadEmbed);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const frameRef = useRef<HTMLElement>(null);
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
    const sync = () => setExpanded(document.fullscreenElement === frameRef.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    if (isRemote || rawMode || !graphText) return;
    const iframe = iframeRef.current;
    if (!iframe) return;

    const doc = iframe.contentDocument;
    if (!doc) return;

    // Like an embedded map: the wheel scrolls the page, Ctrl + wheel zooms the graph
    const onWheel = (event: WheelEvent) => {
      if (document.fullscreenElement === frameRef.current) return;
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        return;
      }
      event.stopPropagation();
      // An iframe would scroll the page natively, which fights the smooth scroll: hand it over
      if (!document.documentElement.classList.contains('lenis')) return;
      event.preventDefault();
      const { deltaX, deltaY, deltaMode } = event;
      iframe.dispatchEvent(
        new WheelEvent('wheel', { deltaX, deltaY, deltaMode, bubbles: true, cancelable: true })
      );
    };
    doc.addEventListener('wheel', onWheel, { capture: true, passive: false });

    let active = true;
    setIsReady(false);
    doc.head.replaceChildren();
    doc.body.replaceChildren();

    const styleLink = doc.createElement('link');
    styleLink.rel = 'stylesheet';
    styleLink.href = withBase('/vendor/bue-render/render.css');
    doc.head.appendChild(styleLink);

    // The kit toolbar replaces the renderer's own header (kept in the DOM: it owns "reset")
    const inlineStyle = doc.createElement('style');
    inlineStyle.textContent =
      'html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#0e1117}' +
      '#bp-mount,.bue-render{width:100%;height:100%!important;border:0!important}' +
      '.frame-header{display:none!important}';
    doc.head.appendChild(inlineStyle);

    const mount = doc.createElement('div');
    mount.id = 'bp-mount';
    doc.body.appendChild(mount);

    const script = doc.createElement('script');
    script.src = withBase('/vendor/bue-render/render.js');
    script.onload = () => {
      const Renderer = (iframe.contentWindow as BueWindow | null)?.blueprintUE?.render?.Main;
      if (!active || !Renderer) return;
      new Renderer(graphText, mount, { height: '100%' }).start();
      setIsReady(true);
    };
    script.onerror = () => {
      if (active) setErrorMsg('Unable to load the Blueprint renderer.');
    };
    doc.body.appendChild(script);

    return () => {
      active = false;
      doc.removeEventListener('wheel', onWheel, { capture: true });
    };
  }, [graphText, isRemote, rawMode]);

  const resetView = () => {
    iframeRef.current?.contentDocument
      ?.querySelector<HTMLElement>('.frame-header__buttons-reset')
      ?.click();
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frameRef.current?.requestFullscreen?.().catch(() => {});
  };

  const remoteEmbedSrc = blueprintId
    ? `https://blueprintue.com/render/${encodeURIComponent(blueprintId)}/`
    : '';
  const remotePageHref = blueprintId
    ? `https://blueprintue.com/blueprint/${encodeURIComponent(blueprintId)}/`
    : '';

  return (
    <figure ref={frameRef} className="frame bp-graph kit-block">
      <div className="frame-head frame-head-code">
        <span className="frame-title">{title}</span>
        <span className="tag">{isRemote ? 'blueprintUE.com' : 'Drag to pan · Ctrl + wheel to zoom'}</span>

        <div className="bp-graph-actions">
          {!isRemote && graphText && (
            <>
              <button type="button" className="copy-btn" disabled={rawMode || !isReady} onClick={resetView}>
                Reset view
              </button>
              <button
                type="button"
                className="copy-btn"
                aria-pressed={rawMode}
                onClick={() => setRawMode((prev) => !prev)}
              >
                Raw text
              </button>
            </>
          )}
          {isRemote && (
            <a href={remotePageHref} target="_blank" rel="noopener noreferrer" className="copy-btn">
              Open source <ExternalLink size={11} />
            </a>
          )}
          <button type="button" className="copy-btn" aria-pressed={expanded} onClick={toggleFullscreen}>
            {expanded ? 'Exit fullscreen' : 'Fullscreen'}
          </button>
          {!isRemote && graphText && (
            <button
              type="button"
              className="copy-btn copy-btn-primary"
              onClick={() => copy(graphText)}
              title="Paste into the Unreal Blueprint editor with Ctrl+V"
            >
              {copied ? 'Copied' : 'Copy for UE'}
            </button>
          )}
        </div>
      </div>

      <div className="bp-graph-stage" style={expanded ? undefined : { height }}>
        {isRemote ? (
          embedLoaded ? (
            <iframe
              src={remoteEmbedSrc}
              title={title}
              allowFullScreen
            />
          ) : (
            <div className="bp-graph-facade">
              <p>This graph is hosted on blueprintue.com. Nothing is loaded from there until you ask.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setEmbedLoaded(true)}
              >
                <Play size={14} fill="currentColor" />
                Load graph
              </button>
            </div>
          )
        ) : isLoading ? (
          <div className="bp-graph-facade">
            <p role="status">Loading Blueprint graph…</p>
          </div>
        ) : errorMsg ? (
          <div className="bp-graph-facade">
            <p role="alert">{errorMsg}</p>
          </div>
        ) : rawMode ? (
          <pre tabIndex={0}>
            <code>{graphText}</code>
          </pre>
        ) : (
          <iframe
            ref={iframeRef}
            title={title}
          />
        )}
      </div>

      {caption && <figcaption className="frame-caption">{caption}</figcaption>}
    </figure>
  );
}
