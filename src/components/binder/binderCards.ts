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

export const cardArtFor = (project: Project, heroes: Readonly<Record<string, CardHero>> = CARD_HEROES): CardArt => {
  const hero = heroes[project.slug];
  if (hero) return { kind: 'hero', src: hero.src, alt: hero.alt };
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

export interface BinderCard {
  slug: string;
  /** The card's number in the set: its WORK_ORDER position, whatever is filtered. */
  number: string;
  title: string;
  subtitle: string;
  /** Every header holds two lines, so the art windows stay level across a row. */
  titleSize: 'l' | 'm' | 'n' | 'w';
  /** The type badge: the study's first discipline; a study with none is client work. */
  group: CardGroup;
  groupLabel: string;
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

export interface BinderCardBack {
  overview: string;
  meta: { label: string; value: string }[];
  /** What held: up to three lines. */
  outcomes: string[];
}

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

const titleSize = (title: string, subtitle: string): BinderCard['titleSize'] => {
  if (!subtitle) return 'w';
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
  const overview = project.stream === 'professional'
    ? show(project.cardHook ?? project.summary ?? '')
    : project.context ?? project.cardHook ?? project.summary ?? '';
  const meta = [
    { label: 'Role', value: project.role },
    { label: 'Tools', value: project.tools.slice(0, 3).join(' · ') },
    { label: 'Timeline', value: project.timeline },
  ].filter((row) => row.value).map((row) => ({ ...row, value: show(row.value) }));
  const outcomes = [
    ...(project.takeaways ?? []).map(firstSentence),
    ...project.metrics.slice(3).map((metric) => `${metric.value} · ${metric.label}`),
  ].slice(0, 3).map(show);
  return { overview, meta, outcomes };
};
