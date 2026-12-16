// Homepage v1: the same page as v2 (design/home-v2) in every section but the
// hero, which is the press-proof pack. Then the live binder, the press-proof
// story (Craft, the system figure, the notebook), the live peer review with
// its iPad, and the press desk, skills and FAQ. The press sections live under
// .press so the frame's type and color rules stay on them.
import React, { useCallback, useEffect, useState } from 'react';
import FAQ from '../FAQ';
import PressNav from './PressNav';
import PressHero from './PressHero';
import Testimonials from '../Testimonials';
import CaseStudyBinder from '../CaseStudyBinder';
import PressCraft from './PressCraft';
import PressSystem from './PressSystem';
import PressNotebook from './PressNotebook';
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
      {/* The one difference from v2: the pack hero */}
      <div className="press press--top" id="top" style={{ ...ART, paddingTop: navH }}>
        <PressHero />
      </div>
      {/* The live binder, full bleed: "Systems, products, and tools I've shipped" */}
      <CaseStudyBinder />
      <div className="press" style={ART}>
        <PressCraft />
        <PressSystem />
      </div>
      <PressNotebook />
      {/* Peer review stays the live section, iPad and all */}
      <Testimonials />
      <div className="press" style={ART}>
        <PressDesk />
        <PressSkills />
      </div>
      <FAQ />
    </div>
    </>
  );
};

export default PressHome;
