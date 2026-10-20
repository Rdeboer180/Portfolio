import projects, { WORK_ORDER, orderedProjects, yearSpanFor } from '../../data/projects';
import { existsSync } from 'fs';
import { join } from 'path';
import { execFileSync } from 'child_process';
import { BACK_SHOTS, CARD_HEROES, CARD_TYPES, binderBackFor, binderCardFor, cardArtFor } from './binderCards';

const visible = orderedProjects();
const professional = visible.filter((project) => project.stream === 'professional');
const TIRE_RACK = /Tire\s?Rack/;

test('a card is numbered by its place in the set, which no filter changes', () => {
  expect(visible.map((project) => binderCardFor(project).number)).toEqual(WORK_ORDER.map((_, i) => String(i + 1).padStart(2, '0')));
  expect(binderCardFor(visible[1])).toMatchObject({ slug: 'playdraft', number: '02', title: 'PlayDraft', subtitle: 'A social drafting game' });
});

test('a professional front is its drawn plate, or footage explicitly approved for display; never media behind a cover', () => {
  const art = Object.fromEntries(professional.map((project) => [project.slug, cardArtFor(project)]));
  // The one study with reviewed, explicitly public cover footage keeps its poster.
  expect(art['figma-template-governance']).toEqual({ kind: 'still', src: '/assets/portfolio-safe/figma-template-governance/plugin-quicklook-poster.jpg', alt: expect.any(String) });
  for (const slug of ['wheelrack', 'aem-component-system', 'tire-categories', 'design-enablement', 'landing-pages', 'seasonal-content-system']) {
    expect(art[slug]).toEqual({ kind: 'plate' });
  }
});

test('a self-built front keeps the homepage still, without the cache-busting query', () => {
  const bolus = visible.find((project) => project.slug === 'bolus-binder')!;
  expect(cardArtFor(bolus)).toEqual({ kind: 'still', src: '/images/work/bolus-binder/bolus-binder-app-preview-poster.jpg', alt: bolus.title });
});

test('a cleared hero takes the front for every visitor; nothing is cleared yet', () => {
  expect(CARD_HEROES).toEqual({});
  const wheelrack = visible[0];
  const cleared = { [wheelrack.slug]: { src: '/images/work/wheelrack/card-hero.webp', alt: 'WheelRack system sheets', cleared: { by: 'Ryan', on: '2026-10-20' } } };
  expect(cardArtFor(wheelrack, cleared)).toEqual({ kind: 'hero', src: '/images/work/wheelrack/card-hero.webp', alt: 'WheelRack system sheets' });
});

test('local review shows every chosen hero from the dev server alone, its alt naming the card, not the employer', () => {
  visible.forEach((project) => {
    const art = cardArtFor(project, CARD_HEROES, true);
    expect(art).toEqual({ kind: 'hero', src: `/__review/card-heroes/${project.slug}.png`, alt: expect.stringMatching(/: preview artwork$/) });
    expect(art.kind === 'hero' && art.alt).not.toMatch(TIRE_RACK);
    // Without the review flag no card names a review file.
    expect(JSON.stringify(cardArtFor(project))).not.toContain('__review');
  });
});

test('every card has a type colour; the six in Ryan\'s reference keep its colours', () => {
  expect(Object.keys(CARD_TYPES).sort()).toEqual([...WORK_ORDER].sort());
  visible.forEach((project) => {
    const { type } = binderCardFor(project);
    expect(type).toBe(CARD_TYPES[project.slug]);
    expect(type.color).toMatch(/^#[0-9a-f]{6}$/);
  });
  expect(Object.fromEntries(['wheelrack', 'playdraft', 'aem-component-system', 'tire-categories', 'loopstack', 'bolus-binder']
    .map((slug) => [slug, CARD_TYPES[slug].name]))).toEqual({
    wheelrack: 'steel', playdraft: 'water', 'aem-component-system': 'steel', 'tire-categories': 'fire', loopstack: 'psychic', 'bolus-binder': 'grass',
  });
  // Steel is the reference's one shared type; every other card is its own colour.
  const others = visible.map((project) => CARD_TYPES[project.slug]).filter((type) => type.name !== 'steel');
  expect(new Set(others.map((type) => type.name)).size).toBe(others.length);
  expect(new Set(others.map((type) => type.color)).size).toBe(others.length);
});

test('the year of design, where the reference prints HP, is the first year the study names', () => {
  visible.forEach((project) => {
    const card = binderCardFor(project);
    expect(card.designYear).toMatch(/^\d{4}$/);
    expect(yearSpanFor(project).startsWith(card.designYear)).toBe(true);
  });
  // "2023 to 2024 design · 2026 launch"
  expect(binderCardFor(visible[0]).designYear).toBe('2023');
});

test('every hero, once cleared, names its approval and keeps the employer out of its alt', () => {
  Object.entries(CARD_HEROES).forEach(([slug, hero]) => {
    expect(WORK_ORDER).toContain(slug);
    expect(hero.src).toMatch(/^\/images\//);
    expect(hero.alt).not.toMatch(TIRE_RACK);
    expect(hero.cleared.by).toBeTruthy();
    expect(hero.cleared.on).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

test('no professional card, front or back, names the employer', () => {
  professional.forEach((project) => {
    expect(JSON.stringify(binderCardFor(project))).not.toMatch(TIRE_RACK);
    expect(JSON.stringify(binderBackFor(project))).not.toMatch(TIRE_RACK);
  });
});

test('a professional back carries nothing the locked study hides: no overview, no decisions', () => {
  professional.forEach((project) => {
    const card = JSON.stringify([binderCardFor(project), binderBackFor(project)]);
    // What the locked study prints anyway; copy the overview repeats from it is not hidden.
    const shown = [project.thesis, project.summary, project.cardHook, project.outcomeNote, project.resultsNote, project.timeToLive,
      ...(project.takeaways ?? []), ...(project.problem ?? []), project.problemPunch].filter(Boolean).join('\n');
    const hidden = [
      ...(project.overview?.decisions ?? []).flatMap((decision) => [decision.title, decision.body]),
      project.overview?.deck, project.overview?.outcome, project.ownership,
    ].filter((text): text is string => Boolean(text && text.length > 24))
      .map((text) => text.slice(0, 60))
      .filter((sample) => !shown.includes(sample));
    hidden.forEach((sample) => expect(card).not.toContain(sample));
  });
});

test('a professional back prints the locked study\'s meta bar; a self-built back follows the specimen', () => {
  visible.forEach((project) => {
    const back = binderBackFor(project);
    expect(back.overview.length).toBeGreaterThan(20);
    expect(back.outcomes.length).toBeGreaterThan(0);
    expect(back.outcomes.length).toBeLessThanOrEqual(3);
    const labels = back.meta.map((row) => row.label);
    if (project.stream === 'professional') {
      expect(labels).toEqual(['Role', 'Tools', 'Timeline'].filter((_, i) => [project.role, project.tools.length, project.timeline][i]));
      expect(back.thesis).toBe((project.thesis ?? '').replace(/\bTire\s?Rack(?:’s|'s)?/g, (m) => (/(’s|'s)$/.test(m) ? 'the client’s' : 'the client')));
    } else {
      expect(labels[0]).toBe('Role');
      expect(labels).toContain('Tools');
      expect(back.thesis).toBe(project.thesis ?? '');
    }
  });
  // A study without takeaways still has three rows: its fourth metric reads as a stat.
  const bolus = projects.find((project) => project.slug === 'bolus-binder')!;
  expect(binderBackFor(bolus).outcomes).toContainEqual(expect.objectContaining({ kind: 'stat', value: bolus.metrics[3].value }));
  expect(binderBackFor(bolus).outcomes).toHaveLength(3);
});

test('a self-built back carries a real capture with its alt text; a professional back never does', () => {
  visible.forEach((project) => {
    const shot = binderBackFor(project).shot;
    if (project.stream === 'professional' || !BACK_SHOTS[project.slug]) {
      expect(shot).toBeUndefined();
    } else {
      expect(shot?.src).toMatch(/^\/images\/work\//);
      expect(shot?.alt.length).toBeGreaterThan(10);
    }
  });
  expect(Object.keys(BACK_SHOTS).sort()).toEqual(['bolus-binder', 'heatherwood', 'loopstack', 'overscroll-tactics']);
});

test('every back capture is a committed file under public/, so the build ships it', () => {
  const root = join(__dirname, '../../..');
  visible.map((project) => binderBackFor(project).shot).filter(Boolean).forEach((shot) => {
    const file = join('public', shot!.src);
    expect(existsSync(join(root, file))).toBe(true);
    expect(() => execFileSync('git', ['ls-files', '--error-unmatch', file], { cwd: root, stdio: 'ignore' })).not.toThrow();
  });
});
