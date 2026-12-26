import { useEffect, type RefObject } from 'react';

// One lamp over the holo row (_holo-stock.scss). It follows a mouse, follows the
// scroll on a touch screen the way a card catches light as you turn it, and
// glides back to rest when nobody is there. Both cards read the same position,
// so the light crosses from one to the other. No timer runs while it rests.
const REST = .25;
const AWAY = 1.4;

export function useHoloLight(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const row = ref.current;
    if (!row || !('IntersectionObserver' in window)) return;
    if (matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches) return;
    const touch = matchMedia('(hover: none)').matches;
    let at = AWAY, to = AWAY, pace = 420, frame = 0, last = 0;

    const put = () => row.style.setProperty('--lamp', at.toFixed(4));
    const step = (now: number) => {
      at += (to - at) * (1 - Math.exp(-Math.min(50, now - last) / pace));
      last = now;
      frame = Math.abs(to - at) > .001 ? requestAnimationFrame(step) : 0;
      if (!frame) at = to;
      put();
    };
    const shine = (x: number, ms: number) => {
      to = x;
      pace = ms;
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
    };

    const follow = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const box = row.getBoundingClientRect();
      shine((e.clientX - box.left) / box.width, 90);
    };
    const leave = () => shine(REST, 260);
    const focus = (e: FocusEvent) => {
      const card = e.target instanceof Element && e.target.matches(':focus-visible') && e.target.closest('.holo');
      if (!card) return;
      const box = row.getBoundingClientRect(), mine = card.getBoundingClientRect();
      shine((mine.left + mine.width / 2 - box.left) / box.width, 260);
    };
    const scroll = () => {
      const box = row.getBoundingClientRect();
      shine(1.1 - 1.2 * (box.top + box.height) / (window.innerHeight + box.height), 120);
    };

    put();
    const seen = new IntersectionObserver(([entry]) => {
      if (touch) {
        window.removeEventListener('scroll', scroll);
        if (entry.isIntersecting) { window.addEventListener('scroll', scroll, { passive: true }); scroll(); }
      } else if (entry.isIntersecting) {
        // The light arrives once, crossing both cards on its way to rest.
        shine(REST, 420);
        seen.disconnect();
      }
    }, { threshold: touch ? 0 : .35 });
    seen.observe(row);
    row.addEventListener('pointermove', follow);
    row.addEventListener('pointerleave', leave);
    row.addEventListener('focusin', focus);
    row.addEventListener('focusout', leave);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener('scroll', scroll);
      row.removeEventListener('pointermove', follow);
      row.removeEventListener('pointerleave', leave);
      row.removeEventListener('focusin', focus);
      row.removeEventListener('focusout', leave);
    };
  }, [ref]);
}
