import React from 'react';

/** The draft clock at zero: the lead note's art, on the index and beside the note. */
const NoteWatch: React.FC = () => (
  <div className="note-watch" data-note-watch aria-hidden="true">
    <span className="note-watch__cast" />
    <span className="note-watch__case">
      <span className="note-watch__crown" />
      <span className="note-watch__dial">
        PLAYDRAFT
        <span className="note-watch__lcd">0:00</span>
        AUTO PICK
      </span>
    </span>
  </div>
);

export default NoteWatch;
