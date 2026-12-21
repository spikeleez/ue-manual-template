import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import { withBase } from '@utils/url';

export interface LightboxItem {
  src: string;
  alt: string;
  caption?: string;
  meta?: string;
}

interface LightboxProps {
  items: LightboxItem[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

/**
 * Fullscreen media inspector shared by every media block. Mount it to open it.
 * A native modal <dialog> provides the top layer, focus trap, focus return and Esc.
 */
export default function Lightbox({ items, index, onIndexChange, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [actualSize, setActualSize] = useState(false);
  const item = items[index];
  const many = items.length > 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => setActualSize(false), [index]);

  const step = (delta: number) => onIndexChange((index + delta + items.length) % items.length);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (many && event.key === 'ArrowRight') step(1);
    else if (many && event.key === 'ArrowLeft') step(-1);
    else if (event.key === '1') setActualSize(true);
    else if (event.key === '0') setActualSize(false);
  };

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label={item.alt}
      data-lenis-prevent
      data-pagefind-ignore
      onClose={onClose}
      onKeyDown={onKeyDown}
    >
      <div className="lightbox-bar">
        <div className="lightbox-info">
          {many && (
            <code className="lightbox-count">
              {index + 1} / {items.length}
            </code>
          )}
          <strong>{item.src.split('/').pop()}</strong>
          {item.meta && <span>{item.meta}</span>}
        </div>
        <div className="lightbox-tools">
          <button type="button" aria-pressed={actualSize} onClick={() => setActualSize(true)}>
            100%
          </button>
          <button type="button" aria-pressed={!actualSize} onClick={() => setActualSize(false)}>
            Fit screen
          </button>
          <a href={withBase(item.src)} download aria-label="Download image">
            <Download size={13} />
            <span>Download</span>
          </a>
          <button type="button" onClick={() => dialogRef.current?.close()}>
            <X size={13} />
            Close <kbd className="kbd">ESC</kbd>
          </button>
        </div>
      </div>

      <div
        className="lightbox-stage"
        data-actual={actualSize || undefined}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <img
          key={item.src}
          src={withBase(item.src)}
          alt={item.alt}
          onDoubleClick={() => setActualSize((value) => !value)}
        />
      </div>

      {many && (
        <>
          <button type="button" className="lightbox-nav" data-dir="prev" aria-label="Previous image" onClick={() => step(-1)}>
            <ChevronLeft size={20} />
          </button>
          <button type="button" className="lightbox-nav" data-dir="next" aria-label="Next image" onClick={() => step(1)}>
            <ChevronRight size={20} />
          </button>
        </>
      )}

      <div className="lightbox-foot">
        <p>{item.caption ?? item.alt}</p>
        {many && (
          <div className="lightbox-film">
            {items.map((thumb, idx) => (
              <button
                key={`${thumb.src}-${idx}`}
                type="button"
                aria-label={`Show ${thumb.alt}`}
                aria-current={idx === index || undefined}
                onClick={() => onIndexChange(idx)}
              >
                <img src={withBase(thumb.src)} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}
