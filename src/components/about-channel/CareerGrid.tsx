import React, { useState } from 'react';
import LevelType from '../LevelType';
import type { OpenFrom } from './FlyOut';
import { ChecklistProgress, ClockStory, SnapLayout, SourceToSite, TasteWipe, ToolbarDock, WheelFit, type Layout } from './careerLive';
import { PLAYGROUND_PATH } from '../../data/playground';
import { ORDER, PICKS, type PickId } from './careerPicks';
import { EarlyWorkTile } from './EarlyWork';

const loadFlyOut = () => import('./FlyOut');
const FlyOut = React.lazy(loadFlyOut);

// The case studies should be reachable without opening the interactive demos.
const sources: Partial<Record<PickId, [string, string]>> = {
  p03: ['HTML, CSS and Sass', '/work/landing-pages/'],
  p04: ['WheelRack', '/notes/prototyping-wheelrack-fitment/'],
  p05: ['Figma template and four plugins', '/work/figma-template-governance/'],
  p07: ['PlayDraft', '/work/playdraft/'],
  p08: ['LoopStack', '/work/loopstack/'],
  p09: ['a skill it loads first', '/work/command-taste/'],
};

function linkedLine(id: PickId, line: string) {
  const source = sources[id];
  if (!source || !line.includes(source[0])) return line;
  const [label, href] = source;
  const [before, after] = line.split(label);
  return <>{before}<a href={href}>{label}</a>{after}</>;
}

// The career top 10 as justified rows: every tile in a row is the same height,
// the widths differ, and both edges stay flush. Where the site already has the
// real thing (the WheelRack selector, the PlayDraft room), the tile runs it.

const LIVE: Partial<Record<PickId, React.ReactNode>> = {
  p04: <WheelFit />,
  p07: <ClockStory />,
  p09: <TasteWipe />,
  next: (
    <div className="clockCard">
      <span>1.11</span><b>On the clock</b><small>Open to remote roles (US)</small>
    </div>
  ),
};

const ROWS = [ORDER.slice(0, 2), ORDER.slice(2, 4), ORDER.slice(4, 6), ORDER.slice(6, 8), ORDER.slice(8)];

export default function CareerGrid() {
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
    <section className="picks" id="picks">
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
              : id === 'p05' ? <ChecklistProgress onOpen={show(id)} /> : LIVE[id];
            return (
              <article className={`pick${demo ? ' pick--live' : ''}`} id={id} key={id}>
                <div className="pick__art" style={p.focus ? { ['--focus' as string]: p.focus } : undefined}>
                  {id === 'p02' || id === 'p06' ? (
                    <div className="pick__shelf" data-stamp={id === 'p06'}>
                      <img src={p.image} alt={p.alt} loading="lazy" />
                      {id === 'p02' && <>
                        <img src="/images/archive/veggietales-toys.webp" alt="" loading="lazy" />
                        <img src={p.image} alt="" loading="lazy" />
                      </>}
                      <small>{id === 'p02' ? 'Round 2 / 2013–14' : 'Grandville / Approved'}</small>
                    </div>
                  ) : demo ?? <img src={p.image} alt={p.alt} loading="lazy" />}
                </div>
                <div className="pick__copy">
                  <p className="tag">{p.tag}</p>
                  <h3>{p.title}</h3>
                  <p aria-live={id === 'p01' ? 'polite' : undefined}>
                    {taste ? 'My agents read my design rules first. Here, I let Marvel’s face do the talking.' : linkedLine(id, p.line)}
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
      <a className="skill-preview" href="/talent-tree/">
        <img alt="" width="1030" height="392" loading="lazy" src="/images/about-channel/skill-preview.webp" />
        <div>
          <p className="tag">My skill tree</p>
          <LevelType />
          <span className="text-link">Explore all 30 skills <i aria-hidden="true">→</i></span>
        </div>
      </a>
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
