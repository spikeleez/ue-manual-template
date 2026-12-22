import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionOff } from '@components/ui/useMotionOff';

gsap.registerPlugin(ScrollTrigger);

export interface ScrollChoreographyProps {
  children: ReactNode;
  /** Animation preset applied as the element scrubs through the viewport */
  effect?: 'parallax' | 'scale-in' | 'lift';
  /** Travel distance in pixels for parallax/lift */
  intensity?: number;
  className?: string;
}

/**
 * GSAP ScrollTrigger scrubbed showcase wrapper.
 * Ideal for subtle depth parallax on Unreal Engine editor screenshots,
 * hero showcases, and interactive architecture previews.
 */
export default function ScrollChoreography({
  children,
  effect = 'scale-in',
  intensity = 32,
  className,
}: ScrollChoreographyProps) {
  const motionOff = useMotionOff();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (motionOff) return;

    const ctx = gsap.context(() => {
      if (effect === 'parallax') {
        gsap.fromTo(
          el,
          { y: intensity },
          {
            y: -intensity,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      } else if (effect === 'scale-in') {
        gsap.fromTo(
          el,
          { scale: 0.95, y: intensity * 0.65, opacity: 0.82 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              end: 'top 42%',
              scrub: 0.5,
            },
          }
        );
      } else {
        gsap.fromTo(
          el,
          { y: intensity, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [effect, intensity, motionOff]);

  return (
    <div ref={containerRef} className={className} style={{ willChange: 'transform' }}>
      {children}
    </div>
  );
}
