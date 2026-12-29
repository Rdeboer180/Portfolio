import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import RyanLevels from './RyanLevels';

let arrive: () => void;
beforeEach(() => {
  const told: IntersectionObserverCallback[] = [];
  arrive = () => told.forEach((tell) => tell([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
  (window as any).IntersectionObserver = class {
    constructor(tell: IntersectionObserverCallback) { told.push(tell); }
    observe() {}
    disconnect() {}
  };
});
afterEach(() => { delete (window as any).IntersectionObserver; });

const drawings = (container: HTMLElement) => Array.from(container.querySelectorAll('.ryan-levels__stage svg[viewBox="0 0 384 512"]'));

test('the drawing waits for the reader, then comes twice with its own ids', async () => {
  const { container } = render(<RyanLevels />);
  expect(drawings(container)).toHaveLength(0);
  await act(async () => { arrive(); });
  await screen.findByText(/Level 16, Dive\. \d+ paths\./);
  expect(drawings(container)).toHaveLength(2);
  const ids = Array.from(container.querySelectorAll('[id]'), (el) => el.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test('a level button changes who is standing there', async () => {
  render(<RyanLevels />);
  await act(async () => { arrive(); });
  const dive = (await screen.findByText(/Level 16, Dive\. \d+ paths\./)).textContent;
  fireEvent.click(screen.getByRole('button', { name: /Level 1, Open/ }));
  const open = screen.getByText(/Level 1, Open\. \d+ paths\./).textContent;
  expect(open).not.toBe(dive);
});

test('the slider sets how much of him is painted', () => {
  const { container } = render(<RyanLevels />);
  fireEvent.change(screen.getByRole('slider', { name: 'Paint over the paths' }), { target: { value: '80' } });
  expect(container.querySelector('.ryan-levels__stage')).toHaveStyle({ '--cut': '0.8' });
  expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', '80% painted');
});
