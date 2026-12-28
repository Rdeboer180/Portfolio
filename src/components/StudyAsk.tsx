import React from 'react';
import { SITE } from '../data/site';

/** The way a study ends: one offer, one button (28 December 2026). */
const StudyAsk: React.FC<{ about: string }> = ({ about }) => (
  <aside className="study-ask" aria-label="Talk about this project">
    <p>I’m happy to walk you and your team through this one.</p>
    <a className="btn btn--secondary btn--md" href={`mailto:${SITE.email}?subject=${encodeURIComponent(about)}`}>Email me</a>
  </aside>
);

export default StudyAsk;
