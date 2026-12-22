import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { withBase } from '@utils/url';
import WindowDots from '@components/ui/WindowDots';
import Lightbox from './Lightbox';

export interface ScreenshotFrameProps {
  /** Image path (e.g. `/media/viewport.png`) or absolute URL */
  src: string;
  alt: string;
  /** Optional caption shown below the frame and inside the Lightbox */
  caption?: string;
  /** Optional window bar label (e.g. "UE 5.5 — Level Viewport") */
  windowTitle?: string;
  /** Right-aligned readout in the window bar (e.g. "1.14 ms GPU") */
  meta?: string;
  /** "editor" shows the window bar, "clean" only the hairline border */
  chrome?: 'editor' | 'clean';
  /** Allow click-to-inspect in the fullscreen Lightbox */
  lightbox?: boolean;
  /** Turn towards the pointer in 3D */
  tilt?: boolean;
  /** Set on above-the-fold images */
  priority?: boolean;
}

export default function ScreenshotFrame({
  src,
  alt,
  caption,
  windowTitle,
  meta,
  chrome = 'editor',
  lightbox = true,
  tilt = true,
  priority = false,
}: ScreenshotFrameProps) {
  const [open, setOpen] = useState(false);

  const image = (
    <img
      src={withBase(src)}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
    />
  );

  return (
    <figure className="frame kit-block" data-tilt={tilt ? '' : undefined}>
      {chrome === 'editor' && (
        <div className="frame-head">
          <WindowDots />
          <span className="frame-title">{windowTitle || alt}</span>
          {meta && <code className="frame-meta">{meta}</code>}
        </div>
      )}

      {lightbox ? (
        <button
          type="button"
          className="frame-media"
          onClick={() => setOpen(true)}
          aria-label={`Inspect fullscreen: ${alt}`}
        >
          {image}
          <span className="frame-hint" aria-hidden="true">
            <Maximize2 size={12} /> Inspect
          </span>
        </button>
      ) : (
        <div className="frame-media">{image}</div>
      )}

      {caption && <figcaption className="frame-caption">{caption}</figcaption>}
      {open && (
        <Lightbox
          items={[{ src, alt, caption, meta }]}
          index={0}
          onIndexChange={() => {}}
          onClose={() => setOpen(false)}
        />
      )}
    </figure>
  );
}
