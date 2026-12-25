import { reviewHref } from '../utils/reviewRoutes';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { SITE } from '../data/site';
import { AUTHOR } from '../data/seo';
import { usePageMeta } from '../hooks/usePageMeta';
import { getNote, KIND_LABEL, nextNote } from '../data/notes';
import { NOTE_BODIES } from '../data/notesBodies';
import Footer from './Footer';
import { PlayDraftLaunch } from './PlayDraftRelease';
import { preloadNotesPage } from '../utils/notePages';
import NoteCartridge from './notes/NoteCartridge';
import { arrive, leave } from './notes/artTravel';
import '../styles/styles.scss';
import SiteNav from './SiteNav';

const dot = <span className="sunday-meta__dot"> · </span>;

const NotePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const note = slug ? getNote(slug) : undefined;
  const root = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  usePageMeta(
    note
      ? {
          title: `${note.title} | Notes | Ryan DeBoer`,
          description: note.dek,
          canonical: `${SITE.portfolioUrl}/notes/${note.slug}/`,
          ogImage: `${SITE.portfolioUrl}/images/hero/ryan-deboer-og-2026.jpg`,
          ogType: 'article',
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            '@id': `${SITE.portfolioUrl}/notes/${note.slug}/#article`,
            url: `${SITE.portfolioUrl}/notes/${note.slug}/`,
            mainEntityOfPage: `${SITE.portfolioUrl}/notes/${note.slug}/`,
            headline: note.title,
            description: note.dek,
            // Month-only dates are display labels, not invented publication days.
            ...(/^\d{4}-\d{2}-\d{2}$/.test(note.dateISO) ? { datePublished: note.dateISO } : {}),
            author: AUTHOR,
            publisher: AUTHOR,
            inLanguage: 'en-US',
          },
        }
      : { title: 'Notes | Ryan DeBoer' }
  );

  useLayoutEffect(() => {
    const el = root.current;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    arrive('note', el);
    return () => leave('note', el, slug);
  }, [slug]);
  useEffect(() => {
    const idle = setTimeout(preloadNotesPage, 1200);
    return () => clearTimeout(idle);
  }, []);

  if (!note) return <Navigate to="/notes" replace />;

  const topic = note.relatedProject === 'playdraft' ? 'PlayDraft' : KIND_LABEL[note.kind];
  const next = nextNote(note);
  // Opened from the index: go back to it, so the reader keeps their place.
  const toIndex = (event: React.MouseEvent) => {
    if (!location.state?.fromNotes || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(-1);
  };
  const allNotes = <Link to="/notes/" className="sunday-back" onClick={toIndex} data-arrives><i aria-hidden="true">←</i> All notes</Link>;

  return (
    <article className="notes notes--single sunday" ref={root} key={note.slug} onPointerOver={preloadNotesPage}>
      <SiteNav current="notes" />
      <div className="sunday__page">
        <div className="sunday-note">
          <aside className="sunday-note__side" aria-label="More notes">
            {allNotes}
            <NoteCartridge note={note} reader />
            <div className="case-next">
              <p className="sunday-rule">Up next</p>
              <Link to={`/notes/${next.slug}/`} className="sunday-row sunday-row--next">
                <span className="sunday-row__title">{next.title}</span>
                <span className="sunday-meta sunday-row__read">{next.read}</span>
                <i className="sunday-row__arrow" aria-hidden="true">↗</i>
              </Link>
            </div>
          </aside>
          <div className="sunday-note__piece" data-arrives>
            <p className="sunday-meta" data-arrives>
              <b>{topic}</b>{dot}
              <time dateTime={note.dateISO}>{note.date}</time>{dot}
              <span>{note.status === 'draft' ? 'Draft' : note.read}</span>
              {note.inProgress && <>{dot}<span>In progress</span></>}
            </p>
            {note.artifact && (
              <a href={reviewHref(note.artifact.href)} className="text-link sunday-note__artifact" target="_blank" rel="noopener noreferrer">
                {note.artifact.label}
                <i aria-hidden="true">↗</i>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            <h1 className="sunday-note__title">{note.title}</h1>
            <div className="notes__body">{NOTE_BODIES[note.slug]}</div>
            {note.relatedProject === 'playdraft' && (
              <div className="sunday-note__release"><PlayDraftLaunch context="note" /></div>
            )}
            <p className="sunday-rule">Next note</p>
            <Link to={`/notes/${next.slug}/`} className="sunday-row sunday-row--next">
              <span className="sunday-row__title">{next.title}</span>
              <span className="sunday-meta sunday-row__read">{next.read}</span>
              <i className="sunday-row__arrow" aria-hidden="true">→</i>
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </article>
  );
};

export default NotePage;
