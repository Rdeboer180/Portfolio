import React from 'react';
import { Link } from 'react-router-dom';
import { KIND_LABEL, Note, NOTES_BY_DATE } from '../../data/notes';
import { ROLE } from '../../data/site';

const NAME = <>Sunday notes<span className="sunday-mast__stop">.</span></>;

/** The nameplate. On the index it is the h1, with an ear on each side. Over a
 *  note it leads back there, and the note's date line runs under it. */
const NotesMast: React.FC<{ note?: Note }> = ({ note }) => (note ? (
  <header className="sunday-mast sunday-mast--note">
    <Link to="/notes/" className="sunday-mast__name">{NAME}</Link>
    <p className="sunday-meta sunday-mast__folio">
      <b>{KIND_LABEL[note.kind]}</b>
      <time dateTime={note.dateISO}>{note.date}</time>
      <span>{note.status === 'draft' ? 'Draft' : note.inProgress ? 'In progress' : note.read}</span>
    </p>
  </header>
) : (
  <header className="sunday-mast">
    <p className="sunday-mast__ear"><Link to="/about/" rel="author">Ryan DeBoer</Link><br />{ROLE}</p>
    <h1 className="sunday-mast__name">{NAME}</h1>
    <p className="sunday-mast__ear sunday-mast__ear--right">Design &amp; code<br />{NOTES_BY_DATE[0].dateISO.slice(0, 4)} edition</p>
  </header>
));

export default NotesMast;
