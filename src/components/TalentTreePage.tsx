import React, { useLayoutEffect, useRef, useState } from 'react';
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

const TalentTreePage: React.FC = () => {
  const [history, setHistory] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  usePageMeta({
    title: 'Skill tree | Ryan DeBoer',
    description: `I could never pick one title, so I built a skill tree and put sixteen years of points where they went. ${RYAN_CLASS_LABEL}, Lv 16.`,
    canonical: `${SITE.portfolioUrl}/talent-tree/`,
    ogType: 'website',
  });

  useLayoutEffect(() => {
    if (host.current) return mountNodeZero(host.current);
  }, [history]);

  return (
    <article>
      <button type="button" className="skip-link" onClick={() => setHistory(!history)}>
        {history ? 'Explore the skill tree' : 'Read the version history'}
      </button>
      {history ? (
        <>
          <SiteNav />
          <SkillHistory />
          <Footer />
        </>
      ) : (
        <>
          <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&display=swap" />
          {/* The interactive scene owns its subtree after hydration. */}
          <div className="node-zero" ref={host} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: shell }} />
        </>
      )}
    </article>
  );
};

export default TalentTreePage;
