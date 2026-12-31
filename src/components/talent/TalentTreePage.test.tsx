// The skill tree as a version history, /talent-tree/.
// Run: CI=true npx react-scripts test --watchAll=false src/components/talent
//
// Guards what the page is built around. The story opens at Level 16 with one
// button, can be held and picked up anywhere, and ends on what comes next. The
// version history is Ryan's tree, finished and read only, on first render; a
// version, a skill or an ability can be opened by press or by key; and what a
// skill says about Ryan's work is the text and the links in ryan.ts. The motion
// is timed by requestAnimationFrame, driven by hand here.

import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import TalentTreePage from '../TalentTreePage';
import SkillHistory from './SkillHistory';
import { HISTORY } from '../../data/talent/history';
import { RYAN_ABILITY_PROOF, RYAN_NODE_NOTES } from '../../data/talent/ryan';

let frames: FrameRequestCallback[] = [];
let now = 0;
let reduced = false;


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
  jest.spyOn(performance, 'now').mockImplementation(() => now);
  window.requestAnimationFrame = (f) => { frames.push(f); return frames.length; };
  window.cancelAnimationFrame = () => { frames = []; };
  window.matchMedia = ((q: string) => ({
    get matches() {
      return q.includes('reduced-motion') ? reduced : q.includes('min-width');
    },
    media: q, onchange: null,
    addListener() {}, removeListener() {}, dispatchEvent() { return false; },
    addEventListener() {}, removeEventListener() {},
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

  it('opens at Dive with the current work and a dated chapter rail', () => {
    mountTree();
    expect(screen.getByRole('heading', {name:'Prototyping'})).toBeVisible();
    expect(box('#stage')).toHaveClass('night');
    expect(box('#lv')).toHaveAttribute('aria-label', 'Level 16');
    expect(box('#pts')).toHaveAttribute('aria-label', '91 skill points');
    expect(box('#subtitle')).toHaveTextContent('Deep dive');
    expect(box('#meterPeriod')).toHaveTextContent('2025–2026');
    expect(box('#story')).toHaveTextContent('300 hours');
    expect(box('#featured-title')).toHaveTextContent('PlayDraft');
    expect(box('#feature a')).toHaveAttribute('href', '/work/playdraft/');
    expect(screen.getByRole('link', { name: /Open the playground/ })).toHaveAttribute('href', '/prototypingPlayground/');
    expect(layers('.seat')).toHaveLength(12);
    expect(layers('#cards .cd.on')).toHaveLength(6);
    expect(layers('#abil .on')).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'Watch my story, 20 seconds' })).toBeVisible();
  });

  it('changes one featured project in place when a chapter is picked', () => {
    reduced = true;
    mountTree();
    const rail = box('#plinth');
    const feature = box('#feature');
    const projects = ['Grand LAN', 'Fusion', 'Baxter Building', 'Tire Rack landing pages', 'Seasonal content', 'WheelRack', 'PlayDraft'];
    projects.forEach((name, index) => {
      fireEvent.click(box('#plinth [data-go="' + index + '"]'));
      run(0.1);
      expect(within(feature).getByRole('heading', { name })).toBeVisible();
      expect(within(feature).getAllByRole('link')).toHaveLength(1);
      expect(box('#plinth')).toBe(rail);
    });
  });

  it('replays all seven chapters and keeps the next five interests separate from earned points', () => {
    mountTree();
    fireEvent.click(box('#watch'));
    run(0.75);
    expect(box('#lv')).toHaveAttribute('aria-label', 'Level 1');
    expect(box('#story')).toHaveTextContent('High school');
    expect(box('#featured-title')).toHaveTextContent('Grand LAN');
    expect(layers('#dropLayer .loose:not([hidden])').length).toBeGreaterThan(0);
    run(20);
    expect(box('#lv')).toHaveAttribute('aria-label', 'Level 16');
    expect(screen.getByRole('heading', { name: 'What’s next?' })).toBeVisible();
    expect(box('#story')).toHaveTextContent('Still learning.');
    expect(box('#featured-title')).toHaveTextContent('Why I filmed my hand');
    expect(screen.getByRole('link', { name: 'See the case study behind the animation' })).toHaveAttribute(
      'href', '/notes/my-skill-tree-was-accurate/#i-filmed-my-hand'
    );
    expect(box('#pts')).toHaveAttribute('aria-label', '91 skill points');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow','50');
    expect(layers('.seat')).toHaveLength(5);
    expect(layers('#dropLayer .loose')).toHaveLength(0);
    expect(screen.getByRole('link', {name:/More about me/})).toHaveAttribute('href','/about/');
    fireEvent.click(box('[data-open="2"]'));
    expect(box('#fieldNote')).toHaveTextContent('Agentic design');
    expect(box('#fieldNote')).toHaveTextContent('Agentic coding');
    fireEvent.click(box('#seeArm'));
    expect(box('[data-crop=body]')).toHaveAttribute('aria-pressed','true');
    expect(box('[data-move=grip]')).toHaveFocus();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(box('#seeArm')).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: /^Replay/ }));
    run(1);
    expect(box('#lv')).toHaveAttribute('aria-label', 'Level 1');
  });
  it('pauses where it is, picks up from there, and plays from any chapter', () => {
    mountTree();
    fireEvent.click(box('#watch'));
    run(7);
    fireEvent.click(screen.getByRole('button', { name: /^Pause/ }));
    const held = box('#pts').getAttribute('aria-label');
    run(5);
    expect(box('#pts')).toHaveAttribute('aria-label', held);
    fireEvent.click(screen.getByRole('button', { name: /^Resume/ }));
    run(4);
    expect(box('#pts')).not.toHaveAttribute('aria-label', held);
    // opening a chapter holds the story, and it can go on from there
    fireEvent.click(box('[data-go="4"]'));
    expect(screen.getByRole('heading', { name: 'Conferences' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /^Play from here/ }));
    run(3);
    expect(box('#lv')).toHaveAttribute('aria-label', 'Level 12');
  });


  it('keeps each chapter, its figure, its active building and its points in step', () => {
    mountTree();
    let points = 0;
    HISTORY.forEach((version,i)=>{
      fireEvent.click(box(`[data-go="${i}"]`));
      points += Object.values(version.points).reduce((sum,n)=>sum+(n||0),0);
      expect(box('#pts')).toHaveAttribute('aria-label',points+' skill points');
      expect(box('#story b')).toHaveTextContent(version.name);
      expect(box('#hero')).toHaveAttribute('aria-label',expect.stringContaining('level '+[1,2,3,5,8,12,16][i]+' with'));
      expect(layers('#landscape [data-place][data-active]')).toHaveLength(1);
      expect(layers('#landscape [data-place]')[i]).toHaveAttribute('data-active');
      expect(layers('.seat')).toHaveLength(Object.keys(version.points).length);
      run(1.7);
      expect(box('.rail')).toHaveAttribute('aria-valuenow','100');
    });
  });

  it('jumps to today or reads the skills earned at Round 2',()=>{
    mountTree();
    fireEvent.click(box('[data-go="2"]'));
    expect(box('#hero')).toHaveAttribute('aria-label',expect.stringContaining('X-Acto'));
    fireEvent.click(box('#inspectStep'));
    expect(box('#readStep')).toHaveTextContent('playset box');
    fireEvent.click(box('#readStep [data-read="typography"]'));
    expect(screen.getByRole('dialog')).toHaveTextContent('MASTERED');
    fireEvent.keyDown(window,{key:'Escape'});
    expect(box('#readStep [data-read="typography"]')).toHaveFocus();
    fireEvent.click(box('#today'));
    expect(box('#lv')).toHaveAttribute('aria-label','Level 16');
    expect(box('#watch')).toHaveFocus();
  });

  it('respects the reading panel when it handles a project link from a skill card', () => {
    render(
      <MemoryRouter initialEntries={['/talent-tree/']}>
        <Routes>
          <Route path="/talent-tree/" element={<TalentTreePage />} />
          <Route path="/work/:slug" element={<p>Project page</p>} />
        </Routes>
      </MemoryRouter>
    );
    fireEvent.click(box('#cards .cd'));
    const link = within(screen.getByRole('dialog')).getByRole('link', { name: /Heatherwood/ });
    document.addEventListener('click', (event) => event.preventDefault(), { capture: true, once: true });
    fireEvent.click(link);
    expect(screen.queryByText('Project page')).not.toBeInTheDocument();
    fireEvent.keyDown(box('.talent-page .skip-link'), { key: 'Escape' });
    expect(screen.getByRole('dialog')).toBeVisible();

    // A link the reading panel leaves alone still goes through the router.
    fireEvent.click(link);
    expect(screen.getByText('Project page')).toBeVisible();
  });

  it('can inspect any portrait without changing the selected chapter',()=>{
    mountTree();
    fireEvent.click(box('#hero'));
    expect(box('[data-crop=face]')).toHaveAttribute('aria-pressed','true');
    fireEvent.click(box('[data-crop=body]'));
    fireEvent.click(box('[data-chapter="1"]'));
    expect(box('#portraitArt')).toHaveAttribute('aria-label',expect.stringContaining('level 2'));
    expect(box('[data-move=cape]')).toBeDisabled();
    fireEvent.click(box('[data-move=blink]'));
    expect(box('[data-crop=face]')).toHaveAttribute('aria-pressed','true');
    fireEvent.click(box('#closePortrait'));
    expect(box('#hero')).toHaveFocus();
    expect(box('#lv')).toHaveAttribute('aria-label','Level 16');
  });
  it('has the site header, and no tool to pick', () => {
    mountTree();
    const header = within(screen.getByRole('navigation', { name: 'Primary' }));
    ['About', 'Work', 'Notes', 'Résumé', 'Email me'].forEach((name) => {
      expect(header.getAllByRole('link', { name })[0]).toBeVisible();
    });
    expect(header.queryByRole('button', { name: /mode|night|daylight/ })).toBeNull();
    expect(layers('#banner, #gearname, #choose, [data-tool]')).toHaveLength(0);
  });


  it('toggles daylight without stopping playback', () => {
    mountTree();
    fireEvent.click(box('#watch'));
    run(4);
    fireEvent.click(screen.getByRole('button', { name: 'Switch to daylight' }));
    expect(box('#stage')).not.toHaveClass('night');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to night' }));
    expect(box('#stage')).toHaveClass('night');
    expect(screen.getByRole('button', { name: /^Pause/ })).toBeVisible();
  });
  it('names the two motion skills Dive added, and shows either one', () => {
    reduced = true;
    mountTree();
    // before Dive the skill has neither study
    fireEvent.click(box('[data-go="0"]'));
    fireEvent.click(box('.nd[data-skill="motion"]'));
    expect(layers('[data-study]')).toHaveLength(0);
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.click(box('[data-go="6"]'));
    fireEvent.click(box('[data-lesson=motion]'));
    const card = within(screen.getByRole('dialog'));
    expect(screen.getByRole('dialog')).toHaveTextContent('3 / 5');
    const feel = card.getByRole('button', { name: /Expressive motion/ });
    const light = card.getByRole('button', { name: /Light and atmosphere/ });
    expect(feel).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(light);
    expect([feel, light].map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
    expect(box('.study')).toHaveAttribute('data-show', 'light');
  });

  it('compares the two cuts of the mastery at Dive, and goes back', () => {
    mountTree();
    fireEvent.click(box('[data-go="6"]'));
    fireEvent.click(screen.getByRole('button', { name: 'Compare motion' }));
    expect(screen.getByRole('heading', { name: 'My eye followed the card.' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'My edit' }));
    expect(screen.getByRole('heading', { name: 'I kept the glow.' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'My edit' })).toHaveAttribute('aria-pressed', 'true');
    // a study of the motion, not a way to earn anything
    expect(box('#pts')).toHaveAttribute('aria-label', '91 skill points');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(box('#cut').hidden).toBe(true);
    expect(box('#compare')).toHaveFocus();
  });


  it('goes a chapter at a time when motion is reduced', () => {
    reduced = true;
    mountTree();
    fireEvent.click(screen.getByRole('button', { name: 'What’s next?' }));
    expect(box('#story')).toHaveTextContent('Still learning.');
    fireEvent.click(screen.getByRole('button', { name: 'Start over' }));
    expect(box('#lv')).toHaveAttribute('aria-label','Level 1');
    fireEvent.click(screen.getByRole('button', { name: 'Next chapter' }));
    expect(box('#lv')).toHaveAttribute('aria-label','Level 2');
    expect(layers('.loose:not([hidden])')).toHaveLength(0);
    expect(frames).toHaveLength(0);
  });

  it('opens finished: 91 points, six mastered, four abilities, seven versions', () => {
    mount();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Skill tree, 91 points in.');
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
