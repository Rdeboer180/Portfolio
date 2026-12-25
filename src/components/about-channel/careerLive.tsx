import React, { useState } from 'react';
import WheelRackFitmentPrototype, { type Fit } from '../WheelRackFitmentPrototype';
import PlayDraftClockPrototype from '../PlayDraftClockPrototype';

// The tiles that do something. Each one runs at the size it is shown.

const sourceExample = `<main>
  <header>
    <h1>Classic car tires</h1>
    <picture>…</picture>
  </header>
  <section>…</section>
</main>`;

type OpenFilm = React.MouseEventHandler<HTMLInputElement>;

// Mouse position scrubs the preview. Touch and keyboard use the native range.
// Only a click (not the end of a drag) opens the film.
function usePreview(initial: number, min: number, max: number, onOpen: OpenFilm) {
  const [value, setValue] = useState(initial);
  const press = React.useRef<number | null>(null);
  const track = (event: React.PointerEvent<HTMLInputElement>) => {
    if (event.pointerType === 'touch') return;
    const { left, width } = event.currentTarget.getBoundingClientRect();
    if (!width) return;
    const x = Math.max(0, Math.min(1, (event.clientX - left) / width));
    setValue(min === 1 ? Math.min(max, 1 + Math.floor(x * max)) : Math.round(min + x * (max - min)));
  };
  const input: React.InputHTMLAttributes<HTMLInputElement> = {
    min, max, value,
    onChange: e => setValue(e.currentTarget.valueAsNumber),
    onPointerEnter: track,
    onPointerMove: track,
    onPointerLeave: e => {
      if (e.pointerType === 'mouse' && !e.buttons) setValue(initial);
    },
    onPointerDown: e => { press.current = e.clientX; },
    onPointerCancel: () => { press.current = null; },
    onClick: e => {
      if (press.current !== null && Math.abs(e.clientX - press.current) < 5) onOpen(e);
      press.current = null;
    },
  };
  return { value, input };
}

export function SourceToSite({ onOpen }: { onOpen: OpenFilm }) {
  const { value, input } = usePreview(52, 5, 95, onOpen);
  return (
    <div className="pick__source" style={{ '--split': `${value}%` } as React.CSSProperties}>
      <small>index.html</small>
      <pre>{sourceExample}</pre>
      <img
        src="/images/work/landing-pages/supporting/landing-pages-classic-tires.jpg"
        alt="Classic car tires landing page on a laptop and phone"
        loading="lazy"
      />
      <span aria-hidden="true" />
      <input
        type="range"
        {...input}
        aria-label="Compare HTML with the finished landing page"
        aria-valuetext={`${value}% HTML, ${100 - value}% finished page`}
      />
    </div>
  );
}

const tasks = ['Attach the brief', 'Name the layers', 'Refresh the proof', 'Check the links', 'Prepare handoff'];

export function ChecklistProgress({ onOpen }: { onOpen: OpenFilm }) {
  const { value, input } = usePreview(1, 1, tasks.length, onOpen);
  return (
    <div className="pick__checklist">
      <div>
        <small>Figma　/　Sample file <span aria-hidden="true">•••</span></small>
        <b>Project Checklist</b>
        <strong>{value} / {tasks.length}</strong>
        <div className="pick__meter"><i style={{ transform: `scaleX(${value / tasks.length})` }} /></div>
        <ol>
          {tasks.map((task, i) => (
            <li key={task}>
              <i aria-hidden="true">{i < value ? '✓' : null}</i>
              {task}
            </li>
          ))}
        </ol>
      </div>
      <input type="range" {...input} aria-label="Preview project checklist progress" aria-valuetext={`${value} of ${tasks.length} complete, through ${tasks[value - 1]}`} />
    </div>
  );
}

const fundamentals = [
  ['Ps', 'Photoshop', 'Layers', 'Move one piece without disturbing the rest.'],
  ['Ai', 'Illustrator', 'Paths', 'Two points, two handles and a curve.'],
  ['Id', 'InDesign', 'Type', 'Give a headline and a paragraph different jobs.'],
  ['Dw', 'Dreamweaver', 'Structure', 'See what happens when the copy grows.'],
  ['Fl', 'Flash', 'Timing', 'Play the same move twice. Change the easing.'],
  ['Ae', 'After Effects', 'Motion', 'Use movement to show where to look next.'],
];

export function ToolbarDock() {
  const [index, select] = useState(0);
  const [, tool, lesson, tip] = fundamentals[index];
  return (
    <article className="pick" id="fundamentals">
      <div className="pick__art" onPointerMove={e => {
        if (e.pointerType !== 'mouse' || (e.target as Element).closest('button')) return;
        const { left, width } = e.currentTarget.getBoundingClientRect();
        select(Math.max(0, Math.min(fundamentals.length - 1, Math.floor((e.clientX - left) / width * fundamentals.length))));
      }} onPointerLeave={e => { if (e.pointerType === 'mouse') select(0); }}>
        <div className="pick__dock">
          <strong>{lesson}.</strong>
          <div role="group" aria-label="Adobe tools">
            {fundamentals.map(([label, name], i) => (
              <button type="button" key={name} aria-label={name} aria-pressed={i === index}
                onPointerEnter={() => select(i)} onFocus={() => select(i)} onClick={() => select(i)}>
                <span aria-hidden="true">{label}</span>
              </button>
            ))}
          </div>
          <small><b>{tool}</b>　/　{lesson}</small>
        </div>
      </div>
      <div className="pick__copy">
        <p className="tag">High school</p>
        <h3>Learning the fundamentals.</h3>
        <p>I wanted to master Photoshop and Illustrator. I was learning how to see.</p>
        <p aria-live="polite">{tip}</p>
      </div>
    </article>
  );
}

const layouts = {
  assembled: 'Assembled',
  designed: 'Designed',
  taste: 'Use my design taste',
} as const;
export type Layout = keyof typeof layouts;
export type SnapProps = { layout: Layout; onChange: (layout: Layout) => void };

/** 1.01: first align the pieces, then decide which ones earn their place. */
export function SnapLayout({ layout, onChange }: SnapProps) {
  const [throws, setThrows] = useState(0);
  const taste = layout === 'taste';
  return (
    <div className="snapLay" data-layout={layout}>
      <div className="snapLay__page">
        <img src="/images/about-channel/fetch.webp" alt="Marvel looking up, ready to play fetch" loading="lazy" />
        <b>One more throw?</b>
        {taste ? (
          <>
            <button type="button" className="btn btn--primary btn--sm" onClick={() => setThrows(count => count + 1)}>Throw it</button>
            <small role="status">{throws ? `${throws} ${throws === 1 ? 'throw' : 'throws'} later…` : 'Best before dinner'}</small>
            {throws > 0 && <i key={throws} aria-hidden="true" />}
          </>
        ) : (
          <>
            <p>Marvel has not said no yet.</p>
            <span className="snapLay__cta">Throw it</span>
            <small>Best before dinner</small>
            <i aria-hidden="true" />
          </>
        )}
      </div>
      <div className="segmented" role="group" aria-label="How the layout was made">
        {(Object.keys(layouts) as Layout[]).map(key => (
          <button key={key} type="button" aria-pressed={key === layout} onClick={() => onChange(key)}>{layouts[key]}</button>
        ))}
      </div>
    </div>
  );
}

const TINT: Record<string, string> = {
  black: 'brightness(.42) contrast(1.15)',
  bronze: 'sepia(1) saturate(1.7) hue-rotate(-14deg) brightness(.66)',
  silver: 'brightness(1.12)',
};
const Wheel = ({ axle, finish, dia, label }: { axle: string; finish: string; dia: number; label: string }) => (
  <figure className="fitWheel">
    <span>
      <img src="/images/about-channel/tire-540.webp" loading="lazy" alt="" />
      {/* the tire keeps its outside diameter; only the wheel inside it grows */}
      <img className="fitWheel__rim" src="/images/about-channel/tire-540.webp" loading="lazy" alt="" style={{ filter: TINT[finish], scale: String(1 + (dia - 19) * 0.055) }} />
    </span>
    <figcaption>{axle} <b key={label}>{label}</b></figcaption>
  </figure>
);
// Opens on a 21-inch rear that Gloss Silver does not come in, so the size visibly drops an inch.
export const FIT_SAMPLE = { startRear: 'r3', missing: { silver: ['f2', 'r3', 's2'] } };
/** 1.05: the prototype from the WheelRack note, with the wheel it is configuring. */
export function WheelFit() {
  const [fit, setFit] = useState<Fit>({ finish: 'black', front: { dia: 19, label: '19x9.5' }, rear: { dia: 21, label: '21x11' } });
  return (
    <div className="fitLive">
      <div className="fitLive__wheels">
        <Wheel axle="Front" finish={fit.finish} {...fit.front} />
        <Wheel axle="Rear" finish={fit.finish} {...fit.rear} />
      </div>
      <WheelRackFitmentPrototype onFit={setFit} {...FIT_SAMPLE} />
    </div>
  );
}

const RULE = 30, SENT = 120;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
/** 1.08: the notification beside the room it was sent from. The room is the live one. */
export function ClockStory() {
  const [run, setRun] = useState(0);
  const [seen, setSeen] = useState({ state: 'lobby', clock: RULE });
  const [spent, setSpent] = useState(false);
  const mine = ['mine', 'urgent', 'expired'].includes(seen.state);
  const left = spent || seen.state === 'expired' ? 0 : mine ? seen.clock : RULE;
  return (
    <div className={`clockStory${run ? ' is-run' : ''}${left === 0 ? ' is-out' : ''}`}>
      <div className="clockStory__said">
        <div className="pushNote" key={run}>
          <img src="/images/work/playdraft/playdraft-app-icon-mark.png" loading="lazy" decoding="async" alt="" />
          <p><b>You’re on the clock</b><span>You have 2 minutes to pick.</span></p>
        </div>
        <p className="clockStory__num"><b>{mmss(left)}</b><span>{left === 0 ? 'Time’s up. The notification still says 1:30 to go.' : 'left on the real clock'}</span></p>
        <div className="clockStory__bar" aria-hidden="true"><i style={{ width: `${((RULE - left) / SENT) * 100}%` }} /></div>
        <button type="button" className="btn btn--primary" onClick={() => { setSpent(false); setRun((n) => n + 1); }}>{run ? 'Run it again' : 'Run the clock'}</button>
        <small>Notification rebuilt for this page. Played at 10× speed.</small>
      </div>
      <PlayDraftClockPrototype
        seconds={RULE}
        tickMs={spent ? 1000 : 100}
        runKey={run}
        onTick={(state, clock) => { setSeen({ state, clock }); if (state === 'expired') setSpent(true); }}
      />
    </div>
  );
}

/** 1.10: one card, before and after the skill, swapped by a wipe. */
export function TasteWipe() {
  const [skill, setSkill] = useState(false);
  return (
    <div className={`wipe${skill ? ' is-skill' : ''}`}>
      <div className="wipe__stage">
        <div className="wipe__a" role="img" aria-label="A generic card: purple gradient, glow, centred text and a pill button"><span>AI-powered</span><b>WheelRack</b><em>200+ tokens and 50+ components in one library.</em><i>Learn more</i></div>
        <div className="wipe__b" inert={!skill ? true : undefined}><img src="/binder-home/heroes/wheelrack.webp" loading="lazy" decoding="async" alt="" /><p className="tag">Design system</p><b>WheelRack</b><p>200+ tokens and 50+ components in one library.</p></div>
      </div>
      <div className="segmented" role="group" aria-label="How the agent was set up">
        <button type="button" aria-pressed={!skill} onClick={() => setSkill(false)}>Prompt per task</button>
        <button type="button" aria-pressed={skill} onClick={() => setSkill(true)}>Skill loaded</button>
      </div>
    </div>
  );
}
