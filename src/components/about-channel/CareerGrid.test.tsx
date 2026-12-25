import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import CareerGrid from './CareerGrid';
import { CAREER, PICKS, type PickId } from './careerPicks';

const originalMatchMedia = window.matchMedia;
beforeEach(() => {
  HTMLMediaElement.prototype.pause = jest.fn();
  window.matchMedia = jest.fn().mockReturnValue(Object.assign(new EventTarget(), { matches: true }));
  // jsdom has a dialog element but does not implement the native dialog methods.
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.scrollTo = jest.fn();
});
afterEach(() => { window.matchMedia = originalMatchMedia; });

test('the ten notebook links match the displayed picks and retain existing project anchors', () => {
  render(<CareerGrid />);
  const ids = Object.keys(CAREER) as PickId[];
  expect(ids).toHaveLength(10);
  expect(screen.getByRole('link', { name: /My skill tree Level 16 Explore all 30 skills/ })).toHaveAttribute('href', '/talent-tree/');
  expect(ids.slice(0, 3)).toEqual(['p01', 'early-work', 'p02']);
  expect(screen.getAllByRole('article').map(tile => tile.id)).toEqual(['fundamentals', ...ids, 'next']);
  ids.forEach((id, i) => expect(PICKS[id].tag).toMatch(`1.${String(i + 1).padStart(2, '0')} /`));
});

test('the design taste choice carries into the detail view and explains the edit', async () => {
  render(<CareerGrid />);
  const controls = within(screen.getByRole('group', { name: 'How the layout was made' }));
  const choose = (name: string) => fireEvent.click(controls.getByRole('button', { name }));
  choose('Designed');
  expect(screen.getByText('Marvel has not said no yet.')).toBeVisible();
  choose('Use my design taste');
  expect(controls.getByRole('button', { pressed: true })).toHaveTextContent('Use my design taste');
  expect(screen.queryByText('Marvel has not said no yet.')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Throw it' }));
  expect(screen.getByText('1 throw later…')).toHaveAttribute('role', 'status');
  fireEvent.click(screen.getByRole('button', { name: /How I use the skill/ }));
  const dialog = within(await screen.findByRole('dialog'));
  expect(dialog.getByRole('button', { name: 'Use my design taste', pressed: true })).toBeVisible();
  expect(dialog.getByText(/Markdown file/)).toBeVisible();
  expect(dialog.getByRole('link', { name: /Read my design taste rules/ })).toHaveAttribute('href', '/notes/ryan-design-taste-skill/');
  fireEvent.click(dialog.getByRole('button', { name: 'Assembled' }));
  expect(dialog.getAllByRole('listitem')).toHaveLength(4);
  expect(controls.getByRole('button', { pressed: true })).toHaveTextContent('Assembled');
});

test('the hero film opens independently of the picks', async () => {
  window.history.replaceState(null, '', '#video');
  render(<CareerGrid />);
  window.history.replaceState(null, '', '/about/');
  const dialog = await screen.findByRole('dialog');
  expect(within(dialog).queryByLabelText('Next pick')).toBeNull();
  const video = dialog.querySelector('video');
  expect(video).toHaveAttribute('poster', PICKS.video.image);
  expect(video).toHaveAttribute('src', '/videos/about/how-i-work.mp4');
});

test('a card opens its artwork, all seven projects are browsable, and Next goes to the toy box', async () => {
  render(<CareerGrid />);
  const fan = within(screen.getByRole('group', { name: 'Early work' }));
  expect(fan.getAllByRole('button')).toHaveLength(7);
  fireEvent.click(fan.getByRole('button', { name: /Open Fusion/ }));
  const dialog = within(await screen.findByRole('dialog', { name: 'Early work' }));
  expect(dialog.getByRole('img')).toHaveAttribute('src', '/images/archive/fusion.webp');
  const choices = within(dialog.getByRole('group', { name: 'Early projects' }));
  expect(choices.getAllByRole('button')).toHaveLength(7);
  fireEvent.click(choices.getByRole('button', { name: 'Grand LAN' }));
  expect(dialog.getByRole('img')).toHaveAttribute('src', '/images/archive/grand-lan.webp');
  fireEvent.click(dialog.getByRole('button', { name: 'Next pick' }));
  expect(dialog.getByRole('heading')).toHaveTextContent('I used to design the box.');
});

test('the landing page comparison keeps the scrolling film available', async () => {
  render(<CareerGrid />);
  const split = screen.getByRole('slider', { name: /Compare HTML/ });
  expect(split).toHaveValue('52');
  fireEvent.change(split, { target: { value: '75' } });
  expect(split).toHaveAttribute('aria-valuetext', '75% HTML, 25% finished page');
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Watch a page scroll/ }));
  expect((await screen.findByRole('dialog')).querySelector('video')).toHaveAttribute(
    'src', expect.stringContaining('landing-pages/cover-loop-v2.mp4')
  );
});

test('the dock and checklist update their previews and link on to the playground', () => {
  render(<CareerGrid />);
  const tool = screen.getByRole('button', { name: 'Illustrator' });
  fireEvent.focus(tool);
  expect(tool).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText('Paths.')).toBeVisible();
  const progress = screen.getByRole('slider', { name: /Preview project checklist/ });
  fireEvent.change(progress, { target: { value: '5' } });
  expect(progress.getAttribute('aria-valuetext')).toMatch(/^5 of 5/);
  expect(screen.getByRole('link', { name: /Try the prototypes/ })).toHaveAttribute('href', '/prototypingPlayground/');
});
