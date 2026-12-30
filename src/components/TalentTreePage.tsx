import React, { useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import NextRow from './NextRow';
import FeaturedProject from './talent/FeaturedProject';
import Footer from './Footer';
import SiteNav from './SiteNav';
import { SITE } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import { RYAN_CLASS_LABEL } from '../data/talent/ryan';
import SkillHistory from './talent/SkillHistory';
import { mountNodeZero } from './talent/nodeZero/mount';
import { shell } from './talent/nodeZero/shell';
import '../styles/styles.scss';
import '../styles/components/_skill-history.scss';
import '../styles/components/_node-zero.scss';
import '../styles/components/_node-zero-story.scss';

// One object for good: React rewrites the markup when this changes, which would
// wipe the running scene.
const SCENE = { __html: shell };

const TalentTreePage: React.FC = () => {
  const [chapter, setChapter] = useState(6);
  const [history, setHistory] = useState(false);
  const navigate = useNavigate();
  const level = Number(new URLSearchParams(useLocation().search).get('level') || 16);
  const host = useRef<HTMLDivElement>(null);
  usePageMeta({
    title: 'Skill tree | Ryan DeBoer',
    description: `I could never pick one title, so I built a skill tree and put sixteen years of points where they went. ${RYAN_CLASS_LABEL}, Lv 16.`,
    canonical: `${SITE.portfolioUrl}/talent-tree/`,
    ogType: 'website',
  });

  useLayoutEffect(() => {
    if (host.current) return mountNodeZero(host.current, { level, navigate, onChapterChange: setChapter });
  }, [history, level, navigate]);

  return (
    <article className="talent-page">
      <button type="button" className="skip-link" onClick={() => setHistory(!history)}>
        {history ? 'Explore the skill tree' : 'Read the version history'}
      </button>
      <SiteNav current="tree" />
      {history ? (
        <>
          <SkillHistory />
          <Footer />
        </>
      ) : (
        <>
          <div className="node-zero" ref={host} suppressHydrationWarning dangerouslySetInnerHTML={SCENE} />
          <FeaturedProject chapter={chapter} />
          <NextRow page to="/prototypingPlayground/" title="Open the playground" meta="Prototypes" />
        </>
      )}
    </article>
  );
};

export default TalentTreePage;
