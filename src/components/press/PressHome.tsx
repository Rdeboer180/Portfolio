// Homepage v2: the live hero and binder up top, then the press-proof story
// (Craft, the system figure, the notebook), the live peer review with its
// iPad, and the press desk, skills and FAQ below. The press sections live
// under .press so the frame's type and color rules stay on them.
import React, { useEffect } from 'react';
import FAQ from '../FAQ';
import Hero from '../Hero';
import Testimonials from '../Testimonials';
import CaseStudyBinder from '../CaseStudyBinder';
import NextRow from '../NextRow';
import PressCraft from './PressCraft';
import PressSystem from './PressSystem';
import PressNotebook from './PressNotebook';
import PressDesk from './PressDesk';
import PressSkills from './PressSkills';
import { PRESS_IMG } from './pressData';

// The frame's art, as custom properties so the stylesheet never resolves a path.
const ART = { '--press-pack-art': `url(${PRESS_IMG}/hero-pack.webp)`, '--press-grain': `url(${PRESS_IMG}/grain.webp)` } as React.CSSProperties;

// The frame's margin notes are in Ryan's hand (DESIGN.md, the Annotation Rule).
// Caveat loads after the page, never render-blocking, and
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
  return (
    <div className="press-home">
      <Hero />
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
      <NextRow page to="/about/" title="Ten picks that shaped how I work" meta="About" />
    </div>
  );
};

export default PressHome;
