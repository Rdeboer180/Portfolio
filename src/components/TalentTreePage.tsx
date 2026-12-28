import React, { useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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
  const [history, setHistory] = useState(false);
  const navigate = useNavigate();
  // The story starts at Level 1. A link from the résumé or a study asks for
  // ?level=16, so the numbers it is checked against are today's.
  const today = new URLSearchParams(useLocation().search).get('level') === '16';
  const host = useRef<HTMLDivElement>(null);
  usePageMeta({
    title: 'Skill tree | Ryan DeBoer',
    description: `I could never pick one title, so I built a skill tree and put sixteen years of points where they went. ${RYAN_CLASS_LABEL}, Lv 16.`,
    canonical: `${SITE.portfolioUrl}/talent-tree/`,
    ogType: 'website',
  });

  useLayoutEffect(() => {
    if (host.current) return mountNodeZero(host.current, { today });
  }, [history, today]);

  // The scene's links out go through the router.
  const follow = (event: React.MouseEvent) => {
    const link = (event.target as Element).closest<HTMLElement>('a[data-route]');
    if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(link.dataset.route!);
  };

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
          <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&display=swap" />
          {/* The interactive scene owns its subtree after hydration. */}
          <div className="node-zero" ref={host} onClick={follow} suppressHydrationWarning dangerouslySetInnerHTML={SCENE} />
        </>
      )}
    </article>
  );
};

export default TalentTreePage;
