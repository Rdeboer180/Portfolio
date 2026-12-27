import React from 'react';
import { Link } from 'react-router-dom';

interface Props {
  /** The small label over the row: "Next" or "Next note". */
  label?: string;
  to: string;
  /** Names the thing itself, never "Learn more". */
  title: string;
  /** What is there, in a few words: "26 notes", "4 min". */
  meta?: string;
  /** Sets its own page margins, where it ends a page rather than a column. */
  page?: boolean;
}

/** Where to go next: one row, the last thing on a page before the footer. */
const NextRow: React.FC<Props> = ({ label = 'Next', to, title, meta, page }) => (
  <nav className={`next-row${page ? ' next-row--page' : ''}`} aria-label={label}>
    <p className="sunday-rule">{label}</p>
    <Link to={to} className="sunday-row sunday-row--next">
      <span className="sunday-row__title">{title}</span>
      {meta && <span className="sunday-meta sunday-row__read">{meta}</span>}
      <i className="sunday-row__arrow" aria-hidden="true">→</i>
    </Link>
  </nav>
);

export default NextRow;
