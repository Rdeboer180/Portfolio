/* The work section with the binder build (REACT_APP_BINDER=on): Publisher
   shows the binder alone; List and Grid are Author views. */
/* eslint-disable testing-library/no-container, testing-library/no-node-access */
import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type CaseStudyPlaygroundType from '../CaseStudyPlayground';
import type { AuthorModeProvider as AuthorModeProviderType } from '../../context/AuthorModeContext';
import type { WorkNavigatorProvider as WorkNavigatorProviderType } from '../../context/WorkNavigatorContext';

jest.mock('../../context/UnlockContext', () => ({
  useUnlock: () => ({ unlocked: false, lockedReady: true, resolving: false, skipAutomaticPrompt: false, openPrompt: jest.fn() }),
}));
jest.mock('../../hooks/useReveal', () => ({ useReveal: () => [null, true] }));
jest.mock('../Testimonials', () => ({ FeaturedEndorsement: () => null }));
jest.mock('framer-motion', () => {
  const React = require('react');
  const element = (tag: string) => ({ custom, variants, initial, animate, ...props }: any) => React.createElement(tag, props);
  return { useReducedMotion: () => true, motion: { div: element('div'), span: element('span') } };
});

// The section reads the flag once, when its module loads, the way a
// REACT_APP_BINDER=on build compiles it. This file's module registry is its
// own, so setting it before the first require is that build.
const flag = process.env.REACT_APP_BINDER;
process.env.REACT_APP_BINDER = 'on';
const CaseStudyPlayground: typeof CaseStudyPlaygroundType = require('../CaseStudyPlayground').default;
const { AuthorModeProvider }: { AuthorModeProvider: typeof AuthorModeProviderType } = require('../../context/AuthorModeContext');
const { WorkNavigatorProvider }: { WorkNavigatorProvider: typeof WorkNavigatorProviderType } = require('../../context/WorkNavigatorContext');

// Test files share a worker's environment; leave the flag as .env set it.
afterAll(() => { process.env.REACT_APP_BINDER = flag; });

beforeEach(() => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() });
  window.sessionStorage.clear();
  window.history.replaceState(null, '', '/');
  (window as any).IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
});

const toggleAuthor = () => act(() => { fireEvent.keyDown(window, { key: 'm', ctrlKey: true, shiftKey: true }); });

test('Publisher shows the binder and nothing else; List and Grid wait in Author mode', () => {
  const { container } = render(
    <MemoryRouter><AuthorModeProvider><WorkNavigatorProvider><CaseStudyPlayground /></WorkNavigatorProvider></AuthorModeProvider></MemoryRouter>,
  );

  expect(container.querySelector('.binder')).toBeInTheDocument();
  expect(container.querySelector('.case-playground__grid')).toBeNull();
  expect(screen.queryByRole('group', { name: 'View' })).not.toBeInTheDocument();
  // The carousel's arrows give way to the binder's own pager.
  expect(container.querySelector('.case-playground__pager')).toBeNull();
  expect(screen.getByRole('navigation', { name: 'Binder pages' })).toBeInTheDocument();

  toggleAuthor();
  fireEvent.click(within(screen.getByRole('group', { name: 'View' })).getByRole('button', { name: 'List' }));
  expect(container.querySelector('.case-playground__list')).toBeInTheDocument();
  expect(container.querySelector('.binder')).toBeNull();

  // Back to Publisher: the List an author left selected does not follow.
  toggleAuthor();
  expect(container.querySelector('.binder')).toBeInTheDocument();
  expect(container.querySelector('.case-playground__list')).toBeNull();
  expect(screen.queryByRole('group', { name: 'View' })).not.toBeInTheDocument();

  // And Author mode still remembers it.
  toggleAuthor();
  expect(container.querySelector('.case-playground__list')).toBeInTheDocument();
});

test('filters still narrow the binder, and a filtered spread starts on page one', () => {
  const { container } = render(<MemoryRouter><WorkNavigatorProvider><CaseStudyPlayground /></WorkNavigatorProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
  expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
  fireEvent.click(within(screen.getByRole('group', { name: 'Browse by discipline' })).getByRole('button', { name: 'AEM' }));
  expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
  expect(Array.from(container.querySelectorAll<HTMLElement>('.binder__pocket[data-slug]')).map((pocket) => pocket.dataset.slug))
    .toEqual(['aem-component-system', 'tire-categories', 'landing-pages', 'seasonal-content-system']);
});
