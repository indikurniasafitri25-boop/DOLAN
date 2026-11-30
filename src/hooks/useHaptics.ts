import { useCallback } from 'react';

type HapticPattern = 'tap' | 'success' | 'error';

/**
 * Memberikan umpan balik getar (haptic) jika browser/perangkat mendukung Vibration API.
 */
export function useHaptics() {
  const triggerHaptic = useCallback((pattern: HapticPattern = 'tap') => {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
      return;
    }
    try {
      if (pattern === 'tap') {
        navigator.vibrate(12);
      } else if (pattern === 'success') {
        navigator.vibrate([18, 40, 28]);
      } else if (pattern === 'error') {
        navigator.vibrate([35, 30, 35]);
      }
    } catch {
      // Abaikan jika perangkat membatasi akses getar
    }
  }, []);

  return { triggerHaptic };
}
