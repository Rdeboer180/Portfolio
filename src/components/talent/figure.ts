import { RefObject, useEffect, useState } from 'react';

export type Rig = { pose: (seconds: number, options?: object) => void };

export async function loadArt() {
  const [{ DrawRyan }, { choices }] = await Promise.all([
    import('./nodeZero/illustration'),
    import('./nodeZero/tools'),
  ]);
  return { DrawRyan, choices };
}
type Art = Awaited<ReturnType<typeof loadArt>>;

// The same drawing can be on the page, in a comparison and in a panel at once.
export function drawFigure({ DrawRyan, choices }: Art, el: HTMLElement | SVGGElement, stop: number, prefix: string): Rig {
  const drawing = DrawRyan.render(stop, choices[stop]);
  el.innerHTML = drawing.replaceAll('id="', `id="${prefix}-`).replaceAll('url(#', `url(#${prefix}-`);
  const rig = DrawRyan.rig(el.firstElementChild, stop, choices[stop]);
  rig.pose(0, { still: true });
  return rig;
}

// The article scrolls inside the flyout. Apply the preload margin to its actual scroller.
export function useNearView(ref: RefObject<Element | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    let up = el.parentElement;
    while (up && up !== document.body && !/auto|scroll/.test(getComputedStyle(up).overflowY)) up = up.parentElement;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          setNear(true);
        }
      },
      { root: up === document.body ? null : up, rootMargin: '400px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return near;
}
