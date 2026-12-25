import React, { useState } from 'react';
import Glyph from '../talent/Glyph';
import { NODES } from '../../data/talent/trees';
import type { OpenFrom } from './FlyOut';
import { ChecklistProgress, ClockStory, Forecast, SnapLayout, SourceToSite, TasteWipe, ToolbarDock, WheelFit, type Layout } from './careerLive';
import { PLAYGROUND_PATH } from '../../data/playground';
import { FILM_LENGTH, ORDER, PICKS, type PickId } from './careerPicks';
import { EarlyWorkTile } from './EarlyWork';

const loadFlyOut = () => import('./FlyOut');
const FlyOut = React.lazy(loadFlyOut);

// The career top 10 as justified rows: every tile in a row is the same height,
// the widths differ, and both edges stay flush. Where the site already has the
// real thing (the WheelRack selector, the PlayDraft room), the tile runs it.

const LIVE: Partial<Record<PickId, React.ReactNode>> = {
  p04: <WheelFit />,
  p08: <Forecast />,
  p09: <TasteWipe />,
  next: <FrontOffice />,
};

function FrontOffice() {
  return (
    <div className="clockCard">
      <img src="/binder-home/heroes/wheelrack.webp" alt="" loading="lazy" />
      <div className="clockCard__copy">
        <small>Round 01 / On the clock</small>
        <div className="clockCard__roll">
          <strong>On the clock</strong>
          <strong>In the build</strong>
        </div>
        <span aria-hidden="true" />
        Prototype → PR → Production
      </div>
    </div>
  );
}

const ROWS = [ORDER.slice(0, 2), ORDER.slice(2, 4), ORDER.slice(4, 6), ORDER.slice(6, 8), ORDER.slice(8)];

// Read down each pair of branches, one unlock per level.
const lanes = [
  ['Design', ['typography', 'interaction', 'layout', 'motion', 'tokens', 'components']],
  ['Technical', ['figma', 'handoff', 'prototyping', 'storybook', 'ai-tools']],
  ['Code', ['html', 'git', 'css', 'automation', 'javascript']],
] as const;

function SkillPreview() {
  const [level, setLevel] = useState(16);
  const timer = React.useRef<number | undefined>(undefined);
  const stop = () => window.clearInterval(timer.current);
  React.useEffect(() => stop, []);
  const play = () => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let current = 1;
    setLevel(current);
    timer.current = window.setInterval(() => {
      setLevel(++current);
      if (current === 16) stop();
    }, 200);
  };
  const finish = () => { stop(); setLevel(16); };
  return (
    <a className="skill-preview" href="/talent-tree/" aria-label="My skill tree Level 16 Explore all 30 skills"
      onMouseEnter={play} onMouseLeave={finish} onFocus={play} onBlur={finish}>
      <div className="skill-preview__tree" aria-hidden="true" data-elite={level >= 12}>
        {lanes.map(([name, ids], lane) => (
          <div key={name}>
            <b>{name}</b>
            {ids.map((id, row) => (
              <span key={id} data-lit={row * 3 + lane < level}>
                <Glyph name={NODES[id].glyph} size={20} />{NODES[id].name}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="pick__copy">
        <p className="tag">My skill tree</p>
        <h3 aria-hidden="true">Level <strong key={level} style={{ '--power': level / 16 } as React.CSSProperties}>{level}</strong></h3>
        <span className="text-link">Explore all 30 skills <i aria-hidden="true">→</i></span>
      </div>
    </a>
  );
}

export default function CareerGrid() {
  const [draftActive, setDraftActive] = useState(false);
  const [open, setOpen] = useState<OpenFrom | null>(null);
  const [layout, setLayout] = useState<Layout>('assembled');
  React.useEffect(() => {
    const syncFilm = () => {
      if (window.location.hash === '#video') setOpen({ id: 'video', from: null });
      else setOpen(current => current?.id === 'video' ? null : current);
    };
    syncFilm();
    window.addEventListener('hashchange', syncFilm);
    return () => window.removeEventListener('hashchange', syncFilm);
  }, []);
  const close = () => {
    if (open?.id === 'video' && window.location.hash === '#video') {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    }
    setOpen(null);
  };
  const snap = { layout, onChange: setLayout };
  const show = (id: PickId, card?: number) => (e: React.MouseEvent<HTMLElement>) => {
    const tile = e.currentTarget.closest('article');
    if (tile) setOpen({ id, from: tile.getBoundingClientRect(), card });
  };
  return (
    // Forward clicks on the space between demo controls to the native action.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events
    <section className="picks" id="picks" onClick={event => {
      const target = event.target as Element;
      if (!target.closest('button,a,label,input,select,textarea')) {
        target.closest('.pick')?.querySelector<HTMLElement>('.pick__open')?.click();
      }
    }}>
      <header className="picks__head">
        <h2>Ten picks. One still on the clock.</h2>
        <p className="lead">From high school to building my own tools, ten things that shaped how I work.</p>
      </header>
      {ROWS.map((row, r) => (
        <div className={`pickRow pickRow--${r + 1}`} key={row[0]}>
          {r === 0 && <ToolbarDock />}
          {row.map((id) => {
            if (id === 'early-work') return <EarlyWorkTile key={id} onOpen={i => show(id, i)} />;
            const p = PICKS[id];
            const taste = id === 'p01' && layout === 'taste';
            const demo = id === 'p01' ? <SnapLayout {...snap} />
              : id === 'p03' ? <SourceToSite onOpen={show(id)} />
              : id === 'p05' ? <ChecklistProgress onOpen={show(id)} />
              : id === 'p07' ? <ClockStory active={draftActive && !open} /> : LIVE[id];
            return (
              <article className={`pick${demo ? ' pick--live' : ''}`} id={id} key={id}
                {...(id === 'p07' ? {
                  onMouseEnter: () => setDraftActive(true), onMouseLeave: () => setDraftActive(false),
                  onFocus: () => setDraftActive(true), onBlur: () => setDraftActive(false),
                } : {})}>
                <div className="pick__art" style={p.focus ? { ['--focus' as string]: p.focus } : undefined}>
                  {id === 'p06' ? (
                    <div className="pick__team">
                      <img src={p.image} alt={p.alt} loading="lazy" />
                      <img src="/images/about-channel/gremlins-shirts.webp" alt="My kid and me in matching Grandville Gremlins shirts" loading="lazy" />
                      <svg viewBox="0 0 360 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                        <path pathLength="1" d="M126 202C108 165 45 169 43 205S131 269 129 211Q128 193 110 185" />
                        <path pathLength="1" d="M135 212Q154 153 197 157L185 148M197 157L185 166" />
                        <path pathLength="1" d="M244 168C242 151 203 150 201 167S244 188 244 168L240 162" />
                      </svg>
                    </div>
                  ) : id === 'p02' ? (
                    <div className="pick__shelf">
                      <img src={p.image} alt={p.alt} loading="lazy" />
                      <img src="/images/archive/veggietales-toys.webp" alt="" loading="lazy" />
                      <img src={p.image} alt="" loading="lazy" />
                      <small>Round 2 / 2013–14</small>
                    </div>
                  ) : demo ?? <img src={p.image} alt={p.alt} loading="lazy" />}
                </div>
                <div className="pick__copy">
                  <p className="tag">{p.tag}</p>
                  <h3>{p.title}</h3>
                  <p aria-live={id === 'p01' ? 'polite' : undefined}>
                    {taste ? 'My agents read my design rules first. Here, I let Marvel’s face do the talking.' : p.line}
                  </p>
                  <button type="button" className="pick__open" aria-haspopup="dialog" onFocus={loadFlyOut} onPointerEnter={loadFlyOut} onClick={show(id)}>
                    {taste ? 'How I use the skill' : p.open}<span className="sr-only">: {p.title}</span>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ))}
      <section className="picks__closing" aria-label="My skills and how I work" id="how-i-work">
        <SkillPreview />
        <div className="pick pick--film">
          <div className="pick__art">
            <img src={PICKS.video.image} alt={PICKS.video.alt} loading="lazy" />
            <code aria-hidden="true"><span>img</span> {'{ width: 100% }'}</code>
            <span className="pick__runtime" aria-hidden="true">▶ {FILM_LENGTH}</span>
          </div>
          <div className="pick__copy">
            <p className="tag">{PICKS.video.tag}</p>
            <h3>{PICKS.video.title}</h3>
            <p>{PICKS.video.line}</p>
            <a className="pick__open" href="#video" aria-haspopup="dialog" onFocus={loadFlyOut} onPointerEnter={loadFlyOut}>Watch, {FILM_LENGTH} ↗</a>
          </div>
        </div>
      </section>
      <div className="picks__playground">
        <div>
          <h3>Prototyping playground</h3>
          <p>Change a wheel finish in WheelRack or make a pick in PlayDraft.</p>
        </div>
        <a className="text-link" href={PLAYGROUND_PATH}>Try the prototypes <i aria-hidden="true">→</i></a>
      </div>
      {open && <React.Suspense fallback={null}><FlyOut open={open} snap={snap} onMove={(id) => setOpen({ id, from: null })} onClose={close} /></React.Suspense>}
    </section>
  );
}
