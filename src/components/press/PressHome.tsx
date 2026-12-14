// The press-proof homepage ("Press proof · The full story", Inflight). The
// frame's sections live under .press so its type and color rules stay on the
// page; the notebook keeps its own boundary (.press-nb), and the site's FAQ
// sits after them unchanged.
import React, { useCallback, useEffect, useState } from 'react';
import FAQ from '../FAQ';
import PressNav from './PressNav';
import PressHero from './PressHero';
import PressBinder from './PressBinder';
import PressCraft from './PressCraft';
import PressSystem from './PressSystem';
import PressNotebook from './PressNotebook';
import PressReview from './PressReview';
import PressDesk from './PressDesk';
import PressSkills from './PressSkills';
import { PRESS_IMG } from './pressData';

// The frame's art, as custom properties so the stylesheet never resolves a path.
const ART = { '--press-pack-art': `url(${PRESS_IMG}/hero-pack.webp)`, '--press-grain': `url(${PRESS_IMG}/grain.webp)` } as React.CSSProperties;

// The frame's margin notes are in Ryan's hand (DESIGN.md, the Annotation Rule).
// As with the binder, Caveat loads after the page, never render-blocking, and
// the prerender leaves the link out of the static page.
let noteFont = false;
const loadNoteFont = () => {
  if (noteFont || document.querySelector('link[data-runtime-only="press-note-font"]')) return;
  noteFont = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.media = 'print';
  link.onload = () => { link.media = 'all'; };
  link.dataset.runtimeOnly = 'press-note-font';
  link.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap';
  document.head.appendChild(link);
};

const PressHome: React.FC = () => {
  useEffect(loadNoteFont, []);
  const [navH, setNavH] = useState(76);
  const onNav = useCallback((h: number) => setNavH(h), []);
  return (
    <>
      <PressNav onHeight={onNav} />
      <div className="press-home" style={{ ['--press-nav' as string]: `${navH}px` }}>
      <div className="press press--top" id="top" style={{ ...ART, paddingTop: navH }}>
        <PressHero />
        <PressBinder />
        <PressCraft />
        <PressSystem />
      </div>
      <PressNotebook />
      <div className="press" style={ART}>
        <PressReview />
        <PressDesk />
        <PressSkills />
      </div>
      <FAQ />
      </div>
    </>
  );
};

export default PressHome;
