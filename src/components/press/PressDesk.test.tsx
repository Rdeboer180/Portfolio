import React from 'react';
import { act, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PressDesk from './PressDesk';

const desk = () => {
  const { container } = render(<MemoryRouter><PressDesk /></MemoryRouter>);
  return {
    frame: () => container.querySelector('iframe')!,
    hatched: () => container.querySelector('.deskProof__shot')!.classList.contains('is-hatched'),
  };
};
/** What the frame's load turned up: a page's HTML, or null for a browser error page. */
const load = (frame: HTMLIFrameElement, html: string | null) => {
  const page = html === null ? null : new DOMParser().parseFromString(html, 'text/html');
  if (page) Object.defineProperties(page, { URL: { value: 'http://localhost/lab/' }, readyState: { value: 'complete' } });
  Object.defineProperty(frame, 'contentDocument', { configurable: true, value: page });
  fireEvent.load(frame);
};

beforeAll(() => {
  window.matchMedia = ((query: string) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
});
beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

test.each([['a browser error page', null], ['this site’s own not-found page', '<div id="root">Not here</div>']])('%s leaves the hatching up and tries the prototype again', (_, html) => {
  const { frame, hatched } = desk();
  const first = frame();
  load(first, html);
  expect(hatched()).toBe(true);
  act(() => { jest.advanceTimersByTime(1500); });
  expect(frame()).not.toBe(first);
  expect(frame().src).toBe(first.src);
  load(frame(), '<main>Tire size picker</main>');
  expect(hatched()).toBe(false);
});

test('after the last try it waits for the reader to come back online', () => {
  const { frame, hatched } = desk();
  [1500, 4000, 10000].forEach((ms) => { load(frame(), null); act(() => { jest.advanceTimersByTime(ms); }); });
  const last = frame();
  load(last, null);
  act(() => { jest.advanceTimersByTime(60000); });
  expect(frame()).toBe(last);
  expect(hatched()).toBe(true);
  act(() => { window.dispatchEvent(new Event('online')); });
  expect(frame()).not.toBe(last);
});

test('a page being saved by the build keeps the desk as it first renders', () => {
  const page = window as Window & { __PORTFOLIO_PRERENDER__?: boolean };
  page.__PORTFOLIO_PRERENDER__ = true;
  try {
    const { frame, hatched } = desk();
    const first = frame();
    load(first, null);
    act(() => { jest.advanceTimersByTime(20000); });
    expect(hatched()).toBe(false);
    expect(frame()).toBe(first);
  } finally {
    delete page.__PORTFOLIO_PRERENDER__;
  }
});
