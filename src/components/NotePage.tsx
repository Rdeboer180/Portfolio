import { reviewHref } from '../utils/reviewRoutes';
import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { SITE } from '../data/site';
import { AUTHOR } from '../data/seo';
import { usePageMeta } from '../hooks/usePageMeta';
import { getNote, nextNote } from '../data/notes';
import { NOTE_BODIES } from '../data/notesBodies';
import Footer from './Footer';
import NextRow from './NextRow';
import { PlayDraftLaunch } from './PlayDraftRelease';
import NotesMast from './notes/NotesMast';
import NotesRail from './notes/NotesRail';
import RoleLine from './RoleLine';
import '../styles/styles.scss';
import SiteNav from './SiteNav';

// ============================================
// Single note, the Sunday edition, laid out like a case study: the nameplate
// with its date line across the top, the other notes down the left, and one
// column that the headline, the deck, the byline and the piece all share.
// It reads in the panel (App.tsx); only the Dive Club review build, which has
// no panels, gives it a page of its own.
// ============================================

const NotePage: React.FC<{ panel?: boolean }> = ({ panel }) => {
  const { slug } = useParams<{ slug: string }>();
  const note = slug ? getNote(slug) : undefined;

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

  if (!note) return <Navigate to="/notes/" replace />;

  const next = nextNote(note);

  return (
    <article className="notes notes--single sunday" key={note.slug}>
      {!panel && <SiteNav current="notes" />}
      <div className="sunday-note">
        <NotesMast note={note} />
        <NotesRail note={note} />
        <div className="sunday-note__sheet">
        <h1 className="sunday-note__title">{note.title}</h1>
        <p className="sunday-note__dek">{note.dek}</p>
        <RoleLine />
        {note.artifact && (
          <a href={reviewHref(note.artifact.href)} className="text-link sunday-note__artifact" target="_blank" rel="noopener noreferrer">
            {note.artifact.label}
            <i aria-hidden="true">↗</i>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
        <div className="notes__body">{NOTE_BODIES[note.slug]}</div>
        {note.relatedProject === 'playdraft' && (
          <div className="sunday-note__release"><PlayDraftLaunch context="note" /></div>
        )}
        <NextRow label="Next note" to={`/notes/${next.slug}/`} title={next.title} meta={next.read} />
        </div>
      </div>
      <Footer />
    </article>
  );
};

export default NotePage;
