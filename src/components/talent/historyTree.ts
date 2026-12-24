// ============================================
// The skill tree's drawing, as arithmetic (SkillHistory, historyMotion)
// Three sheets in one isometric view, one stack per skill, one chip per point.
// Skills, names and icons come from src/data/talent; nothing about a skill is
// typed here except where a long name breaks. Pure functions, no DOM: React
// draws the resting page from these, and the motion starts from the same ones.
// ============================================

import type { Ability } from '../../data/talent/types';
import { ABILITY_BY_ID } from '../../data/talent/abilities';
import { MAX_POINTS_PER_NODE } from '../../data/talent/economy';
import { HISTORY } from '../../data/talent/history';
import { RYAN_ABILITY_PROOF, RYAN_NODE_NOTES } from '../../data/talent/ryan';
import { TREES } from '../../data/talent/trees';

export const LATEST = HISTORY.length - 1;

/** One point: the version that earned it and its place in the skill's stack. */
export interface Point {
  i: number;
  version: number;
  skill: number;
  /** 0 is the bottom chip. The fifth is the one that masters the skill. */
  level: number;
  /** Its square in that version's row. */
  cell: number;
}

export interface Skill {
  i: number;
  id: string;
  name: string;
  glyph: string;
  sheet: number;
  col: number;
  /** 0 is the back of the sheet, 1 the front. */
  row: 0 | 1;
  points: Point[];
}

export const SKILLS: Skill[] = [];
TREES.forEach((tree, sheet) => tree.areas.forEach((area, col) => area.nodes.forEach((n) => {
  SKILLS.push({ i: SKILLS.length, id: n.id, name: n.name, glyph: n.glyph, sheet, col, row: n.tier === 'crown' ? 0 : 1, points: [] });
})));
const byId = (id: string) => SKILLS.find((s) => s.id === id) as Skill;

export const POINTS: Point[] = [];
export const VERSION_POINTS: Point[][] = HISTORY.map((v, version) => {
  const row: Point[] = [];
  Object.keys(v.points).forEach((id) => {
    const skill = byId(id);
    for (let n = 0; n < (v.points[id] || 0); n += 1) {
      const p = { i: POINTS.length, version, skill: skill.i, level: skill.points.length, cell: row.length };
      skill.points.push(p);
      POINTS.push(p);
      row.push(p);
    }
  });
  return row;
});

/** The fifth points, in the order they landed: one card each. */
export const MASTERED = POINTS.filter((p) => p.level === MAX_POINTS_PER_NODE - 1);

export const rankAt = (skill: Skill, version: number) => skill.points.filter((p) => p.version <= version).length;
export const totalAt = (version: number) => POINTS.filter((p) => p.version <= version).length;

/** The points on a sheet. */
export const sheetTotal = (sheet: number, version: number) =>
  SKILLS.reduce((n, s) => (s.sheet === sheet ? n + rankAt(s, version) : n), 0);

export const sheetCount = (n: number, mode: Mode) => (mode === 'small' ? `${n}` : `${n} ${n === 1 ? 'point' : 'points'}`);

export const skillLabel = (s: Skill, rank: number) =>
  `${s.name}, ${rank} of ${MAX_POINTS_PER_NODE}${RYAN_NODE_NOTES[s.id]?.agent ? ', agent-built' : ''}`;

// The four abilities the tree unlocks, each with work to open. The thread
// starts at the recipe's first skill.
export interface AbilityRow {
  id: string;
  name: string;
  line: string;
  recipe: { skill: number; min: number }[];
  /** The version whose points complete it. */
  opensAt: number;
  proof: { to: string; label: string };
}
const LINE: Record<string, string> = { 'guardrail-architect': 'Standards that hold when I leave the room' };
export const ABILITY_ROWS: AbilityRow[] = ['visual-problem-solver', 'system-memory', 'guardrail-architect', 'agent-wrangler'].map((id) => {
  const a: Ability = ABILITY_BY_ID[id];
  const recipe = a.formula.map((f) => ({ skill: byId(f.nodeId).i, min: f.min }));
  const opensAt = HISTORY.findIndex((_, v) => recipe.every((r) => rankAt(SKILLS[r.skill], v) >= r.min));
  return { id, name: a.name, line: LINE[id] || a.line || '', recipe, opensAt, proof: RYAN_ABILITY_PROOF[id] };
});

// ── Geometry ────────────────────────────────────────────────────────────────

type XY = [number, number];
/** `wide` from 1024px up, `small` below. Both are in the page; CSS shows one. */
export type Mode = 'wide' | 'small';

interface Spec {
  width: number;
  /** The sheet's long edge and its short one, on the page. */
  along: XY;
  across: XY;
  top: number;
  gap: number;
  rows: [number, number];
  half: number;
  chip: number;
  glyph: number;
  foot: number;
}
const SPEC: Record<Mode, Spec> = {
  wide: { width: 652, along: [500, -90], across: [150, 132], top: 134, gap: 201, rows: [0.28, 0.71], half: 21, chip: 6, glyph: 1.06, foot: 8 },
  small: { width: 350, along: [300, -38], across: [50, 120], top: 92, gap: 186, rows: [0.26, 0.7], half: 15, chip: 5, glyph: 0.78, foot: 32 },
};

export const r2 = (x: number) => Math.round(x * 100) / 100;

export interface Drawing extends Spec {
  mode: Mode;
  height: number;
  /** Unit vectors along the two edges. */
  u: XY;
  d: XY;
  slope: number;
  sheet: string;
  sheetEdge: string;
  chipTop: string;
  chipSide: string;
  ring: string;
  glyphMatrix: string;
  /** Where each skill's stack stands, by skill index. */
  at: XY[];
}

const outline = (p: XY[]) => `M${p.map((z) => `${r2(z[0])} ${r2(z[1])}`).join('L')}Z`;

function hull(points: XY[]): XY[] {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (q: XY[]) => {
    const h: XY[] = [];
    q.forEach((z) => {
      while (h.length > 1) {
        const a = h[h.length - 2];
        const b = h[h.length - 1];
        if ((b[0] - a[0]) * (z[1] - a[1]) - (b[1] - a[1]) * (z[0] - a[0]) > 0) break;
        h.pop();
      }
      h.push(z);
    });
    h.pop();
    return h;
  };
  return half(p).concat(half(p.reverse()));
}

function draw(mode: Mode): Drawing {
  const s = SPEC[mode];
  const lu = Math.hypot(s.along[0], s.along[1]);
  const ld = Math.hypot(s.across[0], s.across[1]);
  const u: XY = [s.along[0] / lu, s.along[1] / lu];
  const d: XY = [s.across[0] / ld, s.across[1] / ld];
  // A rounded rectangle lying on the sheet.
  const slab = (x: number, y: number, w: number, h: number, r: number): XY[] => {
    const corners: [number, number, number][] = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
    const out: XY[] = [];
    corners.forEach(([cx, cy, from]) => {
      for (let k = 0; k <= 6; k += 1) {
        const a = ((from + k * 15) * Math.PI) / 180;
        const px = cx + r * Math.cos(a);
        const py = cy + r * Math.sin(a);
        out.push([px * u[0] + py * d[0], px * u[1] + py * d[1]]);
      }
    });
    return out;
  };
  const drop = (p: XY[], by: number) => outline(hull(p.concat(p.map((z): XY => [z[0], z[1] + by]))));
  const square = (half: number, r: number) => slab(-half, -half, 2 * half, 2 * half, r);
  const chip = square(s.half, (6 * s.half) / 21);
  const sheet = slab(0, 0, lu, ld, 9);
  return {
    ...s,
    mode,
    height: r2(s.top + 2 * s.gap + s.across[1] + s.foot),
    u,
    d,
    slope: r2(u[1] / u[0]),
    sheet: outline(sheet),
    sheetEdge: drop(sheet, 4),
    chipTop: outline(chip),
    chipSide: drop(chip, s.chip - 0.9),
    ring: outline(square(s.half + 5, 9)),
    glyphMatrix: `matrix(${[u[0] * s.glyph, u[1] * s.glyph, d[0] * s.glyph, d[1] * s.glyph, 0, 0].map(r2).join(' ')}) translate(-12 -12)`,
    at: SKILLS.map((k): XY => {
      const a = (k.col + 0.5) / 5;
      const b = s.rows[k.row];
      return [s.along[0] * a + s.across[0] * b, s.top + k.sheet * s.gap + s.along[1] * a + s.across[1] * b];
    }),
  };
}
export const DRAWING: Record<Mode, Drawing> = { wide: draw('wide'), small: draw('small') };

/** Back to front, so a nearer stack covers the one behind it. */
export const PAINT_ORDER = SKILLS.slice().sort((a, b) => a.sheet - b.sheet || a.row - b.row || a.col - b.col);

/** Long names on the back row break in two so neighbours clear each other. */
const BREAK: Record<string, [string, string]> = {
  'information-architecture': ['Information', 'architecture'],
  'skills-and-plugins': ['Skills and', 'plugins'],
  'qa-and-analytics': ['QA and', 'analytics'],
  'internal-tools': ['Internal', 'tools'],
  'production-ownership': ['Production', 'ownership'],
};
export const nameLines = (s: Skill, mode: Mode): string[] => {
  if (mode === 'small' && s.id === 'react-native') return ['React', 'Native'];
  return (s.row === 0 && BREAK[s.id]) || [s.name];
};

/** What follows a stack's height: its icon, its name, its shadow and its button. */
export function stackPose(s: Skill, g: Drawing, chips: number) {
  const up = r2(chips * g.chip);
  const small = g.mode === 'small';
  const name = s.row ? (small ? 29 : 33) : -(small ? 22 : 26) - up - (nameLines(s, g.mode).length - 1) * 12;
  return {
    up,
    glyph: `translate(0 ${-up})`,
    name: `matrix(1 ${g.slope} 0 1 0 ${r2(name)})`,
    shadow: r2(0.13 * Math.min(1, chips)),
    top: `${r2((100 * (g.at[s.i][1] - up / 2)) / g.height)}%`,
  };
}
