import React, { useState } from 'react';
import WheelRackFitmentPrototype, { type Fit } from '../WheelRackFitmentPrototype';
import PlayDraftClockPrototype from '../PlayDraftClockPrototype';

// The tiles that do something. Each one runs at the size it is shown.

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
