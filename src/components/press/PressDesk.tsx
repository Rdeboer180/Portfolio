// "03 / Playground: On my desk" (v2). A sheet slides into place and a strip of tape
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
 * True once a frame holds its prototype. A load that failed is a browser error page (its document is
 * out of reach) or this site's own shell (#root), answering for an address it doesn't have.
 */
const holds = (frame?: HTMLIFrameElement | null) => {
  const doc = frame?.contentDocument;
  return !!doc && doc.readyState === 'complete' && doc.URL !== 'about:blank' && !doc.getElementById('root');
};
/** The build is saving this page. React takes over the saved markup as it first renders it, so the desk has to be saved that way. */
const saving = () => !!(window as Window & { __PORTFOLIO_PRERENDER__?: boolean }).__PORTFOLIO_PRERENDER__;
/** How long to wait before each new try at a prototype that didn't load. */
const RETRY_MS = [1500, 4000, 10000];

/**
 * One exhibit, drawn at its natural width and scaled to fill the cut-out's width, cropped to the top
 * of the page: a tease, never the whole thing.
 */
const ScaledSnippet: React.FC<{ ex: Exhibit; onReady: (frame: HTMLIFrameElement) => void; onFail: () => void }> = ({ ex, onReady, onFail }) => {
  const frame = useRef<HTMLIFrameElement>(null);
  // each try is a new frame, so none of them lands in the reader's Back button
  const [attempt, setAttempt] = useState(0);
  const failed = useRef(false);
  const retry = useRef<number | undefined>(undefined);
  const again = useCallback(() => { window.clearTimeout(retry.current); failed.current = false; setAttempt((n) => n + 1); }, []);
  const settle = (f: HTMLIFrameElement) => {
    if (saving()) return;
    failed.current = !holds(f);
    if (!failed.current) { onReady(f); return; }
    onFail();
    if (attempt < RETRY_MS.length) retry.current = window.setTimeout(again, RETRY_MS[attempt]);
  };
  // Firefox fires no load for a failed one, and any frame can fail before React is listening: look for the error page
  useEffect(() => {
    const look = window.setInterval(() => {
      const f = frame.current;
      if (f && !f.contentDocument && !failed.current) settle(f);
      if (failed.current || holds(f)) window.clearInterval(look);
    }, 1500);
    return () => window.clearInterval(look);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);
  // back online, or back to this tab: try once more. Safari reports no failed load, so an empty frame counts too.
  useEffect(() => {
    const back = () => {
      if (document.visibilityState !== 'visible') return;
      const empty = frame.current?.contentDocument?.URL === 'about:blank';
      if (failed.current || (empty && document.readyState === 'complete')) again();
    };
    window.addEventListener('online', back);
    document.addEventListener('visibilitychange', back);
    return () => {
      window.clearTimeout(retry.current);
      window.removeEventListener('online', back);
      document.removeEventListener('visibilitychange', back);
    };
  }, [again]);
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
  }, [fit, attempt]);
  return (
    <iframe
      key={attempt}
      ref={frame}
      src={snippetSrc(ex)}
      title={`${ex.title} prototype`}
      loading="lazy"
      tabIndex={-1}
      aria-hidden
      onLoad={(e) => settle(e.currentTarget)}
    />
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
const holdsPrototype = (stage: HTMLElement | null) => holds(stage?.querySelector('iframe'));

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
    later(() => setPhase('rest'), beat(room.current, '--desk-done', 800));
  };
  const play = () => {
    clear();
    setPhase('drop');
    // never paste down an empty cut-out: it waits for the prototype, up to a point
    later(() => {
      if (loaded.current || holdsPrototype(room.current)) { paste(); return; }
      waiting.current = true;
      later(paste, LOAD_MS);
    }, beat(room.current, '--desk-paste', 1100));
  };
  const onReady = (frame: HTMLIFrameElement) => {
    loaded.current = true;
    setHatched(false);
    if (waiting.current) { paste(); return; }
    // too slow for the wait: the cut-out is already down, so the prototype develops on it
    if (phase === 'paste' || phase === 'rest') frame.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: still() ? 0 : 200 });
  };

  // no prototype to show: the hatching holds its place while the frame tries again
  const onFail = () => { loaded.current = false; setHatched(true); };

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
          <span className="meta">03 / Prototypes</span>
          <h2 id="play-title">Playground</h2>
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
          </div>
          {/* the cut-out's sticker opens the picked prototype; this is the way to all of them */}
          <Link className="text-link" to={PLAYGROUND_PATH}>Open the playground <i aria-hidden="true">→</i></Link>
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
          {/* the real thing, cut from the top of the page and taped over the sketch's corner */}
          <Link key={`proof-${ex.id}`} className="deskProof" to={href} reloadDocument={href.startsWith('/lab/')} aria-label={`Open the full ${ex.title} prototype`}>
            <span className="deskProof__tag btn btn--secondary btn--sm">Open the prototype <i aria-hidden="true">→</i></span>
            <span className="deskProof__lift" />
            <span className="deskProof__card">
              <span className="deskProof__rest" />
              <span className={`deskProof__shot${hatched ? ' is-hatched' : ''}`}><ScaledSnippet ex={ex} onReady={onReady} onFail={onFail} /></span>
              <span className="deskTape" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PressDesk;
