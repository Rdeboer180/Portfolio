// The skill tree as a version history, /talent-tree/.
// Run: CI=true npx react-scripts test --watchAll=false src/components/talent
//
// Guards what the page is built around: it is Ryan's tree, finished and read
// only, on first render (what the prerender saves and a crawler reads); a
// version, a skill or an ability can be opened by press or by key; and what a
// skill says about Ryan's work is the text and the links in ryan.ts. The motion
// is timed by requestAnimationFrame, driven by hand here.

import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import TalentTreePage from '../TalentTreePage';
import SkillHistory from './SkillHistory';
import { HISTORY } from '../../data/talent/history';
import { RYAN_ABILITY_PROOF, RYAN_NODE_NOTES } from '../../data/talent/ryan';

let frames: FrameRequestCallback[] = [];
let now = 0;
let reduced = false;
let dark = false;
let browserTheme: (() => void)[] = [];

/** The browser goes light or dark while the page is open. */
const browserGoes = (to: 'light' | 'dark') => act(() => { dark = to === 'dark'; browserTheme.forEach((tell) => tell()); });

/** Run the page's clock for `seconds`. */
const run = (seconds: number) => act(() => {
  for (let i = 0; i < seconds * 25; i += 1) {
    now += 40;
    const due = frames;
    frames = [];
    for (const frame of due) frame(now);
  }
});

beforeEach(() => {
  frames = [];
  reduced = false;
  dark = false;
  browserTheme = [];
  jest.spyOn(performance, 'now').mockImplementation(() => now);
  window.requestAnimationFrame = (f) => { frames.push(f); return frames.length; };
  window.cancelAnimationFrame = () => { frames = []; };
  window.matchMedia = ((q: string) => ({
    get matches() {
      if (q.includes('color-scheme')) return dark;
      return q.includes('reduced-motion') ? reduced : q.includes('min-width');
    },
    media: q, onchange: null,
    addListener() {}, removeListener() {}, dispatchEvent() { return false; },
    addEventListener(_: string, f: () => void) { if (q.includes('color-scheme')) browserTheme.push(f); },
    removeEventListener(_: string, f: () => void) { browserTheme = browserTheme.filter((x) => x !== f); },
  })) as unknown as typeof window.matchMedia;
  Element.prototype.scrollIntoView = () => {};
});
afterEach(() => { jest.restoreAllMocks(); });

const mountTree = () => render(<MemoryRouter initialEntries={['/talent-tree/']}><TalentTreePage /></MemoryRouter>);
const mount = () => {
  mountTree();
  fireEvent.click(screen.getByRole('button', { name: 'Read the version history' }));
};
// These checks also count decorative SVG layers and hidden branches of the
// drawing. They intentionally have no accessible name or role.
// eslint-disable-next-line testing-library/no-node-access
const layers = (selector: string) => document.querySelectorAll<HTMLElement>(selector);
const box = (s: string) => layers(s)[0];
const total = () => Number(box('[data-total]').textContent);
const wide = () => within(box('[data-tree="wide"]'));
const list = () => within(box('.skill-history__versions'));
const caption = () => box('.skill-history__caption');
const version = (name: string) => list().getByRole('button', { name: new RegExp(`^${name}`) });
const chips = (state = '') => layers(`[data-tree="wide"] .skill-history__chip${state}`).length;

describe('the skill tree, /talent-tree/', () => {
  it('starts with a pencil, equips the carton and lets people inspect the chapter', () => {
    mountTree();
    expect(screen.getByRole('heading', { name: 'Open' })).toBeVisible();
    expect(layers('#trees .nd')).toHaveLength(30);
    expect(layers('#hero .held')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Level 3, Box' }));
    expect(box('#hero i')).toHaveAttribute('data-suit', '2');
    fireEvent.click(box('#inspectStep'));
    expect(box('#readStep')).toHaveTextContent('Round 2');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(box('#readStep')).toHaveAttribute('hidden');
    fireEvent.click(box('#cards .cd'));
    expect(screen.getByRole('dialog')).toHaveTextContent('Typography');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('has the site header, and no tool to pick', () => {
    mountTree();
    const header = within(screen.getByRole('navigation', { name: 'Primary' }));
    ['About', 'Work', 'Notes', 'Resume', 'Email me'].forEach((name) => {
      expect(header.getAllByRole('link', { name })[0]).toBeVisible();
    });
    expect(layers('#banner, #gearname, #choose, [data-tool]')).toHaveLength(0);
  });

  it('follows the browser between light and dark until the switch is pressed', () => {
    dark = true;
    mountTree();
    const scene = box('#stage');
    expect(scene).toHaveClass('night');
    browserGoes('light');
    expect(scene).not.toHaveClass('night');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
    expect(scene).toHaveClass('night');
    expect(box('.talent-page')).toHaveClass('talent-page--night');
    browserGoes('dark');
    browserGoes('light');
    expect(scene).toHaveClass('night');
    // the same scene, not a fresh one: a chapter in progress survives the switch
    expect(box('#stage')).toBe(scene);
    expect(layers('#trees .nd')).toHaveLength(30);
  });

  it('names the two motion skills Dive added, and shows either one', () => {
    reduced = true;
    mountTree();
    fireEvent.click(box('.nd[data-skill="motion"]'));
    expect(layers('[data-study]')).toHaveLength(0);
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.click(box('[data-go="6"]'));
    fireEvent.click(box('#recap'));
    const card = within(screen.getByRole('dialog'));
    expect(screen.getByRole('dialog')).toHaveTextContent('3 / 5');
    const feel = card.getByRole('button', { name: /Expressive motion/ });
    const light = card.getByRole('button', { name: /Light and atmosphere/ });
    expect(feel).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(light);
    expect([feel, light].map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
    expect(box('.study')).toHaveAttribute('data-show', 'light');
  });

  it('shows all six masteries and an open next chapter without motion', () => {
    reduced = true;
    mountTree();
    fireEvent.click(box('[data-go="6"]'));
    expect(layers('#cards .cd.on')).toHaveLength(6);
    expect(box('#pts')).toHaveAttribute('aria-label', '91 points earned');
    expect(box('#hero i')).toHaveAttribute('data-suit', '6');
    fireEvent.click(box('#ahead'));
    expect(box('#story')).toHaveTextContent('Still learning.');
    expect(layers('#horizon i')).toHaveLength(91);
    fireEvent.click(box('#again'));
    expect(box('#lv')).toHaveAttribute('aria-label', 'Level 1');
  });

  it('opens finished: 91 points, six mastered, four abilities, seven versions', () => {
    mount();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('My skill tree, 91 points in.');
    expect(screen.getByRole('link', { name: 'Visual Problem Solver' }).getAttribute('href')).toBe('/notes/visual-problem-solver/');
    expect(layers('[data-slot] strong').length).toBe(6);
    expect(layers('.skill-history__unlocks .is-open').length).toBe(4);
    expect(layers('.skill-history__versions [data-version]').length).toBe(7);
    expect(version('Dive Club').getAttribute('aria-current')).toBe('true');
    expect(caption().textContent).toContain('What does better look like?');
    expect([chips(), chips('.is-mastered'), chips('.is-new')]).toEqual([91, 6, 27]);
    expect(wide().getAllByRole('button').length).toBe(30);
  });

  it('takes over the saved page without redrawing it, and leaves it alone until a press', () => {
    const app = <MemoryRouter><SkillHistory /></MemoryRouter>;
    const saved = document.createElement('div');
    document.body.appendChild(saved);
    saved.innerHTML = renderToString(app);
    const html = saved.innerHTML;
    const complaints = jest.spyOn(console, 'error').mockImplementation(() => {});
    const redraw = jest.fn();
    let page: { unmount: () => void };
    act(() => { page = hydrateRoot(saved, app, { onRecoverableError: redraw }); });
    expect(redraw).not.toHaveBeenCalled();
    expect(complaints.mock.calls).toEqual([]);
    expect(saved.innerHTML).toBe(html);
    expect(frames.length).toBe(0);
    act(() => page.unmount());
    saved.remove();
  });

  it('goes back to a version and forward again, to the point', () => {
    mount();
    fireEvent.click(version('Tire Rack'));
    expect(version('Tire Rack').getAttribute('aria-current')).toBe('true');
    expect(caption().textContent).toContain('Asked why and how, hundreds of times.');
    run(3);
    expect(total()).toBe(34);
    expect(box('[data-mastered]').textContent).toBe('3 of 6');
    expect(wide().getByRole('button', { name: 'CMS, 5 of 5' })).toBeTruthy();
    expect(wide().getByRole('button', { name: 'Figma, 0 of 5' })).toBeTruthy();
    fireEvent.click(version('Dive Club'));
    run(3);
    expect([total(), chips('.is-new'), chips('.is-mastered')]).toEqual([91, 27, 6]);
  });

  it('walks the versions with the arrow keys and stops at both ends', () => {
    mount();
    const versions = HISTORY.slice().reverse().map(v => version(v.name));
    fireEvent.keyDown(versions[0], { key: 'ArrowDown' });
    versions.slice(1).forEach(button => {
      expect(button).toHaveFocus();
      fireEvent.keyDown(button, { key: 'ArrowDown' });
    });
    expect(version('High school')).toHaveFocus();
    run(3);
    expect(total()).toBe(2);
  });

  it('plays from nothing to 91, and Stop keeps the version it reached', () => {
    mount();
    const play = list().getByRole('button', { name: /^Watch it grow/ });
    fireEvent.click(play);
    run(1);
    expect(total()).toBe(0);
    run(9);
    expect(version('Conferences').getAttribute('aria-current')).toBe('true');
    fireEvent.click(list().getByRole('button', { name: 'Stop' }));
    run(3);
    expect(total()).toBe(38);
    fireEvent.click(list().getByRole('button', { name: /^Watch it grow/ }));
    run(21);
    expect(total()).toBe(91);
    expect(list().getByRole('button', { name: /^Watch it grow/ })).toBeTruthy();
  });

  it('jumps instead of flying with reduced motion', () => {
    reduced = true;
    mount();
    fireEvent.click(version('Kendall'));
    run(0.1);
    expect(total()).toBe(9);
  });

  it('says when a skill was earned, what Ryan did with it, and links the work', () => {
    mount();
    fireEvent.click(wide().getByRole('button', { name: 'Tokens, 5 of 5' }));
    expect(caption().textContent).toContain('Mizko’s course +5');
    expect(within(caption()).getByRole('link', { name: /WheelRack/ }).getAttribute('href')).toBe('/work/wheelrack/');
    expect(caption().textContent).toContain('password');
    fireEvent.click(wide().getByRole('button', { name: 'TypeScript, 3 of 5, agent-built' }));
    expect(caption().textContent).toContain(`Agent-built. ${RYAN_NODE_NOTES.typescript.note}`);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(caption().textContent).toContain('What does better look like?');
  });

  it('keeps one tab stop in the tree and moves it with the arrows', () => {
    mount();
    const stops = () => wide().getAllByRole('button').filter((b) => b.tabIndex === 0);
    expect(stops().map((b) => b.getAttribute('aria-label'))).toEqual(['Typography, 5 of 5']);
    fireEvent.keyDown(stops()[0], { key: 'ArrowRight' });
    const interaction = wide().getByRole('button', { name: 'Interaction, 3 of 5' });
    expect(interaction).toHaveFocus();
    fireEvent.keyDown(interaction, { key: 'ArrowUp' });
    const motion = wide().getByRole('button', { name: 'Motion, 3 of 5' });
    expect(motion).toHaveFocus();
    expect(stops()).toEqual([motion]);
  });

  it('draws an ability through its skills and links its proof, once it is open', () => {
    mount();
    const row = () => screen.getByRole('button', { name: /^System Memory/ });
    fireEvent.click(row());
    run(1);
    expect(row().getAttribute('aria-pressed')).toBe('true');
    expect(layers('[data-tree="wide"] .skill-history__pin').length).toBe(3);
    expect(within(caption()).getByRole('link').getAttribute('href')).toBe(RYAN_ABILITY_PROOF['system-memory'].to);
    fireEvent.click(version('Kendall'));
    run(3);
    expect(row().textContent).toContain('of 3');
    expect(caption().textContent).toMatch(/Opens with .+\./);
    expect(within(caption()).queryByRole('link')).toBeNull();
    fireEvent.click(row());
    run(0.2);
    expect(layers('.skill-history__pin').length).toBe(0);
  });

  it('is Ryan’s tree only: nothing to build, nothing in the address', () => {
    mount();
    expect(screen.queryByText(/build your own/i)).toBeNull();
    fireEvent.click(version('Kendall'));
    run(1);
    expect(window.location.hash).toBe('');
  });
});
