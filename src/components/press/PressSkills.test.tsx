import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PressSkills from './PressSkills';

// CRA's SVG stub builds a legacy React element. Let React render the SVG tag itself.
jest.mock('../../assets/desk/objects/skill-sketch.svg', () => ({ ReactComponent: 'svg' }));

// Keep the art offscreen so these tests cover the links and the fold before lazy loading.
jest.mock('../talent/figure', () => ({ useNearView: () => false }));

function setup(reduced: boolean) {
  window.matchMedia = ((query: string) => ({
    media: query, matches: reduced, addEventListener() {}, removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  const { container } = render(<MemoryRouter><PressSkills /></MemoryRouter>);
  const corner = container.querySelector('[data-fold]')!;
  const art = screen.getByRole('link', { name: /Explore the skill tree/ });
  return { art, fold: () => corner.getAttribute('d') };
}

afterEach(() => { jest.restoreAllMocks(); });

test('Home explains the sketch and links both the drawing and the CTA to the full tree', () => {
  const { art } = setup(false);
  expect(screen.getByRole('heading')).toHaveTextContent('I sketched my career as a skill tree.');
  expect(screen.queryByRole('slider')).not.toBeInTheDocument();
  expect(art).toHaveAttribute('href', '/talent-tree/');
  expect(screen.getByRole('link', { name: 'Explore all 30 skills' })).toHaveAttribute('href', '/talent-tree/');
});

test.each([true, false])('the corner settles back to the same crease with reduced motion %s', reduced => {
  const { art, fold } = setup(reduced);
  const resting = fold();
  const frames: FrameRequestCallback[] = [];
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation(fn => frames.push(fn));
  const start = performance.now();
  fireEvent.pointerEnter(art);
  if (reduced) {
    expect(frames).toHaveLength(0);
    expect(fold()).toBe(resting);
    return;
  }
  expect(frames).toHaveLength(1);
  frames.shift()!(start + 1100);
  expect(fold()).not.toBe(resting);
  frames.shift()!(start + 3500);
  expect(fold()).toBe(resting);
  expect(frames).toHaveLength(0);
});
