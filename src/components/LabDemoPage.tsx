// LabDemoPage: the Tire Fitment Prototype inside the site, under the homepage's
// nav and over its footer (Ryan, 1 Nov 2026). The trackpad on /about opens this
// page; the prototype itself stays a static lab page (/lab/fitment-confidence/)
// and runs in a same-origin frame that grows to its full height, so the site
// scrolls as one page. Inside a frame the lab's own dark nav stands down
// (nav.js), and its links leave the frame for the whole window.
// The prototype playground uses the same shell at /prototypingPlayground (12 Nov 2026);
// a hash on the page, such as #simplicity, is handed to the frame.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Footer from './Footer';
import NextRow from './NextRow';
import SiteNav from './SiteNav';
import { NOTES_BY_DATE } from '../data/notes';
import { SITE } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import '../styles/components/_lab-demo.scss';

export const FITMENT_DEMO_PATH = '/demo/tire-fitment';
export const PLAYGROUND_DEMO_PATH = '/prototypingPlayground';

type Demo = { path: string; src: string; title: string; description: string };
const DEMOS: Record<'fitment' | 'playground', Demo> = {
  fitment: {
    path: FITMENT_DEMO_PATH,
    src: '/lab/fitment-confidence/',
    title: 'Tire Fitment Prototype',
    description: 'Pick a vehicle and the page narrows to the sizes that fit, confirms the match on the sidewall, and says so when a tire isn’t made for your car.',
  },
  playground: {
    path: PLAYGROUND_DEMO_PATH,
    src: '/lab/playground/',
    // rebuilt 28 Nov 2026 as short notes on what Ryan is exploring, each with something to play with
    title: 'Playground',
    description: 'Short notes on what I’m exploring, from Paper and Inflight to my own agents, each with something to play with: a binder of case-study cards, a PlayDraft draft room, a sidewall decoder and more.',
  },
};

const LabDemoPage: React.FC<{ demo?: keyof typeof DEMOS }> = ({ demo = 'fitment' }) => {
  const D = DEMOS[demo];
  // the frame opens at the page's own hash, so /prototypingPlayground/#simplicity opens that tab
  const [src] = useState(() => D.src + (typeof window !== 'undefined' ? window.location.hash : ''));
  usePageMeta({
    title: `${D.title} | Ryan DeBoer`,
    description: D.description,
    canonical: `${SITE.portfolioUrl}${D.path}/`,
    ogImage: `${SITE.portfolioUrl}/images/hero/ryan-deboer-og-2026.jpg`,
    ogType: 'website',
  });
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1600);

  // the frame takes the prototype's height whenever its page changes size
  const observer = useRef<ResizeObserver | null>(null);
  const onLoad = useCallback(() => {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    // the body's own height, not the document's scrollHeight: that never drops below the
    // frame's current height, so a page that gets shorter (the playground's study tab) would keep a gap
    const fit = () => setHeight(Math.ceil(doc.body.getBoundingClientRect().height));
    fit();
    observer.current?.disconnect();
    observer.current = new ResizeObserver(fit);
    observer.current.observe(doc.body);
    // and after any click inside, in case a tab switch lands between resize notifications
    doc.addEventListener('click', () => { window.setTimeout(fit, 60); window.setTimeout(fit, 400); });
    // a link that leaves the prototype opens in the window, not the frame
    doc.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
      if (!a.getAttribute('href')!.startsWith('#') && !a.target) a.target = '_top';
    });
    // the frame is as tall as its page and never scrolls itself, so a hash that names a
    // snippet (a case study's link to /prototypingPlayground/#motion) scrolls the window to it
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id ? doc.getElementById(id) : null;
    if (target && frame.current) {
      const toTarget = () => {
        const top = frame.current!.getBoundingClientRect().top + target.getBoundingClientRect().top;
        const navHeight = document.querySelector('.hero__nav')?.getBoundingClientRect().height ?? 84;
        window.scrollTo({ top: Math.max(0, window.scrollY + top - navHeight - 24) });
      };
      toTarget();
      // again once images above it have set their heights
      window.setTimeout(toTarget, 500);
    }
  }, []);
  useEffect(() => () => observer.current?.disconnect(), []);

  return (
    <div className="lab-demo">
      <SiteNav current={demo === 'playground' ? 'playground' : null} />
      <h1 className="sr-only">{D.title}</h1>
      <iframe
        ref={frame}
        className="lab-demo__frame"
        src={src}
        title={D.title}
        onLoad={onLoad}
        style={{ height }}
      />
      {demo === 'playground'
        ? <NextRow page to="/notes/" title="Read Sunday notes" meta={`${NOTES_BY_DATE.length} notes`} />
        : <NextRow page to="/prototypingPlayground/" title="Open the playground" meta="Prototypes" />}
      <Footer />
    </div>
  );
};

export default LabDemoPage;
