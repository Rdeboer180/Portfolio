import {
  BinderLayout, PAGE_SIZE, emptySleeves, isOnPage, pageCount, pageOf, settleFirst, turnPage,
} from './binderPages';

const LAYOUTS: BinderLayout[] = ['desktop', 'tablet', 'phone'];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Every card a layout puts on screen, walking the pager from the first page to the last. */
const reachable = (n: number, layout: BinderLayout) => {
  const shown = new Set<number>();
  let first = settleFirst(0, n, layout);
  for (let turn = 0; turn <= n; turn++) {
    range(n).filter((i) => isOnPage(i, first, layout)).forEach((i) => shown.add(i));
    const next = turnPage(first, 1, n, layout);
    if (next === first) break;
    first = next;
  }
  return shown;
};

test('pages hold six on desktop, four on a tablet and three on a phone', () => {
  expect(PAGE_SIZE).toEqual({ desktop: 6, tablet: 4, phone: 3 });
  expect(LAYOUTS.map((layout) => pageCount(12, layout))).toEqual([2, 3, 4]);
  expect(LAYOUTS.map((layout) => pageCount(4, layout))).toEqual([1, 1, 2]);
  expect(LAYOUTS.map((layout) => pageCount(0, layout))).toEqual([1, 1, 1]);
});

test('empty sleeves top up the last page at every size, so the markup is the same at every width', () => {
  // Twelve fill every page size exactly.
  expect(emptySleeves(12)).toBe(0);
  // Four (the AEM filter): the spread needs two, the phone's second page needs two.
  expect(emptySleeves(4)).toBe(2);
  // Seven: the spread's second page needs five, the most any size needs.
  expect(emptySleeves(7)).toBe(5);
  expect(emptySleeves(0)).toBe(PAGE_SIZE.desktop);
  for (let n = 1; n <= 14; n++) {
    LAYOUTS.forEach((layout) => {
      const lastPage = pageCount(n, layout) - 1;
      const pocketsOnLastPage = range(n + emptySleeves(n)).filter((i) => isOnPage(i, lastPage * PAGE_SIZE[layout], layout));
      expect(pocketsOnLastPage).toHaveLength(PAGE_SIZE[layout]);
    });
  }
});

test('every card is reachable in every layout, at every collection size', () => {
  for (let n = 0; n <= 14; n++) {
    LAYOUTS.forEach((layout) => expect(reachable(n, layout)).toEqual(new Set(range(n))));
  }
});

test('a resize keeps the card on screen: the anchor lands on the page that holds it', () => {
  // A phone reader on the last page (cards 10 to 12, first pocket 9) widens the window.
  expect(settleFirst(9, 12, 'desktop')).toBe(6);
  expect(isOnPage(9, settleFirst(9, 12, 'desktop'), 'desktop')).toBe(true);
  expect(settleFirst(9, 12, 'tablet')).toBe(8);
  // Narrowing from the second spread keeps its first card at the top of the stack.
  expect(settleFirst(6, 12, 'phone')).toBe(6);
  expect(pageOf(6, 'phone')).toBe(2);
});

test('a filter that shrinks the collection clamps the anchor instead of showing an empty page', () => {
  // On the last spread of twelve, then the AEM filter leaves four studies.
  expect(settleFirst(6, 4, 'desktop')).toBe(0);
  expect(settleFirst(9, 4, 'phone')).toBe(3);
  expect(settleFirst(-1, 12, 'phone')).toBe(0);
});

test('turning stops at either end', () => {
  expect(turnPage(0, -1, 12, 'desktop')).toBe(0);
  expect(turnPage(6, 1, 12, 'desktop')).toBe(6);
  expect(turnPage(0, 1, 12, 'phone')).toBe(3);
  // An unsettled anchor (the tablet's 8, read on a phone) turns from its settled page.
  expect(turnPage(8, -1, 12, 'phone')).toBe(3);
});
