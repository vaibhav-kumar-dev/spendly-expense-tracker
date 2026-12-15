import { useEffect } from 'react';

/** One delegated listener: sets --mx / --my on the `.glass` tile under the pointer, for the CSS spotlight. */
export function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let last: HTMLElement | null = null;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const tile = (e.target as Element | null)?.closest<HTMLElement>('.glass') ?? null;
        if (last && last !== tile) {
          last.style.removeProperty('--mx');
          last.style.removeProperty('--my');
        }
        last = tile;
        if (!tile) return;
        const r = tile.getBoundingClientRect();
        tile.style.setProperty('--mx', `${e.clientX - r.left}px`);
        tile.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', onMove);
    };
  }, []);
}
