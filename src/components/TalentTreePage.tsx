import React, { useLayoutEffect, useRef, useState } from 'react';
import Footer from './Footer';
import SiteNav from './SiteNav';
import { SITE } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import { RYAN_CLASS_LABEL } from '../data/talent/ryan';
import SkillHistory from './talent/SkillHistory';
import { mountTree } from './talent/treeFirst';
import { treeShell } from './talent/treeShell';
import '../styles/styles.scss';
import '../styles/components/_skill-history.scss';
import '../styles/components/_tree-first.scss';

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
    if (host.current) return mountTree(host.current);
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
          {/* The saved tree is already populated. Its geometry is remeasured before paint. */}
          <div className="tree-first" ref={host} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: treeShell }} />
        </>
      )}
    </article>
  );
};

export default TalentTreePage;
