import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

/**
 * Drives a slow, continuous movement, and knows when NOT to move.
 *
 * `onFrame` runs on every animation frame with the time since the last one, so
 * the speed is the same on every screen. It holds still while the visitor:
 *   - has the mouse over it, or keyboard focus inside it
 *   - has just used the arrows, swiped or scrolled (for `holdAfterInteractionMs`)
 *   - has pressed Pause
 *   - can't see it (scrolled away, or the browser tab is hidden)
 * and it starts paused for visitors who ask for reduced motion
 * (they can still press Play).
 *
 * Holding still while someone looks or reads, plus a visible Pause button,
 * is what WCAG 2.2.2 (Pause, Stop, Hide) asks of moving content.
 */

interface Options {
  onFrame: (elapsedMs: number) => void;
  /** False when there is nothing to move, e.g. everything already fits. */
  enabled?: boolean;
  holdAfterInteractionMs?: number;
}

interface AutoAdvance {
  /** True while the visitor has paused it with the button. */
  paused: boolean;
  togglePaused: () => void;
  /** Call after any manual navigation so the movement doesn't fight it. */
  hold: () => void;
}

/** After a pause or a slow frame, continue gently instead of jumping ahead. */
const MAX_FRAME_MS = 100;

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const useAutoAdvance = (
  containerRef: RefObject<HTMLElement>,
  { onFrame, enabled = true, holdAfterInteractionMs = 3000 }: Options
): AutoAdvance => {
  const [paused, setPaused] = useState<boolean>(prefersReducedMotion);
  const holdUntil = useRef(0);
  const hovering = useRef(false);
  const focused = useRef(false);
  const visible = useRef(true);

  // Keep the latest callback without restarting the loop on every render.
  const frameRef = useRef(onFrame);
  frameRef.current = onFrame;

  const hold = useCallback(() => {
    holdUntil.current = Date.now() + holdAfterInteractionMs;
  }, [holdAfterInteractionMs]);

  const togglePaused = useCallback(() => {
    holdUntil.current = 0; // Play means now
    setPaused((current) => !current);
  }, []);

  // Hover, focus and touch on the container itself.
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    const listeners: Array<[string, EventListener]> = [
      // A tap also "enters" but never leaves; touch is covered by hold() below.
      [
        'pointerenter',
        (event) => {
          if ((event as PointerEvent).pointerType !== 'touch') hovering.current = true;
        },
      ],
      ['pointerleave', () => (hovering.current = false)],
      // Keyboard focus only: a clicked link keeps focus and would hold it forever.
      [
        'focusin',
        (event) => (focused.current = (event.target as HTMLElement).matches(':focus-visible')),
      ],
      ['focusout', () => (focused.current = false)],
      ['pointerdown', hold],
      ['wheel', hold],
      ['touchstart', hold],
      ['touchmove', hold],
    ];
    listeners.forEach(([type, listener]) =>
      element.addEventListener(type, listener, { passive: true })
    );
    return () =>
      listeners.forEach(([type, listener]) => element.removeEventListener(type, listener));
  }, [containerRef, hold]);

  // Only move while it is on screen.
  useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry?.isIntersecting ?? true;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [containerRef]);

  useEffect(() => {
    if (paused || !enabled) return undefined;
    let last: number | null = null;
    let id = 0;
    const frame = (now: number) => {
      const elapsed = last === null ? 0 : Math.min(now - last, MAX_FRAME_MS);
      last = now;
      const busy =
        hovering.current ||
        focused.current ||
        !visible.current ||
        document.hidden ||
        Date.now() < holdUntil.current;
      if (!busy && elapsed > 0) frameRef.current(elapsed);
      id = window.requestAnimationFrame(frame);
    };
    id = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(id);
  }, [paused, enabled]);

  return { paused, togglePaused, hold };
};
