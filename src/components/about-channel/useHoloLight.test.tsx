import React, { useRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { useHoloLight } from './useHoloLight';

function Row() {
  const row = useRef<HTMLElement>(null);
  useHoloLight(row);
  return <section aria-label="row" ref={row}><a className="holo" href="/a">a</a></section>;
}

const { matchMedia, IntersectionObserver: observer } = window;
let seen: (entries: { isIntersecting: boolean }[]) => void;
const media = (on: string) => jest.fn((query: string) => ({ matches: query.includes(on) }));

beforeEach(() => {
  jest.useFakeTimers();
  window.IntersectionObserver = jest.fn((cb) => { seen = cb; return { observe: jest.fn(), disconnect: jest.fn() }; }) as never;
});
afterEach(() => {
  jest.useRealTimers();
  window.matchMedia = matchMedia;
  window.IntersectionObserver = observer;
});

const lamp = () => screen.getByRole('region').style.getPropertyValue('--lamp');

test('the light arrives, rests, follows the mouse and goes back to rest', () => {
  window.matchMedia = media('nothing') as never;
  render(<Row />);
  const row = screen.getByRole('region');
  row.getBoundingClientRect = () => ({ left: 0, width: 1000, top: 0, height: 500 }) as DOMRect;
  expect(lamp()).toBe('1.4000');
  seen([{ isIntersecting: true }]);
  jest.advanceTimersByTime(8000);
  expect(lamp()).toBe('0.2500');
  fireEvent(row, new MouseEvent('pointermove', { clientX: 800, bubbles: true }));
  jest.advanceTimersByTime(3000);
  expect(lamp()).toBe('0.8000');
  fireEvent(row, new MouseEvent('pointerleave'));
  jest.advanceTimersByTime(5000);
  expect(lamp()).toBe('0.2500');
});

test('reduced motion leaves the light where the stylesheet put it', () => {
  window.matchMedia = media('prefers-reduced-motion') as never;
  render(<Row />);
  expect(lamp()).toBe('');
});
