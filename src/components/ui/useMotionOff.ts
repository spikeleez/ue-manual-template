import { useSyncExternalStore } from 'react';
import { getMotionLevel, onMotionChange } from '@utils/motion';

/** True when the reader, the site or the system turned motion off. */
export function useMotionOff(): boolean {
  return useSyncExternalStore(
    onMotionChange,
    () => getMotionLevel() === 'off',
    () => false
  );
}
