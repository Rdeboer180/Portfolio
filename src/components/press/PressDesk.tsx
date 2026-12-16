// "03 / Playground: On my desk" (v2). A blank sheet is dropped onto the desk, its
// bottom edge down first and the rest rolling flat after it, and a strip of tape
// holds it. The first sketch draws itself. Then a cut-out of the real prototype,
// already running, is laid over the corner and taped down, and the tag that opens
// it slides out from under the edge. It is a tease, cropped to the top of the
// page; the full prototype is one click away. A click on the sheet plays it again.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PLAYGROUND_PATH } from '../../data/playground';
import { EXHIBITS, Exhibit, snippetSrc } from './pressData';
import { SketchSheet } from './deskSketches';

/**
 * One exhibit, drawn at its natural width and scaled to fill the cut-out's width, cropped to the top
 * of the page: a tease, never the whole thing.
 */
const ScaledSnippet: React.FC<{ ex: Exhibit; onReady: (frame: HTMLIFrameElement) => void }> = ({ ex, onReady }) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const { width } = ex;
  const fit = useCallback(() => {
    const f = frame.current;
    const screen = f?.parentElement;
    if (!f || !screen) return;
    const scale = screen.clientWidth / width;
    f.style.width = `${width}px`;
    f.style.height = `${Math.ceil(screen.clientHeight / scale)}px`;
    f.style.transform = `scale(${scale})`;
  }, [width]);
  useLayoutEffect(() => {
    fit();
    const screen = frame.current?.parentElement;
    if (!screen) return undefined;
    const ro = new ResizeObserver(fit);
    ro.observe(screen);
    return () => ro.disconnect();
  }, [fit]);
  return (
    <iframe
      ref={frame}
      src={snippetSrc(ex)}
      title={`${ex.title} prototype`}
      loading="lazy"
      tabIndex={-1}
      aria-hidden
      onLoad={(e) => onReady(e.currentTarget)}
    />
  );
};

/**
 * The sheet while it falls. It is blank until it lands, so it can be made of folds, each hinged on
 * the one below: the stylesheet opens them from the bottom up and the paper rolls flat onto the desk.
 * Mounted only for the fall; the flat sheet takes its place once every fold is down.
 */
const FOLDS = 14;
const PaperFall: React.FC = () => {
  let folds: React.ReactNode = null;
  for (let i = FOLDS - 1; i >= 0; i -= 1) {
    folds = (
      <span className="deskFall__fold" style={{ '--f': i } as React.CSSProperties}>
        <span className="deskFall__face" />
        {folds}
      </span>
    );
  }
  return (
    <span className="deskFall" aria-hidden="true">
      <span className="deskFall__shadow" />
      <span className="deskFall__sheet">{folds}</span>
    </span>
  );
};

type Phase = 'rest' | 'wait' | 'drop' | 'paste' | 'out';
const OUT_MS = 170;
/** How much longer the cut-out waits for its prototype to load before it comes in anyway. */
const LOAD_MS = 600;
/** The beats are the --desk-* times on .deskStage in _press.scss; the two the phases turn on are read from there. */
const beat = (stage: HTMLElement | null, name: string, fallback: number) => {
  const v = stage ? getComputedStyle(stage).getPropertyValue(name).trim() : '';
  const n = parseFloat(v);
  if (Number.isNaN(n)) return fallback;
  return v.endsWith('ms') ? n : n * 1000;
};
/** True once the frame holds its prototype, including one that loaded before React was listening. */
const holdsPrototype = (stage: HTMLElement | null) => {
  const doc = stage?.querySelector('iframe')?.contentDocument;
  return !!doc && doc.readyState === 'complete' && doc.URL !== 'about:blank';
};

const PressDesk: React.FC = () => {
  // what is picked in the list, and what is lying on the desk: a pick shows in the list at once,
  // and reaches the desk when the last one has been cleared off it
  const [desk, setDesk] = useState(0);
  const [onDesk, setOnDesk] = useState(0);
  const room = useRef<HTMLDivElement>(null);
  const picked = EXHIBITS[desk];
  const ex = EXHIBITS[onDesk];
  const href = ex.href ?? `${PLAYGROUND_PATH}#${ex.id}`;

  // The desk's sequence. At rest the sketch lies on the desk with the prototype taped over its
  // corner: that is the prerendered frame and the whole of reduced motion. Arriving, and on every
  // switch: the sheet drops and the sketch is drawn on it ('drop'), then the cut-out is laid down,
  // taped and tagged ('paste'). A switch first clears the desk ('out'). 'wait' holds the desk
  // clear until it comes on screen. 'paste' keeps 'drop''s animations running, so the last note
  // is still being written as the cut-out comes in.
  const [phase, setPhase] = useState<Phase>('rest');
  // the cut-out went down before its prototype loaded: pencil hatching holds its place
  const [hatched, setHatched] = useState(false);
  const timers = useRef<number[]>([]);
  const loaded = useRef(false);
  const waiting = useRef(false);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const clear = () => { timers.current.forEach(window.clearTimeout); timers.current = []; waiting.current = false; };
  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => clear, []);

  const paste = () => {
    clear();
    setHatched(!loaded.current && !holdsPrototype(room.current));
    setPhase('paste');
    later(() => setPhase('rest'), beat(room.current, '--desk-done', 900));
  };
  const play = () => {
    clear();
    setPhase('drop');
    // never paste down an empty cut-out: it waits for the prototype, up to a point
    later(() => {
      if (loaded.current || holdsPrototype(room.current)) { paste(); return; }
      waiting.current = true;
      later(paste, LOAD_MS);
    }, beat(room.current, '--desk-paste', 1300));
  };
  const onReady = (frame: HTMLIFrameElement) => {
    loaded.current = true;
    setHatched(false);
    if (waiting.current) { paste(); return; }
    // too slow for the wait: the cut-out is already down, so the prototype develops on it
    if (phase === 'paste' || phase === 'rest') frame.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: still() ? 0 : 200 });
  };

  // first arrival: clear the desk while it is still below the screen, then play as it comes up
  useEffect(() => {
    const stage = room.current;
    if (!stage || still() || stage.getBoundingClientRect().top < window.innerHeight) return undefined;
    setPhase('wait');
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      play();
    }, { threshold: 0.55 });
    io.observe(stage);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lay = (i: number) => {
    if (i !== onDesk) { loaded.current = false; setHatched(false); }
    setOnDesk(i);
  };
  const pick = (i: number) => {
    if (i === desk) return;
    clear();
    setDesk(i);
    if (still()) { lay(i); setPhase('rest'); return; }
    setPhase('out');
    later(() => { lay(i); play(); }, OUT_MS);
  };
  // a click on the sheet mid-sequence skips to the end; at rest it plays the sequence again
  const onSheet = () => {
    clear();
    if (phase !== 'rest' || still()) { lay(desk); setPhase('rest'); return; }
    setPhase('out');
    later(play, OUT_MS);
  };

  return (
    <section className="bench" id="play" aria-labelledby="play-title">
      <div className="wrap">
        <div>
          <span className="meta">03 / Playground</span>
          <h2 id="play-title">On my desk</h2>
          <p className="restless">Restless, on purpose. Ruthlessly curious.</p>
          <div className="catalog">
            {EXHIBITS.map((e, i) => (
              <button key={e.id} type="button" aria-pressed={i === desk} onClick={() => pick(i)}>
                <small>0{i + 1}</small><b>{e.title}</b><small>{e.kind}</small>
              </button>
            ))}
          </div>
          <div className="projectCopy" aria-live="polite">
            <p>{picked.desc}</p>
            <Link className="link" to={picked.href ?? `${PLAYGROUND_PATH}#${picked.id}`}>{picked.action} ↗</Link>
          </div>
          <Link className="buttonline" to={PLAYGROUND_PATH}>Explore the playground ↗</Link>
        </div>
        <div className={`room deskStage is-${phase}`} ref={room}>
          <button
            key={ex.id}
            type="button"
            className="deskSheet"
            aria-label={`Play the ${ex.title} sketch again`}
            onClick={onSheet}
          >
            <SketchSheet id={ex.id} />
            <span className="deskTape" />
          </button>
          {phase === 'drop' && <PaperFall />}
          {/* the real thing, cut from the top of the page and taped over the sketch's corner */}
          <Link key={`proof-${ex.id}`} className="deskProof" to={href} aria-label={`Open the full ${ex.title} prototype`}>
            <span className="deskProof__tag">Open the full prototype <i>↗</i></span>
            <span className="deskProof__card">
              <span className="deskProof__lift" />
              <span className="deskProof__rest" />
              <span className={`deskProof__shot${hatched ? ' is-hatched' : ''}`}><ScaledSnippet ex={ex} onReady={onReady} /></span>
              <span className="deskTape" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PressDesk;
