/* The binder's app half: a first render no visitor can change, paging that
   survives resizes and filters, a card that is its study's link, and a
   raised strip that turns it over. The lift is CSS (hover, focus-visible),
   checked in the browser by
   docs/explorations/binder-specimen/integration-check.mjs. */
/* eslint-disable testing-library/no-container, testing-library/no-node-access */
import React from 'react';
import { renderToString } from 'react-dom/server';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import BinderCollection from './BinderCollection';
import { orderedProjects } from '../../data/projects';
import { studiesInGroup } from '../../data/workGroups';
import { usePanelNavigation } from '../../hooks/usePanelNavigation';

const mockUnlock = { unlocked: false, lockedReady: true, skipAutomaticPrompt: false, openPrompt: jest.fn() };
jest.mock('../../context/UnlockContext', () => ({ useUnlock: () => mockUnlock }));

// A matchMedia the test can move between layouts and motion preferences.
const media = { phone: false, tablet: false, reduce: true };
const listeners = new Set<() => void>();
const matches = (query: string) => {
  if (query.includes('prefers-reduced-motion')) return media.reduce;
  if (query.includes('max-width: 599')) return media.phone;
  if (query.includes('min-width: 600px')) return media.tablet;
  return false;
};
const resizeTo = (layout: 'desktop' | 'tablet' | 'phone') => {
  media.phone = layout === 'phone';
  media.tablet = layout === 'tablet';
  act(() => listeners.forEach((listener) => listener()));
};

beforeEach(() => {
  Object.assign(media, { phone: false, tablet: false, reduce: true });
  Object.assign(mockUnlock, { unlocked: false, lockedReady: true, skipAutomaticPrompt: false });
  mockUnlock.openPrompt = jest.fn();
  listeners.clear();
  window.matchMedia = jest.fn((query: string) => ({
    get matches() { return matches(query); },
    media: query,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  })) as unknown as typeof window.matchMedia;
  delete (window as Window & { __PORTFOLIO_PRERENDER__?: boolean }).__PORTFOLIO_PRERENDER__;
});

const ALL = orderedProjects();
const AEM = studiesInGroup('aem');

/** The section's current path, so a test can tell a navigation happened. */
const Path = () => <output data-testid="path">{useLocation().pathname}</output>;
/** The homepage's own route interceptor, on, the way App mounts it. */
const WithInterceptor: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  usePanelNavigation();
  return <>{children}</>;
};

const mount = (projects = ALL, selectionKey = 'all/') => render(
  <MemoryRouter>
    <WithInterceptor>
      <BinderCollection projects={projects} selectionKey={selectionKey} />
      <Path />
    </WithInterceptor>
  </MemoryRouter>,
);

const onSlugs = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('.binder__pocket[data-on="true"]')).map((pocket) => pocket.dataset.slug ?? 'empty');
const count = () => screen.getByText(/^Page \d+ of \d+$/).textContent;
const next = () => fireEvent.click(screen.getByRole('button', { name: 'Next page' }));

test('the first render is the same whatever the visitor brings: unlock, viewport, motion', () => {
  const html = () => renderToString(
    <MemoryRouter><BinderCollection projects={ALL} selectionKey="all/" /></MemoryRouter>,
  );
  const baseline = html();
  Object.assign(mockUnlock, { unlocked: true, lockedReady: false });
  expect(html()).toBe(baseline);
  media.phone = true;
  expect(html()).toBe(baseline);
  media.reduce = false;
  expect(html()).toBe(baseline);

  // That render is the static file: the spread's first page, each card a
  // real link to its study, both faces of every card with every back face
  // down, and every professional card's lock line.
  expect(baseline).not.toContain('data-measured');
  expect(baseline).not.toContain('data-turned');
  expect(baseline.match(/data-on="true"/g)).toHaveLength(6);
  expect(baseline.match(/class="binder-card__control" [^>]*href="\/work\/[a-z-]+"/g)).toHaveLength(12);
  expect(baseline.match(/class="binder-face binder-face--back" aria-hidden="true"/g)).toHaveLength(12);
  expect(baseline.match(/class="binder-card__turn" aria-pressed="false"/g)).toHaveLength(12);
  expect(baseline.match(/cf-lock/g)).toHaveLength(ALL.filter((project) => project.stream === 'professional').length);
  expect(baseline).toContain('Page 1 of 2');
  // The count corrects itself after mount on a phone; that is not announced.
  expect(baseline).toContain('aria-live="off"');
  // Back captures wait for a reader: none ships in the first render.
  expect(baseline).not.toMatch(/class="cb-shot"[^>]*><img/);
});

test('after mount a phone pages by three, and a resize keeps the reader on the same cards', () => {
  media.phone = true;
  const { container } = mount();
  expect(container.querySelector('.binder')).toHaveAttribute('data-measured', 'true');
  expect(screen.getByText(/^Page \d+ of \d+$/)).toHaveAttribute('aria-live', 'polite');
  expect(onSlugs(container)).toEqual(ALL.slice(0, 3).map((project) => project.slug));
  expect(count()).toBe('Page 1 of 4');
  next(); next(); next();
  expect(count()).toBe('Page 4 of 4');
  expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  expect(onSlugs(container)).toEqual(ALL.slice(9).map((project) => project.slug));

  // Widen: the spread that holds cards 10 to 12.
  resizeTo('desktop');
  expect(count()).toBe('Page 2 of 2');
  expect(onSlugs(container)).toEqual(ALL.slice(6).map((project) => project.slug));
  // A tablet's page of four that still holds them.
  resizeTo('tablet');
  expect(count()).toBe('Page 3 of 3');
  expect(onSlugs(container)).toEqual(ALL.slice(8).map((project) => project.slug));
});

test('a new filter starts on its first page, and empty sleeves keep a short spread whole', () => {
  const { container, rerender } = mount();
  next();
  expect(count()).toBe('Page 2 of 2');
  rerender(
    <MemoryRouter>
      <BinderCollection projects={AEM} selectionKey="aem/" />
    </MemoryRouter>,
  );
  expect(count()).toBe('Page 1 of 1');
  expect(onSlugs(container)).toEqual([...AEM.map((project) => project.slug), 'empty', 'empty']);
  expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
});

test('each card holds one link, its study, and one control that turns it; the back adds no link', () => {
  const { container } = mount();
  container.querySelectorAll('.binder-card').forEach((card) => {
    expect(card.querySelectorAll('a')).toHaveLength(1);
    expect(card.querySelectorAll('button')).toHaveLength(1);
    expect(card.querySelector('.binder-face--back a')).toBeNull();
    // The back's call to action is the card's link showing through.
    expect(card.querySelector('.cb-study')).toHaveTextContent('See the work');
  });
});

test('the raised strip turns a card over and back, and goes nowhere', () => {
  const { container } = mount();
  const pocket = (slug: string) => container.querySelector<HTMLElement>(`[data-slug="${slug}"]`)!;
  const turn = screen.getByRole('button', { name: 'Turn over: PlayDraft' });
  expect(turn).toHaveAttribute('aria-pressed', 'false');
  expect(pocket('playdraft').querySelector('.binder-face--back')).toHaveAttribute('aria-hidden', 'true');

  fireEvent.click(turn);
  expect(turn).toHaveAttribute('aria-pressed', 'true');
  expect(pocket('playdraft')).toHaveAttribute('data-turned', 'true');
  // Turned, the back reaches screen readers, as it reaches sight.
  expect(pocket('playdraft').querySelector('.binder-face--back')).not.toHaveAttribute('aria-hidden');
  expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/);
  // Its neighbours stay face up.
  expect(pocket('wheelrack')).not.toHaveAttribute('data-turned');

  // Turned, the rest of the card still opens the study.
  fireEvent.click(screen.getByRole('link', { name: 'See the work: PlayDraft: A social drafting game' }));
  expect(screen.getByTestId('path')).toHaveTextContent('/work/playdraft/');

  fireEvent.click(turn);
  expect(turn).toHaveAttribute('aria-pressed', 'false');
  expect(pocket('playdraft')).not.toHaveAttribute('data-turned');
  expect(pocket('playdraft').querySelector('.binder-face--back')).toHaveAttribute('aria-hidden', 'true');
});

test('a card stays turned while the reader pages away and back', () => {
  const { container } = mount();
  fireEvent.click(screen.getByRole('button', { name: 'Turn over: WheelRack' }));
  next();
  fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
  expect(container.querySelector('[data-slug="wheelrack"]')).toHaveAttribute('data-turned', 'true');
});

test('a click on a self-built card opens its study through the panel interceptor', () => {
  mount();
  fireEvent.click(screen.getByRole('link', { name: 'See the work: PlayDraft: A social drafting game' }));
  expect(screen.getByTestId('path')).toHaveTextContent('/work/playdraft/');
});

test('a click on a locked card raises the existing prompt, and goes nowhere yet', () => {
  mount();
  fireEvent.click(screen.getByRole('link', { name: 'See the work: WheelRack: Design system to full product' }));
  expect(mockUnlock.openPrompt).toHaveBeenCalledWith('/work/wheelrack/', expect.anything());
  expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/);
});

test('a back capture loads once its card is pointed at or focused, not with the page', () => {
  const { container } = mount();
  const bolus = () => container.querySelector<HTMLElement>('[data-slug="bolus-binder"]')!;
  expect(bolus().querySelector('.cb-shot img')).toBeNull();
  fireEvent.pointerEnter(bolus());
  expect(bolus().querySelector('.cb-shot img')).toHaveAttribute('src', '/images/work/bolus-binder/app/04-recipe-detail-hero.png');

  const loopstack = () => container.querySelector<HTMLElement>('[data-slug="loopstack"]')!;
  expect(loopstack().querySelector('.cb-shot img')).toBeNull();
  fireEvent.focus(loopstack().querySelector('a')!);
  expect(loopstack().querySelector('.cb-shot img')).not.toBeNull();
});

test('the prerender mounts but never measures, so the static page is the spread\'s', () => {
  (window as Window & { __PORTFOLIO_PRERENDER__?: boolean }).__PORTFOLIO_PRERENDER__ = true;
  media.phone = true;
  const { container } = mount();
  expect(container.querySelector('.binder')).not.toHaveAttribute('data-measured');
  expect(container.querySelectorAll('a.binder-card__control')).toHaveLength(12);
  expect(count()).toBe('Page 1 of 2');
});
