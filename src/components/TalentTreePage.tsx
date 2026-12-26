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

// One object for good: React rewrites the markup when this changes, and a theme
// switch would then wipe the running scene.
const SCENE = { __html: shell };

// Light or dark is the browser's call until the switch in the header is pressed;
// from then on the visitor's pick holds while they are on the page. Null until
// the browser has been asked, so the saved page hydrates the same for everyone.
function useNight(): [boolean | null, () => void] {
  const [night, setNight] = useState<boolean | null>(null);
  const picked = useRef(false);
  useLayoutEffect(() => {
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    const follow = () => { if (!picked.current) setNight(dark.matches); };
    follow();
    dark.addEventListener('change', follow);
    return () => dark.removeEventListener('change', follow);
  }, []);
  return [night, () => { picked.current = true; setNight(!night); }];
}

const TalentTreePage: React.FC = () => {
  const [history, setHistory] = useState(false);
  const [night, switchTheme] = useNight();
  const page = useRef<HTMLElement>(null);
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

  // The scene is not React's, and the script in its markup sets the same two
  // classes before the first paint, so they are set by hand here. The version
  // history is drawn on Paper and stays light.
  useLayoutEffect(() => {
    if (night === null) return;
    page.current?.classList.toggle('talent-page--night', night && !history);
    host.current?.querySelector('#stage')?.classList.toggle('night', night);
  }, [night, history]);

  const theme = (
    <button
      type="button"
      className="hero__nav-theme"
      aria-label={night === null ? 'Switch between light and dark' : `Switch to ${night ? 'light' : 'dark'} mode`}
      onClick={switchTheme}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <g className="hero__nav-sun"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></g>
        <path className="hero__nav-moon" d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2z" />
      </svg>
    </button>
  );

  return (
    <article className="talent-page" ref={page}>
      <button type="button" className="skip-link" onClick={() => setHistory(!history)}>
        {history ? 'Explore the skill tree' : 'Read the version history'}
      </button>
      <SiteNav extra={history ? undefined : theme} />
      {history ? (
        <>
          <SkillHistory />
          <Footer />
        </>
      ) : (
        <>
          <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&display=swap" />
          {/* The interactive scene owns its subtree after hydration. */}
          <div className="node-zero" ref={host} suppressHydrationWarning dangerouslySetInnerHTML={SCENE} />
        </>
      )}
    </article>
  );
};

export default TalentTreePage;
