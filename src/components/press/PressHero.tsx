// The lede and the foil pack. The pack's motion lives in packMotion.ts; this
// renders the frame's markup once and hands it over.
import { IntroVideoLink } from '../AboutIntroVideo';
import React, { useEffect, useRef } from 'react';
import { EMAIL_HREF } from '../../data/site';
import { mountPack } from './packMotion';

/** The segmented control's names for the three cards, in deck order. */
const PACK_CARDS = ['Product design', 'Systems', 'Code'];

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
);

const PressHero: React.FC = () => {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => (root.current ? mountPack(root.current) : undefined), []);
  return (
    <div className="newPack" ref={root}>
      <div className="proofmain">
        <section className="lede" aria-labelledby="press-title">
          {/* name and role sit inside the H1 for search, styled as the eyebrow */}
          <h1 id="press-title"><span className="meta">Ryan DeBoer <span aria-hidden="true">&nbsp;/&nbsp;</span> Product Design Engineer</span>{' '}<span>Passionate Designer</span>{' '}Curious Builder</h1>
          <p>I design products and the systems behind them. I’ve been shipping front-end code at Tire Rack for 12 years.</p>
          <p>I’m looking for a team where I can set design direction and stay hands-on from the first sketch through the last pull request.</p>
          <p>The tools will change. <strong>Giving a damn doesn’t.</strong></p>
          {/* v2's hero CTA (concept 01): the orange button for the work, the outlined video, then the status */}
          <p className="hero-intro__links hero-intro__links--buttons">
            <a href="#projects" className="hero-intro__links-work">See the work <span aria-hidden="true">↓</span></a>
            <IntroVideoLink className="hero-intro__links-video" deepLink={false}>Watch how I work</IntroVideoLink>
          </p>
          <p className="pressByline">
            <a href={EMAIL_HREF} className="pressByline__status"><span className="pressByline__dot" aria-hidden="true" />Open to new work</a>
            <span>Remote US, Eastern Time</span>
          </p>
        </section>
        {/* The bench (≤1000px): the whole pack inside the site's selection frame, then the row that
            opens it and, once open, picks the card in front. Above 1000px it's display:contents, so
            the stage sits in the grid as it always has and the frame, row and links stay hidden. */}
        <div className="packBench" id="packBench">
          <section className="packstage" id="stage" aria-label="Foil card pack">
            <div className="packroom" id="room" />
            <div className="packwrap" id="pack" role="button" tabIndex={0} aria-label="Open Ryan DeBoer’s foil pack. 16 years in design. Three cards inside.">
              <div className="skin" id="skin">
                <div className="fx holo" id="holo" />
                <div className="fx glare" id="glare" />
                <div className="fx sparkle" id="spark" />
              </div>
              <div className="seal" id="seal" />
              <div className="lip" id="lip" />
              <div className="fold left" id="leftFold"><div className="foilFace" /><div className="foilBack" /></div>
              <div className="fold right" id="rightFold"><div className="foilFace" /><div className="foilBack" /></div>
              <div className="ripLight" />
            </div>
            <div className="cards" id="cards">
              <div className="dcard" role="button" tabIndex={-1}>
                <div className="in">
                  <div className="row"><span>Card 01</span><span className="tenure">16 years</span><b>RD</b></div>
                  <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 50 40 24l6 6-26 26H14z" /><path d="m40 24 6-6 6 6-6 6" /><circle cx="22" cy="18" r="7" /></svg>
                  <div><strong>Product design</strong><p>I design products and websites that help customers find the right fit, from search to checkout.</p></div>
                  <div className="studySlot" />
                  <i className="scan" />
                </div>
              </div>
              <div className="dcard" role="button" tabIndex={-1}>
                <div className="in">
                  <div className="row"><span>Card 02</span><b>RD</b></div>
                  <svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="20" height="20" rx="3" /><rect x="36" y="8" width="20" height="20" rx="3" /><rect x="8" y="36" width="20" height="20" rx="3" /><rect x="36" y="36" width="20" height="20" rx="10" /></svg>
                  <div><strong>Systems</strong><p>I matched retail components to the code in AEM and built one wholesale library for ten partners.</p></div>
                  <div className="studySlot" />
                  <i className="scan" />
                </div>
              </div>
              <div className="dcard" role="button" tabIndex={-1}>
                <div className="in">
                  <div className="row"><span>Card 03</span><span className="tenure">12+ years</span><b>RD</b></div>
                  <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 18 8 32l14 14M42 18l14 14-14 14M36 12 28 52" /></svg>
                  <div><strong>Code</strong><p>I write HTML, CSS and AEM components at Tire Rack and ship my own pull requests.</p></div>
                  <div className="studySlot" />
                  <i className="scan" />
                </div>
              </div>
            </div>
            <div className="caption">
              <em>Three sides of my work</em>
              <svg viewBox="0 0 60 30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 24c18 4 36 0 48-18M42 6h9v9" /></svg>
              <div id="cardStudies" role="group" aria-label="Related case studies" aria-live="polite" hidden />
            </div>
          </section>
          <div className="benchFrame">
            <b aria-hidden="true" /><b aria-hidden="true" /><b aria-hidden="true" /><b aria-hidden="true" />
            <span className="benchDim">
              <span id="benchDim">pack · 3 cards inside</span>
              <button className="benchReseal" id="resealBtn" type="button" hidden aria-label="Reseal the pack">reseal <span aria-hidden="true">↺</span></button>
            </span>
          </div>
          <div className="benchControls">
            <button className="packOpen" id="openBtn" type="button" aria-expanded="false" aria-controls="cards">
              <span id="openLabel">Open the pack</span><Arrow />
            </button>
            <em className="benchHand" aria-hidden="true">
              <svg viewBox="0 0 60 30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M57 26C41 28 23 24 11 8M20 6h-9v9" /></svg>
              tear it open
            </em>
            <div className="benchTabs" role="tablist" aria-label="Cards in the pack">
              {PACK_CARDS.map((name, i) => (
                <button key={name} role="tab" type="button" aria-selected={i === 0} tabIndex={i === 0 ? 0 : -1} aria-controls="cards">{name}</button>
              ))}
            </div>
          </div>
          <div className="benchStudies" id="benchStudies"><span className="benchNote">Each card opens two case studies</span></div>
        </div>
      </div>
    </div>
  );
};

export default PressHero;
