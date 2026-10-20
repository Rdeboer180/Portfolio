// ============================================
// BinderCollection — the work section as a collectible binder (spike)
// ============================================
// Fable's specimen (docs/explorations/binder-specimen/) moved into the app,
// behind REACT_APP_BINDER=on and nowhere else. The craft is Fable's; what
// this file has to prove is the app half:
//
//  - The first render is the same for every visitor. Every visible study is
//    a pocket in one list, padded with empty sleeves so the last page is full
//    at any size. CSS decides how many pockets a page shows, and the first
//    pocket on screen is the only paging state. Nothing in the markup waits on
//    stored unlock, the viewport or the motion preference, so the prerendered
//    page hydrates instead of being redrawn.
//  - Ryan's model (19 October): hover, or keyboard focus, raises a card 15%
//    out of its sleeve, in CSS alone (_binder.scss). A click on that raised
//    strip turns the card over, and it stays turned in its sleeve until it is
//    turned back. A click anywhere else on the card, either face, opens its
//    study, the way the carousel's cards do: the reading panel or the
//    password prompt, through the route interceptor in
//    hooks/usePanelNavigation.ts. With no script it is an ordinary link.
//  - The back is in the markup from the first render, so crawlers read it,
//    but screen readers meet it the way everyone else does: once the card is
//    turned. Every card carries only what the locked study shows
//    (binderCards.ts).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Project } from '../../data/projects';
import ProjectLink from '../ProjectLink';
import CoverSchematic from '../CoverSchematic';
import { useUnlock } from '../../context/UnlockContext';
import { scrollBehavior } from '../../utils/motion';
import { BinderCard, BinderCardBack, CardTypeName, binderBackFor, binderCardFor } from './binderCards';
import {
  BinderLayout, DEFAULT_LAYOUT, LAYOUT_QUERIES, emptySleeves, isOnPage, pageCount, pageOf, settleFirst, turnPage,
} from './binderPages';
import '../../styles/components/_binder.scss';

type PrerenderWindow = Window & { __PORTFOLIO_PRERENDER__?: boolean };

const reducedMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Glyphs (Fable's, 24px grid, 1.8 stroke) ─────────────────────────────────

const Glyph: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{children}</svg>
);

/** The badge's glyph: the card's type, as a trading card's energy symbol. */
const TYPE_GLYPH: Record<CardTypeName, React.ReactNode> = {
  steel: <><path d="M12 3.2 19.6 7.6v8.8L12 20.8l-7.6-4.4V7.6z" /><circle cx="12" cy="12" r="3.2" /></>,
  water: <><path d="M12 3.5c3.4 4.2 6 7.4 6 10.6a6 6 0 0 1-12 0c0-3.2 2.6-6.4 6-10.6z" /><path d="M9.3 14.6a2.8 2.8 0 0 0 2.4 2.6" /></>,
  fire: <><path d="M12 21c-3.5 0-6-2.5-6-5.8 0-2.6 1.4-4.4 3-6.2.3 1.7 1.1 2.8 2.2 3.3-.3-3.3 1-6.3 3.8-8.8.4 3.3 3 5.3 3 9.9 0 4-2.4 7.6-6 7.6z" /><path d="M12 21c-1.5 0-2.5-1-2.5-2.4 0-1.3.9-2.3 2.5-3.6 1.6 1.3 2.5 2.3 2.5 3.6 0 1.4-1 2.4-2.5 2.4z" /></>,
  psychic: <><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  electric: <path d="M13.5 2.5 5.5 13.5H11l-1 8 8.5-11.5H13z" />,
  fairy: <><path d="M11 3.5c.7 4.2 2.3 5.8 6.5 6.5-4.2.7-5.8 2.3-6.5 6.5-.7-4.2-2.3-5.8-6.5-6.5 4.2-.7 5.8-2.3 6.5-6.5z" /><path d="M18 15.5v5M15.5 18h5" /></>,
  fighting: <path d="M12 3l1.5 5.3L17 7l-1.3 3.5L21 12l-5.3 1.5L17 17l-3.5-1.3L12 21l-1.5-5.3L7 17l1.3-3.5L3 12l5.3-1.5L7 7l3.5 1.3z" />,
  ice: <><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" /><path d="M9.6 4.6 12 6.2l2.4-1.6M9.6 19.4 12 17.8l2.4 1.6" /></>,
  grass: <><path d="M5 19C5 10.5 10 5.5 19 5c0 8.8-5 13.8-14 14z" /><path d="M5 19l8.5-8.5" /></>,
  dark: <path d="M20 13.2A8 8 0 1 1 10.8 4a7 7 0 0 0 9.2 9.2z" />,
  ground: <path d="M2.5 19.5 9 8.5l3.6 6.1L15 10.5l6.5 9z" />,
};

const ROW_GLYPHS: React.ReactNode[] = [
  <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M6.3 17.7l2.8-2.8M14.9 9.1l2.8-2.8" />,
  <><path d="M12 3 3 8l9 5 9-5-9-5z" /><path d="M3 13l9 5 9-5" /></>,
  <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3.5" /></>,
];

const LOCK_GLYPH = <><rect x="4" y="10.5" width="16" height="10.5" rx="2" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></>;
const ARROW_GLYPH = <path d="M5 12h14M13 6l6 6-6 6" />;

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

const CardFront: React.FC<{ card: BinderCard; showLock: boolean }> = ({ card, showLock }) => (
  <div className="binder-face binder-face--front">
    <div className="binder-face__foil" />
    <header className="cf-head">
      <span className="cf-index">{card.number}</span>
      <div className={`cf-title cf-title--${card.titleSize}`}>
        <h3>{card.title}</h3>
        {card.subtitle && <p>{card.subtitle}</p>}
      </div>
      {/* Where the reference prints HP: the year of design, the first the
          study names. The badge is the card's colour, decoration; the
          discipline is in the footer. */}
      <span className="cf-corner">
        <span className="cf-year"><span className="sr-only">Designed in </span>{card.designYear}</span>
        <span className="cf-type" aria-hidden="true"><Glyph>{TYPE_GLYPH[card.type.name]}</Glyph></span>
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
    <footer className="cf-foot"><span>{card.groupLabel}</span><span>{card.kind}</span></footer>
    <div className="binder-face__sheen" />
  </div>
);

/**
 * The back: hidden from screen readers until the card is turned, as it is
 * from sight. Its title is not a heading (the front's is). "See the work" is
 * the card's own link showing through: the whole card below the raised strip
 * opens the study, so the back adds no second link. The capture, where a
 * self-built study has one, loads once the card has been engaged, not with
 * the page.
 */
const CardBack: React.FC<{ card: BinderCard; back: BinderCardBack; turned: boolean; showShot: boolean; showLock: boolean }> = ({
  card, back, turned, showShot, showLock,
}) => (
  <div className="binder-face binder-face--back" aria-hidden={!turned || undefined}>
    <div className="binder-face__foil" />
    <header className="cb-head"><p className="cb-title">{card.title}</p><span>{card.number}</span></header>
    {back.thesis && <p className="cb-thesis">{back.thesis}</p>}
    <div className={`cb-body${back.shot ? '' : ' cb-body--landscape'}`}>
      <div className="cb-text">
        <p className="cb-label">Overview</p>
        <p className="cb-overview">{back.overview}</p>
        <dl className="cb-meta">
          {back.meta.map((row) => (
            <React.Fragment key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></React.Fragment>
          ))}
        </dl>
      </div>
      {back.shot && (
        <div className="cb-shot" role="img" aria-label={back.shot.alt}>
          {showShot && (back.shot.crop ? (
            <img src={back.shot.src} alt="" decoding="async"
              style={{ width: `${back.shot.crop[0]}%`, left: `${back.shot.crop[1]}%`, top: `${back.shot.crop[2]}%` }} />
          ) : (
            <img src={back.shot.src} alt="" decoding="async" className="is-cover" style={{ objectPosition: back.shot.position }} />
          ))}
        </div>
      )}
    </div>
    {back.outcomes.length > 0 && (
      <>
        <p className="cb-label cb-label--inset">What held</p>
        <ul className="cb-outcomes">
          {back.outcomes.map((row, i) => (
            <li key={row.kind === 'line' ? row.text : row.primary + row.value}>
              <Glyph>{ROW_GLYPHS[i % ROW_GLYPHS.length]}</Glyph>
              {row.kind === 'line' ? (
                <span className="l">{row.text}</span>
              ) : (
                <>
                  <span className="l">{row.primary}</span>
                  {row.secondary && <span className="s">{row.secondary}</span>}
                  <span className={`cf-v cf-v--${row.size}`}>{row.value}</span>
                </>
              )}
            </li>
          ))}
        </ul>
      </>
    )}
    <footer className="cb-foot">
      <span className="cb-study">
        {showLock && <Glyph>{LOCK_GLYPH}</Glyph>}
        See the work
        <Glyph>{ARROW_GLYPH}</Glyph>
      </span>
      <span className="rdb" aria-hidden="true">RDB</span>
    </footer>
    <div className="binder-face__sheen" />
  </div>
);

// ── The collection ──────────────────────────────────────────────────────────

export interface BinderCollectionProps {
  /** Visible studies, in the order the section shows them. */
  projects: Project[];
  /** Changes when the filter does: a new selection starts on its first page. */
  selectionKey: string;
}

const BinderCollection: React.FC<BinderCollectionProps> = ({ projects, selectionKey }) => {
  const cards = useMemo(() => projects.map(binderCardFor), [projects]);
  const backs = useMemo(() => new Map(projects.map((project) => [project.slug, binderBackFor(project)])), [projects]);
  const { lockedReady } = useUnlock();
  const rootRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [measured, setMeasured] = useState(false);
  const [layout, setLayout] = useState<BinderLayout>(DEFAULT_LAYOUT);
  const [anchor, setAnchor] = useState({ key: selectionKey, first: 0 });
  // Cards a reader has pointed at or focused: their back's capture loads then.
  const [engaged, setEngaged] = useState<ReadonlySet<string>>(() => new Set());
  const engage = (slug: string) => setEngaged((current) => (current.has(slug) ? current : new Set(current).add(slug)));
  // Cards turned over. They stay turned, in their sleeves, until turned back.
  const [turned, setTurned] = useState<ReadonlySet<string>>(() => new Set());
  const turnOver = (slug: string) => setTurned((current) => {
    const nextTurned = new Set(current);
    if (!nextTurned.delete(slug)) nextTurned.add(slug);
    return nextTurned;
  });

  // Mount first, then measure. The prerender mounts too but never measures:
  // its viewport is not the visitor's, and the static file must keep the
  // first render's page.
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

  // The count corrects itself once after mount on a phone or tablet. That is
  // not news, so the region goes live only in the commit after measuring.
  const [announce, setAnnounce] = useState(false);
  useEffect(() => { if (measured) setAnnounce(true); }, [measured]);

  const first = settleFirst(anchor.key === selectionKey ? anchor.first : 0, cards.length, layout);
  const pages = pageCount(cards.length, layout);
  const page = pageOf(first, layout);
  const slots: (BinderCard | null)[] = [...cards, ...Array<null>(emptySleeves(cards.length)).fill(null)];
  // Same gate as the carousel's lock line: follow the static markup until
  // mount, then the stored unlock.
  const lockLineReady = !mounted || lockedReady;

  const turnTo = (direction: 1 | -1) => {
    setAnchor({ key: selectionKey, first: turnPage(first, direction, cards.length, layout) });
    // A tall phone page is read to its end; the next one starts at its top.
    const top = rootRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) rootRef.current?.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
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
            const isTurned = turned.has(card.slug);
            const showLock = card.protectedStudy && lockLineReady;
            return (
              <li
                key={card.slug}
                className="binder__pocket"
                data-slug={card.slug}
                data-on={on}
                data-turned={isTurned || undefined}
                onPointerEnter={() => engage(card.slug)}
                onFocus={() => engage(card.slug)}
              >
                <div className="binder__well" />
                <article
                  className="binder-card"
                  aria-label={fullTitle}
                  data-type={card.type.name}
                  style={{ ['--type' as string]: card.type.color }}
                >
                  <div className="binder-card__body">
                    <CardFront card={card} showLock={showLock} />
                    <CardBack card={card} back={backs.get(card.slug)!} turned={isTurned} showShot={engaged.has(card.slug)} showLock={showLock} />
                    <div className="binder-card__edge binder-card__edge--l" aria-hidden="true" />
                    <div className="binder-card__edge binder-card__edge--r" aria-hidden="true" />
                  </div>
                  <ProjectLink to={card.studyHref} className="binder-card__control" aria-label={`See the work: ${fullTitle}`} />
                  {/* The raised strip: the top 15% of the card, over the link. */}
                  <button
                    type="button"
                    className="binder-card__turn"
                    aria-pressed={isTurned}
                    aria-label={`Turn over: ${card.title}`}
                    onClick={() => turnOver(card.slug)}
                  />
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
        <span className="binder-pager__count" aria-live={announce ? 'polite' : 'off'}>{`Page ${page + 1} of ${pages}`}</span>
        <button type="button" className="binder-btn binder-btn--sm" onClick={() => turnTo(1)} disabled={page >= pages - 1}>Next page</button>
      </nav>
    </div>
  );
};

export default BinderCollection;
