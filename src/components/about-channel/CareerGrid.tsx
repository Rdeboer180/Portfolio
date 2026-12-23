import React, { useState } from 'react';
import type { OpenFrom } from './FlyOut';
import { ClockStory, SnapLayout, TasteWipe, WheelFit } from './careerLive';
import { PICKS, type PickId } from './careerPicks';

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
  p01: <SnapLayout />,
  p04: <WheelFit />,
  p07: <ClockStory />,
  p09: <TasteWipe />,
  next: (
    <div className="clockCard">
      <span>1.11</span><b>On the clock</b><small>Open to remote roles (US)</small>
    </div>
  ),
};

const ROWS: PickId[][] = [['p01', 'p02', 'p03'], ['p04', 'p05'], ['p06', 'p07'], ['p08', 'p09', 'p10'], ['video', 'next']];

export default function CareerGrid() {
  const [open, setOpen] = useState<OpenFrom | null>(null);
  const show = (id: PickId) => (e: React.MouseEvent<HTMLElement>) => {
    const tile = e.currentTarget.closest('article');
    if (tile) setOpen({ id, from: tile.getBoundingClientRect() });
  };
  return (
    <section className="picks" id="picks">
      <header className="picks__head">
        <h2>Ten picks. One still on the clock.</h2>
        <p className="lead">From art school to Sunday dinner, the ten things that shaped how I work.</p>
      </header>
      {ROWS.map((row, r) => (
        <div className={`pickRow pickRow--${r + 1}`} key={row[0]}>
          {row.map((id) => {
            const p = PICKS[id];
            return (
              <article className={`pick${LIVE[id] ? ' pick--live' : ''}`} id={id} key={id}>
                <div className="pick__art" style={p.focus ? { ['--focus' as string]: p.focus } : undefined}>
                  {LIVE[id] ?? <img src={p.image} alt={p.alt} loading="lazy" />}
                </div>
                <div className="pick__copy">
                  <p className="tag">{p.tag}</p>
                  <h3>{p.title}</h3>
                  <p>{linkedLine(id, p.line)}</p>
                  <button type="button" className="pick__open" aria-haspopup="dialog" onFocus={loadFlyOut} onPointerEnter={loadFlyOut} onClick={show(id)}>
                    {p.open}<span className="sr-only">: {p.title}</span>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ))}
      {open && <React.Suspense fallback={null}><FlyOut open={open} onMove={(id) => setOpen({ id, from: null })} onClose={() => setOpen(null)} /></React.Suspense>}
    </section>
  );
}
