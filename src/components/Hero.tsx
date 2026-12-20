import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { EMAIL_HREF } from '../data/site';
import { useCloseMenuWhenWide } from '../hooks/useCloseMenuWhenWide';
import { mountPocketPack } from './pocketPack';
import { DRAFTS, packOf, ACCENTS } from './about-desk/deskDrafts';
import '../styles/components/pocketHero.scss';

const lists = [
  ['designers', 'Designers'],
  ['games', 'Video games'],
  ['tv', 'TV shows'],
].map(([key, label]) => {
  const draft = DRAFTS[key],
    pack = packOf(draft.pack),
    colors = ACCENTS[pack.accent];
  return {
    label,
    shield: pack.shield,
    style: { '--accent': colors.primary, '--base': colors.secondary } as React.CSSProperties,
    picks: draft.picks.map((p) => p?.title ?? 'On the clock'),
  };
});
const Hero: React.FC = () => {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current || (window as Window & { __PORTFOLIO_PRERENDER__?: boolean }).__PORTFOLIO_PRERENDER__)
      return;
    return mountPocketPack(root.current, lists);
  }, []);
  const [navOpen, setNavOpen] = useState(false);
  useCloseMenuWhenWide(navOpen, setNavOpen);
  // Work scrolls to the binder and asks nothing (canvas N1): a locked card
  // offers its overview first, so the nav no longer raises the password prompt.
  const handleWorkNav = () => setNavOpen(false);
  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNavOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navOpen]);
  return (
    <section
      id="intro"
      className="hero pocketHero"
      style={{ '--pack-image': 'url(/images/playdraft/heroPack.jpg)' } as React.CSSProperties}
    >
      <nav className="hero__nav" aria-label="Primary">
        <div className="hero__nav-logo">Ryan DeBoer</div>
        <div className="hero__nav-links">
          <Link to="/about">About</Link>
          <a href="#projects" onClick={handleWorkNav}>
            Work
          </a>
          <Link to="/notes">Notes</Link>
          <Link to="/resume">Resume</Link>
          <a href={EMAIL_HREF} className="hero__nav-cta btn btn--secondary btn--md">
            Email me
          </a>
          {/* Mobile-only menu toggle — three "layer rows" that morph to an X;
              the open state reads as selected (corner handles + orange), the
              same grammar as the selection-frame cards. */}
          <button
            type="button"
            className={`hero__nav-toggle${navOpen ? ' hero__nav-toggle--open' : ''}`}
            aria-expanded={navOpen}
            aria-controls="hero-nav-menu"
            aria-label={navOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setNavOpen((o) => !o)}
          >
            <span className="hero__nav-toggle-box" aria-hidden="true">
              <span className="hero__nav-toggle-line" />
              <span className="hero__nav-toggle-line" />
              <span className="hero__nav-toggle-line" />
              <span className="hero__nav-toggle-handle hero__nav-toggle-handle--tl" />
              <span className="hero__nav-toggle-handle hero__nav-toggle-handle--tr" />
              <span className="hero__nav-toggle-handle hero__nav-toggle-handle--bl" />
              <span className="hero__nav-toggle-handle hero__nav-toggle-handle--br" />
            </span>
          </button>
        </div>
        {navOpen && (
          <div id="hero-nav-menu" className="hero__nav-menu">
            <Link to="/about" onClick={() => setNavOpen(false)}>
              About
            </Link>
            <a href="#projects" onClick={handleWorkNav}>
              Work
            </a>
            <Link to="/notes" onClick={() => setNavOpen(false)}>
              Notes
            </Link>
            <Link to="/resume" onClick={() => setNavOpen(false)}>
              Resume
            </Link>
            <a href={EMAIL_HREF} className="hero__nav-menu-cta" onClick={() => setNavOpen(false)}>
              Email me
            </a>
          </div>
        )}
      </nav>

      <div className="wrap packLayout" ref={root}>
        <div className="pitch">
          <div className="head">
            <div className="tag">Ryan DeBoer / Product Design Engineer</div>
            <h1>
              <span>Passionate Designer</span>
              <br />
              Curious Builder
            </h1>
            <div className="introText">
              <p>
                I’m a product designer and a systems thinker at heart. For 12 years at Tire Rack, I’ve
                designed and built tools that help people choose tires.
              </p>
              <div className="story">
                <span className="pulse" aria-hidden="true"></span>
                <span className="wash" aria-hidden="true">
                  <i></i>
                  <i></i>
                  <i></i>
                </span>
                <div style={{ display: 'grid' }} aria-live="polite" aria-atomic="true">
                  <p aria-hidden="true">
                    At Tire Rack, I questioned whether drivers needed 90 icons. We landed on 32 to help people
                    compare tires.
                  </p>
                  <p aria-hidden="true">
                    I designed WheelRack’s dealer flow and worked with a React developer on 50+ Storybook
                    components that ten partners could share.
                  </p>
                  <p aria-hidden="true">
                    I built PlayDraft with agents and shipped it on iPhone. In v2, I cut the store and put
                    “Create a draft” first.
                  </p>
                  <p aria-hidden="false">
                    I care as much about the last pull request as I do about the first sketch. The tools will
                    change. <strong>Giving a damn doesn’t.</strong>
                  </p>
                  <p aria-hidden="true">
                    I designed and shipped{' '}
                    <Link to="/work/playdraft/" aria-label="Read the PlayDraft case study">
                      PlayDraft
                    </Link>{' '}
                    on iPhone. My first release put competitions ahead of playing with friends. In v2, I cut
                    the rooms and put “Create a draft” first.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="actions">
            <button className="btn btn--primary btn--lg" id="turn">
              Open the pack →
            </button>

            <a href="#projects" className="secondary">
              See the work ↓
            </a>
          </div>
        </div>
        <div className="visual">
          <div className="phoneProof" role="group" aria-label="PlayDraft">
            <button
              id="tryDraft"
              aria-expanded="false"
              aria-controls="favorites"
              aria-label="Explore Ryan’s Top 10 lists"
              title="My Top 10s"
            >
              <span className="miniDash" aria-hidden="true">
                <span className="crop">
                  <img src="/images/playdraft/home-released.png" alt="" />
                </span>
                <span className="pdStack">
                  <span className="pdTitle">My top 10s</span>
                  <span className="pdSub">Pick a pack to see my list.</span>
                  <span className="tileGrid">
                    {lists.map(({ label, shield, picks, style }, i) => (
                      <span key={label} className="tile" data-go={i} style={style}>
                        <img src={shield} alt="" />
                        <b>{label}</b>
                        <em>Top 10</em>
                        <span className="tileRead">{picks[0]}</span>
                      </span>
                    ))}
                  </span>
                  <span className="pdYellow" data-go="0">
                    View designers
                  </span>
                </span>
                <span className="crop">
                  <img src="/images/playdraft/home-released.png" alt="" />
                </span>
              </span>
            </button>
            <section id="favorites" aria-label="Ryan’s Top 10s" hidden>
              <div id="appLogo">
                <img src="/images/playdraft/home-v2.png" alt="PlayDraft" />
              </div>
              <div id="allLists">
                <small>My top 10s</small>
                <strong>Recent drafts</strong>
                {lists.map(({ label, shield, picks, style }, i) => (
                  <button key={label} style={style} data-list={i} aria-label={'Top 10 ' + label}>
                    <img src={shield} alt="" />
                    <span>
                      {label}
                      <em>{picks[0]} · #1</em>
                    </span>
                    <span aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
              <div id="ranking" hidden>
                <small>My top 10</small>
                <strong id="rankTitle" aria-live="polite"></strong>
                <ol></ol>
              </div>
              <div className="returnRow">
                <button id="listsBack" hidden>
                  ← Lists
                </button>
                <button id="endDraft">Back to pack</button>
              </div>
            </section>
          </div>
          <div className="newPack">
            <section className="packstage" id="stage" aria-label="Foil card pack">
              <div className="packroom" id="room"></div>
              <div
                className="packwrap"
                id="pack"
                role="button"
                tabIndex={0}
                aria-label="Open Ryan DeBoer’s foil pack. 16 years in design. Three cards inside."
              >
                <div className="skin" id="skin">
                  <div className="fx holo" id="holo"></div>
                  <div className="fx glare" id="glare"></div>
                  <div className="fx sparkle" id="spark"></div>
                </div>
                <div className="seal" id="seal"></div>
                <div className="lip" id="lip"></div>
                <div className="fold left" id="leftFold">
                  <div className="foilFace"></div>
                  <div className="foilBack"></div>
                </div>
                <div className="fold right" id="rightFold">
                  <div className="foilFace"></div>
                  <div className="foilBack"></div>
                </div>
                <div className="ripLight"></div>
              </div>
              <div className="cards" id="cards">
                <div className="dcard" role="button" tabIndex={-1}>
                  <div className="in">
                    <div className="row">
                      <span>Card 01</span>
                      <span className="tenure">16 years</span>
                      <b>RD</b>
                    </div>
                    <svg viewBox="0 0 64 64">
                      <path d="M14 50 40 24l6 6-26 26H14z" />
                      <path d="m40 24 6-6 6 6-6 6" />
                      <circle cx="22" cy="18" r="7" />
                    </svg>
                    <div>
                      <strong>Product design</strong>
                      <p>
                        I design products and websites that help customers find the right fit, from search to
                        checkout.
                      </p>
                    </div>
                    <div className="studySlot"></div>
                    <i className="scan"></i>
                  </div>
                </div>
                <div className="dcard" role="button" tabIndex={-1}>
                  <div className="in">
                    <div className="row">
                      <span>Card 02</span>
                      <b>RD</b>
                    </div>
                    <svg viewBox="0 0 64 64">
                      <rect x="8" y="8" width="20" height="20" rx="3" />
                      <rect x="36" y="8" width="20" height="20" rx="3" />
                      <rect x="8" y="36" width="20" height="20" rx="3" />
                      <rect x="36" y="36" width="20" height="20" rx="10" />
                    </svg>
                    <div>
                      <strong>Systems</strong>
                      <p>
                        I matched retail components to the code in AEM and built one wholesale library for ten
                        partners.
                      </p>
                    </div>
                    <div className="studySlot"></div>
                    <i className="scan"></i>
                  </div>
                </div>
                <div className="dcard" role="button" tabIndex={-1}>
                  <div className="in">
                    <div className="row">
                      <span>Card 03</span>
                      <span className="tenure">12+ years</span>
                      <b>RD</b>
                    </div>
                    <svg viewBox="0 0 64 64">
                      <path d="M22 18 8 32l14 14M42 18l14 14-14 14M36 12 28 52" />
                    </svg>
                    <div>
                      <strong>Code</strong>
                      <p>I write HTML, CSS and AEM components at Tire Rack and ship my own pull requests.</p>
                    </div>
                    <div className="studySlot"></div>
                    <i className="scan"></i>
                  </div>
                </div>
              </div>

              <div className="caption">
                <em>Three sides of my work</em>
                <svg
                  viewBox="0 0 60 30"
                  fill="none"
                  stroke="var(--rd-steel-dark)"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M3 24c18 4 36 0 48-18M42 6h9v9" />
                </svg>
                <div
                  id="cardStudies"
                  role="group"
                  aria-label="Related case studies"
                  aria-live="polite"
                  hidden
                ></div>
              </div>
            </section>
          </div>
          <button className="packReset" id="openBtn" hidden>
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 11a9 9 0 1 1 3 8M3 4v7h7" />
            </svg>
            Reseal
          </button>
          <span className="hand cue">Tap the pack to open ↑</span>
        </div>
      </div>
    </section>
  );
};
export default Hero;
