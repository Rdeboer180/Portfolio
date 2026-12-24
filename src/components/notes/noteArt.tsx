import React from 'react';
import NoteIdeas from './NoteIdeas';
import NoteWatch from './NoteWatch';

interface NoteArt {
  art: React.FC;
  /** What lies around the art when the note leads the index. It stays behind when the art travels. */
  desk: React.ReactNode;
  topic?: string;
}

/** The notes that have art. Whichever one leads, its art travels between the index and the note. */
export const NOTE_ART: Readonly<Partial<Record<string, NoteArt>>> = {
  'designing-by-dictation': {
    art: NoteIdeas,
    desk: (
      <>
        <p className="sunday-lead__slip" data-desk="paper">Give me ten concepts.</p>
        <p className="sunday-lead__slip sunday-lead__slip--reply" data-desk="paper">I like 2, 3 and 10.</p>
      </>
    ),
  },
  'playdraft-pick-on-the-clock': {
    art: NoteWatch,
    desk: <img className="sunday-lead__screen" data-desk="paper" src="/images/notes/sunday/draft-packs.webp" width="680" height="536" alt="" />,
    topic: 'PlayDraft',
  },
};
