// The lead's art travels between the notes index and its note. One page
// records where it was as it unmounts; the next picks it up from there, so it
// works the same for a click, "All notes" and the browser's Back and Forward.

type Page = 'index' | 'note';
interface Departure {
  page: Page;
  at: number;
  slug?: string;
  art?: { name: string; x: number; y: number; width: number };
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
const findArt = (root: HTMLElement) => root.querySelector<HTMLElement>('[data-note-art]');

function place(art: HTMLElement) {
  const box = art.getBoundingClientRect();
  if (box.bottom < 0 || box.top > window.innerHeight) return undefined;
  return { name: art.dataset.noteArt ?? '', x: box.x + box.width / 2, y: box.y + box.height / 2, width: art.offsetWidth };
}

/** Call as a page unmounts, while its elements are still on the page. */
export function leave(page: Page, root: HTMLElement | null, slug?: string) {
  departure = { page, slug, at: performance.now() };
  if (!root || still()) return;
  const art = findArt(root);
  if (art) departure.art = place(art);
  const stage = root.querySelector<HTMLElement>('[data-art-stage]');
  if (stage && departure.art) departure.stage = { node: stage.cloneNode(true) as HTMLElement, box: stage.getBoundingClientRect() };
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
  document.querySelectorAll('[data-art-ghost]').forEach((ghost) => ghost.remove());
  return from;
}

function fly(art: HTMLElement, from: NonNullable<Departure['art']>, page: Page) {
  const to = place(art);
  if (!to) return;
  const scale = from.width / to.width;
  art.animate(
    [{ translate: `${from.x - to.x}px ${from.y - to.y}px`, scale }, { translate: '0 0', scale: 1 }],
    { duration: FLIGHT, easing: CARRY, fill: 'backwards' },
  );
  // Lifted, it leans back into the turn, and its shadow falls away and softens.
  const watch = to.name === 'watch';
  const lift = watch ? to.width / 212 : 1;   // the height it is raised, at its drawn size
  const lean = watch ? -13 : -5;             // paper is held flatter than a stopwatch
  const body = art.querySelector<HTMLElement>('[data-art-body]');
  body?.animate(
    [{ transform: 'none' }, { transform: `translateY(${-24 * lift}px) rotate(${lean}deg)`, offset: 0.42 }, { transform: 'none' }],
    { duration: FLIGHT, easing: 'ease-in-out' },
  );
  art.querySelector('[data-art-cast]')?.animate(
    [{ transform: 'none', opacity: 1 }, { transform: `translateY(${22 * lift}px) scale(1.12)`, opacity: 0.45, offset: 0.42 }, { transform: 'none', opacity: 1 }],
    { duration: FLIGHT, easing: 'ease-in-out' },
  );
  // Ten concepts leave the index. Beside the note only the starred ones stay strong.
  art.querySelectorAll('[data-art-rest]').forEach((board) => {
    board.animate([{ opacity: page === 'note' ? 1 : 0.3 }, {}], { duration: 360, delay: FLIGHT - 260, easing: SOFT, fill: 'backwards' });
  });
  if (!watch || page !== 'note' || !body) return;
  const digits = art.querySelector('.note-watch__lcd')?.firstChild;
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

/** What lay around the art stays behind: the paper slides off and the pencil rolls away. */
function clearDesk({ node, box }: NonNullable<Departure['stage']>) {
  node.setAttribute('data-art-ghost', '');
  node.setAttribute('aria-hidden', 'true');
  Object.assign(node.style, { position: 'fixed', inset: 'auto', left: `${box.x}px`, top: `${box.y}px`, width: `${box.width}px`, height: `${box.height}px`, margin: '0', zIndex: '1', pointerEvents: 'none' });
  document.body.appendChild(node);
  node.querySelectorAll('[data-desk="paper"]').forEach((el) => el.animate([{ translate: '0 0' }, { translate: '-6% 46%' }], { duration: 300, easing: 'cubic-bezier(0.4, 0, 0.8, 0.6)', fill: 'forwards' }));
  node.querySelector('[data-desk="pencil"]')?.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '70% 90%', rotate: '26deg' }], { duration: 280, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
  node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 40, easing: 'linear', fill: 'forwards' }).finished
    .then(() => node.remove(), () => node.remove());
}

/** The index is back: the paper and pencil are put down again around the art. */
function setDesk(stage: HTMLElement) {
  stage.querySelectorAll('[data-desk="paper"]').forEach((el) => el.animate([{ translate: '-6% 34%', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 520, easing: SOFT, fill: 'backwards' }));
  stage.querySelector('[data-desk="pencil"]')?.animate([{ translate: '46% 40%', rotate: '20deg', opacity: 0 }, { translate: '0 0', rotate: '0deg', opacity: 1 }], { duration: 560, delay: 160, easing: SOFT, fill: 'backwards' });
}

/** Call once the page is laid out and scrolled. Returns the note just left, on the index. */
export function arrive(page: Page, root: HTMLElement | null) {
  const from = arrivedFrom(page);
  if (!from || !root) return undefined;
  if (still()) return from.slug;
  const art = findArt(root);
  if (art && from.art?.name === art.dataset.noteArt) {
    fly(art, from.art as NonNullable<Departure['art']>, page);
    if (page === 'note' && from.stage) clearDesk(from.stage);
    const stage = root.querySelector<HTMLElement>('[data-art-stage]');
    if (stage) setDesk(stage);
  }
  root.querySelectorAll('[data-arrives]').forEach((el) => {
    el.animate([{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }], { duration: 480, delay: 200, easing: SOFT, fill: 'backwards' });
  });
  return from.slug;
}
