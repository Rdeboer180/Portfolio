import { Link } from 'react-router-dom';
import { KIND_LABEL, ARCHIVE, Note, PICKS } from '../../data/notes';

export default function NoteCartridge({ note, reader = false }: { note: Note; reader?: boolean }) {
  const pick = PICKS.findIndex(item => item.note === note);
  const number = pick < 0 ? PICKS.length + ARCHIVE.indexOf(note) + 1 : pick + 1;
  const image = PICKS[pick]?.image;
  const label = (
    <span className="cartridge" data-note-art={note.slug}>
      <span className="cartridge__ridge" aria-hidden="true">RD　/　NOTES</span>
      <span className="cartridge__label">
        {image ? <img src={image} alt="" width="259" height="120" /> :
          <span className="cartridge__type">{KIND_LABEL[note.kind]}</span>}
        <span className="sunday-meta">{String(number).padStart(2, '0')} · {note.status === 'draft' ? 'Draft' : note.read}</span>
        <strong>{note.title}</strong>
      </span>
    </span>
  );
  return reader ? <div className="cartridge-slot" aria-hidden="true">{label}</div> : (
    <Link
      className="cartridge-slot"
      to={`/notes/${note.slug}/`}
      state={{ fromNotes: true }}
      onClick={event => {
        const page = event.currentTarget.closest('article');
        if (page) page.dataset.selected = note.slug;
      }}
    >
      {label}
    </Link>
  );
}
