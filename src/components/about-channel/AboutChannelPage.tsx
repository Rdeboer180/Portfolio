import React, { useEffect, useRef } from 'react';
import SiteNav from '../SiteNav';
import Footer from '../Footer';
import { usePageMeta } from '../../hooks/usePageMeta';
import { profileJsonLd } from '../../data/seo';
import { SITE } from '../../data/site';
import { channelMarkup } from './channelMarkup';
import KIT from './channelKit';
import { startChannel } from './channelEngine';
import CareerGrid from './CareerGrid';
import '../../styles/styles.scss';
import './aboutChannel.css';
import '../../styles/components/_about-channel.scss';
import '../../styles/components/_career-grid.scss';
import '../../styles/components/_holo-stock.scss';
import '../../styles/components/_coaster.scss';

// About as a set of drafts: the hero, eight top 10s on the objects they belong
// to, then the career top 10. The objects are driven by channelEngine.js, which
// owns everything inside the host div, so React never re-renders it. The career
// top 10 below it (CareerGrid) is plain React.
const FONTS = 'https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Rajdhani:wght@500;600;700&display=swap';

// The stylesheets read their artwork from these: css-loader would try to bundle a root path.
const ART = Object.fromEntries([
  'baxter-building.webp',
  'book.webp',
  'cart.webp',
  'disc.webp',
  'football.svg',
  'grain.webp',
  'grandville-gremlins.webp',
  'ipod.webp',
  'shield-games.svg',
  'wheel.webp',
].map((file) => [`--art-${file.split('.')[0]}`, `url(/images/about-channel/${file})`])) as React.CSSProperties;

const canonical = `${SITE.portfolioUrl}/about/`;
const title = 'About Ryan DeBoer | Product Design Engineer';
const description = 'Ryan DeBoer is a product design engineer in South Bend, Indiana. Explore his work on design systems at Tire Rack, WheelRack, Figma plugins and PlayDraft.';

// Preserve the engine's notebook and event handlers across hash navigation.
// React rewrites innerHTML if it receives a new object on each router render.
const heroHTML = { __html: channelMarkup };
const listHTML = { __html: '' };

const AboutChannelPage: React.FC = () => {
  const lists = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);

  usePageMeta({
    title, description, canonical,
    ogType: 'profile',
    jsonLd: { ...profileJsonLd(canonical, title), description },
    ogImage: `${SITE.portfolioUrl}/images/hero/ryan-deboer-og-2026.jpg`,
  });

  useEffect(() => {
    if (document.querySelector(`link[href="${FONTS}"]`)) return;
    const fonts = document.createElement('link');
    fonts.rel = 'preconnect';
    fonts.href = 'https://fonts.gstatic.com';
    fonts.crossOrigin = 'anonymous';
    document.head.appendChild(fonts);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = FONTS;
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    const el = host.current;
    const archive = lists.current;
    if (!el || !archive) return undefined;
    // Start from the clean markup every time: a prerendered page, or a second
    // mount, already carries what the engine added.
    el.innerHTML = channelMarkup;
    archive.replaceChildren();
    const stop = startChannel(KIT, archive);
    // A lazy route can mount after the browser has already tried the fragment.
    const target = document.getElementById(window.location.hash.slice(1));
    if (target && window.self !== window.top) window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY);
    return () => { stop(); };
  }, []);

  return (
    <div className="about-channel" style={ART}>
      <SiteNav current="about" />
      <div ref={host} dangerouslySetInnerHTML={heroHTML} />
      <CareerGrid />
      {/* The engine owns the list markup here just as it owns the hero. */}
      <div ref={lists} data-channel-lists="" dangerouslySetInnerHTML={listHTML} />
      <Footer />
    </div>
  );
};

export default AboutChannelPage;
