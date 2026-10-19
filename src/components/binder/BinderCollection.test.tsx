/* The binder's app half: a first render no visitor can change, paging that
   survives resizes and filters, and a pull that never becomes a navigation. */
/* eslint-disable testing-library/no-container, testing-library/no-node-access */
import React from 'react';
import { renderToString } from 'react-dom/server';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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

const layoutRect = Element.prototype.getBoundingClientRect;
beforeAll(() => {
  // jsdom has the element but not its modal behaviour.
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) { this.removeAttribute('open'); };
  // jsdom lays nothing out. A pocket on the page gets a real box; one off
  // it gets none, as display: none would give it.
  Element.prototype.getBoundingClientRect = function getBoundingClientRect(this: Element) {
    if (!(this instanceof HTMLElement) || !this.classList.contains('binder__pocket')) return layoutRect.call(this);
    const on = this.dataset.on !== 'false';
    return { x: 100, y: 300, left: 100, top: 300, width: on ? 320 : 0, height: on ? 435 : 0, right: on ? 420 : 100, bottom: on ? 735 : 300, toJSON: () => ({}) } as DOMRect;
  };
});
afterAll(() => { Element.prototype.getBoundingClientRect = layoutRect; });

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

/** The section's current path, so a test can tell a pull from a navigation. */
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

/** A pull, run until the card is out. Reduced motion makes every wait zero; the copy still takes two frames to leave. */
const takeOut = async (title: string) => {
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: `Take out the ${title} card` })); });
  const dialog = await screen.findByRole('dialog', { name: `${title} card` });
  await waitFor(() => expect(dialog).toHaveAttribute('data-out', 'true'));
  return dialog;
};
const settle = () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 10)); });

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
  // real link to its study, and every professional card's lock line.
  expect(baseline).not.toContain('data-measured');
  expect(baseline.match(/data-on="true"/g)).toHaveLength(6);
  expect(baseline.match(/class="binder-card__control" [^>]*href="\/work\/[a-z-]+"/g)).toHaveLength(12);
  expect(baseline.match(/cf-lock/g)).toHaveLength(ALL.filter((project) => project.stream === 'professional').length);
  expect(baseline).toContain('Page 1 of 2');
  expect(baseline).not.toContain('<dialog');
});

test('after mount a phone pages by three, and a resize keeps the reader on the same cards', () => {
  media.phone = true;
  const { container } = mount();
  expect(container.querySelector('.binder')).toHaveAttribute('data-measured', 'true');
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

test('taking a card out and turning it never navigates; the study link on its back does', async () => {
  const { container } = mount();
  const dialog = await takeOut('PlayDraft');
  expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/);
  expect(container.querySelector('[data-slug="playdraft"]')).toHaveAttribute('data-phase', 'away');

  // The back is inert until the card is turned, so its link is unreachable.
  const back = dialog.querySelector('.binder-face--back')!;
  expect(back).toHaveAttribute('inert');
  await act(async () => { fireEvent.click(within(dialog).getByRole('button', { name: 'Turn over' })); });
  await settle();
  expect(back).not.toHaveAttribute('inert');
  expect(dialog.querySelector('.binder-face--front')).toHaveAttribute('inert');
  expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/);

  await act(async () => { fireEvent.click(within(dialog).getByRole('link', { name: 'Read the full study' })); });
  expect(screen.getByTestId('path')).toHaveTextContent('/work/playdraft/');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  // Focus is back on the card's own control, where the reading panel returns it.
  expect(screen.getByRole('button', { name: 'Take out the PlayDraft card' })).toHaveFocus();
});

test('a locked study link closes the card first, then raises the existing prompt', async () => {
  mount();
  const dialog = await takeOut('WheelRack');
  await act(async () => { fireEvent.click(within(dialog).getByRole('button', { name: 'Turn over' })); });
  await settle();
  const link = within(dialog).getByRole('link', { name: /Read the full study/ });
  expect(link).toHaveTextContent('password for the detail');
  await act(async () => { fireEvent.click(link); });
  expect(mockUnlock.openPrompt).toHaveBeenCalledWith('/work/wheelrack/', expect.anything());
  expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Take out the WheelRack card' })).toHaveFocus();
});

test('Escape puts the card back in its own sleeve and returns focus to it', async () => {
  const { container } = mount();
  const dialog = await takeOut('LoopStack');
  await act(async () => { fireEvent(dialog, new Event('cancel', { cancelable: true })); });
  await settle();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(container.querySelector('[data-slug="loopstack"]')).not.toHaveAttribute('data-phase');
  expect(screen.getByRole('button', { name: 'Take out the LoopStack card' })).toHaveFocus();
  expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/);
});

test('a page turned during the lift cancels the pull instead of flying a card from nowhere', async () => {
  jest.useFakeTimers();
  try {
    media.reduce = false;
    const { container } = mount();
    fireEvent.click(screen.getByRole('button', { name: 'Take out the WheelRack card' }));
    expect(container.querySelector('[data-slug="wheelrack"]')).toHaveAttribute('data-phase', 'lifting');
    next();
    // The lift's timer, then the sequence that resumes after it.
    await act(async () => { jest.advanceTimersByTime(600); });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(container.querySelector('[data-slug="wheelrack"]')).not.toHaveAttribute('data-phase');
    expect(count()).toBe('Page 2 of 2');
  } finally {
    jest.useRealTimers();
  }
});

test('the prerender keeps the links: it mounts but never measures', () => {
  (window as Window & { __PORTFOLIO_PRERENDER__?: boolean }).__PORTFOLIO_PRERENDER__ = true;
  media.phone = true;
  const { container } = mount();
  expect(container.querySelector('.binder')).not.toHaveAttribute('data-measured');
  expect(container.querySelectorAll('a.binder-card__control')).toHaveLength(12);
  expect(count()).toBe('Page 1 of 2');
});
