import React from 'react';
import { Link } from 'react-router-dom';
import { NOTES_BY_DATE } from '../../data/notes';

/** The nameplate both notes pages share. It is the index's h1, and the way back from a note. */
const NotesMast: React.FC<{ index?: boolean }> = ({ index }) => {
  const name = <>Sunday notes<span className="sunday-mast__stop">.</span></>;
  return (
    <header className="sunday-mast">
      <p className="sunday-mast__ear"><Link to="/about/" rel="author">Ryan DeBoer</Link><br />South Bend, IN</p>
      {index
        ? <h1 className="sunday-mast__name">{name}</h1>
        : <Link to="/notes/" className="sunday-mast__name">{name}</Link>}
      <p className="sunday-mast__ear sunday-mast__ear--right">Design &amp; code<br />{NOTES_BY_DATE[0].dateISO.slice(0, 4)} edition</p>
    </header>
  );
};

export default NotesMast;
