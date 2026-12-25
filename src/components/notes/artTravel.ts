// Carry only the selected cartridge. Archive rows have no matching art.
type Page = 'index' | 'note';
let departure: { page: Page; at: number; slug?: string; box?: DOMRect } | undefined;

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function artwork(root: HTMLElement, slug?: string) {
  return Array.from(root.querySelectorAll<HTMLElement>('[data-note-art]'))
    .find(el => el.dataset.noteArt === slug);
}

export function leave(page: Page, root: HTMLElement | null, slug?: string) {
  const selected = slug ?? root?.dataset.selected;
  departure = { page, slug: selected, at: performance.now(), box: root ? artwork(root, selected)?.getBoundingClientRect() : undefined };
}

export function arrive(page: Page, root: HTMLElement | null) {
  const from = departure;
  departure = undefined;
  if (!root || !from || from.page === page || performance.now() - from.at > 4000) return;
  if (still()) return from.slug;
  const art = artwork(root, from.slug);
  const box = from.box;
  if (art && box?.width && box.bottom > 0 && box.top < window.innerHeight) {
    const to = art.getBoundingClientRect();
    if (to.width) {
      const x = box.left + box.width / 2 - to.left - to.width / 2;
      const y = box.top + box.height / 2 - to.top - to.height / 2;
      art.animate([
        { translate: `${x}px ${y}px` },
        { scale: 1.045, offset: 0.55 },
        { translate: '0 0', scale: 1 },
      ], { duration: 460, easing: 'cubic-bezier(.2,.8,0,1)' });
    }
  }
  return from.slug;
}
