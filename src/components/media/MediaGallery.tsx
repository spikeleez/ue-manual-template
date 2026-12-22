import { useState } from 'react';
import { withBase } from '@utils/url';
import Lightbox from './Lightbox';

export interface GalleryItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface MediaGalleryProps {
  items: GalleryItem[];
  columns?: 2 | 3;
}

/** Responsive tile grid; every tile opens the shared multi-slide Lightbox. */
export default function MediaGallery({ items, columns = 2 }: MediaGalleryProps) {
  const [index, setIndex] = useState<number | null>(null);

  return (
    <div className="gallery kit-block" data-columns={columns}>
      {items.map((item, idx) => (
        <figure key={`${item.src}-${idx}`} className="frame" data-tilt="">
          <button
            type="button"
            className="frame-media"
            onClick={() => setIndex(idx)}
            aria-label={`Inspect fullscreen: ${item.alt}`}
          >
            <img src={withBase(item.src)} alt={item.alt} loading="lazy" decoding="async" />
            <span className="frame-hint" aria-hidden="true">
              {idx + 1} / {items.length}
            </span>
          </button>
          {item.caption && <figcaption className="frame-caption">{item.caption}</figcaption>}
        </figure>
      ))}
      {index !== null && (
        <Lightbox items={items} index={index} onIndexChange={setIndex} onClose={() => setIndex(null)} />
      )}
    </div>
  );
}
