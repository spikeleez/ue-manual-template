import { useCallback, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { withBase } from '@utils/url';

export interface ImageCompareProps {
  /** Image displayed on the left ("before") side */
  beforeSrc: string;
  /** Image displayed on the right ("after") side */
  afterSrc: string;
  beforeAlt?: string;
  afterAlt?: string;
  beforeLabel?: string;
  afterLabel?: string;
  /** Initial split percentage (0-100) */
  initialPosition?: number;
  windowTitle?: string;
  caption?: string;
}

/**
 * Interactive Before / After comparison slider built for shaders, lighting passes,
 * LOD reduction, post-process effects, and procedural Unreal / Unity plugin tools.
 * Supports mouse drag, touch drag, and Left/Right keyboard arrows.
 */
export default function ImageCompare({
  beforeSrc,
  afterSrc,
  beforeAlt = 'Before state',
  afterAlt = 'After state',
  beforeLabel = 'Before',
  afterLabel = 'After',
  initialPosition = 50,
  windowTitle,
  caption,
}: ImageCompareProps) {
  const [position, setPosition] = useState(initialPosition);
  const [dragging, setDragging] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const box = boxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, pct)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(0, p - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(100, p + 4));
    }
  };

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
          <span style={{ fontSize: '0.74rem', fontVariantNumeric: 'tabular-nums', color: 'var(--text-muted)' }}>
            {Math.round(position)}%
          </span>
        </div>
      )}

      <div
        ref={boxRef}
        className="compare-box"
        role="slider"
        tabIndex={0}
        aria-label="Before and after image comparison slider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <img
          src={withBase(afterSrc)}
          alt={afterAlt}
          className="compare-img"
          loading="lazy"
          decoding="async"
        />

        <div
          className="compare-before-wrap"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={withBase(beforeSrc)}
            alt={beforeAlt}
            loading="lazy"
            decoding="async"
          />
        </div>

        <span className="compare-label compare-label-left">{beforeLabel}</span>
        <span className="compare-label compare-label-right">{afterLabel}</span>

        <div className="compare-divider" style={{ left: `${position}%` }}>
          <div className="compare-handle" aria-hidden="true">
            <MoveHorizontal size={16} />
          </div>
        </div>
      </div>

      {caption && <figcaption className="media-caption">{caption}</figcaption>}
    </figure>
  );
}
