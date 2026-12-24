import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';

import { Carousel } from './Carousel';

/**
 * jsdom has no layout, so sizes are set by hand: 300px cards without a gap in a
 * 400px-wide rail. Three cards overflow; one fits.
 */
const renderCarousel = (items = ['a', 'b', 'c']) => {
  render(
    <Carousel
      items={items}
      keyOf={(item) => item}
      renderItem={(item) => <a href={`#${item}`}>{item}</a>}
      label="Our work"
      speed={100}
    />
  );
  const rail = screen.getByRole('list', { name: 'Our work' });
  rail.scrollTo = vi.fn();
  return rail;
};

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'performance',
      'Date',
    ],
  });
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 300,
  } as DOMRect);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Carousel', () => {
  it('drifts slowly and continuously on its own', () => {
    const rail = renderCarousel();

    wait(500);
    const halfway = rail.scrollLeft;
    wait(500);

    expect(halfway).toBeGreaterThan(30);
    expect(halfway).toBeLessThan(60);
    expect(rail.scrollLeft).toBeGreaterThan(80);
    expect(rail.scrollLeft).toBeLessThan(110);
  });

  it('loops without an end: after one full set it is back at the start', () => {
    const rail = renderCarousel();

    rail.scrollLeft = 890; // one set is 3 × 300 = 900px
    wait(500);

    expect(rail.scrollLeft).toBeGreaterThan(0);
    expect(rail.scrollLeft).toBeLessThan(60);
  });

  it('stops while the mouse is over the cards and carries on after', () => {
    const rail = renderCarousel();
    wait(300);

    fireEvent.pointerEnter(rail, { pointerType: 'mouse' });
    const held = rail.scrollLeft;
    wait(3000);
    expect(rail.scrollLeft).toBe(held);

    fireEvent.pointerLeave(rail);
    wait(300);
    expect(rail.scrollLeft).toBeGreaterThan(held);
  });

  it('stops on Pause and starts again on Play', () => {
    const rail = renderCarousel();
    wait(300);

    fireEvent.click(screen.getByRole('button', { name: 'Pause Our work' }));
    const held = rail.scrollLeft;
    wait(3000);
    expect(rail.scrollLeft).toBe(held);

    // Regression: the Play button keeps focus and the mouse after the click;
    // that must not keep the rail still.
    const play = screen.getByRole('button', { name: 'Play Our work' });
    play.focus();
    fireEvent.click(play);
    wait(300);
    expect(rail.scrollLeft).toBeGreaterThan(held);
  });

  it('the arrows step to the next and previous card, then it waits a moment', () => {
    const rail = renderCarousel();

    rail.scrollLeft = 450;
    fireEvent.click(screen.getByRole('button', { name: /forwards/i }));
    expect(rail.scrollTo).toHaveBeenLastCalledWith({ left: 600, behavior: 'smooth' });

    wait(2000);
    expect(rail.scrollLeft).toBe(450);

    fireEvent.click(screen.getByRole('button', { name: /backwards/i }));
    expect(rail.scrollTo).toHaveBeenLastCalledWith({ left: 300, behavior: 'smooth' });
  });

  it('going back from the first card continues into the last', () => {
    const rail = renderCarousel();

    fireEvent.click(screen.getByRole('button', { name: /backwards/i }));

    expect(rail.scrollLeft).toBe(900);
    expect(rail.scrollTo).toHaveBeenCalledWith({ left: 600, behavior: 'smooth' });
  });

  it('hides the second copy from screen readers and the keyboard', () => {
    renderCarousel();

    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    const copies = document.querySelectorAll('li[aria-hidden="true"] a');
    expect(copies).toHaveLength(3);
    copies.forEach((link) => expect(link).toHaveAttribute('tabindex', '-1'));
  });

  it('stays still, without controls, when every card fits', () => {
    const rail = renderCarousel(['a']);
    wait(1000);

    expect(rail.scrollLeft).toBe(0);
    expect(document.querySelectorAll('li')).toHaveLength(1);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('starts paused for visitors who prefer reduced motion', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) => ({ matches: query.includes('reduce') }) as MediaQueryList
    );
    const rail = renderCarousel();
    wait(1000);

    expect(rail.scrollLeft).toBe(0);
    expect(screen.getByRole('button', { name: 'Play Our work' })).toBeInTheDocument();
  });
});
