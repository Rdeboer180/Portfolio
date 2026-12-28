import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SITE } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import { ARCHIVE, FRONT_COLUMN, issueDate, KIND_LABEL, LEAD, NoteKind } from '../data/notes';
import { NOTE_LABELS } from './press/pressData';
import { preloadNotePage } from '../utils/notePages';
import Footer from './Footer';
import NextRow from './NextRow';
import SiteNav from './SiteNav';
import NotesMast from './notes/NotesMast';
import { NOTE_ART } from './notes/noteArt';
import '../styles/styles.scss';

// ============================================
// Notes index, the Sunday edition (23 December 2026): a nameplate, one lead
// with its art, a column of three, then every other note as a dated line.
// Which notes run on the front is set in data/notes.tsx.
// ============================================

const Lead = NOTE_ART[LEAD.slug]?.art;

// The archive sorts by the homepage notebook's topics, under the same names.
type Topic = 'all' | NoteKind;
const TOPICS = (Object.keys(NOTE_LABELS) as Topic[])
  .map((key) => ({ key, count: ARCHIVE.filter((n) => key === 'all' || n.kind === key).length }))
  .filter((t) => t.count > 0);

const NotesPage: React.FC = () => {
  const location = useLocation();
  const [topic, setTopic] = useState<Topic>('all');
  const shown = ARCHIVE.filter((n) => topic === 'all' || n.kind === topic);
  usePageMeta({
    title: 'Notes | Ryan DeBoer on craft, systems, and care',
    description:
      'Writing from the work: design systems that outlive their designer, AI with human judgment, published agent skills, naming an LLC, and how this site is built.',
    canonical: `${SITE.portfolioUrl}/notes/`,
    ogImage: `${SITE.portfolioUrl}/images/hero/ryan-deboer-og-2026.jpg`,
  }, location.key);

  // The note is ready before the click, so the panel arrives with it.
  useEffect(() => {
    const idle = setTimeout(preloadNotePage, 1200);
    return () => clearTimeout(idle);
  }, []);

  return (
    <article className="notes sunday" onPointerOver={preloadNotePage} onFocus={preloadNotePage}>
      <SiteNav current="notes" />
      <div className="sunday__page">
        <NotesMast />

        <div className="sunday__front">
          <section className="sunday-lead" aria-label="The lead">
            <div className="sunday-lead__art">
              <div className="sunday-lead__stage" aria-hidden="true">
                {NOTE_ART[LEAD.slug]?.desk}
                <span className="sunday-lead__pencil"><img src="/images/notes/sunday/pencil.svg" width="286" height="16" alt="" /></span>
              </div>
              {Lead && <Lead />}
            </div>
            <p className="sunday-rule">The lead</p>
            <p className="sunday-meta"><b>{NOTE_ART[LEAD.slug]?.topic ?? KIND_LABEL[LEAD.kind]}</b> · <time dateTime={LEAD.dateISO}>{issueDate(LEAD)}</time> · {LEAD.read}</p>
            <h2 className="sunday-lead__title"><Link to={`/notes/${LEAD.slug}/`}>{LEAD.title}</Link></h2>
            <p className="sunday-lead__dek">{LEAD.dek}</p>
            <span className="sunday-lead__go" aria-hidden="true">Read the note <i>→</i></span>
          </section>

          <section className="sunday__column" aria-label="Also on the front">
            {FRONT_COLUMN.map((note) => (
              <Link key={note.slug} to={`/notes/${note.slug}/`} className="sunday-brief">
                <span className="sunday-meta"><time dateTime={note.dateISO}>{issueDate(note)}</time> · {note.read}</span>
                <h3 className="sunday-brief__title">{note.title}</h3>
                <p className="sunday-brief__dek">{note.dek}</p>
              </Link>
            ))}
          </section>
        </div>

        <section aria-labelledby="notes-archive">
          <h2 className="sunday-rule" id="notes-archive">Earlier notes</h2>
          <div className="sunday-topics" role="group" aria-label="Topic">
            {TOPICS.map((t) => (
              <button key={t.key} type="button" aria-pressed={topic === t.key} onClick={() => setTopic(t.key)}>{NOTE_LABELS[t.key]} <span>{t.count}</span></button>
            ))}
          </div>
          <p className="sr-only" role="status">{`${shown.length} notes`}</p>
          <ul className="sunday-archive">
            {shown.map((note) => (
              <li key={note.slug}>
                <Link to={`/notes/${note.slug}/`} className="sunday-row">
                  <time className="sunday-meta" dateTime={note.dateISO}>{issueDate(note)}</time>
                  <span className="sunday-row__title">{note.title}</span>
                  <span className="sunday-meta sunday-row__read">{note.read}</span>
                  <i className="sunday-row__arrow" aria-hidden="true">→</i>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <NextRow to="/#projects" title="Systems, products, and tools I’ve shipped" meta="Case studies" />
      </div>
      <Footer />
    </article>
  );
};

export default NotesPage;
