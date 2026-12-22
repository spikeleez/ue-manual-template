import { useEffect, useRef } from 'react';
import { useMotionOff } from '@components/ui/useMotionOff';

export type ParticlePreset = 'embers' | 'dust' | 'constellation' | 'nodes';

export interface ParticleFieldProps {
  /** Visual particle behavior preset */
  preset?: ParticlePreset;
  /** Approximate number of particles on a 1280px wide viewport */
  density?: number;
  /** Movement speed multiplier */
  speed?: number;
  /** React gently to pointer movement */
  interactive?: boolean;
  /** Override particle color (defaults to CSS `--accent` token) */
  color?: string;
  /** Overall canvas opacity (0 to 1) */
  opacity?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

/** Read from the canvas, not the root: a parent `data-accent` may override the page accent. */
function readAccentColor(canvas: HTMLCanvasElement): string {
  return getComputedStyle(canvas).getPropertyValue('--accent').trim() || '#f0a83a';
}

/**
 * Lightweight, zero-dependency High-DPI Canvas particle system.
 * - Auto-pauses when off-screen (IntersectionObserver) or when the browser tab is hidden.
 * - Respects the motion level (`off` renders a single static ambient frame).
 * - Automatically tracks the active CSS `--accent` token when `color` is omitted.
 */
export default function ParticleField({
  preset = 'embers',
  density = 46,
  speed = 1,
  interactive = true,
  color,
  opacity = 0.72,
  className,
}: ParticleFieldProps) {
  const reducedMotion = useMotionOff();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let activeColor = color || readAccentColor(canvas);
    const pointer = { x: -9999, y: -9999, active: false };
    let particles: Particle[] = [];

    const createParticle = (initial = true): Particle => {
      const baseSpeed = 0.25 * speed;
      if (preset === 'embers') {
        return {
          x: Math.random() * width,
          y: initial ? Math.random() * height : height + 10,
          vx: (Math.random() - 0.5) * 0.35 * speed,
          vy: -(0.22 + Math.random() * 0.55) * speed,
          radius: 1.1 + Math.random() * 2.1,
          alpha: 0.2 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2,
        };
      }
      if (preset === 'constellation') {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * baseSpeed * 1.6,
          vy: (Math.random() - 0.5) * baseSpeed * 1.6,
          radius: 1.3 + Math.random() * 1.4,
          alpha: 0.35 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
        };
      }
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * baseSpeed,
        vy: (Math.random() - 0.5) * baseSpeed,
        radius: preset === 'nodes' ? 1.8 + Math.random() * 1.6 : 1 + Math.random() * 1.9,
        alpha: 0.16 + Math.random() * 0.48,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const scaleFactor = Math.min(1.3, Math.max(0.45, (width * height) / (1280 * 520)));
      const targetCount = Math.max(12, Math.round(density * scaleFactor));
      particles = Array.from({ length: targetCount }, () => createParticle(true));
      // Resizing clears the canvas, and with reduced motion nothing else repaints it
      if (reducedMotion) drawFrame(0, false);
    };

    const drawFrame = (time: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (animate) {
          if (preset === 'embers') {
            p.x += p.vx + Math.sin(time * 0.0012 + p.phase) * 0.18;
            p.y += p.vy;
            if (p.y < -12 || p.x < -12 || p.x > width + 12) {
              Object.assign(p, createParticle(false));
            }
          } else {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -10) p.x = width + 10;
            if (p.x > width + 10) p.x = -10;
            if (p.y < -10) p.y = height + 10;
            if (p.y > height + 10) p.y = -10;
          }

          if (interactive && pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            const influence = 135;
            if (distSq > 0 && distSq < influence * influence) {
              const dist = Math.sqrt(distSq);
              const force = ((influence - dist) / influence) * 0.42;
              p.x += (dx / dist) * force;
              p.y += (dy / dist) * force;
            }
          }
        }

        const pulse = 0.72 + 0.28 * Math.sin(time * 0.002 + p.phase);
        ctx.globalAlpha = p.alpha * pulse;
        ctx.fillStyle = activeColor;

        if (preset === 'nodes') {
          ctx.fillRect(p.x - p.radius * 0.6, p.y - p.radius * 0.6, p.radius * 1.2, p.radius * 1.2);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (preset === 'constellation') {
        const maxDist = 118;
        ctx.strokeStyle = activeColor;
        ctx.lineWidth = 0.8;
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.hypot(dx, dy);
            if (dist < maxDist) {
              ctx.globalAlpha = (1 - dist / maxDist) * 0.24;
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.stroke();
            }
          }
        }
      }

      ctx.globalAlpha = 1;
    };

    const tick = (time: number) => {
      if (!isVisible || document.hidden) return;
      drawFrame(time, true);
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      window.cancelAnimationFrame(rafId);
      if (isVisible && !document.hidden && !reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 && pointer.x <= width && pointer.y >= 0 && pointer.y <= height;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        start();
      },
      { threshold: 0.02 }
    );

    const themeObserver = new MutationObserver(() => {
      if (color) return;
      activeColor = readAccentColor(canvas);
      if (reducedMotion) drawFrame(0, false);
    });

    resize();
    observer.observe(canvas);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-accent'],
    });

    window.addEventListener('resize', resize, { passive: true });
    if (interactive) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    // The loop stops itself in a background tab, so it has to be restarted here
    document.addEventListener('visibilitychange', start);
    start();

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', start);
      window.removeEventListener('resize', resize);
      if (interactive) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, [preset, density, speed, interactive, color, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        opacity,
      }}
    />
  );
}
