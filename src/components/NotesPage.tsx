import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import { SITE } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import { ARCHIVE, PICKS } from '../data/notes';
import { preloadNotePage } from '../utils/notePages';
import { savedScroll } from '../utils/scrollMemory';
import Footer from './Footer';
import SiteNav from './SiteNav';
import NoteCartridge from './notes/NoteCartridge';
import { arrive, leave } from './notes/artTravel';
import '../styles/styles.scss';

const NotesPage: React.FC = () => {
  const location = useLocation();
  const returning = useNavigationType() === 'POP';
  const root = useRef<HTMLElement>(null);
  usePageMeta({
    title: 'Notes | Ryan DeBoer on craft, systems, and care',
    description:
      'Writing from the work: design systems that outlive their designer, AI with human judgment, published agent skills, naming an LLC, and how this site is built.',
    canonical: `${SITE.portfolioUrl}/notes/`,
    ogImage: `${SITE.portfolioUrl}/images/hero/ryan-deboer-og-2026.jpg`,
  }, location.key);

  useLayoutEffect(() => {
    const el = root.current;
    // Back returns the reader to the row they left, before the art lands.
    const y = returning ? savedScroll(location.key) : undefined;
    if (y !== undefined) window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    const slug = arrive('index', el);
    // PageShell moves focus to <main> on a navigation; hand it on to the link.
    if (slug && returning) {
      setTimeout(() => el?.isConnected && el.querySelector<HTMLElement>(`a[href$="/notes/${slug}/"]`)?.focus({ preventScroll: true }), 60);
    }
    return () => leave('index', el);
    // One arrival per visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The note is ready before the click, so the art can go straight there.
  useEffect(() => {
    const idle = setTimeout(preloadNotePage, 1200);
    return () => clearTimeout(idle);
  }, []);

  return (
    <article className="notes sunday" ref={root} onPointerOver={preloadNotePage} onFocus={preloadNotePage}>
      <SiteNav current="notes" />
      <div className="sunday__page">
        <header className="case-heading">
          <h1>Notes<span>.</span></h1>
          <p>Three picks from the archive.</p>
        </header>
        <section className="case-shelf" aria-label="Three picks from the archive">
          {PICKS.map(({ note }) => <NoteCartridge key={note.slug} note={note} />)}
        </section>

        <section aria-labelledby="notes-archive">
          <h2 className="sunday-rule" id="notes-archive">Latest notes</h2>
          <ul className="sunday-archive">
            {ARCHIVE.map((note) => (
              <li key={note.slug}>
                <Link to={`/notes/${note.slug}/`} state={{ fromNotes: true }} className="sunday-row">
                  <time className="sunday-meta" dateTime={note.dateISO}>{note.dateISO.slice(0, 7)}</time>
                  <span className="sunday-row__title">{note.title}</span>
                  <span className="sunday-meta sunday-row__read">{note.status === 'draft' ? 'Draft' : note.read}</span>
                  <i className="sunday-row__arrow" aria-hidden="true">→</i>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Footer />
    </article>
  );
};

export default NotesPage;
