import { RefObject, useEffect } from 'react';

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => { const x = clamp(n); return x * x * (3 - 2 * x); };

/**
 * The frame's scroll arrival: as its section comes up the screen, `el` slides
 * in from (dx, dy) and fades up from 16%, tied to the scroll rather than a
 * timer, so it stops when you stop. Phones come in from closer. Off for
 * reduced motion and for screens tall enough to show the whole section at once.
 */
export function useArrival(el: RefObject<HTMLElement | null>, section: RefObject<HTMLElement | null>, dx: number, dy: number, lead = 45, span = 400) {
  useEffect(() => {
    const node = el.current;
    const host = section.current;
    if (!node || !host) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reset = () => { node.style.translate = ''; node.style.opacity = ''; };
    let raf = 0;
    const run = () => {
      raf = 0;
      if (reduce.matches || window.innerHeight > 1600) { reset(); return; }
      const top = host.getBoundingClientRect().top + Math.max(0, node.offsetTop - host.offsetTop);
      const f = ease((window.innerHeight - top - lead) / Math.min(span, window.innerHeight * 0.5));
      // phones: the same arrival from closer in, so it never hangs off the screen's edge
      const x = window.innerWidth <= 760 ? Math.min(dx, 24) : dx;
      node.style.translate = `${x * (1 - f)}px ${dy * (1 - f)}px`;
      node.style.opacity = String(0.16 + 0.84 * f);
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(run); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reduce.addEventListener('change', schedule);
    run();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduce.removeEventListener('change', schedule);
      reset();
    };
  }, [el, section, dx, dy, lead, span]);
}
