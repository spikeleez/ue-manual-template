import { useId, useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { withBase } from '@utils/url';
import { handleTabKeys } from '@components/ui/tabs';
import { useCrossfade } from '@components/ui/useCrossfade';
import { useSmoothHeight } from '@components/ui/useSmoothHeight';
import { useTabMarker } from '@components/ui/useTabMarker';
import Lightbox from './Lightbox';

export interface RenderPassItem {
  label: string;
  src: string;
  alt: string;
  meta?: string;
  description?: string;
}

export interface RenderPassViewerProps {
  passes: RenderPassItem[];
  windowTitle?: string;
}

/**
 * Viewport buffer switcher (Final Lit / Clay / Shader Complexity / LOD…) with
 * instant tabs and fullscreen inspection across every pass.
 */
export default function RenderPassViewer({
  passes,
  windowTitle = 'Viewport Buffer Inspector',
}: RenderPassViewerProps) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const id = useId();
  const rootRef = useRef<HTMLElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLSpanElement>(null);
  useSmoothHeight(rootRef, active);
  useCrossfade(stackRef, active);
  useTabMarker(tabsRef, active);
  const current = passes[active];
  if (!current) return null;

  return (
    <figure ref={rootRef} className="frame kit-block">
      <div className="frame-head frame-head-code">
        <span className="frame-title">{windowTitle}</span>
        <div
          ref={tabsRef}
          className="pill-tabs"
          role="tablist"
          aria-label="Render passes"
          onKeyDown={handleTabKeys}
        >
          {passes.map((pass, idx) => (
            <button
              key={pass.label}
              type="button"
              role="tab"
              id={`${id}-tab-${idx}`}
              aria-controls={`${id}-panel`}
              aria-selected={idx === active}
              tabIndex={idx === active ? 0 : -1}
              onClick={() => setActive(idx)}
            >
              {pass.label}
            </button>
          ))}
        </div>
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`}>
        <button
          type="button"
          className="frame-media"
          onClick={() => setZoomed(true)}
          aria-label={`Inspect fullscreen: ${current.alt}`}
        >
          {/* All passes stay mounted so switching never flashes an empty viewport */}
          <span ref={stackRef} className="pass-stack">
            {passes.map((pass, idx) => (
              <img
                key={pass.src + idx}
                src={withBase(pass.src)}
                alt={idx === active ? pass.alt : ''}
                data-active={idx === active || undefined}
                loading="lazy"
                decoding="async"
              />
            ))}
          </span>
          <span className="frame-hint" aria-hidden="true">
            <Maximize2 size={12} /> Inspect
          </span>
        </button>
        {(current.description || current.meta) && (
          <figcaption className="frame-caption" data-swap="">
            <span>{current.description}</span>
            {current.meta && <code>{current.meta}</code>}
          </figcaption>
        )}
      </div>

      {zoomed && (
        <Lightbox
          items={passes.map(({ src, alt, meta, label, description }) => ({
            src,
            alt,
            meta,
            caption: description ? `${label}: ${description}` : label,
          }))}
          index={active}
          onIndexChange={setActive}
          onClose={() => setZoomed(false)}
        />
      )}
    </figure>
  );
}
