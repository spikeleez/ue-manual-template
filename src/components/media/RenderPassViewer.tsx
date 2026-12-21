import { useState } from 'react';
import { Layers, Maximize2, X } from 'lucide-react';
import { withBase } from '@utils/url';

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
 * Multi-pass viewport switcher (e.g. Final Lit / Clay Wireframe / Material Lookdev /
 * Shader Complexity / LOD0 vs LOD3) with instant switching and fullscreen Lightbox.
 */
export default function RenderPassViewer({
  passes,
  windowTitle = 'Viewport Buffer Inspector',
}: RenderPassViewerProps) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const current = passes[active] || passes[0];
  if (!current) return null;

  return (
    <>
      <figure className="media-frame">
        <div className="media-chrome">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <Layers size={13} style={{ color: 'var(--accent)' }} />
            <span>{windowTitle}</span>
          </span>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }} role="tablist" aria-label="Render passes">
            {passes.map((pass, idx) => (
              <button
                key={pass.label}
                type="button"
                role="tab"
                className="kit-tab"
                aria-selected={idx === active}
                onClick={() => setActive(idx)}
              >
                {pass.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="media-trigger"
          onClick={() => setZoomed(true)}
          aria-label={`Inspect ${current.label} fullscreen`}
        >
          <img
            key={current.src}
            src={withBase(current.src)}
            alt={current.alt}
            loading="lazy"
            decoding="async"
            style={{ aspectRatio: '16 / 9', objectFit: 'cover' }}
          />
          <span className="media-zoom-hint">
            <Maximize2 size={12} />
            {current.meta || current.label}
          </span>
        </button>

        {current.description && (
          <figcaption className="media-caption">
            <span>{current.description}</span>
            {current.meta && <span style={{ fontWeight: 550 }}>{current.meta}</span>}
          </figcaption>
        )}
      </figure>

      {zoomed && (
        <div
          className="lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomed(false);
          }}
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setZoomed(false)}
            aria-label="Close preview"
          >
            <X size={20} />
          </button>
          <div className="lightbox-stage">
            <img src={withBase(current.src)} alt={current.alt} />
            <p className="lightbox-caption">
              <strong>{current.label}</strong>
              {current.description ? ` — ${current.description}` : ''}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
