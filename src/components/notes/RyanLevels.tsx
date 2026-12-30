import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { LEVELS } from './SkillTreeGames';
import '../../styles/components/_ryan-levels.scss';

import { drawFigure, loadArt, Rig, useNearView } from '../talent/figure';

/**
 * The skill tree's own drawing of Ryan, twice in one spot: painted left of the
 * handle, bare paths right of it. Both copies take the same pose, and he
 * watches the handle. It is the live SVG, so a change to the tree shows up here.
 */
const RyanLevels: React.FC = () => {
  const [art, setArt] = useState<Awaited<ReturnType<typeof loadArt>> | null>(null);
  const [seen, setSeen] = useState(false);
  const [stop, setStop] = useState(LEVELS.length - 1);
  const [cut, setCut] = useState(50);
  const [paths, setPaths] = useState(0);
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const near = useNearView(stage);
  const paint = useRef<HTMLDivElement>(null);
  const lines = useRef<HTMLDivElement>(null);
  const rigs = useRef<Rig[]>([]);
  const look = useRef(0);

  useEffect(() => { look.current = cut / 50 - 1; }, [cut]);

  // The drawing is 90 KB and most of a page away, so it loads as a reader gets near it.
  useEffect(() => {
    if (!near || !stage.current) return;
    let gone = false;
    loadArt().then((loaded) => { if (!gone) setArt(loaded); });
    if (typeof IntersectionObserver === 'undefined') return () => { gone = true; };
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(stage.current);
    return () => { gone = true; observer.disconnect(); };
  }, [near]);

  useEffect(() => {
    if (!art) return;
    rigs.current = [drawFigure(art, paint.current!, stop, 'paint'), drawFigure(art, lines.current!, stop, 'lines')];
    setPaths(lines.current!.querySelectorAll('path').length);
  }, [art, stop]);

  // He only moves while he is on the screen. At Level 16 the hand rests on the pen for two seconds, then drops.
  useEffect(() => {
    if (!art || !seen || reduced) return undefined;
    const began = performance.now();
    let eye = look.current;
    let frame = 0;
    const step = (now: number) => {
      const seconds = Math.max(0, now - began) / 1000;
      eye += (look.current - eye) * 0.125;
      rigs.current.forEach((rig) => rig.pose(seconds, { look: [eye, 0.3], release: seconds }));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [art, seen, stop, reduced]);

  const { lv, word } = LEVELS[stop];

  return (
    <figure className="note-embed notes__games ryan-levels">
      <div className="ryan-levels__stage" ref={stage} style={{ '--cut': cut / 100 } as React.CSSProperties}>
        <div className="ryan-levels__lines" ref={lines} />
        <div className="ryan-levels__paint" ref={paint} />
        <input
          type="range"
          min={0}
          max={100}
          value={cut}
          onChange={(event) => setCut(Number(event.target.value))}
          aria-label="Paint over the paths"
          aria-valuetext={`${cut}% painted`}
        />
        <span className="ryan-levels__handle" aria-hidden="true" />
      </div>
      <div className="segmented" role="group" aria-label="Level">
        {LEVELS.map((level, i) => (
          <button key={level.lv} type="button" aria-label={`Level ${level.lv}, ${level.word}`} aria-pressed={i === stop} onClick={() => setStop(i)}>{level.lv}</button>
        ))}
      </div>
      <figcaption>
        <span aria-live="polite">Level {lv}, {word}{paths > 0 && `. ${paths} paths`}.</span>{' '}
        Drag across him. He’ll watch.
      </figcaption>
    </figure>
  );
};

export default RyanLevels;
