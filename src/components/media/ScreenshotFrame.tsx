import { useEffect, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { withBase } from '@utils/url';

export interface ScreenshotFrameProps {
  /** Image path (e.g. `/media/viewport.png`) or absolute URL */
  src: string;
  alt: string;
  /** Optional caption shown below the frame and inside the Lightbox */
  caption?: string;
  /** Optional window bar label (e.g. "UE 5.5 — Level Viewport") */
  windowTitle?: string;
  /** Frame style: "editor" shows top chrome bar, "clean" has only rounded border */
  chrome?: 'editor' | 'clean';
  /** Allow click-to-zoom fullscreen Lightbox inspection */
  lightbox?: boolean;
}

export default function ScreenshotFrame({
  src,
  alt,
  caption,
  windowTitle,
  chrome = 'editor',
  lightbox = true,
}: ScreenshotFrameProps) {
  const [open, setOpen] = useState(false);
  const resolvedSrc = withBase(src);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      <figure className="media-frame">
        {chrome === 'editor' && (
          <div className="media-chrome">
            <span className="media-dots" aria-hidden="true">
              <span className="media-dot" />
              <span className="media-dot" />
              <span className="media-dot" />
            </span>
            <span>{windowTitle || alt}</span>
            <span aria-hidden="true" style={{ width: '36px' }} />
          </div>
        )}

        {lightbox ? (
          <button
            type="button"
            className="media-trigger"
            onClick={() => setOpen(true)}
            aria-label={`Inspect screenshot: ${alt}`}
          >
            <img src={resolvedSrc} alt={alt} loading="lazy" decoding="async" />
            <span className="media-zoom-hint">
              <Maximize2 size={13} />
              Inspect
            </span>
          </button>
        ) : (
          <div className="media-trigger">
            <img src={resolvedSrc} alt={alt} loading="lazy" decoding="async" />
          </div>
        )}

        {caption && <figcaption className="media-caption">{caption}</figcaption>}
      </figure>

      {open && (
        <div
          className="lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setOpen(false)}
            aria-label="Close image preview"
          >
            <X size={20} />
          </button>
          <div className="lightbox-stage">
            <img src={resolvedSrc} alt={alt} />
            {(caption || alt) && <p className="lightbox-caption">{caption || alt}</p>}
          </div>
        </div>
      )}
    </>
  );
}
