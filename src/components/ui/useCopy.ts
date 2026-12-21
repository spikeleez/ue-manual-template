import { useCallback, useEffect, useRef, useState } from 'react';

/** Clipboard helper: `copied` holds the key of the last copied item for ~1.8 s. */
export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async (text: string, key = 'default') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return; // Clipboard is blocked (insecure origin or permissions)
    }
    setCopied(key);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 1800);
  }, []);

  return { copied, copy };
}
