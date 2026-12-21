import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { withBase } from '@utils/url';

export interface GalleryItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface MediaGalleryProps {
  items: GalleryItem[];
  columns?: 2 | 3;
}

export default function MediaGallery({ items, columns = 2 }: MediaGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, items.length]);

  const current = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(auto-fit, minmax(${columns === 3 ? '220px' : '280px'}, 1fr))`,
          gap: '1rem',
          margin: '1.5rem 0',
        }}
      >
        {items.map((item, idx) => (
          <figure key={`${item.src}-${idx}`} className="media-frame" style={{ margin: 0 }}>
            <button
              type="button"
              className="media-trigger"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Open gallery image: ${item.alt}`}
            >
              <img
                src={withBase(item.src)}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                style={{ aspectRatio: '16 / 10', objectFit: 'cover' }}
              />
              <span className="media-zoom-hint">
                <Maximize2 size={12} />
                {idx + 1}/{items.length}
              </span>
            </button>
            {item.caption && <figcaption className="media-caption">{item.caption}</figcaption>}
          </figure>
        ))}
      </div>

      {current && activeIndex !== null && (
        <div
          className="lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveIndex(null);
          }}
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setActiveIndex(null)}
            aria-label="Close gallery"
          >
            <X size={20} />
          </button>

          <div className="lightbox-stage">
            <img src={withBase(current.src)} alt={current.alt} />
            <p className="lightbox-caption">
              {current.caption || current.alt} ({activeIndex + 1} / {items.length})
            </p>
            {items.length > 1 && (
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.85rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActiveIndex((activeIndex - 1 + items.length) % items.length)}
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
