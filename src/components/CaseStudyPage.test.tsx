/* Native video attributes, disclosure mounting, and protected artifact URLs require DOM inspection. */
/* eslint-disable testing-library/no-container, testing-library/no-node-access */
import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CaseStudyPage from './CaseStudyPage';
import projects from '../data/projects';

let mockUnlocked = true;
const mockOpenPrompt = jest.fn();
jest.mock('../context/UnlockContext', () => ({
  useUnlock: () => ({ unlocked: mockUnlocked, openPrompt: mockOpenPrompt }),
}));
jest.mock('../hooks/useReveal', () => ({ useReveal: () => [null, true] }));
jest.mock('../hooks/useReducedMotion', () => ({ useReducedMotion: () => true }));
jest.mock('framer-motion', () => {
  const React = require('react');
  const element = (tag: string) => ({ custom, variants, initial, animate, whileInView, viewport, onViewportEnter, onViewportLeave, ...props }: any) => React.createElement(tag, props);
  return { useReducedMotion: () => true, motion: { div: element('div'), span: element('span') } };
});

beforeEach(() => {
  jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  mockUnlocked = true;
  mockOpenPrompt.mockClear();
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
});

afterEach(() => jest.restoreAllMocks());

const mount = (detailOnly = false) => render(<MemoryRouter><CaseStudyPage slug="wheelrack" detailOnly={detailOnly} /></MemoryRouter>);

test('component comparison changes evidence and caption, and lightbox restores focus', () => {
  mount(true);
  const controls = screen.getByRole('group', { name: 'Product component states' });
  const quote = within(controls).getByRole('button', { name: 'Get quote' });
  fireEvent.click(quote);
  expect(quote).toHaveAttribute('aria-pressed', 'true');
  expect(within(controls).getByRole('button', { name: 'Front / rear' })).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByText(/The quote variant keeps/)).toBeInTheDocument();

  const image = screen.getByRole('button', { name: /Open Front and rear product component using the Get Quote/ });
  fireEvent.click(image);
  const dialog = screen.getByRole('dialog', { name: 'Image lightbox' });
  expect(within(dialog).getByRole('img')).toHaveAttribute('src', '/images/work/wheelrack/evidence/product-variants.png');
  expect(within(dialog).getByRole('button', { name: 'Close lightbox' })).toHaveFocus();
  // fireEvent answers false once the press is claimed: the study's own dialog
  // must not hear it, or Escape closes the picture and the study together
  expect(fireEvent.keyDown(document, { key: 'Escape' })).toBe(false);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(image).toHaveFocus();
});

test('locked case study keeps new artifacts, ownership detail, and comparison behind the existing gate', () => {
  mockUnlocked = false;
  const { container } = mount();
  expect(screen.queryByRole('group', { name: 'Product component states' })).not.toBeInTheDocument();
  expect(screen.queryByRole('group', { name: 'Library tour chapters' })).not.toBeInTheDocument();
  expect(container.querySelector('img[src*="/evidence/"]')).toBeNull();
  expect(screen.queryByText(/Cheryl Carpenter owned/)).not.toBeInTheDocument();
  expect(screen.queryByText('Cheryl Carpenter')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /WheelRack:/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Enter password/i }));
  expect(mockOpenPrompt).toHaveBeenCalledWith();
});

test('PlayDraft keeps a silent walkthrough and carries its evidence in the overview', () => {
  const { container } = render(<MemoryRouter><CaseStudyPage slug="playdraft" /></MemoryRouter>);
  expect(screen.getByRole('heading', { level: 1, name: 'PlayDraft TestKitchen' })).toBeInTheDocument();
  expect(container.querySelectorAll('#project-walkthrough video')).toHaveLength(1);
  const video = container.querySelector('.project-overview__reel video');
  expect(video).not.toHaveAttribute('controls');
  expect(video).not.toHaveAttribute('autoplay');
  expect(video).toHaveAttribute('poster', '/images/work/playdraft/v2/playdraft-v2-walkthrough-poster.jpg');
  expect(video).toHaveAttribute('src', '/images/work/playdraft/v2/playdraft-v2-walkthrough.mp4');
  expect(video?.querySelector('track')).toHaveAttribute('src', '/images/work/playdraft/v2/playdraft-v2-walkthrough.vtt');
  expect(screen.getByText('Simplify the mechanics, keep the game')).toBeInTheDocument();
  // Decisions show the three-account staging captures; Custom and the identity
  // specimen keep their native v2 captures.
  expect(container.querySelectorAll('img[src^="/images/work/playdraft/v2/"]')).toHaveLength(2);
  expect(container.querySelectorAll('img[src^="/images/work/playdraft/progression/screenshots/"]')).toHaveLength(4);
  const loop = container.querySelector('#project-decisions video');
  expect(loop).toHaveAttribute('src', '/images/work/playdraft/progression/loops/room-fills-countdown.mp4');
  expect(loop).toHaveAttribute('poster', '/images/work/playdraft/progression/loops/room-fills-countdown-poster.jpg');
  expect(loop).not.toHaveAttribute('autoplay');
  expect(screen.getByRole('img', { name: /Native v2 identity specimen showing initials/ })).toHaveAttribute('src', '/images/work/playdraft/v2/playdraft-v2-identity-system.png');
  expect(screen.getByText('Original release on iOS · v2 in development')).toBeInTheDocument();
  // The overview is the whole story: no Behind the work section, no nested full study.
  expect(container.querySelector('.cs--detail-only')).toBeNull();
  expect(container.querySelector('#project-depth')).toBeNull();
  expect(screen.queryByText(/Behind the work/)).toBeNull();
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getAllByText(projects.find(project => project.slug === 'playdraft')!.context!)).toHaveLength(1);
});


test('PlayDraft phone captures carry the overview media cap, and capped rows spread across the body', () => {
  const { container } = render(<MemoryRouter><CaseStudyPage slug="playdraft" /></MemoryRouter>);
  const rows = container.querySelectorAll('.project-overview__comparison');
  expect(rows).toHaveLength(3);
  rows.forEach(row => {
    expect(row).toHaveClass('project-overview__comparison--capped');
    // 620px tall at a 1206 x 2622 or 1170 x 2532 capture is 285px or 286px wide.
    Array.from(row.children).forEach(figure => expect(figure.getAttribute('style')).toMatch(/--overview-media-cap: ?28[56]px/));
  });
  // The loop has no crop of its own; it takes the width of the still beside it.
  expect(container.querySelector('#project-decisions video')!.closest('figure')!.getAttribute('style')).toMatch(/--overview-media-cap: ?285px/);
  expect(container.querySelector('.project-overview__decision > figure')!.getAttribute('style')).toMatch(/--overview-media-cap: ?285px/);
});

test('LoopStack decision figures carry no cap, because their captures declare no crop ratio', () => {
  const { container } = render(<MemoryRouter><CaseStudyPage slug="loopstack" /></MemoryRouter>);
  const figures = container.querySelectorAll('.project-overview__decision > figure');
  expect(figures.length).toBeGreaterThan(0);
  figures.forEach(figure => expect(figure.getAttribute('style') ?? '').not.toContain('--overview-media-cap'));
  expect(container.querySelector('.project-overview__comparison--capped')).toBeNull();
});

test.each(projects.filter(project => project.overview).map(project => [project.slug]))(
  '%s renders its own compact overview and silent media when unlocked', slug => {
    const project = projects.find(item => item.slug === slug)!;
    const { container } = render(<MemoryRouter><CaseStudyPage slug={slug} /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1, name: project.overview!.title })).toBeInTheDocument();
    expect(screen.getByText(project.context!)).toBeInTheDocument();
    expect(screen.getByText(project.overview!.ownership)).toBeInTheDocument();
    container.querySelectorAll('video').forEach(video => {
      expect(video).not.toHaveAttribute('controls');
      expect(video).not.toHaveAttribute('autoplay');
    });
    expect(screen.queryByText('Read why I built a product to maintain →') !== null).toBe(slug === 'playdraft');
  }
);

test.each(projects.filter(project => project.overview && project.stream === 'professional').map(project => [project.slug]))(
  '%s keeps the compact evidence behind the existing access gate', slug => {
    mockUnlocked = false;
    const { container } = render(<MemoryRouter><CaseStudyPage slug={slug} /></MemoryRouter>);
    expect(container.querySelector('.project-overview')).toBeNull();
    const project = projects.find(item => item.slug === slug)!;
    expect(screen.getByText(project.publicContext!)).toBeInTheDocument();
    expect(screen.queryByText(project.context!)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Enter password/i })).toBeInTheDocument();
  }
);

test('the hidden photography study shows its neutral team context in the full opening', () => {
  mockUnlocked = false;
  const project = projects.find(item => item.slug === 'photography-workflow-agent')!;
  render(<MemoryRouter><CaseStudyPage slug={project.slug} /></MemoryRouter>);
  expect(screen.getByText(project.context!)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Enter password/i })).toBeInTheDocument();
});


test('Figma governance shows the approved tools capture while keeping the demo and details gated', () => {
  mockUnlocked = false;
  const { container } = render(<MemoryRouter><CaseStudyPage slug="figma-template-governance" /></MemoryRouter>);
  expect(screen.getByRole('heading', { name: /Starter Template Governance and Plugin Development/ })).toBeInTheDocument();
  expect(screen.getByText(/four internal plugins with agent assistance for a team of 15/)).toBeInTheDocument();
  expect(screen.queryByText(/Project Title Card Generator: bring the brief/)).not.toBeInTheDocument();
  expect(container.querySelector('video')).toBeNull();
  expect(screen.getByRole('img', { name: /Four internal Figma plugins:/ })).toHaveAttribute('src', '/images/work/figma-template-governance/plugin-suite.png');
  expect(container.querySelector('img[src*="-demo.png"]')).toBeNull();
  expect(container.querySelector('img[src*="starter-template-cover"]')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Enter password/i }));
  expect(mockOpenPrompt).toHaveBeenCalledWith();
});
