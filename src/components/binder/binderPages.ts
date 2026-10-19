// ============================================
// Binder paging: one list of pockets, three page sizes
// ============================================
//
// Every visible study is a pocket in one ordered list, followed by enough
// empty sleeves to top up the last page at any size. A page is a window onto
// that list: six pockets on desktop (the 3 × 2 spread), four on a tablet,
// three stacked on a phone, the same sizes as Fable's specimen. So the markup
// never depends on the viewport. Only which pockets are on is state, and that
// state is a single number, the first pocket on screen.
//
// That anchor survives a resize and a filter because it is settled, never
// recomputed: clamp it to the cards that exist, then snap it to the start of
// the page that holds it. A phone reader on cards 10 to 12 who widens the
// window lands on the spread with cards 7 to 12, so the card they were looking
// at stays on screen, and no card is ever stranded between pages.

export type BinderLayout = 'desktop' | 'tablet' | 'phone';

export const PAGE_SIZE: Record<BinderLayout, number> = { desktop: 6, tablet: 4, phone: 3 };

/**
 * The layout the first render assumes. It has to be the layout of the
 * prerender's own viewport (Playwright's default, 1280 wide): the pager's
 * count is text, and text the static file and the first client render
 * disagree on throws the prerendered page away (#418). The measured layout
 * arrives after mount.
 */
export const DEFAULT_LAYOUT: BinderLayout = 'desktop';

/** Keep in step with the two breakpoints in _binder.scss. */
export const LAYOUT_QUERIES: Record<Exclude<BinderLayout, 'desktop'>, string> = {
  phone: '(max-width: 599.98px)',
  tablet: '(min-width: 600px) and (max-width: 1023.98px)',
};

/** The number of empty sleeves that tops up the last page at every size. A selection with no studies still draws one spread. */
export const emptySleeves = (itemCount: number): number => {
  if (itemCount === 0) return PAGE_SIZE.desktop;
  return Math.max(...Object.values(PAGE_SIZE).map((size) => (size - (itemCount % size)) % size));
};

export const pageCount = (itemCount: number, layout: BinderLayout): number =>
  Math.max(1, Math.ceil(itemCount / PAGE_SIZE[layout]));

/** The page that starts at (or holds) pocket `first`. */
export const pageOf = (first: number, layout: BinderLayout): number => Math.floor(first / PAGE_SIZE[layout]);

/** A first pocket valid for these cards and this layout: inside the cards, on a page boundary. */
export const settleFirst = (first: number, itemCount: number, layout: BinderLayout): number => {
  const last = Math.max(0, itemCount - 1);
  return pageOf(Math.min(Math.max(0, first), last), layout) * PAGE_SIZE[layout];
};

/** One page forward (`1`) or back (`-1`), stopping at either end. */
export const turnPage = (first: number, direction: 1 | -1, itemCount: number, layout: BinderLayout): number =>
  settleFirst(settleFirst(first, itemCount, layout) + direction * PAGE_SIZE[layout], itemCount, layout);

/** Whether pocket `index` is on the page that starts at `first`. Empty sleeves count, so a short last page stays a full page. */
export const isOnPage = (index: number, first: number, layout: BinderLayout): boolean =>
  index >= first && index < first + PAGE_SIZE[layout];
