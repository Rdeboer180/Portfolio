// ============================================
// The skill tree's motion (SkillHistory)
// One clock drives a channel per point and per mastered card, so any press can
// interrupt any other. A point flies from its square in the version history to
// its skill; a fifth point sends a card to the rack; going back runs it in
// reverse.
//
// React draws the finished tree and this file changes nothing until someone
// presses something, so the saved HTML and the first render stay the same.
// What it writes (transforms, chip and icon classes, counts) React renders once
// and never updates; what React updates (captions, labels, what is current)
// this file leaves alone and reports through `onVersion` and `onPlaying`.
// ============================================

import { MAX_POINTS_PER_NODE } from '../../data/talent/economy';
import {
  ABILITY_ROWS, DRAWING, Drawing, LATEST, MASTERED, Mode, POINTS, SKILLS, VERSION_POINTS, r2, sheetCount, stackPose,
} from './historyTree';

export interface HistoryMotion {
  /** Save the tree at a version. */
  go: (version: number) => void;
  play: () => void;
  stop: () => void;
  /** Ring a skill, or draw an ability's thread. -1 for neither. */
  look: (skill: number, ability: number) => void;
  destroy: () => void;
}
interface Handlers {
  /** -1 is before the first version. */
  onVersion: (version: number) => void;
  onPlaying: (playing: boolean) => void;
}

/** Seconds into the film, and the version saved then. */
const CUES: [number, number][] = [[0, -1], [1.15, 0], [2.75, 1], [4.9, 2], [6.5, 3], [9.8, 4], [11.7, 5], [14.9, 6]];
export const FILM_SECONDS = 18;
/** A point counts once it is this far along. */
const LANDED = 0.86;
const B = 'skill-history__';
const SVG = 'http://www.w3.org/2000/svg';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const soft = (x: number) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };

/** $ease-out, cubic-bezier(.2, .8, 0, 1), as a function of time. */
export function houseEase(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let u = x;
  for (let i = 0; i < 6; i += 1) {
    const at = 0.6 * (1 - u) * (1 - u) * u + u * u * u;
    const slope = 0.6 * (1 - u) * (1 - 3 * u) + 3 * u * u;
    u = clamp(u - (at - x) / (slope || 0.01), 0, 1);
  }
  return 2.4 * (1 - u) * (1 - u) * u + 3 * (1 - u) * u * u + u * u * u;
}

interface Channel { v: number; from: number; to: number; start: number; length: number }
const channel = (v: number): Channel => ({ v, from: v, to: v, start: 0, length: 1 });

/** The elements of one drawing, and what was last written to them. */
interface Drawn {
  g: Drawing;
  svg: SVGSVGElement;
  chips: SVGGElement[];
  stacks: SVGGElement[];
  glyphs: SVGGElement[];
  names: SVGGElement[];
  shadows: SVGElement[];
  nodes: HTMLElement[];
  counts: Element[];
  thread: SVGGElement;
  ring: SVGElement;
  was: Record<string, string | number>;
}

export function createHistoryMotion(root: HTMLElement, { onVersion, onPlaying }: Handlers): HistoryMotion {
  const all = <T extends Element>(q: string, from: ParentNode = root) => Array.prototype.slice.call(from.querySelectorAll(q)) as T[];
  const one = <T extends Element>(q: string, from: ParentNode = root) => from.querySelector(q) as T;
  const query = (q: string) => (typeof window.matchMedia === 'function' ? window.matchMedia(q) : null);
  const wide = query('(min-width: 1024px)');
  const reduced = query('(prefers-reduced-motion: reduce)');
  const mode = (): Mode => (wide && !wide.matches ? 'small' : 'wide');

  const bySkill = <T extends Element>(q: string, from: ParentNode) => {
    const out: T[] = [];
    all<T>(q, from).forEach((e) => { out[Number(e.getAttribute('data-skill'))] = e; });
    return out;
  };
  const collect = (m: Mode): Drawn => {
    const box = one<HTMLElement>(`[data-tree="${m}"]`);
    const chips: SVGGElement[] = [];
    all<SVGGElement>('[data-point]', box).forEach((e) => { chips[Number(e.getAttribute('data-point'))] = e; });
    const stacks = bySkill<SVGGElement>('g[data-skill]', box);
    const part = <T extends Element>(name: string) => stacks.map((s) => one<T>(`.${B}${name}`, s));
    return {
      g: DRAWING[m],
      svg: one<SVGSVGElement>('svg', box),
      chips,
      stacks,
      glyphs: part<SVGGElement>('glyph'),
      names: part<SVGGElement>('name'),
      shadows: part<SVGElement>('shadow'),
      nodes: bySkill<HTMLElement>('button[data-skill]', box),
      counts: all('[data-count]', box),
      thread: one<SVGGElement>(`.${B}thread`, box),
      ring: one<SVGElement>(`.${B}ring`, box),
      was: {},
    };
  };
  const drawn: Partial<Record<Mode, Drawn>> = {};
  const active = (): Drawn => { const m = mode(); return drawn[m] || (drawn[m] = collect(m)); };

  const cells = VERSION_POINTS.map((_, v) => all<HTMLElement>(`[data-cells="${v}"] i`));
  const segments = VERSION_POINTS.map((_, v) => one<HTMLElement>(`[data-segment="${v}"]`));
  const slots = all<HTMLElement>('[data-slot]');
  const cards = slots.map((s) => one<HTMLElement>(`.${B}card`, s));
  const total = one('[data-total]');
  const mastered = one('[data-mastered]');
  const said: Record<string, string | number> = {};

  let clock = 0;
  let current = LATEST;
  const points = POINTS.map(() => channel(1));
  const won = MASTERED.map(() => channel(1));
  const reach = channel(0);
  let picked = -1;
  let ability = -1;
  let film: { t: number; next: number } | null = null;
  let frame = 0;
  let last = 0;

  // Where each point waits in the history and each card in the rack, measured
  // against the stacks they belong to.
  const home = POINTS.map(() => ({ x: 0, y: 0 }));
  const flight = MASTERED.map(() => ({ x: 0, y: 0, scale: 1 }));
  function measure() {
    const { g, svg } = active();
    const box = svg.getBoundingClientRect();
    if (!box.width) return;
    const k = g.width / box.width;
    VERSION_POINTS.forEach((row, v) => {
      const bar = g.mode === 'small' ? segments[v].getBoundingClientRect() : null;
      row.forEach((p) => {
        const e = bar || cells[v][p.cell].getBoundingClientRect();
        home[p.i].x = (e.left + e.width / 2 - box.left) * k - g.at[p.skill][0];
        home[p.i].y = (e.top + e.height / 2 - box.top) * k - g.at[p.skill][1];
      });
    });
    MASTERED.forEach((p, i) => {
      const s = slots[i].getBoundingClientRect();
      flight[i].x = box.left + g.at[p.skill][0] / k - (s.left + s.width / 2);
      flight[i].y = box.top + (g.at[p.skill][1] - MAX_POINTS_PER_NODE * g.chip) / k - (s.top + s.height / 2);
      flight[i].scale = (2 * g.half) / k / s.width;
    });
  }

  function send(c: Channel, to: number, delay: number, length: number) {
    if (c.to === to) return;
    c.from = c.v; c.to = to; c.start = clock + delay; c.length = length;
  }
  function save(version: number) {
    const spend: number[] = [];
    const back: number[] = [];
    POINTS.forEach((p) => {
      const want = p.version <= version ? 1 : 0;
      if (points[p.i].to !== want) (want ? spend : back).push(p.i);
    });
    const gap = Math.min(0.085, 1.25 / Math.max(spend.length, 1));
    const landsAt: Record<number, number> = {};
    spend.forEach((i, n) => { send(points[i], 1, 0.05 + n * gap, 0.72); landsAt[i] = 0.05 + n * gap + 0.6; });
    back.reverse().forEach((i, n) => send(points[i], 0, 0.06 + n * Math.min(0.03, 0.55 / back.length), 0.5));
    MASTERED.forEach((p, i) => {
      if (p.version <= version) send(won[i], 1, landsAt[p.i] || 0, 0.72);
      else send(won[i], 0, 0, 0.34);
    });
    current = version;
    onVersion(version);
  }

  function step(dt: number): boolean {
    clock += dt;
    let live = false;
    const move = (c: Channel) => {
      if (c.v === c.to) return;
      live = true;
      if ((reduced && reduced.matches) || clock >= c.start + c.length) c.v = c.to;
      else if (clock > c.start) c.v = lerp(c.from, c.to, houseEase((clock - c.start) / c.length));
    };
    points.forEach(move);
    won.forEach(move);
    move(reach);
    return live;
  }

  function draw() {
    const d = active();
    const { g, was } = d;
    const small = g.mode === 'small';
    const write = (key: string, value: string | number, apply: () => void) => {
      if (was[key] === value) return;
      was[key] = value;
      apply();
    };
    let spent = 0;
    const sheets = [0, 0, 0];
    const ups: number[] = [];
    const ranks: number[] = [];
    const recipe = ability >= 0 ? ABILITY_ROWS[ability].recipe : [];

    SKILLS.forEach((s) => {
      let height = 0;
      let rank = 0;
      let fresh = false;
      s.points.forEach((p) => {
        const q = points[p.i].v;
        const here = q > LANDED;
        const isNew = p.version === current;
        if (here) { rank += 1; if (isNew) fresh = true; }
        height += clamp((q - 0.7) / 0.3, 0, 1);
        const rest = -(p.level + 1) * g.chip;
        const x = lerp(home[p.i].x, 0, q);
        const y = lerp(home[p.i].y, rest, q) - Math.sin(Math.PI * q) * (small ? 22 : 44) * (1 - q * 0.35);
        const e = d.chips[p.i];
        write(`c${p.i}`, q === 0 || q === 1 ? q : `${r2(x)} ${r2(y)}`, () => {
          const scale = lerp(0.12, 1, soft(q * 1.15));
          e.setAttribute('visibility', q > 0 ? 'visible' : 'hidden');
          e.setAttribute('transform', q === 1 ? `translate(0 ${rest})` : `translate(${r2(x)} ${r2(y)}) scale(${r2(scale)})`);
        });
        const top = p.level === MAX_POINTS_PER_NODE - 1 && q > 0.98;
        const look = top ? ' is-mastered' : isNew ? ' is-new' : '';
        write(`k${p.i}`, look, () => e.setAttribute('class', `${B}chip${look}`));
        if (said[`h${p.i}`] !== Number(here)) {
          said[`h${p.i}`] = Number(here);
          cells[p.version][p.cell].className = here ? 'is-saved' : '';
        }
      });
      spent += rank;
      sheets[s.sheet] += rank;
      ranks[s.i] = rank;
      const pose = stackPose(s, g, height);
      ups[s.i] = pose.up;
      write(`u${s.i}`, pose.up, () => {
        d.glyphs[s.i].setAttribute('transform', pose.glyph);
        d.names[s.i].setAttribute('transform', pose.name);
        d.shadows[s.i].setAttribute('opacity', String(pose.shadow));
        d.nodes[s.i].style.top = pose.top;
      });
      const ink = rank === MAX_POINTS_PER_NODE ? ' is-mastered' : fresh ? ' is-new' : rank ? ' is-on' : '';
      write(`g${s.i}`, ink, () => d.glyphs[s.i].setAttribute('class', `${B}glyph${ink}`));
      const inUse = picked === s.i || recipe.some((r) => r.skill === s.i);
      const name = `${fresh ? ' is-new' : rank ? '' : ' is-empty'}${inUse ? ' is-picked' : ''}`;
      write(`n${s.i}`, name, () => d.names[s.i].setAttribute('class', `${B}name${name}`));
      write(`i${s.i}`, Number(recipe.some((r) => r.skill === s.i)), () => d.stacks[s.i].classList.toggle('is-in', recipe.some((r) => r.skill === s.i)));
    });

    sheets.forEach((n, i) => write(`f${i}`, n, () => { d.counts[i].textContent = sheetCount(n, g.mode); }));
    if (said.total !== spent) { said.total = spent; total.textContent = String(spent); }

    let held = 0;
    MASTERED.forEach((_, i) => {
      const q = won[i].v;
      if (q > 0.9) held += 1;
      const at = q === 0 || q === 1 ? String(q) : `${q} ${flight[i].x} ${flight[i].y}`;
      if (said[`m${i}`] === at) return;
      said[`m${i}`] = at;
      const { style } = cards[i];
      style.visibility = q > 0 ? '' : 'hidden';
      style.zIndex = q > 0 && q < 1 ? '30' : '';
      if (q === 0 || q === 1) { style.transform = ''; return; }
      // It leaves lying on its stack and stands up on the way to the rack.
      const flat = 1 - soft(q * 1.25);
      const k = lerp(flight[i].scale, 1, soft(q));
      style.transform = `matrix(${[
        lerp(1, g.u[0], flat) * k, lerp(0, g.u[1], flat) * k, lerp(0, g.d[0], flat) * k, lerp(1, g.d[1], flat) * k,
        flight[i].x * (1 - q), flight[i].y * (1 - q) - Math.sin(Math.PI * q) * (small ? 10 : 30),
      ].map((z) => z.toFixed(4)).join(',')})`;
    });
    if (said.held !== held) { said.held = held; mastered.textContent = `${held} of ${MASTERED.length}`; }

    const top = (i: number) => [g.at[i][0], g.at[i][1] - ups[i]];
    write('thread', recipe.length ? `${ability} ${reach.v} ${recipe.map((r) => `${ups[r.skill]} ${ranks[r.skill]}`).join()}` : '', () => {
      d.svg.classList.toggle('is-dim', recipe.length > 0);
      while (d.thread.firstChild) d.thread.removeChild(d.thread.firstChild);
      if (!recipe.length) return;
      const add = (tag: string, name: string, attrs: Record<string, number>) => {
        const e = document.createElementNS(SVG, tag);
        e.setAttribute('class', `${B}${name}`);
        Object.keys(attrs).forEach((a) => e.setAttribute(a, String(r2(attrs[a]))));
        d.thread.appendChild(e);
      };
      const met = recipe.every((r) => ranks[r.skill] >= r.min);
      const [x0, y0] = top(recipe[0].skill);
      recipe.slice(1).forEach((r) => {
        const [x, y] = top(r.skill);
        add('line', `arm${met ? '' : ' is-short'}`, { x1: x0, y1: y0, x2: lerp(x0, x, reach.v), y2: lerp(y0, y, reach.v) });
      });
      recipe.forEach((r, n) => {
        if (n && reach.v < 0.97) return;
        const [x, y] = top(r.skill);
        add('circle', 'pin', { cx: x, cy: y, r: small ? 4 : 5 });
      });
    });
    write('ring', picked < 0 ? '' : `${picked} ${ups[picked]}`, () => {
      d.ring.setAttribute('visibility', picked < 0 ? 'hidden' : 'visible');
      if (picked >= 0) d.ring.setAttribute('transform', `translate(${top(picked).map(r2).join(' ')})`);
    });
  }

  function tick(now: number) {
    frame = 0;
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    if (film) {
      film.t += dt;
      while (film.next < CUES.length && film.t >= CUES[film.next][0]) {
        measure();
        save(CUES[film.next][1]);
        film.next += 1;
      }
      if (film.t >= FILM_SECONDS) { film = null; onPlaying(false); }
    }
    const live = step(dt);
    draw();
    if (live || film) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function cut() {
    if (!film) return;
    film = null;
    onPlaying(false);
  }

  const settle = () => { if (frame) measure(); };
  const swap = () => { measure(); draw(); };
  window.addEventListener('resize', settle);
  // Safari before 14 has only addListener; there the drawing swaps on reload.
  if (wide && wide.addEventListener) wide.addEventListener('change', swap);

  return {
    go(version) {
      cut();
      measure();
      save(clamp(version, 0, LATEST));
      wake();
    },
    play() {
      film = { t: 0, next: 0 };
      onPlaying(true);
      wake();
    },
    stop() {
      cut();
      measure();
      save(Math.max(0, current));
      wake();
    },
    look(skill, next) {
      if (skill === picked && next === ability) return;
      picked = skill;
      if (next !== ability) {
        ability = next;
        reach.v = 0; reach.from = 0; reach.to = 0;
        if (next >= 0) send(reach, 1, 0.05, 0.6);
      }
      wake();
    },
    destroy() {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('resize', settle);
      if (wide && wide.removeEventListener) wide.removeEventListener('change', swap);
    },
  };
}
