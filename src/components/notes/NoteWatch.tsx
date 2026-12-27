import React from 'react';

/** The draft clock at zero: the PlayDraft note's art, and the index's when it leads. */
const NoteWatch: React.FC = () => (
  <div className="note-art note-watch" aria-hidden="true">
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
