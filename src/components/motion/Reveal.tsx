import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { useMotionOff } from '@components/ui/useMotionOff';

export interface RevealProps {
  children: ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?: number;
  delay?: number;
  duration?: number;
  once?: boolean;
  className?: string;
}

const OFFSETS: Record<NonNullable<RevealProps['direction']>, { x: number; y: number }> = {
  up: { x: 0, y: 1 },
  down: { x: 0, y: -1 },
  left: { x: 1, y: 0 },
  right: { x: -1, y: 0 },
  none: { x: 0, y: 0 },
};

/**
 * Declarative viewport-triggered entrance animation powered by Motion.
 * Content shows instantly when motion is off and without JavaScript
 * (the `[data-reveal]` rule in BaseLayout).
 */
export default function Reveal({
  children,
  direction = 'up',
  distance = 24,
  delay = 0,
  duration = 0.55,
  once = true,
  className,
}: RevealProps) {
  const prefersReduced = useMotionOff();
  const offset = OFFSETS[direction];

  return (
    <motion.div
      className={className}
      data-reveal
      initial={prefersReduced ? false : { opacity: 0, x: offset.x * distance, y: offset.y * distance }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
      }}
      viewport={{ once, amount: 0.16 }}
      transition={{
        duration: prefersReduced ? 0 : duration,
        delay: prefersReduced ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
