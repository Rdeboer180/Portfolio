import React from 'react';
import { Link } from 'react-router-dom';

export default function HeroNotebook() {
  return (
    <div className="sheet">
      <div className="paper"></div>
      <svg aria-hidden="true" className="binding" viewBox="0 0 248 54">
        <defs>
          <linearGradient id="wire" x1="0" x2=".12" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--s)" />
            <stop offset="5%" stopColor="var(--p)" />
            <stop offset="9%" stopColor="var(--l)" />
            <stop offset="21%" stopColor="var(--k)" />
            <stop offset="33%" stopColor="var(--s)" />
            <stop offset="39%" stopColor="var(--p)" />
            <stop offset="46%" stopColor="var(--l)" />
            <stop offset="56%" stopColor="var(--s)" />
            <stop offset="69%" stopColor="var(--k)" />
            <stop offset="83%" stopColor="var(--s)" />
            <stop offset="91%" stopColor="var(--c)" />
            <stop offset="100%" stopColor="var(--k)" />
          </linearGradient>
          <linearGradient id="hole" x2=".1" y2="1">
            <stop stopColor="var(--k)" />
            <stop offset=".65" stopColor="var(--k)" />
            <stop offset="1" stopColor="var(--s)" />
          </linearGradient>
          <filter id="fuzz" x="-100%" y="-50%" width="350%" height="220%">
            <feGaussianBlur stdDeviation="1.4"></feGaussianBlur>
          </filter>
          <radialGradient id="flash">
            <stop stopColor="var(--rd-paper)" />
            <stop offset="1" stopColor="var(--rd-paper)" stopOpacity="0" />
          </radialGradient>
          <g id="glint" className="shine">
            <circle r="8" fill="url(#flash)" />
            <path d="M-8 1L-1 -.5L-1 -7L.8 -.7L8 -1L1 .5L1 7L-.8 .6Z" fill="var(--rd-paper)" />
          </g>
          <path id="spring" d="M-2 19C-2.7 14 -1.3 6 2.3 6C7.2 6 6.2 24 1 30" />
          <g id="loop" strokeLinecap="round" fill="none">
            <path
              d="M1 21Q16 11 8 27L1 31"
              stroke="var(--k)"
              strokeWidth="3"
              opacity=".38"
              filter="url(#fuzz)"
            />
            <use href="#spring" stroke="var(--k)" strokeWidth="3.45" />
            <use href="#spring" stroke="url(#wire)" strokeWidth="2.82" />
            <path
              d="M-2.7 17Q-2 6 2 5.5M2.4 6Q7 8 3.6 22L.6 29"
              stroke="var(--rd-paper)"
              strokeOpacity=".72"
              strokeWidth=".66"
            />
            <path d="M3.7 13l-.1 2.8" stroke="var(--rd-paper)" strokeWidth="1.2" />
          </g>
        </defs>
        <g transform="translate(14 0) skewX(6)">
          <rect x="-6" y="27" width="13" height="7" rx="2" fill="var(--rd-paper)" />
          <rect x="-6" y="26.3" width="13" height="6.9" rx="2" fill="url(#hole)" />
          <use href="#loop" x="-3.6" />
          <use href="#loop" x="2.2" />
        </g>
        <g transform="translate(34 0) skewX(4.85)">
          <rect x="-6" y="27" width="13" height="7" rx="2" fill="var(--rd-paper)" />
          <rect x="-6" y="26.3" width="13" height="6.9" rx="2" fill="url(#hole)" />
          <use href="#loop" x="-3.6" />
          <use href="#loop" x="2.2" />
        </g>
        <g transform="translate(54 0) skewX(3.7)">
          <rect x="-6" y="27" width="13" height="7" rx="2" fill="var(--rd-paper)" />
          <rect x="-6" y="26.3" width="13" height="6.9" rx="2" fill="url(#hole)" />
          <use href="#loop" x="-3.6" />
          <use href="#loop" x="2.2" />
        </g>
        <g transform="translate(74 0) skewX(2.5500000000000003)">
          <rect x="-6" y="27" width="13" height="7" rx="2" fill="var(--rd-paper)" />
          <rect x="-6" y="26.3" width="13" height="6.9" rx="2" fill="url(#hole)" />
          <use href="#loop" x="-3.6" />
          <use href="#loop" x="2.2" />
          <use href="#glint" transform="translate(-1 6) scale(.85)" />
        </g>
        <g transform="translate(94 0) skewX(1.4000000000000004)">
          <rect x="-6" y="27" width="13" height="7" rx="2" fill="var(--rd-paper)" />
          <rect x="-6" y="26.3" width="13" height="6.9" rx="2" fill="url(#hole)" />
          <use href="#loop" x="-3.6" />
          <use href="#loop" x="2.2" />
        </g>
        <g transform="translate(114 0) skewX(0.25)">
          <rect x="-6" y="27" width="13" height="7" rx="2" fill="var(--rd-paper)" />
          <rect x="-6" y="26.3" width="13" height="6.9" rx="2" fill="url(#hole)" />
          <use href="#loop" x="-3.6" />
          <use href="#loop" x="2.2" />
        </g>
        <g transform="translate(134 0) skewX(-0.8999999999999995)">
          <rect x="-6" y="27" width="13" height="7" rx="2" fill="var(--rd-paper)" />
          <rect x="-6" y="26.3" width="13" height="6.9" rx="2" fill="url(#hole)" />
          <use href="#loop" x="-3.6" />
          <use href="#loop" x="2.2" />
        </g>
        <g transform="translate(154 0) skewX(-2.049999999999999)">
          <rect x="-6" y="27" width="13" height="7" rx="2" fill="var(--rd-paper)" />
          <rect x="-6" y="26.3" width="13" height="6.9" rx="2" fill="url(#hole)" />
          <use href="#loop" x="-3.6" />
          <use href="#loop" x="2.2" />
        </g>
        <g transform="translate(174 0) skewX(-3.1999999999999993)">
          <rect x="-6" y="27" width="13" height="7" rx="2" fill="var(--rd-paper)" />
          <rect x="-6" y="26.3" width="13" height="6.9" rx="2" fill="url(#hole)" />
          <use href="#loop" x="-3.6" />
          <use href="#loop" x="2.2" />
          <use href="#glint" transform="translate(6.5 15) scale(1.32)" />
        </g>
        <g transform="translate(194 0) skewX(-4.35)">
          <rect x="-6" y="27" width="13" height="7" rx="2" fill="var(--rd-paper)" />
          <rect x="-6" y="26.3" width="13" height="6.9" rx="2" fill="url(#hole)" />
          <use href="#loop" x="-3.6" />
          <use href="#loop" x="2.2" />
        </g>
        <g transform="translate(214 0) skewX(-5.5)">
          <rect x="-6" y="27" width="13" height="7" rx="2" fill="var(--rd-paper)" />
          <rect x="-6" y="26.3" width="13" height="6.9" rx="2" fill="url(#hole)" />
          <use href="#loop" x="-3.6" />
          <use href="#loop" x="2.2" />
        </g>
        <g transform="translate(234 0) skewX(-6.649999999999999)">
          <rect x="-6" y="27" width="13" height="7" rx="2" fill="var(--rd-paper)" />
          <rect x="-6" y="26.3" width="13" height="6.9" rx="2" fill="url(#hole)" />
          <use href="#loop" x="-3.6" />
          <use href="#loop" x="2.2" />
        </g>
      </svg>
      <button
        type="button"
        id="lift"
        aria-controls="heroSketch"
        aria-expanded="false"
        aria-label="Open my playground notebook"
      >
        <span className="note">
          What if you could
          <br />
          point to your size?
          <svg className="tire" viewBox="0 0 164 164">
            <g transform="translate(78 82) rotate(-18)">
              <ellipse rx="68" ry="65" />
              <ellipse rx="66" ry="66" strokeWidth=".9" transform="rotate(9)" />
              <ellipse rx="44" ry="42" />
              <ellipse rx="39" ry="38" />
              <circle r="9" />
              <path transform="rotate(0)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
              <path transform="rotate(36)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
              <path transform="rotate(72)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
              <path transform="rotate(108)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
              <path transform="rotate(144)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
              <path transform="rotate(180)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
              <path transform="rotate(216)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
              <path transform="rotate(252)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
              <path transform="rotate(288)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
              <path transform="rotate(324)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
              <path id="arc" d="M-50 1A50 48 0 0 1 50 1" stroke="none" />
              <text>
                <textPath href="#arc" startOffset="40%">
                  225 / 65 R17
                </textPath>
              </text>
            </g>
            <path className="accent" d="M149 73Q164 37 115 25L127 22M115 25L123 33M21 143Q51 151 116 148" />
          </svg>
          <svg className="field" viewBox="0 0 160 49">
            <path d="M5 6L150 4L152 39L5 42Z" strokeWidth="1" />
            <text x="27" y="28">
              225 / 65 R17
            </text>
            <path d="M21 33Q27 37 39 33M120 22h20l-8 -6M140 22L132 29" className="accent" />
          </svg>
        </span>
        <span className="go">My playground ↗</span>
      </button>
      <section id="heroSketch" aria-label="Try the sketch" aria-hidden="true">
        <header>
          <button id="back" tabIndex={-1}>
            Close ×
          </button>
          <button id="heroPrev" aria-label="Previous page" tabIndex={-1}>
            ← Back
          </button>
          <span id="counter">01 / 03</span>
        </header>
        <div className="leaf" data-page="0">
          <h2>Read the sidewall</h2>
          <div className="draw">
            <svg className="tire" viewBox="0 0 164 164">
              <g transform="translate(78 82) rotate(-18)">
                <ellipse rx="68" ry="65" />
                <ellipse rx="66" ry="66" strokeWidth=".9" transform="rotate(9)" />
                <ellipse rx="44" ry="42" />
                <ellipse rx="39" ry="38" />
                <circle r="9" />
                <path transform="rotate(0)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
                <path transform="rotate(36)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
                <path transform="rotate(72)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
                <path transform="rotate(108)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
                <path transform="rotate(144)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
                <path transform="rotate(180)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
                <path transform="rotate(216)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
                <path transform="rotate(252)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
                <path transform="rotate(288)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
                <path transform="rotate(324)" d="M-3 -10L-7 -34L7 -35L3 -10Z" strokeWidth="1.1" />
                <path id="arc2" d="M-50 1A50 48 0 0 1 50 1" stroke="none" />
                <path className="pencilArc" d="M-47 1A47 45 0 0 1 47 1" />
                <text>
                  <textPath href="#arc2" startOffset="23%">
                    <tspan>225</tspan> / <tspan>65</tspan> <tspan>R17</tspan>
                  </textPath>
                </text>
              </g>
              <path className="accent" d="M149 73Q164 37 115 25L127 22M115 25L123 33M21 143Q51 151 116 148" />
            </svg>
          </div>
          <div className="segmented" role="group" aria-label="Tire size">
            <button data-pick="0" aria-pressed="true" tabIndex={-1}>
              225
            </button>
            <button data-pick="1" aria-pressed="false" tabIndex={-1}>
              65
            </button>
            <button data-pick="2" aria-pressed="false" tabIndex={-1}>
              R17
            </button>
          </div>
          <output aria-live="polite"></output>
          <Link
            target="_blank"
            rel="noopener"
            className="text-link"
            to="/prototypingPlayground/#sidewall"
            tabIndex={-1}
          >
            Playground ↗
          </Link>
        </div>
        <div className="leaf" data-page="1" hidden>
          <h2>Will my wheels still fit?</h2>
          <div className="draw">
            <svg className="wheel" viewBox="0 0 212 126">
              <defs>
                <linearGradient id="rim" x2=".8" y2="1">
                  <stop stopColor="var(--p)" />
                  <stop offset=".24" stopColor="var(--s)" />
                  <stop offset=".51" stopColor="var(--l)" />
                  <stop offset="1" stopColor="var(--k)" />
                </linearGradient>
                <linearGradient id="metal" x2=".3" y2="1">
                  <stop stopColor="var(--p)" stopOpacity=".7" />
                  <stop offset=".44" stopColor="var(--p)" stopOpacity=".02" />
                  <stop offset="1" stopColor="var(--k)" stopOpacity=".25" />
                </linearGradient>
              </defs>
              <circle cx="106" cy="63" r="57" fill="var(--k)" stroke="url(#rim)" strokeWidth="4" />
              <g id="finish">
                <g id="spokes">
                  <circle cx="106" cy="63" r="49" fill="none" stroke="currentColor" strokeWidth="7" />
                  <g transform="rotate(0 106 63)">
                    <path d="M103 57L97 15H115L109 57Z" fill="currentColor" />
                    <path
                      d="M103 57L97 15H115L109 57Z"
                      fill="url(#metal)"
                      stroke="url(#rim)"
                      strokeWidth=".65"
                    />
                  </g>
                  <g transform="rotate(36 106 63)">
                    <path d="M103 57L97 15H115L109 57Z" fill="currentColor" />
                    <path
                      d="M103 57L97 15H115L109 57Z"
                      fill="url(#metal)"
                      stroke="url(#rim)"
                      strokeWidth=".65"
                    />
                  </g>
                  <g transform="rotate(72 106 63)">
                    <path d="M103 57L97 15H115L109 57Z" fill="currentColor" />
                    <path
                      d="M103 57L97 15H115L109 57Z"
                      fill="url(#metal)"
                      stroke="url(#rim)"
                      strokeWidth=".65"
                    />
                  </g>
                  <g transform="rotate(108 106 63)">
                    <path d="M103 57L97 15H115L109 57Z" fill="currentColor" />
                    <path
                      d="M103 57L97 15H115L109 57Z"
                      fill="url(#metal)"
                      stroke="url(#rim)"
                      strokeWidth=".65"
                    />
                  </g>
                  <g transform="rotate(144 106 63)">
                    <path d="M103 57L97 15H115L109 57Z" fill="currentColor" />
                    <path
                      d="M103 57L97 15H115L109 57Z"
                      fill="url(#metal)"
                      stroke="url(#rim)"
                      strokeWidth=".65"
                    />
                  </g>
                  <g transform="rotate(180 106 63)">
                    <path d="M103 57L97 15H115L109 57Z" fill="currentColor" />
                    <path
                      d="M103 57L97 15H115L109 57Z"
                      fill="url(#metal)"
                      stroke="url(#rim)"
                      strokeWidth=".65"
                    />
                  </g>
                  <g transform="rotate(216 106 63)">
                    <path d="M103 57L97 15H115L109 57Z" fill="currentColor" />
                    <path
                      d="M103 57L97 15H115L109 57Z"
                      fill="url(#metal)"
                      stroke="url(#rim)"
                      strokeWidth=".65"
                    />
                  </g>
                  <g transform="rotate(252 106 63)">
                    <path d="M103 57L97 15H115L109 57Z" fill="currentColor" />
                    <path
                      d="M103 57L97 15H115L109 57Z"
                      fill="url(#metal)"
                      stroke="url(#rim)"
                      strokeWidth=".65"
                    />
                  </g>
                  <g transform="rotate(288 106 63)">
                    <path d="M103 57L97 15H115L109 57Z" fill="currentColor" />
                    <path
                      d="M103 57L97 15H115L109 57Z"
                      fill="url(#metal)"
                      stroke="url(#rim)"
                      strokeWidth=".65"
                    />
                  </g>
                  <g transform="rotate(324 106 63)">
                    <path d="M103 57L97 15H115L109 57Z" fill="currentColor" />
                    <path
                      d="M103 57L97 15H115L109 57Z"
                      fill="url(#metal)"
                      stroke="url(#rim)"
                      strokeWidth=".65"
                    />
                  </g>
                  <circle cx="106" cy="63" r="15" fill="currentColor" stroke="url(#rim)" />
                  <circle cx="106" cy="63" r="6" fill="var(--k)" />
                  <circle cx="106" cy="52" r="1.8" transform="rotate(0 106 63)" fill="url(#rim)" />
                  <circle cx="106" cy="52" r="1.8" transform="rotate(72 106 63)" fill="url(#rim)" />
                  <circle cx="106" cy="52" r="1.8" transform="rotate(144 106 63)" fill="url(#rim)" />
                  <circle cx="106" cy="52" r="1.8" transform="rotate(216 106 63)" fill="url(#rim)" />
                  <circle cx="106" cy="52" r="1.8" transform="rotate(288 106 63)" fill="url(#rim)" />
                </g>
              </g>
              <path
                d="M16 89Q21 103 55 95l-7 5m7-5-8-3M160 24Q178 31 192 19"
                fill="none"
                stroke="var(--d)"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="segmented" role="group" aria-label="Finish">
            <button data-pick="0" aria-pressed="true" tabIndex={-1}>
              Black
            </button>
            <button data-pick="1" aria-pressed="false" tabIndex={-1}>
              Bronze
            </button>
            <button data-pick="2" aria-pressed="false" tabIndex={-1}>
              Silver
            </button>
          </div>
          <output aria-live="polite"></output>
          <Link
            target="_blank"
            rel="noopener"
            className="text-link"
            to="/prototypingPlayground/#motion"
            tabIndex={-1}
          >
            Playground ↗
          </Link>
        </div>
        <div className="leaf" data-page="2" hidden>
          <h2>How rare does it look?</h2>
          <div className="draw rarity">
            <svg viewBox="0 0 220 120" width="220" aria-hidden="true">
              <g
                fill="none"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeLinejoin="round"
                transform="translate(1 14) rotate(-7 40 41) scale(1.15)"
              >
                <path d="M32 5Q43 11 54 10L54 30Q54 49 32 60Q9 50 10 30V10Q23 11 32 5ZM13 13Q26 13 32 8Q42 13 51 13V29Q50 48 32 56Q12 46 13 30Z" />
                <path d="M32 6Q43 10 55 11L53 32Q53 48 31 59Q9 51 9 29V10" opacity=".65" strokeWidth=".65" />
                <g transform="translate(18 18) scale(1.2)">
                  <rect x="5" y="7.5" width="10" height="13" rx="2" />
                  <path d="M9 4.5h8a2 2 0 0 1 2 2V17" />
                </g>
                <path strokeWidth=".7" opacity=".45" d="M1 11H62M32 0V67M4 32H62" />
              </g>
              <path
                fill="none"
                strokeWidth="1.45"
                stroke="var(--d)"
                d="M74 59Q97 44 115 58L107 49M115 58L103 60"
              />
              <text x="15" y="102" transform="rotate(-6 15 102)">
                one shape
              </text>
            </svg>
            <div className="badge">
              <svg
                data-tier="common"
                data-id="pgi1"
                viewBox="0 0 64 64"
                width="84"
                height="84"
                aria-hidden="true"
              >
                <defs></defs>
                <g
                  transform="translate(8 8) scale(2)"
                  fill="none"
                  stroke="rgb(232 238 246)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="5" y="7.5" width="10" height="13" rx="2" />
                  <path d="M9 4.5h8a2 2 0 0 1 2 2V17" />
                </g>
              </svg>
              <svg
                data-tier="uncommon"
                data-id="pgi2"
                viewBox="0 0 64 64"
                width="84"
                height="84"
                aria-hidden="true"
              >
                <defs></defs>
                <path
                  d="M32 5C39 9.5 46 10.5 54 10.5V30C54 45.5 44.5 55 32 60C19.5 55 10 45.5 10 30V10.5C18 10.5 25 9.5 32 5Z"
                  fill="var(--pd-surface)"
                  stroke="rgb(95 127 159)"
                  strokeWidth="2"
                />
                <g
                  transform="translate(20 19)"
                  fill="none"
                  stroke="rgb(232 238 246)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="5" y="7.5" width="10" height="13" rx="2" />
                  <path d="M9 4.5h8a2 2 0 0 1 2 2V17" />
                </g>
              </svg>
              <svg
                data-tier="rare"
                data-id="pgi3"
                viewBox="0 0 64 64"
                width="84"
                height="84"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="pgi3r" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="rgb(251 219 122)" />
                    <stop offset="0.45" stopColor="var(--pd-gold)" />
                    <stop offset="0.75" stopColor="rgb(125 227 255)" />
                    <stop offset="1" stopColor="rgb(255 157 243)" />
                  </linearGradient>
                  <clipPath id="pgi3k">
                    <path d="M32 5C39 9.5 46 10.5 54 10.5V30C54 45.5 44.5 55 32 60C19.5 55 10 45.5 10 30V10.5C18 10.5 25 9.5 32 5Z" />
                  </clipPath>
                  <radialGradient
                    id="pgi3G"

                    gradientUnits="userSpaceOnUse"
                    cx="32"
                    cy="32"
                    r="30"
                  >
                    <stop offset="0" stopColor="var(--rd-paper)" stopOpacity="0.32" />
                    <stop offset=".35" stopColor="rgb(255 227 143)" stopOpacity="0.14400000000000002" />
                    <stop offset="1" stopColor="var(--rd-paper)" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <path
                  d="M32 5C39 9.5 46 10.5 54 10.5V30C54 45.5 44.5 55 32 60C19.5 55 10 45.5 10 30V10.5C18 10.5 25 9.5 32 5Z"
                  fill="rgb(29 45 71)"
                  stroke="url(#pgi3r)"
                  strokeWidth="3.5"
                />
                <g
                  transform="translate(20 19)"
                  fill="none"
                  stroke="var(--rd-paper)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="5" y="7.5" width="10" height="13" rx="2" />
                  <path d="M9 4.5h8a2 2 0 0 1 2 2V17" />
                </g>
                <g className="glare" clipPath="url(#pgi3k)" style={{ mixBlendMode: 'screen' }}>
                  <rect width="64" height="64" fill="url(#pgi3G)" />
                </g>
              </svg>
              <svg
                data-tier="epic"
                data-id="pgi4"
                viewBox="0 0 64 64"
                width="84"
                height="84"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="pgi4e" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="var(--rd-paper)" />
                    <stop offset="0.25" stopColor="rgb(238 242 247)" />
                    <stop offset="0.5" stopColor="rgb(207 216 227)" />
                    <stop offset="0.72" stopColor="rgb(122 134 153)" />
                    <stop offset="1" stopColor="rgb(232 237 244)" />
                  </linearGradient>
                  <linearGradient id="pgi4c" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="var(--rd-paper)" />
                    <stop offset="0.55" stopColor="rgb(207 216 227)" />
                    <stop offset="1" stopColor="rgb(122 150 182)" />
                  </linearGradient>
                  <clipPath id="pgi4k">
                    <path d="M32 5C39 9.5 46 10.5 54 10.5V30C54 45.5 44.5 55 32 60C19.5 55 10 45.5 10 30V10.5C18 10.5 25 9.5 32 5Z" />
                  </clipPath>
                  <radialGradient
                    id="pgi4G"

                    gradientUnits="userSpaceOnUse"
                    cx="32"
                    cy="32"
                    r="30"
                  >
                    <stop offset="0" stopColor="var(--rd-paper)" stopOpacity="0.5" />
                    <stop offset=".35" stopColor="rgb(238 242 247)" stopOpacity="0.225" />
                    <stop offset="1" stopColor="var(--rd-paper)" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <path
                  d="M32 5C39 9.5 46 10.5 54 10.5V30C54 45.5 44.5 55 32 60C19.5 55 10 45.5 10 30V10.5C18 10.5 25 9.5 32 5Z"
                  fill="url(#pgi4e)"
                />
                <path
                  d="M32 5C39 9.5 46 10.5 54 10.5V30C54 45.5 44.5 55 32 60C19.5 55 10 45.5 10 30V10.5C18 10.5 25 9.5 32 5Z"
                  transform="translate(32 33) scale(.8) translate(-32 -33)"
                  fill="rgb(6 12 20)"
                />
                <ellipse
                  cx="24"
                  cy="17"
                  rx="17"
                  ry="8"
                  fill="var(--rd-paper)"
                  opacity=".2"
                  clipPath="url(#pgi4k)"
                />
                <g
                  transform="translate(20 19)"
                  fill="none"
                  stroke="url(#pgi4c)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="5" y="7.5" width="10" height="13" rx="2" />
                  <path d="M9 4.5h8a2 2 0 0 1 2 2V17" />
                </g>
                <g className="glare" clipPath="url(#pgi4k)" style={{ mixBlendMode: 'screen' }}>
                  <rect width="64" height="64" fill="url(#pgi4G)" />
                </g>
              </svg>
              <svg
                data-tier="legendary"
                data-id="pgi5"
                viewBox="0 0 64 64"
                width="84"
                height="84"
                style={{ filter: 'drop-shadow(0 0 9px rgba(240,200,83,.45))' }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="pgi5g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="rgb(255 251 235)" />
                    <stop offset="0.25" stopColor="rgb(253 230 138)" />
                    <stop offset="0.5" stopColor="var(--pd-gold)" />
                    <stop offset="0.72" stopColor="rgb(178 127 21)" />
                    <stop offset="1" stopColor="rgb(251 191 36)" />
                  </linearGradient>
                  <linearGradient id="pgi5h" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0" stopColor="rgb(125 227 255)" />
                    <stop offset="0.35" stopColor="rgb(255 157 243)" />
                    <stop offset="0.65" stopColor="rgb(255 227 143)" />
                    <stop offset="1" stopColor="rgb(125 227 255)" />
                  </linearGradient>
                  <linearGradient id="pgi5l" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="rgb(255 251 235)" />
                    <stop offset="1" stopColor="var(--pd-gold)" />
                  </linearGradient>
                  <linearGradient id="pgi5s" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="var(--rd-paper)" stopOpacity="0" />
                    <stop offset="0.5" stopColor="var(--rd-paper)" stopOpacity="0.9" />
                    <stop offset="1" stopColor="var(--rd-paper)" stopOpacity="0" />
                  </linearGradient>
                  <clipPath id="pgi5k">
                    <path d="M32 5C39 9.5 46 10.5 54 10.5V30C54 45.5 44.5 55 32 60C19.5 55 10 45.5 10 30V10.5C18 10.5 25 9.5 32 5Z" />
                  </clipPath>
                  <clipPath id="pgi5L">
                    <rect x="0" y="0" width="32" height="64" />
                  </clipPath>
                  <radialGradient
                    id="pgi5G"

                    gradientUnits="userSpaceOnUse"
                    cx="32"
                    cy="32"
                    r="30"
                  >
                    <stop offset="0" stopColor="var(--rd-paper)" stopOpacity="0.7" />
                    <stop offset=".35" stopColor="rgb(255 251 235)" stopOpacity="0.315" />
                    <stop offset="1" stopColor="var(--rd-paper)" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <path
                  d="M32 5C39 9.5 46 10.5 54 10.5V30C54 45.5 44.5 55 32 60C19.5 55 10 45.5 10 30V10.5C18 10.5 25 9.5 32 5Z"
                  fill="url(#pgi5g)"
                />
                <path
                  d="M32 5C39 9.5 46 10.5 54 10.5V30C54 45.5 44.5 55 32 60C19.5 55 10 45.5 10 30V10.5C18 10.5 25 9.5 32 5Z"
                  fill="url(#pgi5h)"
                  opacity=".5"
                  style={{ mixBlendMode: 'screen' }}
                />
                <g clipPath="url(#pgi5k)" stroke="var(--rd-paper)" strokeOpacity=".38" strokeWidth=".8">
                  <path d="M32 33L4 4M32 33L60 4M32 33L4 62M32 33L60 62M32 33L32 0M32 33L0 33M32 33L64 33" />
                </g>
                <path
                  d="M32 5C39 9.5 46 10.5 54 10.5V30C54 45.5 44.5 55 32 60C19.5 55 10 45.5 10 30V10.5C18 10.5 25 9.5 32 5Z"
                  transform="translate(32 33) scale(.8) translate(-32 -33)"
                  fill="rgb(29 45 71)"
                />
                <g clipPath="url(#pgi5L)">
                  <path
                    d="M32 5C39 9.5 46 10.5 54 10.5V30C54 45.5 44.5 55 32 60C19.5 55 10 45.5 10 30V10.5C18 10.5 25 9.5 32 5Z"
                    transform="translate(32 33) scale(.8) translate(-32 -33)"
                    fill="rgb(45 61 89)"
                  />
                </g>
                <ellipse
                  cx="24"
                  cy="16"
                  rx="17"
                  ry="8"
                  fill="var(--rd-paper)"
                  opacity=".22"
                  clipPath="url(#pgi5k)"
                />
                <g
                  transform="translate(20 19)"
                  fill="none"
                  stroke="url(#pgi5l)"
                  strokeWidth="2.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="5" y="7.5" width="10" height="13" rx="2" />
                  <path d="M9 4.5h8a2 2 0 0 1 2 2V17" />
                </g>
                <g
                  transform="translate(20 19)"
                  fill="none"
                  stroke="rgba(255,255,255,.7)"
                  strokeWidth="0.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="5" y="7.5" width="10" height="13" rx="2" />
                  <path d="M9 4.5h8a2 2 0 0 1 2 2V17" />
                </g>
                <g clipPath="url(#pgi5k)">
                  <g transform="skewX(-18)">
                    <rect className="sw" x="14" y="-6" width="16" height="76" fill="url(#pgi5s)" />
                  </g>
                </g>
                <g className="glare" clipPath="url(#pgi5k)" style={{ mixBlendMode: 'screen' }}>
                  <rect width="64" height="64" fill="url(#pgi5G)" />
                </g>
              </svg>
            </div>
          </div>
          <div className="segmented tiers" role="group" aria-label="Icon rarity">
            <button data-pick="0" aria-label="Common" title="Common" tabIndex={-1}>
              I
            </button>
            <button data-pick="1" aria-label="Uncommon" title="Uncommon" tabIndex={-1}>
              II
            </button>
            <button data-pick="2" aria-label="Rare" title="Rare" tabIndex={-1}>
              III
            </button>
            <button data-pick="3" aria-label="Epic" title="Epic" tabIndex={-1}>
              IV
            </button>
            <button data-pick="4" aria-label="Legendary" title="Legendary" tabIndex={-1}>
              V
            </button>
          </div>
          <output aria-live="polite"></output>
          <Link
            className="text-link"
            target="_blank"
            rel="noopener"
            to="/prototypingPlayground/#draft"
            tabIndex={-1}
          >
            Try PlayDraft ↗
          </Link>
        </div>
        <div className="roll" aria-hidden="true"></div>
        <button id="corner" aria-label="Turn to wheel fitment" tabIndex={-1}>
          <span>Next</span>
          <svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true">
            <defs>
              <linearGradient id="fold" x1=".25" y1=".25" x2=".85" y2=".85">
                <stop stopColor="var(--p)" />
                <stop offset=".33" stopColor="var(--c)" />
                <stop offset=".5" stopColor="var(--l)" />
                <stop offset=".52" stopColor="var(--p)" />
                <stop offset=".83" stopColor="var(--rd-orange-soft)" />
              </linearGradient>
            </defs>
            <path fill="var(--rd-orange-muted)" d="M60 13V46Q60 60 46 60H12Z" />
            <path
              d="M11 60Q22 55 20 43L22 39L21 36L24 31L23 28L28 26L29 23L34 24L39 21L42 22Q55 22 60 11Z"
              fill="url(#fold)"
              stroke="var(--l)"
              strokeWidth=".65"
            />
            <path d="M40 51L51 40M41 40H51V50" fill="none" stroke="var(--k)" strokeWidth="1.6" />
          </svg>
        </button>
      </section>
    </div>
  );
}
