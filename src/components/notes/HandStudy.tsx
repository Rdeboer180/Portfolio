import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { drawFigure, loadArt, Rig, useNearView } from '../talent/figure';
import '../../styles/components/_hand-study.scss';

const fps = 30;
const frames = 95;
const marks = [
  { label: 'Hold', frame: 16 },
  { label: 'Release', frame: 27 },
  { label: 'Settle', frame: 66 },
];

async function loadSheet(index: number) {
  const sheet = new Image();
  sheet.src = `/images/skill-tree/take-${index}.webp`;
  await sheet.decode();
  return sheet;
}

type Study = { sheets: HTMLImageElement[]; rig: Rig };

export default function HandStudy() {
  const actor = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const near = useNearView(canvas);
  const prefix = useId();
  const [study, setStudy] = useState<Study>();
  const [failed, setFailed] = useState(false);
  const [frame, setFrame] = useState(27);
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const current = useRef(27);
  const preview = useRef(true);

  useEffect(() => {
    if (!near) return;
    let disposed = false;
    const mobile = window.matchMedia('(max-width: 510px)');
    const crop = () =>
      actor.current?.firstElementChild?.setAttribute('viewBox', mobile.matches ? '50 202 260 140' : '60 202 260 140');
    Promise.all([loadArt(), loadSheet(1), loadSheet(2)])
      .then(([art, first, second]) => {
        if (disposed || !actor.current) return;
        const rig = drawFigure(art, actor.current, 6, prefix);
        actor.current.firstElementChild?.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        crop();
        mobile.addEventListener('change', crop);
        setStudy({ sheets: [first, second], rig });
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });
    return () => {
      disposed = true;
      mobile.removeEventListener('change', crop);
    };
  }, [near, prefix]);

  // Each sheet holds eight columns of six rows. Sample both views in the same
  // paint, even when seeking backwards. The SVG holds the pen until 2 seconds.
  useLayoutEffect(() => {
    current.current = frame;
    if (!study || !canvas.current) return;
    const { width, height } = canvas.current;
    canvas.current
      .getContext('2d')
      ?.drawImage(
        study.sheets[Math.floor(frame / 48)],
        (frame % 8) * width,
        Math.floor((frame % 48) / 8) * height,
        width,
        height,
        0,
        0,
        width,
        height
      );
    const time = 2 + (frame - 16) / fps;
    study.rig.pose(time, { release: time, still: false });
  }, [study, frame]);

  useEffect(() => {
    if (!playing) return;
    const start = performance.now();
    const from = current.current;
    const tick = (now: number) => {
      const next = from + Math.floor((Math.max(0, now - start) * fps * speed) / 1000);
      setFrame(Math.min(frames - 1, next));
      if (next >= frames) setPlaying(false);
      else request = requestAnimationFrame(tick);
    };
    let request = requestAnimationFrame(tick);
    const hide = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      cancelAnimationFrame(request);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [playing, speed]);

  const seek = (value: number) => {
    setPlaying(false);
    preview.current = false;
    setFrame(value);
  };
  const toggle = () => {
    if (!playing && (preview.current || frame === frames - 1)) setFrame(0);
    preview.current = false;
    setPlaying(!playing);
  };
  const active = frame <= 16 ? 0 : frame < 66 ? 1 : 2;
  const seconds = (frame / fps).toFixed(2);

  return (
    <section id="i-filmed-my-hand" aria-labelledby="hand-title">
      <h2 id="hand-title">I filmed my hand</h2>
      <p>
        At level 16, I let go of the pen. My elbow moved like a hinge no matter how I timed it. So I grabbed a pole and
        filmed myself letting go.
      </p>
      {failed ? (
        <p role="status">The hand recording couldn’t load. You can still see the motion in the skill tree.</p>
      ) : (
        <figure aria-label="The hand release at level 16" aria-describedby="film-notes">
          <div className="panels">
            <div>
              <span className="film-key">My recording</span>
              <div className="shot">
                <canvas
                  ref={canvas}
                  width="468"
                  height="252"
                  role="img"
                  aria-label="Ryan releases a pole with one hand."
                />
              </div>
            </div>
            <div>
              <span className="film-key">
                Level 16 <span aria-hidden="true">/</span> SVG
              </span>
              <div className="shot">
                <span
                  ref={actor}
                  className="actor"
                  role="img"
                  aria-label="The same movement in the animated character’s arm."
                />
              </div>
            </div>
          </div>
          <div className="strip" role="group" aria-label="Jump to a moment">
            {marks.map((mark, index) => (
              <button
                type="button"
                key={mark.frame}
                data-jump={mark.frame}
                aria-label={`${mark.label}, frame ${mark.frame}`}
                aria-pressed={active === index}
                onClick={() => seek(mark.frame)}
              >
                <span className="filmLabel">
                  <b>{mark.label}</b>
                  <small>F {String(mark.frame).padStart(3, '0')}</small>
                </span>
              </button>
            ))}
          </div>
          <div className="transport">
            <button
              type="button"
              className="play"
              disabled={!study}
              aria-label={playing ? 'Pause hand motion' : 'Play hand motion'}
              onClick={toggle}
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill={playing ? 'none' : 'currentColor'}
                stroke="currentColor"
                strokeWidth={playing ? 4 : 2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={playing ? 'M8 5V19M16 5V19' : 'M7 4L20 12L7 20Z'} />
              </svg>
            </button>
            <div className="trough" style={{ '--time': `${(100 * frame) / (frames - 1)}%` } as React.CSSProperties}>
              <div className="groove" />
              <input
                id="scrub"
                type="range"
                min={0}
                max={frames - 1}
                value={frame}
                aria-label="Scrub the recording and the SVG"
                aria-valuetext={`Frame ${frame} at ${seconds} seconds`}
                onChange={(event) => seek(+event.target.value)}
              />
              <div className="ruler" />
            </div>
            <span className="counter" aria-hidden="true">
              {seconds} / {(frames / fps).toFixed(2)} s
            </span>
            <button
              type="button"
              className="speed"
              aria-label={speed === 1 ? 'Play at half speed' : 'Play at normal speed'}
              onClick={() => setSpeed(speed === 1 ? 0.5 : 1)}
            >
              {speed === 1 ? '1×' : '0.5×'}
            </button>
          </div>
          <figcaption id="film-notes">
            Watch at half speed. My wrist swings past my hip and comes back. My fingers settle last.
          </figcaption>
        </figure>
      )}
      <Link className="line" to="/talent-tree/?level=16">
        See it in the skill tree <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
