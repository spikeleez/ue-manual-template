import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { withBase } from '@utils/url';

export interface VideoShowcaseProps {
  /** Local MP4 / WebM path inside `public/` (e.g. `/media/demo.mp4`) */
  src?: string;
  /** Optional YouTube video ID (loaded via privacy-enhanced youtube-nocookie facade) */
  youtubeId?: string;
  /** Optional Vimeo video ID (loaded on click via facade) */
  vimeoId?: string;
  /** Poster image shown before playback */
  poster?: string;
  title: string;
  caption?: string;
  windowTitle?: string;
  /** Ideal for short muted UE viewport loops replacing heavy GIFs */
  ambientLoop?: boolean;
}

/**
 * High-performance video showcase supporting:
 * 1. Local MP4/WebM files (auto-pauses when scrolled out of viewport).
 * 2. Privacy-enhanced YouTube / Vimeo click-to-load facades (zero third-party JS until play).
 */
export default function VideoShowcase({
  src,
  youtubeId,
  vimeoId,
  poster,
  title,
  caption,
  windowTitle,
  ambientLoop = false,
}: VideoShowcaseProps) {
  const [activated, setActivated] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const resolvedSrc = src ? withBase(src) : undefined;
  const resolvedPoster = poster
    ? withBase(poster)
    : youtubeId
      ? `https://i.ytimg.com/vi/${encodeURIComponent(youtubeId)}/hqdefault.jpg`
      : undefined;

  // Auto-pause local video when out of view to save GPU/battery
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !resolvedSrc) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        if (!visible && !video.paused) {
          video.pause();
        } else if (visible && ambientLoop && !reducedMotion) {
          video.play().catch(() => {});
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [resolvedSrc, ambientLoop]);

  const embedUrl = youtubeId
    ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0`
    : vimeoId
      ? `https://player.vimeo.com/video/${encodeURIComponent(vimeoId)}?autoplay=1&dnt=1`
      : undefined;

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
          <span style={{ fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
            {youtubeId ? 'YOUTUBE' : vimeoId ? 'VIMEO' : 'VIDEO'}
          </span>
        </div>
      )}

      <div className="video-aspect">
        {resolvedSrc ? (
          <video
            ref={videoRef}
            src={resolvedSrc}
            poster={resolvedPoster}
            controls={!ambientLoop}
            muted={ambientLoop}
            loop={ambientLoop}
            playsInline
            preload="metadata"
            aria-label={title}
          />
        ) : embedUrl && activated ? (
          <iframe
            src={embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="video-facade"
            onClick={() => setActivated(true)}
            aria-label={`Play video: ${title}`}
          >
            {resolvedPoster && (
              <img
                src={resolvedPoster}
                alt={title}
                className="video-facade-poster"
                loading="lazy"
                decoding="async"
              />
            )}
            <span className="video-play-btn">
              <Play size={16} fill="currentColor" />
              <span>Play — {title}</span>
            </span>
          </button>
        )}
      </div>

      {caption && <figcaption className="media-caption">{caption}</figcaption>}
    </figure>
  );
}
