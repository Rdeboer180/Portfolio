import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { LEVELS } from './SkillTreeGames';
import '../../styles/components/_ryan-levels.scss';

type Art = typeof import('../talent/nodeZero/illustration') & typeof import('../talent/nodeZero/tools');
type Rig = { pose: (seconds: number, options?: object) => void };

const load = async (): Promise<Art> => {
  const [illustration, tools] = await Promise.all([
    import('../talent/nodeZero/illustration'),
    import('../talent/nodeZero/tools'),
  ]);
  return { ...illustration, ...tools };
};

/** What the element scrolls in. A note opens in a panel with its own scroll, and a margin only reaches the root it is given. */
const scroller = (el: Element): Element | null => {
  let up = el.parentElement;
  while (up && up !== document.body && !/auto|scroll/.test(getComputedStyle(up).overflowY)) up = up.parentElement;
  return up === document.body ? null : up;
};

/** Calls back each time the element comes on or off the screen. */
const watch = (el: Element, options: IntersectionObserverInit, told: (seen: boolean) => void) => {
  const observer = new IntersectionObserver((entries) => told(entries[entries.length - 1].isIntersecting), options);
  observer.observe(el);
  return () => observer.disconnect();
};

/**
 * The skill tree's own drawing of Ryan, twice in one spot: painted left of the
 * handle, bare paths right of it. Both copies take the same pose, and he
 * watches the handle. It is the live SVG, so a change to the tree shows up here.
 */
const RyanLevels: React.FC = () => {
  const [art, setArt] = useState<Art | null>(null);
  const [seen, setSeen] = useState(false);
  const [stop, setStop] = useState(LEVELS.length - 1);
  const [cut, setCut] = useState(50);
  const [paths, setPaths] = useState(0);
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const paint = useRef<HTMLDivElement>(null);
  const lines = useRef<HTMLDivElement>(null);
  const rigs = useRef<Rig[]>([]);
  const look = useRef(0);

  useEffect(() => { look.current = cut / 50 - 1; }, [cut]);

  // The drawing is 90 KB and most of a page away, so it loads as a reader gets near it.
  useEffect(() => {
    if (!stage.current || typeof IntersectionObserver === 'undefined') return undefined;
    let gone = false;
    const near = watch(stage.current, { root: scroller(stage.current), rootMargin: '400px 0px' }, (is) => {
      if (is) load().then((loaded) => { if (!gone) setArt(loaded); });
    });
    const inView = watch(stage.current, { threshold: 0.4 }, setSeen);
    return () => { gone = true; near(); inView(); };
  }, []);

  useEffect(() => {
    if (!art) return;
    const { DrawRyan, choices } = art;
    const drawing = DrawRyan.render(stop, choices[stop]);
    rigs.current = [paint, lines].map((sheet, i) => {
      const el = sheet.current!;
      // Two copies on one page need two sets of ids.
      const own = i ? 'lines-' : 'paint-';
      el.innerHTML = drawing.replaceAll('id="', `id="${own}`).replaceAll('url(#', `url(#${own}`);
      const rig: Rig = DrawRyan.rig(el.firstElementChild, stop, choices[stop]);
      rig.pose(0, { still: true });
      return rig;
    });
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
