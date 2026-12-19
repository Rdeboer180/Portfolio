// ============================================
// DesigningByDictation — the figures in "Designing by dictation cost me my
// flow". 1) The concept-3 cascade: seven artboards on a canvas, where the one
// I loved repeats until I stop, beside seven concepts asked for at once, where
// it doesn't. 2) The crit going async: "let me just try this" on one shared
// line, then the same line broken by prompts and four loading threads.
// Paper artboards on hairlines, Menlo tags, Signal Orange only on the
// concept I loved and the one I picked. Motion explains the point: the canvas
// row deals 4 and 5 out from under 3, the dictation row lands all at once.
// ============================================

import React from 'react';
import { useReveal } from '../hooks/useReveal';

type Layout = 'cards' | 'split' | 'lead' | 'type' | 'offset' | 'mosaic' | 'rail';

/** One mini artboard. Pure drawing, so it's hidden from assistive tech. */
const Board: React.FC<{ layout: Layout; nudge?: number }> = ({ layout, nudge = 0 }) => (
  <span className={`dbd__board dbd__board--${layout}`} data-nudge={nudge || undefined} aria-hidden="true">
    {layout === 'cards' && (<><i className="t" /><i className="c" /><i className="c" /><i className="c" /></>)}
    {layout === 'split' && (<><i className="m" /><i className="t" /><i className="l" /><i className="l" /></>)}
    {layout === 'lead' && (<><i className="m" /><i className="l" /><i className="l" /></>)}
    {layout === 'type' && (<><i className="h" /><i className="h" /><i className="l" /></>)}
    {layout === 'offset' && (<><i className="m" /><i className="h" /><i className="l" /></>)}
    {layout === 'mosaic' && (<><i className="m" /><i className="m" /><i className="m" /><i className="m" /></>)}
    {layout === 'rail' && (<><i className="r" /><i className="t" /><i className="l" /><i className="l" /><i className="l" /></>)}
  </span>
);

type Slot = { n: number; layout?: Layout; nudge?: number; state?: 'loved' | 'picked' | 'echo' | 'empty' };

const CANVAS: Slot[] = [
  { n: 1, layout: 'cards' },
  { n: 2, layout: 'split' },
  { n: 3, layout: 'lead', state: 'loved' },
  { n: 4, layout: 'lead', nudge: 1, state: 'echo' },
  { n: 5, layout: 'lead', nudge: 2, state: 'echo' },
  { n: 6, state: 'empty' },
  { n: 7, state: 'empty' },
];

const DICTATION: Slot[] = [
  { n: 1, layout: 'cards' },
  { n: 2, layout: 'split' },
  { n: 3, layout: 'lead', state: 'loved' },
  { n: 4, layout: 'type' },
  { n: 5, layout: 'offset', state: 'picked' },
  { n: 6, layout: 'mosaic' },
  { n: 7, layout: 'rail' },
];

const Row: React.FC<{ tag: string; mine?: boolean; slots: Slot[]; note: string; kind: 'canvas' | 'dictation' }> = ({
  tag, mine, slots, note, kind,
}) => (
  <div className={`dbd__lane dbd__lane--${kind}`}>
    <span className={`dbd__tag${mine ? ' dbd__tag--mine' : ''}`}>{tag}</span>
    <ol className="dbd__row">
      {slots.map((s) => (
        <li key={s.n} className={`dbd__slot${s.state ? ` is-${s.state}` : ''}`} style={{ '--i': s.n } as React.CSSProperties}>
          {s.layout ? <Board layout={s.layout} nudge={s.nudge} /> : <span className="dbd__board dbd__board--empty" aria-hidden="true" />}
          <span className="dbd__num">
            {s.n}
            {s.state === 'loved' && <span className="dbd__mark">fell for it</span>}
            {s.state === 'echo' && <span className="dbd__mark dbd__mark--quiet">3 again</span>}
            {s.state === 'empty' && <span className="dbd__mark dbd__mark--quiet">never drawn</span>}
            {s.state === 'picked' && <span className="dbd__mark">better</span>}
          </span>
        </li>
      ))}
    </ol>
    <p className="dbd__note">{note}</p>
  </div>
);

/** Figure 1: the concept-3 cascade. */
export const ConceptCascade: React.FC = () => {
  const [ref, visible] = useReveal<HTMLElement>(0.35);
  return (
    <figure className={`note-embed dbd dbd--cascade${visible ? ' is-visible' : ''}`} ref={ref}>
      <Row
        kind="canvas"
        tag="[ on a canvas, one after another ]"
        slots={CANVAS}
        note="Each artboard starts from the one before it, so 3 keeps coming back. Or I stop."
      />
      <Row
        kind="dictation"
        mine
        tag="[ by dictation, asked for at once ]"
        slots={DICTATION}
        note="All seven exist before I fall for anything. 3 is still there. So is 5."
      />
      <figcaption>
        Same designer, same love for concept 3. On the canvas it set every option after it.
        Asked for at once, it&rsquo;s one of seven.
      </figcaption>
    </figure>
  );
};

const THREADS = [
  { label: 'Hero, three directions', at: 0.8 },
  { label: 'Empty state', at: 0.35 },
  { label: 'Card hover', at: 1 },
  { label: 'Mobile nav', at: 0.6 },
];

/** Figure 2: the crit, before and after. */
export const CritGoesAsync: React.FC = () => {
  const [ref, visible] = useReveal<HTMLElement>(0.35);
  return (
    <figure className={`note-embed dbd dbd--crit${visible ? ' is-visible' : ''}`} ref={ref}>
      <div className="dbd__crit">
        <div className="dbd__panel">
          <span className="dbd__tag">[ then ]</span>
          <p className="dbd__quote">&ldquo;Let me just try this.&rdquo;</p>
          <ol className="dbd__line" aria-label="One shared moment">
            <li className="dbd__beat">nudge</li>
            <li className="dbd__beat">nudge</li>
            <li className="dbd__beat dbd__beat--point">point</li>
          </ol>
          <p className="dbd__note">The room watches it change. Nobody leaves the moment.</p>
        </div>
        <div className="dbd__panel">
          <span className="dbd__tag dbd__tag--mine">[ now ]</span>
          <p className="dbd__quote">&ldquo;Give me a minute, I need to send a couple prompts off.&rdquo;</p>
          <ul className="dbd__threads" aria-label="Four threads loading at once">
            {THREADS.map((t) => (
              <li key={t.label} className={`dbd__thread${t.at === 1 ? ' is-done' : ''}`} style={{ '--at': t.at } as React.CSSProperties}>
                <span className="dbd__thread-label">{t.label}</span>
                <span className="dbd__thread-bar" aria-hidden="true"><span /></span>
              </li>
            ))}
          </ul>
          <p className="dbd__note">The room goes async. One of the four finished, and I can&rsquo;t say which I was on.</p>
        </div>
      </div>
      <figcaption>
        Noah Levin and Ridd on Dive Club, drawn: prompting feels &ldquo;very ADHD,&rdquo; and loading
        states split you across four things.
      </figcaption>
    </figure>
  );
};
