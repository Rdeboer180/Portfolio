// ============================================
// BinderCollection — the work section as a collectible binder (spike)
// ============================================
// Fable's specimen (docs/explorations/binder-specimen/) moved into the app,
// behind REACT_APP_BINDER=on and nowhere else. What this file has to prove is
// the app half, not the craft, which is Fable's:
//
//  - The first render is the same for every visitor. Every visible study is
//    a pocket in one list, padded with empty sleeves so the last page is full
//    at any size. CSS decides how many pockets a page shows, and the first
//    pocket on screen is the only paging state. Nothing in the markup waits on
//    stored unlock, the viewport or the motion preference, so the prerendered
//    page hydrates instead of being redrawn.
//  - Before mount, and in the prerender, each card is a real link to its
//    study: crawlable, and usable with no script. After mount it becomes the
//    button that takes the card out. A button is never a link, so the panel
//    route interceptor (hooks/usePanelNavigation.ts) cannot fire on a pull or
//    a turn; the full study is the one deliberate link, on the card's back.
//  - A card in hand is a copy in a native <dialog> in the top layer. It lifts
//    behind its own plastic first, inside the pocket, and hands over to the
//    dialog the moment it clears the mouth, which is where the specimen
//    measured its FLIP. No ancestor stacking context or transform can trap
//    it, the rest of the page is inert for free, and Escape is the dialog's
//    own cancel, which the Author chrome already defers to.
//  - Every card carries only what the locked study shows (binderCards.ts).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Project } from '../../data/projects';
import ProjectLink from '../ProjectLink';
import CoverSchematic from '../CoverSchematic';
import { useUnlock } from '../../context/UnlockContext';
import { scrollBehavior } from '../../utils/motion';
import { BinderCard, BinderCardBack, CardGroup, binderBackFor, binderCardFor } from './binderCards';
import {
  BinderLayout, DEFAULT_LAYOUT, LAYOUT_QUERIES, emptySleeves, isOnPage, pageCount, pageOf, settleFirst, turnPage,
} from './binderPages';
import '../../styles/components/_binder.scss';

/** The specimen's clocks, in ms. Reduced motion makes every one of them zero. */
const D = { lift: 560, travel: 640, flip: 760 };
/** How far a card rises behind its plastic before it is clear of the mouth: 112% of its own height. */
const LIFT = 1.12;
/** The card sits 10px inside its pocket on every side. */
const INSET = 10;

type Rect = { left: number; top: number; width: number; height: number };
type Phase = 'lifting' | 'away' | 'dropping';
type PrerenderWindow = Window & { __PORTFOLIO_PRERENDER__?: boolean };

const reducedMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Timers that die with the component, so a sequence never touches an unmounted tree. */
function useWait() {
  const timers = useRef(new Set<number>());
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);
  return useCallback((ms: number) => new Promise<void>((resolve) => {
    const timer = window.setTimeout(() => { timers.current.delete(timer); resolve(); }, reducedMotion() ? 0 : ms);
    timers.current.add(timer);
  }), []);
}

// ── Glyphs (Fable's, 24px grid, 1.8 stroke) ─────────────────────────────────

const Glyph: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{children}</svg>
);

const GROUP_GLYPH: Record<CardGroup, React.ReactNode> = {
  product: <><path d="M6 3.5 18.5 10.7 12.9 12.3 10.5 17.8z" /><path d="M12.9 12.3 17.6 17" /></>,
  systems: <><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>,
  aem: <><rect x="3.5" y="4" width="17" height="16" rx="2" /><path d="M3.5 9h17M9 9v11" /></>,
  client: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.4 2.5 3.5 5.3 3.5 8.5s-1.1 6-3.5 8.5c-2.4-2.5-3.5-5.3-3.5-8.5s1.1-6 3.5-8.5z" /></>,
};

const ROW_GLYPHS: React.ReactNode[] = [
  <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M6.3 17.7l2.8-2.8M14.9 9.1l2.8-2.8" />,
  <><path d="M12 3 3 8l9 5 9-5-9-5z" /><path d="M3 13l9 5 9-5" /></>,
  <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3.5" /></>,
];

const LOCK_GLYPH = <><rect x="4" y="10.5" width="16" height="10.5" rx="2" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></>;

const Ring: React.FC<{ id: string }> = ({ id }) => (
  <div className="binder__ring">
    <svg viewBox="0 0 60 34" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2f3f5" /><stop offset=".35" stopColor="#9aa0a8" />
          <stop offset=".55" stopColor="#e6e8eb" /><stop offset="1" stopColor="#5f656d" />
        </linearGradient>
      </defs>
      <ellipse cx="22" cy="17" rx="7" ry="9" fill="rgba(0,0,0,.55)" />
      <path d="M14 17 a 16 15 0 0 1 32 0" fill="none" stroke={`url(#${id})`} strokeWidth="5" strokeLinecap="round" />
      <path d="M14 17 a 16 15 0 0 1 32 0" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1" strokeLinecap="round" transform="translate(0,-1.5)" />
      <rect x="42" y="14" width="10" height="6" rx="2" fill={`url(#${id})`} />
    </svg>
  </div>
);

// ── Faces ───────────────────────────────────────────────────────────────────

const CardArtwork: React.FC<{ card: BinderCard }> = ({ card }) => {
  switch (card.art.kind) {
    case 'hero':
    case 'still':
      return <img src={card.art.src} alt={card.art.alt} width={1280} height={800} loading="lazy" decoding="async" />;
    case 'plate':
      return <CoverSchematic slug={card.slug} />;
    default:
      return null;
  }
};

const CardFront: React.FC<{ card: BinderCard; showLock: boolean; inert?: boolean }> = ({ card, showLock, inert }) => (
  <div className="binder-face binder-face--front" inert={inert}>
    <div className="binder-face__foil" />
    <header className="cf-head">
      <span className="cf-index">{card.number}</span>
      <div className={`cf-title cf-title--${card.titleSize}`}>
        <h3>{card.title}</h3>
        {card.subtitle && <p>{card.subtitle}</p>}
      </div>
      <span className="cf-type" title={card.groupLabel}>
        <Glyph>{GROUP_GLYPH[card.group]}</Glyph>
        <span className="sr-only">{card.groupLabel}</span>
      </span>
    </header>
    <figure className="cf-art">
      <CardArtwork card={card} />
      {showLock && <figcaption className="cf-lock"><Glyph>{LOCK_GLYPH}</Glyph>Password protected</figcaption>}
    </figure>
    <ul className="cf-stats" aria-label="Highlights from the study">
      {card.stats.map((stat, i) => (
        <li key={stat.primary + stat.value}>
          <Glyph>{ROW_GLYPHS[i % ROW_GLYPHS.length]}</Glyph>
          <span className="l">{stat.primary}</span>
          {stat.secondary && <span className="s">{stat.secondary}</span>}
          <span className={`cf-v cf-v--${stat.size}`}>{stat.value}</span>
        </li>
      ))}
    </ul>
    <footer className="cf-foot"><span>{card.year}</span><span>{card.kind}</span></footer>
    <div className="binder-face__sheen" />
  </div>
);

const CardBackFace: React.FC<{
  card: BinderCard; back: BinderCardBack; inert: boolean; lockedStudy: boolean; onFollow: () => void;
}> = ({ card, back, inert, lockedStudy, onFollow }) => (
  <div className="binder-face binder-face--back" inert={inert}>
    <div className="binder-face__foil" />
    <header className="cb-head"><h3>{card.title}</h3><span>{card.number}</span></header>
    <div className="cb-body cb-body--landscape">
      <div className="cb-text">
        <p className="cb-label">Overview</p>
        <p className="cb-overview">{back.overview}</p>
        <dl className="cb-meta">
          {back.meta.map((row) => (
            <React.Fragment key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></React.Fragment>
          ))}
        </dl>
      </div>
    </div>
    {back.outcomes.length > 0 && (
      <>
        <p className="cb-label cb-label--inset">What held</p>
        <ul className="cb-outcomes">
          {back.outcomes.map((line, i) => (
            <li key={line}><Glyph>{ROW_GLYPHS[i % ROW_GLYPHS.length]}</Glyph><span className="l">{line}</span></li>
          ))}
        </ul>
      </>
    )}
    <footer className="cb-foot">
      {/* The one deliberate way into the study. It closes the dialog before
          the route interceptor's prompt or panel can open beneath it. */}
      <ProjectLink to={card.studyHref} className="cb-study" onClick={onFollow}>
        Read the full study
        {lockedStudy && <span className="cb-study-lock"> · password for the detail</span>}
      </ProjectLink>
      <span className="rdb" aria-hidden="true">RDB</span>
    </footer>
    <div className="binder-face__sheen" />
  </div>
);

// ── The card in hand ────────────────────────────────────────────────────────

/**
 * Where the card rests in hand, and the way back to its pocket. Centred above
 * the toolbar, as large as the viewport allows, never past 1.9x: the
 * specimen's rule. The specimen got there by scaling the seated card up, which
 * leaves its type rasterized at slot size and soft once enlarged. Here the
 * copy is laid out at its resting size, with --binder-k scaling its type and
 * radii, and starts from the pocket by the inverse transform, so at rest it is
 * drawn 1:1 and its back is sharp enough to read.
 */
const restFor = (origin: Rect) => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const fs = Math.max(1, Math.min((vw - 32) / origin.width, (vh - 150) / origin.height, 1.9));
  const width = origin.width * fs;
  const height = origin.height * fs;
  const cx = vw / 2;
  const cy = (vh - 72) / 2 + 4;
  return {
    rect: { left: cx - width / 2, top: cy - height / 2, width, height },
    // From the resting centre back to the lifted card's.
    dx: origin.left + origin.width / 2 - cx,
    dy: origin.top + origin.height / 2 - cy,
    fs,
  };
};

const InspectView: React.FC<{
  card: BinderCard;
  back: BinderCardBack;
  origin: Rect;
  measureOrigin: () => Rect | null;
  onReturned: () => void;
  onFollow: () => void;
}> = ({ card, back, origin, measureOrigin, onReturned, onFollow }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const turnRef = useRef<HTMLButtonElement>(null);
  const { unlocked, lockedReady } = useUnlock();
  const wait = useWait();
  const [out, setOut] = useState(false);
  const [face, setFace] = useState<'front' | 'back'>('front');
  const [rest, setRest] = useState(() => restFor(origin));
  const [said, say] = useState('');
  const busy = useRef(false);
  const faceRef = useRef(face);
  faceRef.current = face;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (typeof dialog.showModal === 'function' && !dialog.open) dialog.showModal();
    turnRef.current?.focus({ preventScroll: true });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Two frames: the copy paints where the lifted card was, then travels.
    let inner = 0;
    const outer = requestAnimationFrame(() => { inner = requestAnimationFrame(() => setOut(true)); });
    say(`${card.title} is out of its sleeve, showing its front.`);
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      document.body.style.overflow = overflow;
      if (dialog.open && typeof dialog.close === 'function') dialog.close();
    };
    // One dialog lifetime per card.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A resize while the card is out moves its pocket; keep the card centred.
  useEffect(() => {
    const onResize = () => {
      const next = measureOrigin();
      if (next) setRest(restFor(next));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [measureOrigin]);

  const turn = async () => {
    if (busy.current || !out) return;
    busy.current = true;
    const next = faceRef.current === 'back' ? 'front' : 'back';
    setFace(next);
    say(next === 'back' ? 'Showing the back of the card.' : 'Showing the front of the card.');
    await wait(D.flip);
    busy.current = false;
  };

  const putBack = async () => {
    if (busy.current) return;
    busy.current = true;
    if (faceRef.current === 'back') { setFace('front'); await wait(D.flip); }
    say(`Putting ${card.title} back in its sleeve.`);
    const next = measureOrigin();
    if (next) setRest(restFor(next));
    setOut(false);
    await wait(D.travel);
    onReturned();
  };

  const follow = () => {
    // Close now, synchronously: the password prompt and the reading panel
    // both open outside this dialog, and a modal dialog makes them inert.
    const dialog = dialogRef.current;
    if (dialog?.open && typeof dialog.close === 'function') dialog.close();
    onFollow();
  };

  const tilt = (event: React.PointerEvent) => {
    const el = event.currentTarget.querySelector<HTMLElement>('.binder-inspect__card');
    if (!el || !out || busy.current || reducedMotion()) return;
    const r = el.getBoundingClientRect();
    const dx = Math.max(-1, Math.min(1, (event.clientX - (r.left + r.width / 2)) / r.width));
    const dy = Math.max(-1, Math.min(1, (event.clientY - (r.top + r.height / 2)) / r.height));
    el.style.setProperty('--ty', `${(dx * 7).toFixed(2)}deg`);
    el.style.setProperty('--tx', `${(-dy * 6).toFixed(2)}deg`);
  };

  // Out, the copy rests untransformed. In, the inverse transform puts it
  // exactly over the lifted card in its pocket.
  const place: React.CSSProperties = {
    left: rest.rect.left, top: rest.rect.top, width: rest.rect.width, height: rest.rect.height,
    ['--fx' as string]: out ? '0px' : `${rest.dx.toFixed(1)}px`,
    ['--fy' as string]: out ? '0px' : `${rest.dy.toFixed(1)}px`,
    ['--fs' as string]: out ? '1' : (1 / rest.fs).toFixed(4),
    ['--binder-k' as string]: rest.fs.toFixed(4),
    ['--ry' as string]: face === 'back' ? '180deg' : '0deg',
  };

  return (
    <dialog
      ref={dialogRef}
      className="binder-inspect"
      data-out={out}
      aria-label={`${card.title} card`}
      onCancel={(event) => { event.preventDefault(); putBack(); }}
      onKeyDown={(event) => { if (event.key.toLowerCase() === 't' && !event.repeat) turn(); }}
      onPointerMove={tilt}
    >
      <div className="binder-inspect__scrim" onClick={putBack} aria-hidden="true" />
      <div className="binder-inspect__shadow" style={place} aria-hidden="true" />
      <div
        className="binder-card binder-inspect__card"
        style={place}
        onClick={(event) => { if (!(event.target as Element).closest('a')) turn(); }}
      >
        <div className="binder-card__body">
          <CardFront card={card} showLock={card.protectedStudy && lockedReady} inert={face === 'back'} />
          <CardBackFace card={card} back={back} inert={face !== 'back'} lockedStudy={card.protectedStudy && !unlocked} onFollow={follow} />
          <div className="binder-card__edge binder-card__edge--l" aria-hidden="true" />
          <div className="binder-card__edge binder-card__edge--r" aria-hidden="true" />
        </div>
      </div>
      <div className="binder-inspect__bar">
        <button ref={turnRef} type="button" className="binder-btn binder-btn--primary" onClick={turn}>
          {face === 'back' ? 'Turn to the front' : 'Turn over'}
        </button>
        <button type="button" className="binder-btn" onClick={putBack}>Back in the sleeve</button>
      </div>
      <p className="sr-only" aria-live="polite">{said}</p>
    </dialog>
  );
};

// ── The collection ──────────────────────────────────────────────────────────

export interface BinderCollectionProps {
  /** Visible studies, in the order the section shows them. */
  projects: Project[];
  /** Changes when the filter does: a new selection starts on its first page. */
  selectionKey: string;
}

const BinderCollection: React.FC<BinderCollectionProps> = ({ projects, selectionKey }) => {
  const cards = useMemo(() => projects.map(binderCardFor), [projects]);
  const { lockedReady } = useUnlock();
  const wait = useWait();
  const rootRef = useRef<HTMLDivElement>(null);
  const pockets = useRef(new Map<string, HTMLLIElement>());
  const controls = useRef(new Map<string, HTMLButtonElement>());

  const [mounted, setMounted] = useState(false);
  const [measured, setMeasured] = useState(false);
  const [layout, setLayout] = useState<BinderLayout>(DEFAULT_LAYOUT);
  const [anchor, setAnchor] = useState({ key: selectionKey, first: 0 });
  const [phase, setPhase] = useState<{ slug: string; phase: Phase } | null>(null);
  const [held, setHeld] = useState<{ slug: string; origin: Rect } | null>(null);
  const busy = useRef(false);

  // Mount first, then measure. The prerender mounts too but never measures:
  // its viewport is not the visitor's, and the static file must keep the
  // first render's page and its card links.
  useEffect(() => {
    setMounted(true);
    if ((window as PrerenderWindow).__PORTFOLIO_PRERENDER__ || typeof window.matchMedia !== 'function') return undefined;
    const phone = window.matchMedia(LAYOUT_QUERIES.phone);
    const tablet = window.matchMedia(LAYOUT_QUERIES.tablet);
    const sync = () => setLayout(phone.matches ? 'phone' : tablet.matches ? 'tablet' : 'desktop');
    sync();
    setMeasured(true);
    phone.addEventListener('change', sync);
    tablet.addEventListener('change', sync);
    return () => {
      phone.removeEventListener('change', sync);
      tablet.removeEventListener('change', sync);
    };
  }, []);

  const indexOf = (slug: string) => cards.findIndex((card) => card.slug === slug);
  // A held card's page is always the one on screen, whatever the window did.
  const wanted = held ? indexOf(held.slug) : anchor.key === selectionKey ? anchor.first : 0;
  const first = settleFirst(wanted, cards.length, layout);
  const pages = pageCount(cards.length, layout);
  const page = pageOf(first, layout);
  const slots: (BinderCard | null)[] = [...cards, ...Array<null>(emptySleeves(cards.length)).fill(null)];
  // Same gate as the carousel's lock line: follow the static markup until
  // mount, then the stored unlock.
  const lockLineReady = !mounted || lockedReady;
  const interactive = mounted && measured;

  const turnTo = (direction: 1 | -1) => {
    setAnchor({ key: selectionKey, first: turnPage(first, direction, cards.length, layout) });
    // A tall phone page is read to its end; the next one starts at its top.
    const top = rootRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) rootRef.current?.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
  };

  // Null when the pocket is gone or off the page on screen (a filter or a
  // page turn during the lift): the pull is cancelled rather than flown
  // from nowhere.
  const liftedRect = useCallback((slug: string): Rect | null => {
    const pocket = pockets.current.get(slug);
    const r = pocket?.getBoundingClientRect();
    if (!r || r.width === 0) return null;
    const width = r.width - INSET * 2;
    const height = r.height - INSET * 2;
    return { left: r.left + INSET, top: r.top + INSET - LIFT * height, width, height };
  }, []);

  const heldSlug = held?.slug;
  const measureHeld = useCallback(() => (heldSlug ? liftedRect(heldSlug) : null), [heldSlug, liftedRect]);
  const heldCard = heldSlug ? cards.find((card) => card.slug === heldSlug) : undefined;
  const heldBack = useMemo(() => {
    const project = heldSlug ? projects.find((candidate) => candidate.slug === heldSlug) : undefined;
    return project ? binderBackFor(project) : null;
  }, [heldSlug, projects]);

  const inspect = async (slug: string) => {
    if (busy.current || held) return;
    busy.current = true;
    setPhase({ slug, phase: 'lifting' });
    await wait(D.lift);
    const origin = liftedRect(slug);
    if (origin) {
      setHeld({ slug, origin });
      setPhase({ slug, phase: 'away' });
    } else {
      setPhase(null);
    }
    busy.current = false;
  };

  const focusSlot = (slug: string) => controls.current.get(slug)?.focus({ preventScroll: true });

  // The copy is back above its pocket: hand over to the slot card in the
  // same commit that closes the dialog, so no frame shows an empty sleeve.
  const returned = async () => {
    if (!heldSlug) return;
    const slug = heldSlug;
    flushSync(() => {
      setAnchor({ key: selectionKey, first: settleFirst(indexOf(slug), cards.length, layout) });
      setHeld(null);
      setPhase({ slug, phase: 'dropping' });
    });
    focusSlot(slug);
    await wait(D.lift);
    setPhase((current) => (current?.slug === slug ? null : current));
  };

  // The study link was followed. The dialog is already closed; focus goes
  // back to the card's own control first, so the reading panel (or the
  // password prompt) remembers it as the place to return to.
  const followed = () => {
    if (!heldSlug) return;
    const slug = heldSlug;
    focusSlot(slug);
    flushSync(() => {
      setHeld(null);
      setPhase(null);
    });
  };

  // Light follows the pointer across the page. The specimen also drifts on
  // its own when idle; on a homepage that is a loop for attention, so not here.
  const light = (event: React.PointerEvent<HTMLDivElement>) => {
    const root = rootRef.current;
    if (!root || reducedMotion()) return;
    const r = root.getBoundingClientRect();
    root.style.setProperty('--lx', Math.min(1, Math.max(0, (event.clientX - r.left) / r.width)).toFixed(3));
    root.style.setProperty('--ly', Math.min(1, Math.max(0, (event.clientY - r.top) / r.height)).toFixed(3));
  };

  return (
    <div className="binder-collection" ref={rootRef} onPointerMove={light}>
      <p id="binder-help" className="sr-only">Takes the card out of its sleeve. Turn it over for the study&rsquo;s overview; Escape puts it back.</p>
      <div className="binder" data-measured={measured || undefined} data-layout={measured ? layout : undefined}>
        <div className="binder__rings" aria-hidden="true">
          <Ring id="binder-ring-0" /><Ring id="binder-ring-1" /><Ring id="binder-ring-2" />
        </div>
        <ol className="binder__pockets" aria-label="Case studies">
          {slots.map((card, i) => {
            const on = isOnPage(i, first, layout);
            if (!card) {
              return (
                <li key={`empty-${i}`} className="binder__pocket binder__pocket--empty" data-on={on} aria-hidden="true">
                  <div className="binder__well" />
                  <div className="binder__sleeve" />
                </li>
              );
            }
            const fullTitle = card.subtitle ? `${card.title}: ${card.subtitle}` : card.title;
            return (
              <li
                key={card.slug}
                className="binder__pocket"
                data-slug={card.slug}
                data-on={on}
                data-phase={phase?.slug === card.slug ? phase.phase : undefined}
                ref={(el) => { if (el) pockets.current.set(card.slug, el); else pockets.current.delete(card.slug); }}
              >
                <div className="binder__well" />
                <article className="binder-card" aria-label={fullTitle}>
                  <div className="binder-card__body">
                    <CardFront card={card} showLock={card.protectedStudy && lockLineReady} />
                  </div>
                  {interactive ? (
                    <button
                      ref={(el) => { if (el) controls.current.set(card.slug, el); else controls.current.delete(card.slug); }}
                      type="button"
                      className="binder-card__control"
                      aria-haspopup="dialog"
                      aria-describedby="binder-help"
                      onClick={() => inspect(card.slug)}
                    >
                      <span className="sr-only">{`Take out the ${card.title} card`}</span>
                    </button>
                  ) : (
                    <ProjectLink to={card.studyHref} className="binder-card__control" aria-label={`View case study: ${fullTitle}`} />
                  )}
                </article>
                <div className="binder__shadow" aria-hidden="true" />
                <div className="binder__sleeve" aria-hidden="true" />
              </li>
            );
          })}
        </ol>
      </div>
      <nav className="binder-pager" aria-label="Binder pages">
        <button type="button" className="binder-btn binder-btn--sm" onClick={() => turnTo(-1)} disabled={page === 0}>Previous page</button>
        <span className="binder-pager__count" aria-live="polite">{`Page ${page + 1} of ${pages}`}</span>
        <button type="button" className="binder-btn binder-btn--sm" onClick={() => turnTo(1)} disabled={page >= pages - 1}>Next page</button>
      </nav>
      {held && heldCard && heldBack && (
        <InspectView
          key={held.slug}
          card={heldCard}
          back={heldBack}
          origin={held.origin}
          measureOrigin={measureHeld}
          onReturned={returned}
          onFollow={followed}
        />
      )}
    </div>
  );
};

export default BinderCollection;
