import React from 'react';
import NoteIdeas from './NoteIdeas';
import NoteWatch from './NoteWatch';

interface NoteArt {
  art: React.FC;
  /** What lies around the art. */
  desk: React.ReactNode;
  topic?: string;
}

/** The notes with art of their own, for whichever one leads the index. */
export const NOTE_ART: Readonly<Partial<Record<string, NoteArt>>> = {
  'designing-by-dictation': {
    art: NoteIdeas,
    desk: (
      <>
        <p className="sunday-lead__slip">Give me ten concepts.</p>
        <p className="sunday-lead__slip sunday-lead__slip--reply">I like 2, 3 and 10.</p>
      </>
    ),
  },
  'playdraft-pick-on-the-clock': {
    art: NoteWatch,
    desk: <img className="sunday-lead__screen" src="/images/notes/sunday/draft-packs.webp" width="680" height="536" alt="" />,
    topic: 'PlayDraft',
  },
};
