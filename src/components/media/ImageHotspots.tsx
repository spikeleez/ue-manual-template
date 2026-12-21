import { useState } from 'react';
import { Crosshair } from 'lucide-react';
import { withBase } from '@utils/url';

export interface HotspotItem {
  /** Horizontal position in percent (0-100) */
  x: number;
  /** Vertical position in percent (0-100) */
  y: number;
  title: string;
  description: string;
  badge?: string;
}

export interface ImageHotspotsProps {
  src: string;
  alt: string;
  windowTitle?: string;
  hotspots: HotspotItem[];
  caption?: string;
}

/**
 * Interactive annotated screenshot / viewport inspector.
 * Click numbered hotspots placed on editor UI, material graphs, or 3D viewports
 * to highlight and explain specific features without cluttered arrows.
 */
export default function ImageHotspots({
  src,
  alt,
  windowTitle,
  hotspots,
  caption,
}: ImageHotspotsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = hotspots[activeIndex] || hotspots[0];

  return (
    <figure className="media-frame">
      {windowTitle && (
        <div className="media-chrome">
          <span className="media-dots" aria-hidden="true">
            <span className="media-dot" />
            <span className="media-dot" />
            <span className="media-dot" />
          </span>
          <span>{windowTitle}</span>
          <span style={{ fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}>
            <Crosshair size={12} />
            {hotspots.length} pins
          </span>
        </div>
      )}

      <div className="hotspot-stage">
        <img
          src={withBase(src)}
          alt={alt}
          loading="lazy"
          decoding="async"
          style={{ width: '100%', height: 'auto', display: 'block' }}
        />

        {hotspots.map((spot, idx) => (
          <button
            key={`${spot.title}-${idx}`}
            type="button"
            className="hotspot-pin"
            data-active={idx === activeIndex}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            onClick={() => setActiveIndex(idx)}
            aria-label={`Inspect hotspot ${idx + 1}: ${spot.title}`}
            aria-pressed={idx === activeIndex}
          >
            {idx + 1}
          </button>
        ))}
      </div>

      {current && (
        <div className="hotspot-panel">
          <div className="hotspot-panel-head">
            <span className="hotspot-index-chip">
              {String(activeIndex + 1).padStart(2, '0')}
            </span>
            <strong style={{ color: 'var(--text-primary)', fontSize: '0.95rem' }}>
              {current.title}
            </strong>
            {current.badge && (
              <span className="compat-tag" data-tone="accent">
                {current.badge}
              </span>
            )}
          </div>
          <p className="hotspot-panel-desc">{current.description}</p>

          <div className="hotspot-pills">
            {hotspots.map((spot, idx) => (
              <button
                key={`pill-${spot.title}-${idx}`}
                type="button"
                className="hub-pill"
                data-active={idx === activeIndex}
                onClick={() => setActiveIndex(idx)}
              >
                {idx + 1}. {spot.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {caption && <figcaption className="media-caption">{caption}</figcaption>}
    </figure>
  );
}
