import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import { SITE } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import { ARCHIVE, FRONT_COLUMN, LEAD, LEAD_TOPIC, LEAD_TEASER } from '../data/notes';
import { preloadNotePage } from '../utils/notePages';
import { savedScroll } from '../utils/scrollMemory';
import Footer from './Footer';
import SiteNav from './SiteNav';
import NotesMast from './notes/NotesMast';
import NoteWatch from './notes/NoteWatch';
import { arrive, leave } from './notes/watchTravel';
import '../styles/styles.scss';

// ============================================
// Notes index, the Sunday edition (23 December 2026): a nameplate, one lead
// with its art, a column of three, then every other note as a dated line.
// Which notes run on the front is set in data/notes.tsx.
// ============================================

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

  // The note is ready before the click, so the stopwatch can go straight there.
  useEffect(() => {
    const idle = setTimeout(preloadNotePage, 1200);
    return () => clearTimeout(idle);
  }, []);

  return (
    <article className="notes sunday" ref={root} onPointerOver={preloadNotePage} onFocus={preloadNotePage}>
      <SiteNav current="notes" />
      <div className="sunday__page">
        <NotesMast index />

        <div className="sunday__front">
          <section className="sunday-lead" aria-label="The lead">
            <div className="sunday-lead__art">
              <div className="sunday-lead__stage" data-watch-stage>
                <img className="sunday-lead__screen" data-desk="screen" src="/images/notes/sunday/draft-packs.webp" width="680" height="536" alt="" />
                <span className="sunday-lead__pencil"><img data-desk="pencil" src="/images/notes/sunday/pencil.svg" width="286" height="16" alt="" /></span>
              </div>
              <NoteWatch />
            </div>
            <p className="sunday-rule">The lead</p>
            <p className="sunday-meta"><b>{LEAD_TOPIC}</b> · <time dateTime={LEAD.dateISO}>{LEAD.date}</time> · {LEAD.read}</p>
            <h2 className="sunday-lead__title"><Link to={`/notes/${LEAD.slug}/`} state={{ fromNotes: true }}>{LEAD.title}</Link></h2>
            <p className="sunday-lead__dek">{LEAD_TEASER}</p>
            <span className="sunday-lead__go" aria-hidden="true">Read the note <i>→</i></span>
          </section>

          <section className="sunday__column" aria-label="Also on the front">
            {FRONT_COLUMN.map((note) => (
              <Link key={note.slug} to={`/notes/${note.slug}/`} state={{ fromNotes: true }} className="sunday-brief">
                <span className="sunday-meta"><time dateTime={note.dateISO}>{note.date}</time> · {note.read}</span>
                <h3 className="sunday-brief__title">{note.title}</h3>
                <p className="sunday-brief__dek">{note.dek}</p>
              </Link>
            ))}
          </section>
        </div>

        <section aria-labelledby="notes-archive">
          <h2 className="sunday-rule" id="notes-archive">Archive</h2>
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
