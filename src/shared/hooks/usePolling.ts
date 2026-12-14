import { useEffect, useRef } from 'react';

/** Calls `callback` every `intervalMs` while `enabled` is true. */
export function usePolling(callback: () => void, intervalMs: number, enabled: boolean) {
  const latest = useRef(callback);
  useEffect(() => {
    latest.current = callback;
  });
  useEffect(() => {
    if (!enabled) return undefined;
    const id = setInterval(() => latest.current(), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, enabled]);
}
