import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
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
  expect(screen.getByRole('link', { name: /Explore all 30 skills/ })).toHaveAttribute('href', '/talent-tree/');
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
  choose('Ryan’s taste');
  expect(controls.getByRole('button', { pressed: true })).toHaveTextContent('Ryan’s taste');
  expect(screen.queryByText('Marvel has not said no yet.')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Throw it' }));
  expect(screen.getByText('1 throw later…')).toHaveAttribute('role', 'status');
  fireEvent.click(screen.getByRole('button', { name: /How I use the skill/ }));
  const dialog = within(await screen.findByRole('dialog'));
  expect(dialog.getByRole('button', { name: 'Ryan’s taste', pressed: true })).toBeVisible();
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
  const video = within(dialog).getByText('', { selector: 'video' });
  expect(video).toHaveAttribute('poster', PICKS.video.image);
  expect(video).toHaveAttribute('src', '/videos/about/how-i-work.mp4');
});

test('early work flies out with its own arrows, and all eight projects are browsable', async () => {
  render(<CareerGrid />);
  const fan = within(screen.getByRole('group', { name: 'Early work' }));
  expect(fan.getAllByRole('button')).toHaveLength(8);
  fireEvent.click(fan.getByRole('button', { name: /Open Fusion/ }));
  const box = await screen.findByRole('dialog', { name: 'Early work' });
  expect(box).toHaveClass('fly--out');
  const dialog = within(box);
  expect(dialog.getByRole('img')).toHaveAttribute('src', '/images/archive/fusion.webp');
  const choices = within(dialog.getByRole('group', { name: 'Early projects' }));
  expect(choices.getAllByRole('button')).toHaveLength(8);
  fireEvent.click(choices.getByRole('button', { name: 'Grand LAN' }));
  expect(dialog.getByRole('img')).toHaveAttribute('src', '/images/archive/grand-lan.webp');
  // one set of arrows, and it moves between projects
  expect(dialog.queryByRole('button', { name: 'Next pick' })).toBeNull();
  fireEvent.click(dialog.getByRole('button', { name: 'Next project' }));
  expect(choices.getByRole('button', { pressed: true })).not.toHaveTextContent('Grand LAN');
  // the page beside it is a way back, and so is Escape
  expect(dialog.getByRole('button', { name: 'Back to About' })).toBeInTheDocument();
});

test('a modal pick starts on its title, and its arrows stay between modals', async () => {
  render(<CareerGrid />);
  fireEvent.click(screen.getByRole('button', { name: (name) => name.endsWith(`: ${PICKS.p01.title}`) }));
  const box = await screen.findByRole('dialog');
  const dialog = within(box);
  expect(box).not.toHaveClass('fly--out');
  expect(dialog.getByRole('heading', { level: 2 })).toHaveFocus();
  // Early work sits between Kendall and the toy box in the grid; it is a fly out, so the arrow passes it
  fireEvent.click(dialog.getByRole('button', { name: 'Next pick' }));
  expect(dialog.getByRole('heading', { level: 2 })).toHaveTextContent('I used to design the box.');
  fireEvent.click(dialog.getByRole('button', { name: 'Previous pick' }));
  expect(dialog.getByRole('heading', { level: 2 })).toHaveTextContent(PICKS.p01.title);
});

test('the landing page comparison keeps the scrolling film available', async () => {
  render(<CareerGrid />);
  const split = screen.getByRole('slider', { name: /Compare HTML/ });
  expect(split).toHaveValue('52');
  fireEvent.change(split, { target: { value: '75' } });
  expect(split).toHaveAttribute('aria-valuetext', '75% HTML, 25% finished page');
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Watch a page scroll/ }));
  expect(within(await screen.findByRole('dialog')).getByText('', { selector: 'video' })).toHaveAttribute(
    'src', expect.stringContaining('landing-pages/cover-loop-v2.mp4')
  );
});

test('the dock and checklist update their previews and link on to the playground', () => {
  render(<CareerGrid />);
  const tool = screen.getByRole('button', { name: 'Illustrator' });
  fireEvent.focus(tool);
  expect(tool).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText('Paths.')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'InDesign' }));
  expect(screen.getByText('Type.')).toBeVisible();
  const progress = screen.getByRole('slider', { name: /Preview project checklist/ });
  fireEvent.change(progress, { target: { value: '5' } });
  expect(progress.getAttribute('aria-valuetext')).toMatch(/^5 of 5/);
  expect(screen.getByRole('link', { name: /Try the prototypes/ })).toHaveAttribute('href', '/prototypingPlayground/');
});

test('the marquee moves only the titles and keeps seven cards and one dated entry', () => {
  render(<CareerGrid />);
  const rows = screen.getByRole('group', { name: 'Early work' });
  expect(within(rows).getAllByAltText('')).toHaveLength(7);
  fireEvent.click(screen.getByRole('button', { name: 'Play project titles' }));
  expect(screen.getByRole('button', { name: 'Pause project titles' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Pause project titles' }));
  expect(screen.getByRole('button', { name: 'Play project titles' })).toBeVisible();
});

test('Notre Dame leads the preview and sits immediately before Grand LAN', async () => {
  render(<CareerGrid />);
  const rows = within(screen.getByRole('group', { name: 'Early work' })).getAllByRole('button');
  expect(rows[2]).toHaveAccessibleName(/Notre Dame/);
  expect(rows[3]).toHaveAccessibleName(/Grand LAN/);
  fireEvent.click(screen.getByRole('button', { name: 'See all 8 projects' }));
  const gallery = within(await screen.findByRole('dialog'));
  fireEvent.pointerEnter(gallery.getByRole('button', { name: 'Fusion' }));
  expect(gallery.getByText('2009')).toBeVisible();
  expect(gallery.getByText('03 / 08')).toBeVisible();
  fireEvent.click(gallery.getByLabelText('Next project'));
  expect(gallery.getByRole('heading', { name: 'Grand LAN' })).toBeVisible();
  fireEvent.click(gallery.getByLabelText('Previous project'));
  expect(gallery.getByRole('heading', { name: 'Notre Dame' })).toBeVisible();
});

test('the shelf still opens both pieces of packaging', async () => {
  render(<CareerGrid />);
  fireEvent.click(screen.getByRole('button', { name: /See the box and the toys/ }));
  const detail = within(await screen.findByRole('dialog'));
  expect(detail.getAllByRole('img')).toHaveLength(2);
  expect(detail.getByRole('link', { name: /LarryMobile/ })).toBeVisible();
});

test('the matching shirts preview opens the original Grandville crest', async () => {
  render(<CareerGrid />);
  fireEvent.click(screen.getByRole('button', { name: /See the crest/ }));
  const detail = within(await screen.findByRole('dialog'));
  expect(detail.getByRole('img')).toHaveAttribute('src', '/images/about-channel/grandville-gremlins.webp');
});

test('Front Office previews the build and keeps the full board available', async () => {
  render(<CareerGrid />);
  expect(screen.getByText('In the build')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /See the whole board/ }));
  const board = within(await screen.findByRole('dialog'));
  expect(board.getAllByRole('listitem')).toHaveLength(11);
  expect(board.getByText('Open to remote roles (US)')).toBeVisible();
});

test('the clock expires once', () => {
  jest.useFakeTimers();
  window.matchMedia = jest.fn().mockReturnValue(Object.assign(new EventTarget(), { matches: false }));
  try {
    render(<CareerGrid />);
    fireEvent.mouseOver(screen.getByText('On deck'));
    expect(screen.getByText('0:05')).toBeInTheDocument();
    act(() => { jest.advanceTimersByTime(5000); });
    expect(screen.getByText('0:00')).toBeInTheDocument();
    expect(screen.getByText(/Auto-pick/)).toBeVisible();
    fireEvent.mouseOut(screen.getByText('On deck'));
    expect(screen.getByText('0:05')).toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});

test('the skill tree shows both career endpoints without a timer', () => {
  render(<CareerGrid />);
  const divider = screen.getByRole('slider', { name: /Compare my design skills/ });
  expect(divider).toHaveValue('50');
  fireEvent.change(divider, { target: { value: '35' } });
  expect(divider).toHaveAttribute('aria-valuetext', '35% first sketch, 65% prototyping');
  fireEvent.click(screen.getByRole('button', { name: /First sketch/ }));
  expect(divider).toHaveValue('100');
  fireEvent.click(screen.getByRole('button', { name: /Prototyping/ }));
  expect(divider).toHaveValue('0');
  fireEvent.click(screen.getByRole('button', { name: /Prototyping/ }));
  expect(divider).toHaveValue('50');
  expect(screen.getByRole('link', { name: /Watch how I work/ })).toHaveAttribute('href', '#video');
});

test('the page closes with the skill tree and the film in one named section', () => {
  render(<CareerGrid />);
  const closer = screen.getByRole('region', { name: 'Learn more about me' });
  expect(closer).toHaveAttribute('id', 'how-i-work');
  expect(within(closer).getAllByRole('link').map(link => link.getAttribute('href'))).toEqual(['/talent-tree/', '#video']);
});
