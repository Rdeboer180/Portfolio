import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Note, NOTES_BY_DATE } from '../../data/notes';

const month = (iso: string) =>
  new Date(`${iso.slice(0, 7)}-15T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Every month is an issue, newest first, holding its notes. */
const ISSUES = NOTES_BY_DATE.reduce<{ name: string; notes: Note[] }[]>((issues, note) => {
  const name = month(note.dateISO);
  const last = issues[issues.length - 1];
  if (last?.name === name) last.notes.push(note);
  else issues.push({ name, notes: [note] });
  return issues;
}, []);

/** The left rail of a note, in the place a case study keeps its sections: the
 *  issue you are reading is open, the others open on a click. Desktop only;
 *  below that, Next note and All notes do this job. */
const NotesRail: React.FC<{ note: Note }> = ({ note }) => {
  const rail = useRef<HTMLElement>(null);
  // The rail scrolls on its own, so the open note is brought into it.
  useEffect(() => {
    const el = rail.current;
    const here = el?.querySelector<HTMLElement>('[aria-current]');
    if (el && here) el.scrollTop = Math.max(0, here.offsetTop - el.clientHeight / 2);
  }, []);
  return (
    <nav className="notes-rail" aria-label="Notes by issue" ref={rail}>
      {ISSUES.map(({ name, notes }) => (
        <details key={name} open={notes.includes(note)}>
          <summary>
            {name}
            <span className="notes-rail__count" aria-label={`${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`}>{notes.length}</span>
          </summary>
          <ul>
            {notes.map((n) => (
              <li key={n.slug}>
                <Link to={`/notes/${n.slug}/`} aria-current={n === note ? 'page' : undefined}>{n.title}</Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </nav>
  );
};

export default NotesRail;
