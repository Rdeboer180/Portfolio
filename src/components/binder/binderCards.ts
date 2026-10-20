// ============================================
// Binder cards: what a card may carry, from projects.ts
// ============================================
//
// One rule decides every field: a card shows nothing the locked study page
// does not already show. The site is static, so whatever ships in the bundle
// or under public/ is public, password or not (see opus-pass.md). A card
// that carried more than the locked page would publish it, however well the
// front covered it. So:
//
//  - a professional study's card reads only fields the locked study renders
//    (title, role, tools, timeline, year, metrics, takeaways, the card hook),
//    through the same client-name redaction;
//  - its front art is a file cleared for public delivery, or the study's own
//    drawn plate. Never real media behind a plate;
//  - the card is the same for every visitor. A returning, unlocked visitor
//    reads the same front, so the first render never waits on stored unlock.
//
// The derivations (title split, stat lines, value sizes) follow Fable's
// docs/explorations/binder-specimen/build-cards.mjs so the app and the
// specimen print the same card.
import { Project, WorkGroupId, cardTitleFor, orderedProjects, yearSpanFor } from '../../data/projects';
import { hasSchematic } from '../CoverSchematic';
import { redactClient } from '../../utils/disclosure';

/**
 * The static 16:10 artwork on a card's front. Its presence here is the
 * publication decision: on a static host there is no "only after unlock",
 * so a hero is listed only once its exact file is cleared for public
 * delivery, and then it is everyone's.
 */
export interface CardHero {
  /** A path under public/. Public from the moment it is there. */
  src: string;
  /** Written to the locked-state rule: never names the employer. */
  alt: string;
  /** Who cleared this exact file for the public front, and when. */
  cleared: { by: string; on: string };
}

/**
 * Empty on purpose. The twelve chosen previews are AI-generated private review
 * drafts (their own manifest says so), and six of the seven professional ones
 * show Tire Rack branding the locked state otherwise withholds. Which of them
 * may be delivered before unlock is Ryan's decision; an entry here is that
 * decision, recorded.
 */
export const CARD_HEROES: Readonly<Record<string, CardHero>> = {};

export type CardArt =
  | { kind: 'hero'; src: string; alt: string }
  /** The study's drawn plate (CoverSchematic): portfolio-owned and already public. */
  | { kind: 'plate' }
  /** An existing public still: a self-built study's cover, or an explicitly public preview. */
  | { kind: 'still'; src: string; alt: string }
  | { kind: 'none' };

/** The homepage's still for a study: its cover loop's poster, else `featured` (CaseStudyPlayground's rule). */
const stillFor = (project: Project): string | undefined =>
  project.featuredVideo ? project.featuredVideo.split('?')[0].replace(/\.mp4$/, '-poster.jpg') : project.featured;

/**
 * Local review: with REACT_APP_BINDER_HEROES=review, every card shows its
 * chosen hero from the design folder, served by src/setupProxy.js in the dev
 * server alone. .env pins it "off", so no other build names a review file.
 */
const REVIEW_HEROES = process.env.REACT_APP_BINDER_HEROES === 'review';

export const cardArtFor = (
  project: Project,
  heroes: Readonly<Record<string, CardHero>> = CARD_HEROES,
  review = REVIEW_HEROES,
): CardArt => {
  const hero = heroes[project.slug];
  if (hero) return { kind: 'hero', src: hero.src, alt: hero.alt };
  // The alt names the card, never the employer the draft may show.
  if (review) return { kind: 'hero', src: `/__review/card-heroes/${project.slug}.png`, alt: `${cardTitleFor(project)}: preview artwork` };
  if (project.stream === 'professional') {
    // Explicitly approved cover footage keeps its poster; everything else
    // shows the drawing, and nothing is mounted behind it.
    const still = stillFor(project);
    if (project.featuredVideoPublic && still) return { kind: 'still', src: still, alt: project.title };
    if (hasSchematic(project.slug)) return { kind: 'plate' };
    if (project.publicPreview?.src) return { kind: 'still', src: project.publicPreview.src, alt: project.publicPreview.alt };
    return { kind: 'none' };
  }
  const still = stillFor(project);
  return still ? { kind: 'still', src: still, alt: project.title } : { kind: 'none' };
};

export interface CardStat {
  value: string;
  primary: string;
  secondary: string;
  /** How much room the value needs: short values print large. */
  size: 'l' | 'm' | 's';
}

export type CardGroup = WorkGroupId | 'client';

const GROUP_LABEL: Record<CardGroup, string> = { product: 'Product design', systems: 'System design', aem: 'AEM', client: 'Client site' };

export type CardTypeName =
  | 'steel' | 'water' | 'fire' | 'psychic' | 'electric' | 'fairy'
  | 'fighting' | 'ice' | 'grass' | 'dark' | 'ground';

/**
 * A card's colour, the way a trading card's type colours it: the face takes a
 * wash of it, the badge is filled with it and carries the type's glyph.
 */
export interface CardType {
  name: CardTypeName;
  color: string;
}

/**
 * Each study's type. Ryan asked for cards in various colours, like Pokémon
 * cards, on 19 October. Where the approved reference shows a card, its colour
 * is the reference's: WheelRack and AEM steel, PlayDraft water, Tire
 * Categories fire, LoopStack psychic, Bolus Binder grass. The other six take a
 * type each, where possible one their work suggests: winter's ice, a studio
 * identity's dark, an equestrian site's ground. Fable and Astra tune the
 * values. The binder is the one place the site's single-accent rule bends,
 * by Ryan's choice.
 */
export const CARD_TYPES: Readonly<Record<string, CardType>> = {
  wheelrack: { name: 'steel', color: '#76808c' },
  playdraft: { name: 'water', color: '#3b6fd8' },
  'aem-component-system': { name: 'steel', color: '#76808c' },
  'tire-categories': { name: 'fire', color: '#e5484d' },
  loopstack: { name: 'psychic', color: '#8b5cf6' },
  'design-enablement': { name: 'electric', color: '#e3b008' },
  'figma-template-governance': { name: 'fairy', color: '#e879b4' },
  'landing-pages': { name: 'fighting', color: '#e8743b' },
  'seasonal-content-system': { name: 'ice', color: '#38bdd8' },
  'bolus-binder': { name: 'grass', color: '#3fae5a' },
  'overscroll-tactics': { name: 'dark', color: '#5b5b66' },
  heatherwood: { name: 'ground', color: '#b8894a' },
};

const STEEL: CardType = { name: 'steel', color: '#76808c' };

export interface BinderCard {
  slug: string;
  /** The card's number in the set: its WORK_ORDER position, whatever is filtered. */
  number: string;
  title: string;
  subtitle: string;
  /** Every header holds two lines, so the art windows stay level across a row. */
  titleSize: 'l' | 'm' | 'n' | 'w' | 'wn';
  /** The footer's discipline: the study's first group; a study with none is client work. */
  group: CardGroup;
  groupLabel: string;
  /** The card's colour and badge. */
  type: CardType;
  /** The year of design, the first the study names: where the reference prints HP. */
  designYear: string;
  art: CardArt;
  stats: CardStat[];
  year: string;
  /** The footer's right-hand label. */
  kind: string;
  /** The full study's detail is behind the site password. */
  protectedStudy: boolean;
  /**
   * A router path in the carousel's form; ProjectLink adds the /dive
   * basename, and the panel interceptor the trailing slash, where they apply.
   */
  studyHref: string;
}

export interface BackShot {
  src: string;
  alt: string;
  /** An exact crop as percentages of the window: width, left, top. */
  crop?: [number, number, number];
  /** Otherwise the capture covers the window from this position. */
  position?: string;
}

/** One line of What held: a sentence, or a metric printed as a stat row. */
export type BackRow = { kind: 'line'; text: string } | ({ kind: 'stat' } & CardStat);

export interface BinderCardBack {
  /** The study's one-sentence argument, under the title. */
  thesis: string;
  overview: string;
  meta: { label: string; value: string }[];
  /** What held: up to three rows. */
  outcomes: BackRow[];
  /** A real capture from the study, self-built studies only. */
  shot?: BackShot;
}

/**
 * Which capture sits on each self-built card's back: Fable's hand choice in
 * build-cards.mjs, the one thing on a card not derived from the data. `find`
 * matches part of an image path in the study, whose own alt text is used.
 * Every file listed here must be committed under public/ (a test checks).
 *
 * PlayDraft is missing on purpose. Fable's choice, the draft-recap screen at
 * progression/screenshots/10-draft-recap.png, is not in the repository yet
 * (it sits untracked with the PlayDraft progression work), so no build could
 * ship it. Its back reads text-only until that file is committed:
 *   { find: '/images/work/playdraft/progression/screenshots/10-draft-recap.png',
 *     alt: 'Draft complete screen for The Candy Showdown, with three lineups and nine picks recorded.',
 *     crop: [111, -5.5, -27] }
 */
export const BACK_SHOTS: Record<string, { find: string; alt?: string; crop?: [number, number, number]; position?: string }> = {
  loopstack: { find: '/images/work/loopstack/04_fix_log.png', position: '50% 0%' },
  'bolus-binder': { find: '/images/work/bolus-binder/app/04-recipe-detail-hero.png', alt: 'Bolus Binder recipe detail with a food photograph, saved versions, a portion selector and ingredient tabs.', position: '50% 0%' },
  'overscroll-tactics': { find: '/images/work/overscroll-tactics/board-complete.png', position: '46% 50%' },
  heatherwood: { find: 'heatherwood-final-mobile-01', position: '50% 42%' },
};

/** The first image object in a study whose src contains `needle`. */
const findImage = (node: unknown, needle: string): { src: string; alt?: string } | undefined => {
  if (!node || typeof node !== 'object') return undefined;
  const image = node as { src?: unknown; alt?: unknown };
  if (typeof image.src === 'string' && image.src.includes(needle)) return { src: image.src, alt: typeof image.alt === 'string' ? image.alt : undefined };
  for (const value of Object.values(node)) {
    const hit = findImage(value, needle);
    if (hit) return hit;
  }
  return undefined;
};

const backShotFor = (project: Project): BackShot | undefined => {
  const spec = BACK_SHOTS[project.slug];
  if (!spec || project.stream === 'professional') return undefined;
  const found = findImage(project, spec.find);
  const src = found?.src ?? (spec.find.startsWith('/') ? spec.find : undefined);
  const alt = spec.alt ?? found?.alt;
  if (!src || !alt) return undefined;
  return { src, alt, crop: spec.crop, position: spec.position };
};

const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** "Label: detail" style metric labels become a bold line and a muted line. */
const splitLabel = (label: string): [string, string] => {
  for (const sep of [' · ', ': ', '; ']) {
    const i = label.indexOf(sep);
    if (i > 0) return [cap(label.slice(0, i)), cap(label.slice(i + sep.length))];
  }
  const paren = label.match(/^(.*?)\s*\((.+)\)$/);
  if (paren) return [cap(paren[1]), cap(paren[2])];
  const comma = label.indexOf(', ');
  if (comma > 0 && label.length > 42) return [cap(label.slice(0, comma)), cap(label.slice(comma + 2))];
  return [cap(label), ''];
};

const valueSize = (value: string): CardStat['size'] => (value.length <= 5 ? 'l' : value.length <= 10 ? 'm' : 's');

// One step past the specimen's: a long title alone on two lines ('wn') prints
// smaller, since the year of design now shares the row with the badge.
const titleSize = (title: string, subtitle: string): BinderCard['titleSize'] => {
  if (!subtitle) return title.length <= 30 ? 'w' : 'wn';
  return title.length <= 12 ? 'l' : title.length <= 18 ? 'm' : 'n';
};

const firstSentence = (text: string) => text.match(/^(.+?[.!?])(?=\s+[A-Z“"]|$)/)?.[1] ?? text;

/** Copy as the locked study prints it. A self-built study has nothing to redact. */
const publicCopy = (project: Project) => (text: string) => redactClient(text, project.stream === 'professional');

export const binderCardFor = (project: Project): BinderCard => {
  const show = publicCopy(project);
  const [title, subtitle = ''] = cardTitleFor(project).split(/:\s+/);
  const position = orderedProjects().findIndex((listed) => listed.slug === project.slug);
  const protectedStudy = project.stream === 'professional';
  const group: CardGroup = project.groups?.[0] ?? 'client';
  return {
    slug: project.slug,
    number: String(position + 1).padStart(2, '0'),
    title,
    subtitle,
    titleSize: titleSize(title, subtitle),
    group,
    groupLabel: GROUP_LABEL[group],
    type: CARD_TYPES[project.slug] ?? STEEL,
    designYear: yearSpanFor(project).match(/\d{4}/)?.[0] ?? project.year,
    art: cardArtFor(project),
    stats: project.metrics.slice(0, 3).map((metric) => {
      const [primary, secondary] = splitLabel(show(metric.label));
      return { value: show(metric.value), primary, secondary, size: valueSize(metric.value) };
    }),
    year: yearSpanFor(project),
    // The locked study's own eyebrow, not the overview's category or the client label.
    kind: protectedStudy ? 'Professional work' : project.overview?.category ?? 'Personal product',
    protectedStudy,
    studyHref: `/work/${project.slug}`,
  };
};

/**
 * The back: the study's own public summary. Built on demand when a card is
 * turned, never in the first render, so it costs the static page nothing and
 * could later be fetched instead of bundled without changing the card.
 */
export const binderBackFor = (project: Project): BinderCardBack => {
  const show = publicCopy(project);
  const statRow = (metric: { value: string; label: string }): BackRow => {
    const [primary, secondary] = splitLabel(show(metric.label));
    return { kind: 'stat', value: show(metric.value), primary, secondary, size: valueSize(metric.value) };
  };
  const line = (text: string): BackRow => ({ kind: 'line', text: show(firstSentence(text)) });

  // A professional back reads only what the locked study renders: the thesis,
  // the card hook, the meta bar, the outcome note, the takeaways and the metrics.
  if (project.stream === 'professional') {
    return {
      thesis: show(project.thesis ?? ''),
      overview: show(project.cardHook ?? project.summary ?? ''),
      meta: [
        { label: 'Role', value: project.role },
        { label: 'Tools', value: project.tools.slice(0, 3).join(' · ') },
        { label: 'Timeline', value: project.timeline },
      ].filter((row) => row.value).map((row) => ({ ...row, value: show(row.value) })),
      outcomes: [
        ...[project.outcomeNote ?? project.resultsNote].filter((text): text is string => Boolean(text)).map(line),
        ...(project.takeaways ?? []).map(line),
        ...project.metrics.slice(3).map(statRow),
      ].slice(0, 3),
    };
  }

  // A self-built study is public throughout, so its back follows Fable's
  // specimen exactly (build-cards.mjs): the outcome note, the fourth metric,
  // the takeaways, then the overview's outcome and the summary.
  const meta = [
    { label: 'Role', value: project.overview?.role ?? project.role },
    { label: 'Status', value: project.overview?.status },
    { label: 'Tools', value: project.tools.slice(0, 3).join(' · ') },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));
  const outcomes = [
    ...(project.annotations?.outcome ? [{ kind: 'line', text: project.annotations.outcome } as BackRow] : []),
    ...(project.metrics[3] ? [statRow(project.metrics[3])] : []),
    ...(project.takeaways ?? []).map(line),
    ...[project.overview?.outcome, project.summary].filter((text): text is string => Boolean(text)).map(line),
  ].slice(0, 3);
  return {
    thesis: project.thesis ?? '',
    overview: project.context ?? project.cardHook ?? project.summary ?? '',
    meta,
    outcomes,
    shot: backShotFor(project),
  };
};
