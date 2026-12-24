import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { Button } from './Button';
import { useAutoAdvance } from '../../hooks/use-auto-advance';
import { useI18n } from '../../i18n';

/**
 * VIEW — a rail of cards that drifts slowly by itself, in an endless loop.
 *
 * Generic over its items, so Work, Reels and Travel Reels share one
 * implementation and look the same. It stops while the mouse is over the cards
 * and when Pause is pressed; the arrows step one card. When it holds still is
 * decided in `useAutoAdvance`.
 *
 * The loop has no visible end: when the cards don't fit, the list is rendered
 * twice, and once the first copy has moved out the rail jumps back by exactly
 * one copy, which looks identical. The second copy is hidden from screen
 * readers and skipped by the keyboard. When all cards fit, nothing moves and
 * there are no controls.
 */

interface CarouselProps<T> {
  /**
   * Tolerates null/undefined on purpose: a content document written before a
   * collection existed arrives without that field, and a missing rail must
   * render as empty rather than throw and blank the whole page.
   */
  items: readonly T[] | null | undefined;
  /** Stable identity for React's reconciler. */
  keyOf: (item: T, index: number) => string;
  renderItem: (item: T) => ReactNode;
  /** Announced to assistive tech, e.g. "Our work". */
  label: string;
  /** Text, or a small block (e.g. a message with a button), when there are no items. */
  emptyMessage?: ReactNode;
  /** How fast the rail drifts, in pixels per second. */
  speed?: number;
}

/** Drawn, not typed: symbols like ▶ turn into emoji on some phones. */
const ICONS = {
  play: 'M8 5v14l11-7z',
  pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z',
  back: 'M14.7 5.3 16.1 6.7 10.8 12l5.3 5.3-1.4 1.4L8 12z',
  forward: 'M9.3 5.3 7.9 6.7 13.2 12l-5.3 5.3 1.4 1.4L16 12z',
};

const Icon = ({ path }: { path: string }) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
    <path d={path} />
  </svg>
);

/** One card plus the gap after it. */
const stepOf = (rail: HTMLElement): number => {
  const first = rail.firstElementChild as HTMLElement | null;
  if (!first) return 0;
  return first.getBoundingClientRect().width + (parseFloat(getComputedStyle(rail).columnGap) || 0);
};

export const Carousel = <T,>({
  items,
  keyOf,
  renderItem,
  label,
  emptyMessage = 'Nothing to show yet.',
  speed = 40,
}: CarouselProps<T>) => {
  const { t } = useI18n();
  const railRef = useRef<HTMLUListElement>(null);
  const [overflows, setOverflows] = useState(false);
  /** Exact position: browsers may round scrollLeft, which would stall a slow drift. */
  const position = useRef(0);

  const safeItems = Array.isArray(items) ? (items as readonly T[]) : [];
  const count = safeItems.length;

  // Do the cards fit? Checked again when the window or the items change.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return undefined;
    const measure = () => setOverflows(stepOf(rail) * count > rail.clientWidth + 1);
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    return () => observer.disconnect();
  }, [count]);

  const drift = (elapsedMs: number) => {
    const rail = railRef.current;
    if (!rail) return;
    // The visitor scrolled in the meantime: carry on from there.
    if (Math.abs(rail.scrollLeft - position.current) > 2) position.current = rail.scrollLeft;
    const loop = stepOf(rail) * count;
    let next = position.current + (speed * elapsedMs) / 1000;
    if (loop > 0 && next >= loop) next -= loop;
    position.current = next;
    rail.scrollLeft = next;
  };

  const auto = useAutoAdvance(railRef, { onFrame: drift, enabled: overflows });

  /** One card forward or back, landing exactly on a card. */
  const step = useCallback(
    (direction: -1 | 1) => {
      const rail = railRef.current;
      if (!rail) return;
      auto.hold();
      const card = stepOf(rail);
      if (card <= 0) return;
      const loop = card * count;
      // Make room first, by one identical copy, so there is always a next card.
      if (direction === 1 && rail.scrollLeft >= loop - 1) rail.scrollLeft -= loop;
      if (direction === -1 && rail.scrollLeft < card) rail.scrollLeft += loop;
      const current = rail.scrollLeft / card;
      const target =
        direction === 1 ? Math.floor(current + 0.05) + 1 : Math.ceil(current - 0.05) - 1;
      rail.scrollTo({ left: target * card, behavior: 'smooth' });
    },
    [auto, count]
  );

  if (count === 0) {
    return <div className="text-brand-200">{emptyMessage}</div>;
  }

  const card = 'w-[280px] shrink-0 sm:w-[320px] lg:w-[360px]';

  return (
    <div className="relative">
      <ul
        ref={railRef}
        aria-label={label}
        className="no-scrollbar flex gap-5 overflow-x-auto overscroll-x-contain"
      >
        {safeItems.map((item, index) => (
          <li key={keyOf(item, index)} className={card}>
            {renderItem(item)}
          </li>
        ))}
        {overflows &&
          safeItems.map((item, index) => (
            <li
              key={`copy-${keyOf(item, index)}`}
              aria-hidden="true"
              ref={(element) =>
                element?.querySelectorAll('a, button').forEach((control) => {
                  control.setAttribute('tabindex', '-1');
                })
              }
              className={card}
            >
              {renderItem(item)}
            </li>
          ))}
      </ul>

      {overflows && (
        <div className="mt-5 flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            aria-label={t(auto.paused ? 'carousel.play' : 'carousel.pause', { label })}
            onClick={auto.togglePaused}
          >
            <Icon path={auto.paused ? ICONS.play : ICONS.pause} />
          </Button>
          <Button
            variant="outline"
            size="sm"
            aria-label={t('carousel.back', { label })}
            onClick={() => step(-1)}
          >
            <Icon path={ICONS.back} />
          </Button>
          <Button
            variant="outline"
            size="sm"
            aria-label={t('carousel.forward', { label })}
            onClick={() => step(1)}
          >
            <Icon path={ICONS.forward} />
          </Button>
        </div>
      )}
    </div>
  );
};
