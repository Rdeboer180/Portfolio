import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { OPEN_TO_SHORT, PROOF, ROLE_LINE } from '../data/site';
import SiteNav from './SiteNav';
import { mountPocketPack } from './pocketPack';
import HeroNotebook from './HeroNotebook';
import type { Paper } from '../utils/pressedPaper';
import '../styles/components/pocketHero.scss';
import '../styles/components/_heroNotebook.scss';

// The sealed pack, torn edges and folds all sample this same texture.
const PACK_ART = '/images/press/hero-pack.webp';
// The phone layout scales the 442px wrapper to at most 204 CSS pixels.
const PHONE_PACK_ART = '/images/press/hero-pack-624.webp';

// The three cards in the pack. pocketPack.js deals them, turns them and presses
// each one's ridges; the finish is _pressed-paper.scss.
const PACK_CARDS: { id: string; paper: Paper; title: string; proof: string; line: string; mark: React.ReactNode }[] = [
  {
    id: 'product',
    paper: 'cool',
    title: 'Product design',
    proof: '16 years',
    line: 'I redesigned Tire Categories so drivers could compare their options side by side.',
    mark: (
      <>
        <path d="M14 50 40 24l6 6-26 26H14z" />
        <path d="m40 24 6-6 6 6-6 6" />
        <circle cx="22" cy="18" r="7" />
      </>
    ),
  },
  {
    id: 'systems',
    paper: 'steel',
    title: 'Systems',
    proof: '200+ tokens',
    line: 'I designed WheelRack’s purchase controls to handle different front and rear wheel sizes.',
    mark: (
      <>
        <rect x="8" y="8" width="20" height="20" rx="3" />
        <rect x="36" y="8" width="20" height="20" rx="3" />
        <rect x="8" y="36" width="20" height="20" rx="3" />
        <rect x="36" y="36" width="20" height="20" rx="10" />
      </>
    ),
  },
  {
    id: 'code',
    paper: 'peach',
    title: 'Code',
    proof: '12+ years',
    line: 'I measured our AEM components from phone to desktop and wrote the Sass to fix layout bugs.',
    mark: <path d="M22 18 8 32l14 14M42 18l14 14-14 14M36 12 28 52" />,
  },
];

function PackCard({ id, paper, title, proof, line, mark }: (typeof PACK_CARDS)[number]) {
  return (
    <div className="dcard" role="button" tabIndex={-1} data-card-slot="" data-press={id} data-paper={paper}>
      <div className={`pressed pressed--${paper}`} data-foil-card="">
        <i className="pressed__ridges" />
        <i className="pressed__lamp" />
        <div className="in">
          <div className="row">
            <svg viewBox="0 0 64 64">{mark}</svg>
            <b>RD</b>
          </div>
          <strong>{title}</strong>
          <span className="tenure">{proof}</span>
          <p>{line}</p>
          <div className="studySlot"></div>
          <i className="scan"></i>
        </div>
        <span className="card-light card-light--pressed" aria-hidden="true" />
      </div>
    </div>
  );
}

const Hero: React.FC = () => {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current || (window as Window & { __PORTFOLIO_PRERENDER__?: boolean }).__PORTFOLIO_PRERENDER__)
      return;
    return mountPocketPack(root.current);
  }, []);
  return (
    <section
      id="intro"
      className="hero pocketHero"
      style={{
        '--hero-desk': 'url(/images/playdraft/heroDesk.svg)',
        '--pack-image': `url(${PACK_ART})`,
        '--phone-pack-image': `url(${PHONE_PACK_ART})`,
      } as React.CSSProperties}
    >
      {/* React hoists these into the prerendered head. Match the .newPack breakpoint
          so the browser requests only the texture it will paint. */}
      <link rel="preload" as="image" href={PHONE_PACK_ART} media="(max-width: 719px)" fetchPriority="high" />
      <link rel="preload" as="image" href={PACK_ART} media="not all and (max-width: 719px)" fetchPriority="high" />
      <SiteNav home />

      <div className="wrap packLayout" ref={root}>
        <div className="pitch">
          <div className="head">
            <div className="tag">{ROLE_LINE}</div>
            <h1>
              <span>Passionate Designer</span>
              <br />
              Curious Builder
            </h1>
            <div className="introText">
              <p>
                I’ve designed for 16 years, 12 of them at Tire Rack. I work directly in the build, put
                agents on the routine work and write the rules a system runs on.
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
                    I took <Link to="/work/playdraft/">PlayDraft</Link> from brand to TestFlight in twelve
                    weeks. Now I’m cutting XP and competitive modes so friends get to the draft sooner.
                  </p>
                  <p aria-hidden="true">
                    On <Link to="/work/wheelrack/">WheelRack</Link>, changing a wheel’s finish could rule
                    out the size a dealer picked. I designed that state once for twelve partners to share.
                  </p>
                  <p aria-hidden="true">
                    Buttons overflowed our <Link to="/work/aem-retail-redesign/">AEM homepage</Link> on
                    phones. I fixed it in Sass, then built an HTML checklist of before and after previews
                    to hand to testing.
                  </p>
                  <p aria-hidden="false">
                    I care as much about the last pull request as I do about the first sketch. The tools will
                    change. <strong>Giving a damn doesn’t.</strong>
                  </p>
                  <p aria-hidden="true">
                    Where do you find your tire size? I built a sketch that lets you point to each number
                    on the sidewall and see what it means. <strong>Pick a number.</strong>
                  </p>
                </div>
              </div>
            </div>
            <ul className="proof">
              {PROOF.map(({ value, label }) => (
                <li key={value}>
                  <b>{value}</b> <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="openTo">{OPEN_TO_SHORT}</p>
          <div className="actions" data-button-row="">
            <a href="#projects" className="btn btn--primary btn--lg">
              See the work ↓
            </a>

            <button type="button" className="secondary" data-button-link="" id="turn">
              Open the pack →
            </button>
          </div>
        </div>
        <div className="visual">
          <HeroNotebook />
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
                {PACK_CARDS.map((card) => <PackCard key={card.id} {...card} />)}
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
            <span>Reseal</span>
          </button>
          <span className="hand cue">Tap the pack to open ↑</span>
        </div>
      </div>
    </section>
  );
};
export default Hero;
