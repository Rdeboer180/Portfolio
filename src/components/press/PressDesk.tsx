// "03 / Playground: On my desk". The laptop runs the real playground: each
// exhibit frames that snippet from /lab/playground (its ?embed mode), drawn
// at the board's own width and scaled to the screen, so what you try here is
// exactly what the playground ships. On phones the laptop is too small to
// use, so it shows the same snippet as a live preview, and a tap opens it full
// screen with an X to back out: the playground's own phone pattern (#58).
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PLAYGROUND_PATH } from '../../data/playground';
import { EXHIBITS, snippetSrc } from './pressData';
import { useArrival } from './useArrival';

const PHONE = '(max-width: 700px)';
const usePhone = () => {
  // false on the first render, as the prerendered page was, so hydration matches; phones switch right after
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(PHONE);
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return phone;
};

/** One snippet, drawn at its natural width and scaled to fit `screen`. */
const ScaledSnippet: React.FC<{ id: string; title: string; width: number; preview: boolean }> = ({ id, title, width, preview }) => {
  const frame = useRef<HTMLIFrameElement>(null);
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
      src={snippetSrc(id)}
      title={`${title} playground prototype`}
      loading="lazy"
      tabIndex={preview ? -1 : undefined}
      aria-hidden={preview || undefined}
    />
  );
};

const PressDesk: React.FC = () => {
  const [desk, setDesk] = useState(0);
  // the steel curtain waits on its cover until you ask it to run, as pitched
  const [curtainRun, setCurtainRun] = useState(false);
  const [full, setFull] = useState(false);
  const phone = usePhone();
  const section = useRef<HTMLElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  useArrival(room, section, 68, 20, 30, 380);
  const ex = EXHIBITS[desk];
  const covered = ex.id === 'curtain' && !curtainRun;

  const pick = (i: number) => { if (i === desk) return; setDesk(i); setCurtainRun(false); };

  // Full screen: the page behind stops scrolling, Escape and the X back out, focus returns to the screen.
  useEffect(() => {
    if (!full) return undefined;
    const html = document.documentElement;
    html.classList.add('desk-full-on');
    closer.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false); };
    window.addEventListener('keydown', onKey);
    const back = opener; // the ref itself: whichever screen button is current when it closes takes focus
    return () => {
      html.classList.remove('desk-full-on');
      window.removeEventListener('keydown', onKey);
      back.current?.focus({ preventScroll: true });
    };
  }, [full]);
  useEffect(() => { if (!phone) setFull(false); }, [phone]);

  return (
    <section className="bench" id="play" ref={section} aria-labelledby="play-title">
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
            <p>{ex.desc}</p>
            <Link className="link" to={`${PLAYGROUND_PATH}#${ex.id}`}>{ex.action} ↗</Link>
          </div>
          <Link className="buttonline" to={PLAYGROUND_PATH}>Explore the playground ↗</Link>
        </div>
        <div className="room" ref={room}>
          <div className="machine">
            <div className={`display ${ex.id}`}>
              {covered ? (
                <div className="demo">
                  <small>DESIGN SYSTEM / PR #20</small>
                  <b>46 colors flagged</b>
                  <div className="swatches" aria-hidden="true">{Array.from({ length: 46 }, (_, i) => <i key={i} />)}</div>
                  <output>Which colors already have a token?</output>
                  <button type="button" onClick={() => { setCurtainRun(true); if (phone) setFull(true); }}>Run the check →</button>
                </div>
              ) : (
                <ScaledSnippet key={ex.id} id={ex.id} title={ex.title} width={ex.width} preview={phone} />
              )}
              {phone && !covered && (
                <button ref={opener} type="button" className="deskOpen" onClick={() => setFull(true)}>
                  <span className="deskOpen__pill">
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" /></svg>
                    Open {ex.title}
                  </span>
                </button>
              )}
            </div>
            <div className="base" />
          </div>
          <span className="uiNote">{ex.note}</span>
        </div>
      </div>
      {full && (
        <div className="deskFull" role="dialog" aria-modal="true" aria-label={`${ex.title}, full screen`}>
          <iframe src={snippetSrc(ex.id, true)} title={`${ex.title} playground prototype`} />
          <button ref={closer} type="button" className="deskFull__x" aria-label="Close the demo" onClick={() => setFull(false)}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
          </button>
        </div>
      )}
    </section>
  );
};

export default PressDesk;
