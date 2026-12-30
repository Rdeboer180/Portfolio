import React, { useEffect, useId, useRef, useState } from 'react';
import { HISTORY } from '../../data/talent/history';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { drawFigure, loadArt, useNearView } from './figure';
import chapters from './nodeZero/chapters.json';
import '../../styles/components/_skill-comparison.scss';

const branches = [
  ['typography', 'layout', 'tokens', 'motion'],
  ['figma', 'prototyping', 'ai-tools', 'skills-and-plugins'],
];
const skills = chapters.trees.flatMap((tree) => tree.skills);
const left = [13, 13, 7.4, 19.8];

const Branches = React.memo(function Branches({ compact, late }: { compact: boolean; late: boolean }) {
  const top = [compact ? 30 : 26, 54, 80, 80];
  const stops = late ? HISTORY : HISTORY.slice(0, 1);
  return (
    <>
      {branches.map((branch, side) => (
        <div className="sprig" key={branch[0]} style={{ '--core': side ? '87%' : '13%' } as React.CSSProperties}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <g transform={side ? 'translate(100 0) scale(-1 1)' : undefined}>
              <path
                className={late || !side ? 'current' : ''}
                d={compact ? 'M26 44H13V30M13 44V54' : 'M26 40H13V26M13 40V54'}
              />
              <path className={late ? 'fork current' : 'fork'} d="M13 61V70H7.4V80M13 70H19.8V80" />
            </g>
          </svg>
          {branch.map((id, index) => {
            const skill = skills.find((item) => item.id === id)!;
            const rank = stops.reduce((sum, stop) => sum + (stop.points[id] || 0), 0);
            const gained = late && HISTORY[HISTORY.length - 1].points[id];
            const x = side ? 100 - left[index] : left[index];
            return (
              <div
                key={id}
                className={`twig${rank ? ' have' : ''}${gained ? ' gained' : ''}`}
                style={{ '--x': x + '%', '--y': top[index] + '%' } as React.CSSProperties}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  dangerouslySetInnerHTML={{ __html: skill.icon }}
                />
                <strong>{id === 'skills-and-plugins' ? 'Plugins' : skill.name}</strong>
                {rank > 0 && <i>{rank}</i>}
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
});

export default function SkillComparison({ compact = false }: { compact?: boolean }) {
  const first = useRef<HTMLSpanElement>(null);
  const last = useRef<HTMLSpanElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const prefix = useId();
  const near = useNearView(first);
  const reduced = useReducedMotion();
  const [position, setPosition] = useState(50);
  const [failed, setFailed] = useState(false);
  const raf = useRef(0);
  const pose = useRef<(time: number) => void>(() => {});

  useEffect(() => {
    if (!near) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    Promise.all([loadArt(), import('./nodeZero/landscape')])
      .then(([art, road]) => {
        if (disposed || !first.current || !last.current) return;
        const early = drawFigure(art, first.current, 0, prefix + 'a');
        const late = drawFigure(art, last.current, 6, prefix + 'b');
        for (const figure of [first.current, last.current]) {
          figure.firstElementChild?.setAttribute('viewBox', compact ? '32 0 320 350' : '0 0 384 512');
        }
        const valley = sky.current && road.createValley(sky.current);
        valley?.chapter(6, 6, 1);
        pose.current = (time) => {
          early.pose(time, { still: reduced, release: time });
          late.pose(time, { still: reduced, release: time });
          valley?.pose(time);
        };
        pose.current(0);
        cleanup = () => valley?.destroy();
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });
    return () => {
      disposed = true;
      pose.current = () => {};
      cleanup?.();
      cancelAnimationFrame(raf.current);
    };
  }, [compact, near, prefix, reduced]);

  const move = (value: number) => {
    cancelAnimationFrame(raf.current);
    setPosition(value);
    pose.current(4);
  };
  function snap(edge: number) {
    const target = position === edge ? 50 : edge;
    if (reduced) return move(target);
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / 570);
      setPosition(position + (target - position) * (1 - (1 - t) ** 3));
      if (t < 1) raf.current = requestAnimationFrame(tick);
      else pose.current(4);
    };
    raf.current = requestAnimationFrame(tick);
  }
  if (failed) return <p role="status">The preview couldn’t load. Open the skill tree to explore all seven chapters.</p>;
  const value = Math.round(position);
  const description =
    value === 100
      ? 'First sketch, typography and layout'
      : value === 0
        ? 'Prototyping, 30 skills'
        : `${value}% first sketch, ${100 - value}% prototyping`;
  return (
    <div className={compact ? 'tease pick__art' : 'tease'}>
      <section
        aria-label="Compare level 1 and level 16"
        className={`skill-compare${compact ? '' : ' skill-compare--open'}${position < 2 || position > 98 ? ' atEdge' : ''}`}
        style={{ '--pos': position + '%' } as React.CSSProperties}
      >
        {[false, true].map((late) => (
          <div key={String(late)} className={late ? 'split late' : 'split early'} aria-hidden="true">
            <Branches compact={compact} late={late} />
            {late && compact && <div className="sky" ref={sky} />}
            <div className="ring">{late && !compact && <div className="sky" ref={sky} />}</div>
            <span className="figure" ref={late ? last : first} />
          </div>
        ))}
        <div className="cut" aria-hidden="true">
          <span>
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 7L4 12L9 17M15 7L20 12L15 17" />
            </svg>
          </span>
        </div>
        <input
          className="wipe"
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(event) => move(+event.target.value)}
          aria-label="Compare my design skills at levels 1 and 16"
          aria-valuetext={description}
        />
        <button type="button" className="snap begin" onClick={() => snap(100)}>
          <span>LV 1</span>
          <b>First sketch</b>
        </button>
        <button type="button" className="snap end" onClick={() => snap(0)}>
          <span>LV 16</span>
          <b>Prototyping</b>
        </button>
      </section>
    </div>
  );
}
