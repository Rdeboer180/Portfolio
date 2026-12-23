// The stopwatch travels between the notes index and the lead note. One page
// records where it was as it unmounts; the next picks it up from there, so it
// works the same for a click, "All notes" and the browser's Back and Forward.

type Page = 'index' | 'note';
interface Departure {
  page: Page;
  at: number;
  slug?: string;
  watch?: { x: number; y: number; width: number };
  stage?: { node: HTMLElement; box: DOMRect };
}

const SOFT = 'cubic-bezier(0.2, 0.8, 0, 1)';   // --ease-out
const CARRY = 'cubic-bezier(0.45, 0, 0, 1)';   // picked up, then a soft landing
const FLIGHT = 760;
/** The clock runs out on the way: it reads 0:03 when picked up and 0:00 as it lands. */
const TICKS: [number, string][] = [[0, '0:03'], [210, '0:02'], [440, '0:01'], [680, '0:00']];

let departure: Departure | null = null;
let timers: ReturnType<typeof setTimeout>[] = [];

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const findWatch = (root: HTMLElement) => root.querySelector<HTMLElement>('[data-note-watch]');

function place(watch: HTMLElement) {
  const box = watch.getBoundingClientRect();
  if (box.bottom < 0 || box.top > window.innerHeight) return undefined;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: watch.offsetWidth };
}

/** Call as a page unmounts, while its elements are still on the page. */
export function leave(page: Page, root: HTMLElement | null, slug?: string) {
  departure = { page, slug, at: performance.now() };
  if (!root || still()) return;
  const watch = findWatch(root);
  if (watch) departure.watch = place(watch);
  const stage = root.querySelector<HTMLElement>('[data-watch-stage]');
  if (stage && departure.watch) departure.stage = { node: stage.cloneNode(true) as HTMLElement, box: stage.getBoundingClientRect() };
}

/** The other page's departure, if it just happened. Read once. */
function arrivedFrom(page: Page) {
  if (!departure || departure.page === page || performance.now() - departure.at > 4000) return null;
  const from = departure;
  departure = null;
  // Anything still settling from the trip before this one stops here, not in
  // leave(): StrictMode runs a mount's cleanup once while the page stays.
  timers.forEach(clearTimeout);
  timers = [];
  document.querySelectorAll('[data-watch-ghost]').forEach((ghost) => ghost.remove());
  return from;
}

function fly(watch: HTMLElement, from: NonNullable<Departure['watch']>, countdown: boolean) {
  const to = place(watch);
  if (!to) return;
  const scale = from.width / to.width;
  watch.animate(
    [{ translate: `${from.x - to.x}px ${from.y - to.y}px`, scale }, { translate: '0 0', scale: 1 }],
    { duration: FLIGHT, easing: CARRY, fill: 'backwards' },
  );
  // Lifted, it leans back into the turn, and its shadow falls away and softens.
  const lift = to.width / 212;   // the height it is raised, at its drawn size
  const body = watch.querySelector<HTMLElement>('.note-watch__case');
  body?.animate(
    [{ transform: 'none' }, { transform: `translateY(${-24 * lift}px) rotate(-13deg)`, offset: 0.42 }, { transform: 'none' }],
    { duration: FLIGHT, easing: 'ease-in-out' },
  );
  watch.querySelector('.note-watch__cast')?.animate(
    [{ transform: 'none', opacity: 1 }, { transform: `translateY(${22 * lift}px) scale(1.12)`, opacity: 0.45, offset: 0.42 }, { transform: 'none', opacity: 1 }],
    { duration: FLIGHT, easing: 'ease-in-out' },
  );
  if (!countdown || !body) return;
  const digits = watch.querySelector('.note-watch__lcd')?.firstChild;
  if (digits) TICKS.forEach(([ms, text]) => {
    if (!ms) digits.nodeValue = text;
    else timers.push(setTimeout(() => { digits.nodeValue = text; }, ms));
  });
  // Time's up: one short buzz.
  body.animate(
    [0, 1.6, -1.6, 1.2, -1.2, 0.6, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })),
    { duration: 280, delay: FLIGHT - 20, easing: 'linear' },
  );
}

/** What the stopwatch was lying on stays behind: the screen slides off and the pencil rolls away. */
function clearDesk({ node, box }: NonNullable<Departure['stage']>) {
  node.setAttribute('data-watch-ghost', '');
  node.setAttribute('aria-hidden', 'true');
  Object.assign(node.style, { position: 'fixed', inset: 'auto', left: `${box.x}px`, top: `${box.y}px`, width: `${box.width}px`, height: `${box.height}px`, margin: '0', zIndex: '1', pointerEvents: 'none' });
  document.body.appendChild(node);
  node.querySelector('[data-desk="screen"]')?.animate([{ translate: '0 0' }, { translate: '-6% 46%' }], { duration: 300, easing: 'cubic-bezier(0.4, 0, 0.8, 0.6)', fill: 'forwards' });
  node.querySelector('[data-desk="pencil"]')?.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '70% 90%', rotate: '26deg' }], { duration: 280, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
  node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 40, easing: 'linear', fill: 'forwards' }).finished
    .then(() => node.remove(), () => node.remove());
}

/** The index is back: the screen and pencil are put down again under the stopwatch. */
function setDesk(stage: HTMLElement) {
  stage.querySelector('[data-desk="screen"]')?.animate([{ translate: '-6% 34%', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 520, easing: SOFT, fill: 'backwards' });
  stage.querySelector('[data-desk="pencil"]')?.animate([{ translate: '46% 40%', rotate: '20deg', opacity: 0 }, { translate: '0 0', rotate: '0deg', opacity: 1 }], { duration: 560, delay: 160, easing: SOFT, fill: 'backwards' });
}

/** Call once the page is laid out and scrolled. Returns the note just left, on the index. */
export function arrive(page: Page, root: HTMLElement | null) {
  const from = arrivedFrom(page);
  if (!from || !root) return undefined;
  if (still()) return from.slug;
  const watch = findWatch(root);
  if (watch && from.watch) {
    fly(watch, from.watch, page === 'note');
    if (page === 'note' && from.stage) clearDesk(from.stage);
    const stage = root.querySelector<HTMLElement>('[data-watch-stage]');
    if (stage) setDesk(stage);
  }
  root.querySelectorAll('[data-arrives]').forEach((el) => {
    el.animate([{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }], { duration: 480, delay: 200, easing: SOFT, fill: 'backwards' });
  });
  return from.slug;
}
