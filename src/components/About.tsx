import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SectionBadge from './SectionBadge';
import UserIcon from './icons/UserIcon';
import { useHighlightSweep } from '../hooks/useHighlightSweep';
import { useReveal } from '../hooks/useReveal';
import { RYAN_CLASS_SHORT } from '../data/talent/ryan';

// Dates follow the résumé and project histories; early roles are Ryan's account.
export const progression = [
  { date: 'By 2013', short: 'BFA, Kendall College of Art and Design', title: 'Craft before the title.', body: 'Four-plus design jobs before and during college grounded me in Adobe Creative Suite and visual craft. At Kendall College of Art and Design, I earned a BFA in Graphic Design with a minor in Web Animation.', archive: true },
  { date: '2014', short: 'Joined Tire Rack', title: 'Into the browser.', body: 'Joining Tire Rack immersed me in web design. Questions, annual conferences, and hands-on HTML/CSS work brought graphic craft closer to UX, UI, and front-end engineering.' },
  { date: '2021', short: 'Senior Web/Product Designer', title: 'A wider responsibility.', body: 'Promoted to Senior Web/Product Designer, I took on broader product, UX, systems, and implementation work. The responsibility grew from making the page to helping the team build consistently.' },
  { date: '2022', short: 'Co-founded a learning program for about 90 people', title: 'Collaboration and Leadership', body: 'Co-founded and led an internal professional development program serving approximately 90 digital team members, creating structured learning opportunities across technical, product, and leadership disciplines.' },
  { date: '2023–2024', short: 'WheelRack tokens and components', title: 'One shared foundation.', body: 'For WheelRack, I built the first token and component library and redesigned the dealer journey. Figma and Tokens Studio connected to Storybook and a React build owned by engineering.', href: '/work/wheelrack/', link: 'Read the WheelRack study' },
  { date: '2025', short: 'Building products I use', title: 'Curiosity became working software.', body: 'I began exploring AI tools, then building products I wanted to use. Owning the working result pushed me further into behavior, testing, and the decisions beyond the canvas.' },
  { date: '2026', short: 'Standards, plugins and agent skills', title: 'Make the whole team stronger.', body: 'I’m building design and UX standards, Figma plugins, and reusable agent skills. Internal tools reduce repeated setup, data entry, crop reviews, and checks for component drift.', href: '/work/design-enablement/', link: 'Read the tools study' },
];

const CareerMilestone: React.FC<{ step: typeof progression[number] }> = ({ step }) => {
  const [ref, visible] = useReveal<HTMLLIElement>(0.15);
  return (
    <li ref={ref} className={`career-timeline__step${visible ? ' is-visible' : ''}`}>
      <span className="career-timeline__rail" aria-hidden="true" />
      <span className="career-timeline__marker" aria-hidden="true" />
      <span className="career-timeline__date reveal-fade">{step.date}</span>
      <h4 className="career-timeline__title reveal-fade" style={{ '--reveal-delay': '60ms' } as React.CSSProperties}>{step.title}</h4>
      <div className="career-timeline__detail reveal-fade" style={{ '--reveal-delay': '120ms' } as React.CSSProperties}>
        <p>{step.body}</p>
        {step.href && <Link to={step.href} className="about__read-more">{step.link} →</Link>}
      </div>
    </li>
  );
};

// Why me as a type specimen (concept 04): steel guides sit on the h2's cap
// height and baselines, and each value word has one proof phrase in the
// copy. Pointing at the phrase turns its word's baseline orange and rules
// the phrase's line. The guide idea follows Matt Silva's portfolio
// (mattsilva.dev).
type Value = 'curiosity' | 'care' | 'collaboration';
const VALUES: { word: string; value: Value }[] = [
  { word: 'Curiosity.', value: 'curiosity' },
  { word: 'Care.', value: 'care' },
  { word: 'Collaboration.', value: 'collaboration' },
];

const About: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [signatureRef, signatureVisible] = useReveal<HTMLHeadingElement>(0.3);
  const copyRef = useRef<HTMLDivElement>(null);
  const [proof, setProof] = useState<{ value: Value; y: number } | null>(null);

  // The rule sits on the bottom of the line box the phrase ends on, clear of
  // its underline and of the next line's capitals.
  const prove = (value: Value) => (event: React.SyntheticEvent<HTMLAnchorElement>) => {
    const copy = copyRef.current;
    const rects = event.currentTarget.getClientRects();
    if (!copy || !rects.length) return;
    const last = rects[rects.length - 1];
    const lineHeight = parseFloat(getComputedStyle(event.currentTarget).lineHeight) || last.height;
    setProof({ value, y: last.bottom + (lineHeight - last.height) / 2 - copy.getBoundingClientRect().top });
  };
  const proofProps = (value: Value) => ({
    className: 'about__proof',
    onPointerEnter: prove(value),
    onFocus: prove(value),
    onPointerLeave: () => setProof(null),
    onBlur: () => setProof(null),
  });
  const introRef = useHighlightSweep<HTMLDivElement>({
    selector: '.animated-bold',
    activeClass: 'animated-bold--active',
    settledClass: 'animated-bold--settled',
    settleOffset: 850,
    cycleTime: 1900,
    threshold: 0.15,
  });

  return (
    <section id="about" className="about about--integrated" aria-labelledby="about-differentiator-title">
      <div className="about__differentiator ink-ground" ref={introRef}>
        <div className="about__container">
          <SectionBadge icon={<UserIcon />} label="Why me?" ruled />
          <div className="about__differentiator-grid" data-proving={proof?.value}>
            <h2 id="about-differentiator-title" ref={signatureRef} className={`about__signature about__signature--specimen${signatureVisible ? ' is-visible' : ''}`}>
              {VALUES.map(({ word, value }) => (
                <React.Fragment key={value}><span className="about__specimen-word" data-value={value}>{word}</span>{' '}</React.Fragment>
              ))}
            </h2>
            <div className="about__differentiator-copy" ref={copyRef}>
              {compact ? (
                <>
                  <span className={`about__proof-rule${proof ? ' is-on' : ''}`} style={proof ? { transform: `translateY(${proof.y}px)` } : undefined} aria-hidden="true"><span /></span>
                  <p className="about__body">Visual craft and design systems are my foundation. Curiosity takes me into unfamiliar problems and <Link to="/work/playdraft/" {...proofProps('curiosity')}>building products of my own<span className="sr-only"> (PlayDraft case study)</span></Link>. My skill tree maps 16 years of growth: the skills I’ve sharpened and the strategic perspective I bring to product design.</p>
                  <p className="about__body">My work connects UX, product design, brand, and implementation through shared components for the web and React Native. At Tire Rack, I bring 12+ years of AEM experience and <Link to="/work/aem-component-system/" {...proofProps('collaboration')}>partner with engineers on our CMS framework<span className="sr-only"> (AEM Design System case study)</span></Link>. I also build <Link to="/work/design-enablement/" {...proofProps('care')}>internal agentic tools and skills<span className="sr-only"> (Tools that scale design case study)</span></Link> to reduce repetitive work for my team and the teams we work with. <Link to="/notes/aem-meeting-authors-where-they-work/" className="about__strong-link">My plans for agentic AEM authoring</Link> build on that same goal.</p>
                  {/* The one claim the skill tree computes, made where the page answers "why me". */}
                  <Link to="/talent-tree/" className="about__edge">
                    <span className="about__edge-label">What I’m uniquely good at</span>
                    <span className="about__edge-title">{RYAN_CLASS_SHORT}</span>
                    <span className="about__edge-cta">Sixteen years, by skill: see my skill tree <span aria-hidden="true">→</span></span>
                  </Link>
                  <Link to="/about/" className="about__read-more">The fuller story behind the work →</Link>
                </>
              ) : (
                <>
              <p className="about__body">Visual craft and design systems are my foundation. Curiosity takes me into unfamiliar problems and building products of my own. <Link to="/talent-tree/" className="about__inline-link">My skill tree</Link> maps 16 years of growth: where I’ve invested my time, sharpened my skills, and developed the strategic perspective I bring to product design.</p>
              <p className="about__body">My work connects UX, product design, brand, and implementation through shared components for the web and React Native. At Tire Rack, I bring 12+ years of AEM experience and partner with engineers on our CMS framework. I also build internal agentic tools and skills to reduce repetitive work for my team and the teams we work with. <Link to="/notes/aem-meeting-authors-where-they-work/" className="about__inline-link">My plans for agentic AEM authoring</Link> build on that same goal.</p>
              <p className="about__body">A system grows with its team. I want people to understand the decisions, challenge them, and help shape what comes next.</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {!compact && <CareerTimeline />}
    </section>
  );
};
export const CareerTimeline: React.FC<{ showMore?: boolean }> = ({ showMore = true }) => (
      <div className="about__background">
        <div className="about__container">
          <div className="about__timeline-heading">
            <h3 className="about__title">The craft came first.<br />The responsibility kept growing.</h3>
            <p className="about__body">Each step brought me closer to the product, the implementation, and the people building it.</p>
          </div>
          <ol className="career-timeline" aria-label="Career progression">
            {progression.map((step) => <CareerMilestone key={step.date} step={step} />)}
          </ol>
          <p className="about__body about__timeline-closing">Alongside the team work, <Link to="/work/playdraft/" className="about__inline-link">PlayDraft</Link> and <Link to="/work/loopstack/" className="about__inline-link">LoopStack</Link> keep me close to the tradeoffs, edge cases, and maintenance decisions that only appear in a working product.</p>
          {showMore && (
            <div className="about__cta-links">
              <Link to="/about/" className="about__read-more">The fuller story behind the work →</Link>
            </div>
          )}
        </div>
      </div>
);

export default About;
