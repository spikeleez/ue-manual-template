import { useState } from 'react';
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
 * Annotated viewport: numbered pins over a screenshot, each with an inspector
 * card. Cards sit beside their pin on wide screens and below the image on phones.
 */
export default function ImageHotspots({
  src,
  alt,
  windowTitle,
  hotspots,
  caption,
}: ImageHotspotsProps) {
  const [active, setActive] = useState<number | null>(0);

  return (
    <figure
      className="frame kit-block"
      onKeyDown={(event) => {
        if (event.key === 'Escape') setActive(null);
      }}
    >
      <div className="frame-head">
        <span className="frame-title">
          {windowTitle ?? alt} ({hotspots.length} {hotspots.length === 1 ? 'pin' : 'pins'})
        </span>
        <span className="frame-note">Click a pin to inspect</span>
      </div>

      <div className="hotspots">
        <img src={withBase(src)} alt={alt} loading="lazy" decoding="async" />

        {hotspots.map((spot, idx) => {
          const open = idx === active;
          // The card opens towards the centre of the image so it never overflows
          const card = {
            [spot.x <= 50 ? 'left' : 'right']: `calc(${spot.x <= 50 ? spot.x : 100 - spot.x}% + 22px)`,
            [spot.y <= 50 ? 'top' : 'bottom']: `calc(${spot.y <= 50 ? spot.y : 100 - spot.y}% - 13px)`,
          };
          return (
            <div key={`${spot.title}-${idx}`} className="hotspot">
              <button
                type="button"
                className="hotspot-pin"
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                onClick={() => setActive(open ? null : idx)}
                aria-expanded={open}
                aria-label={`Pin ${idx + 1}: ${spot.title}`}
              >
                {idx + 1}
              </button>
              <div className="hotspot-card" style={card} hidden={!open}>
                <strong>
                  {String(idx + 1).padStart(2, '0')} · {spot.title}
                </strong>
                <p>{spot.description}</p>
                {spot.badge && <span className="tag">{spot.badge}</span>}
              </div>
            </div>
          );
        })}
      </div>

      {caption && <figcaption className="frame-caption">{caption}</figcaption>}
    </figure>
  );
}
