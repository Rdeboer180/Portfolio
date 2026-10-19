import projects, { WORK_ORDER, orderedProjects } from '../../data/projects';
import { CARD_HEROES, binderBackFor, binderCardFor, cardArtFor } from './binderCards';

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
    const hidden = [
      ...(project.overview?.decisions ?? []).flatMap((decision) => [decision.title, decision.body]),
      project.overview?.deck, project.overview?.outcome, project.ownership,
    ].filter((text): text is string => Boolean(text && text.length > 24));
    hidden.forEach((text) => expect(card).not.toContain(text.slice(0, 60)));
  });
});

test('a back has an overview, the meta the locked study prints, and at most three outcomes', () => {
  visible.forEach((project) => {
    const back = binderBackFor(project);
    expect(back.overview.length).toBeGreaterThan(20);
    expect(back.meta.map((row) => row.label)).toEqual(['Role', 'Tools', 'Timeline'].filter((label, i) => [project.role, project.tools.length, project.timeline][i]));
    expect(back.outcomes.length).toBeLessThanOrEqual(3);
  });
  // Projects with no takeaways fall back to their remaining metrics.
  const bolus = projects.find((project) => project.slug === 'bolus-binder')!;
  expect(binderBackFor(bolus).outcomes[0]).toContain(bolus.metrics[3].value);
});
