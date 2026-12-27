import { arriveAtHash } from './arriveAtHash';

let resize: () => void;
const disconnect = jest.fn();
const scrolled = jest.fn();
const original = window.ResizeObserver;

beforeEach(() => {
  jest.useFakeTimers();
  disconnect.mockClear();
  scrolled.mockClear();
  window.ResizeObserver = class {
    constructor(callback: () => void) { resize = callback; }
    observe() {}
    unobserve() {}
    disconnect = disconnect;
  } as unknown as typeof ResizeObserver;
  document.body.innerHTML = '<main id="main-content"><article id="p03"></article></main>';
  document.querySelectorAll('[id]').forEach((el) => {
    el.scrollIntoView = (options) => { scrolled(el.id, options); Object.assign(window, { scrollY: 1566 }); };
  });
  Object.assign(window, { scrollY: 0 });
});
afterEach(() => {
  jest.useRealTimers();
  window.ResizeObserver = original;
  window.history.replaceState(null, '', '/');
});

test('a direct link lands on its spot at once, and again when the page changes size', () => {
  window.history.replaceState(null, '', '/about/#p03');
  arriveAtHash();
  expect(scrolled).toHaveBeenCalledWith('p03', { behavior: 'instant', block: 'start' });
  resize();
  expect(scrolled).toHaveBeenCalledTimes(2);
});

test('it lets go as soon as the visitor scrolls, or after 2.5 seconds', () => {
  window.history.replaceState(null, '', '/about/#p03');
  arriveAtHash();
  Object.assign(window, { scrollY: 900 });
  resize();
  expect(scrolled).toHaveBeenCalledTimes(1);
  expect(disconnect).toHaveBeenCalledTimes(1);

  arriveAtHash();
  jest.advanceTimersByTime(2500);
  expect(disconnect).toHaveBeenCalledTimes(2);
});

test('no hash, an unknown one and the skip link leave the page where it is', () => {
  ['/about/', '/about/#video', '/about/#main-content'].forEach((url) => {
    window.history.replaceState(null, '', url);
    arriveAtHash()();
  });
  expect(scrolled).not.toHaveBeenCalled();
});
