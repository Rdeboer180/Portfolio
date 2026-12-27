// "02 / Writing: Sunday notes". The published notes on a spiral pad: pick a
// topic, then turn, drag or flick the pages (notebookMotion.ts). Each page
// opens its note.
import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { NOTEBOOK, NOTE_LABELS } from './pressData';
import { mountNotebook } from './notebookMotion';
import { preloadNotePage } from '../../utils/notePages';

const fmt = (n: number) => String(n).padStart(2, '0');
const TOPICS = (Object.keys(NOTE_LABELS) as (keyof typeof NOTE_LABELS)[])
  .map((key) => ({ key, title: NOTE_LABELS[key], count: NOTEBOOK.filter((n) => key === 'all' || n.kind === key).length }))
  .filter((t) => t.count > 0);
const RINGS = Array.from({ length: 14 }, (_, i) => <i key={i} />);

const PressNotebook: React.FC = () => {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => (root.current ? mountNotebook(root.current, NOTEBOOK, NOTE_LABELS) : undefined), []);
  return (
    <section className="press-nb" id="notes" aria-labelledby="notebook-title" onPointerOver={preloadNotePage} onFocus={preloadNotePage}>
      <div className="press-nb__sheet" ref={root}>
        <div className="intro">
          <small>02 / Writing</small>
          <h2 className="press-nb__title" id="notebook-title">Sunday notes</h2>
          <div className="topics">
            {TOPICS.map((t, i) => (
              <button key={t.key} type="button" data-key={t.key} aria-pressed={i === 0}><span>{t.title}</span><em>{fmt(t.count)}</em></button>
            ))}
          </div>
          <label className="filter">Topic
            <select aria-label="Filter notes by topic" defaultValue="all">
              {TOPICS.map((t) => <option key={t.key} value={t.key}>{t.title}</option>)}
            </select>
          </label>
          <Link className="all text-link" to="/notes">All notes <i aria-hidden="true">→</i></Link>
        </div>
        <div className="pad">
          <div className="book">
            <div className="stage first">
              <div className="holes" aria-hidden="true">{RINGS}</div>
              <div className="rings" aria-hidden="true">{RINGS}</div>
              <div id="page" />
              <button className="grab prev" type="button" aria-label="Flip back one note"><span aria-hidden="true">←</span></button>
              <i className="grab next" aria-hidden="true" />
            </div>
            <i className="tuck" aria-hidden="true" />
          </div>
          <footer className="pageTools">
            <span className="hand">Turn the page ↝</span>
            <div className="pager">
              {/* one string: the turn rewrites it as one text node, and the prerender snapshots that */}
              <output aria-live="polite">{`01 / ${fmt(NOTEBOOK.length)}`}</output>
              <button type="button" className="btn btn--secondary btn--square" aria-label="Previous note" id="prev" disabled>←</button>
              <button type="button" className="btn btn--secondary btn--square" aria-label="Next note" id="next">→</button>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
};

export default PressNotebook;
