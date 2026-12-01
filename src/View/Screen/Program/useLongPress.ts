import { useRef } from 'react';
import type React from 'react';

/**
 * A long press (half a second, held still) on an activity: starts choosing activities to delete. Moving cancels it
 * (a drag, a scroll); the click that follows a long press is swallowed (`consumed`).
 */
export const useLongPress = (delay = 500) => {
  const timer = useRef<number | undefined>(undefined);
  const fired = useRef(false);
  const origin = useRef({ x: 0, y: 0 });
  const stop = () => window.clearTimeout(timer.current);

  const bind = (onLong: () => void) => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest('.pg-stretch')) return;
      fired.current = false;
      origin.current = { x: e.clientX, y: e.clientY };
      stop();
      timer.current = window.setTimeout(() => {
        fired.current = true;
        try { navigator.vibrate?.(25); } catch { /* no vibration */ }
        onLong();
      }, delay);
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (Math.hypot(e.clientX - origin.current.x, e.clientY - origin.current.y) > 8) stop();
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    // The phone's own long-press menu
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  /** Was the last press a long one? (then its click does nothing else) */
  const consumed = () => {
    if (!fired.current) return false;
    fired.current = false;
    return true;
  };

  return { bind, consumed, stop };
};
