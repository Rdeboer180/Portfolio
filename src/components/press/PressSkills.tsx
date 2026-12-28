import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import SkillCharacter from '../talent/SkillCharacter';
import { prefersReducedMotion } from '../../utils/motion';
import '../../styles/components/_press-skills.scss';

// @ marks a movable point. The shoulders stay pinned while the hem catches the wind.
const panels = [
  'M120 152H264L@306,425 Q@207,397 @78,420Z',
  'M124 151 C@126,245 @71,356 @78,400 Q@78,416 @102,427 Q@110,356 162 171Z',
  'M257 149 C@273,246 @327,333 @306,404 Q@303,422 @278,433 Q@282,356 222 166Z',
  'M127 161 Q@86,371 @85,412',
  'M255 156 C@280,292 @300,333 @300,398',
  'M135 210 Q@89,365 @100,419L@110,370Z',
  'M251 203 Q@290,349 @297,417L@279,383Z',
];

function drape(panel: string, time: number, gust: number) {
  return panel.replace(/@(\d+),(\d+)/g, (_, x, y) => {
    const drop = Math.max(0, (y - 150) / 270);
    const lift = gust * drop * drop;
    const wave = time * 5 - drop * 5 + x * .019;
    return [Number(x) + lift * (94 + Math.sin(wave) * 21),
      y - lift * (28 + 64 * (x - 78) / 228 + 17 * Math.cos(wave))].join(' ');
  });
}

function PaperTree() {
  return (
    <>
      <svg className="skill-paper__tree" viewBox="0 0 610 476" aria-hidden="true">
        <defs>
          <path id="skill-branches" d="M306 218L128 187 53 110 M128 187L183 103 M306 218L305 164 M305 135L305 112 248 61 M305 112L368 61 M306 218L488 187 430 104 M488 187L556 112"/>
        </defs>
        <g fill="none" stroke="var(--sketch-graphite)" strokeWidth="2.4">
          <use href="#skill-branches"/>
          <use href="#skill-branches" transform="translate(1.7 -1.5)" opacity=".32" strokeWidth="1.2"/>
          <use href="#skill-branches" className="skill-paper__lit" strokeWidth="3"/>
          <g fill="var(--sketch-paper)">
            <circle cx="53" cy="110" r="10"/>
            <circle cx="183" cy="103" r="10"/>
            <circle cx="248" cy="61" r="10"/>
            <circle cx="368" cy="61" r="10"/>
            <circle cx="430" cy="104" r="10"/>
            <circle cx="556" cy="112" r="10"/>
          </g>
          <g fill="var(--sketch-node)">
            <circle cx="128" cy="187" r="18"/>
            <circle cx="305" cy="112" r="17"/>
            <circle cx="488" cy="187" r="18"/>
          </g>
          <g strokeWidth="1.1" opacity=".64">
            <ellipse cx="129" cy="186" rx="20" ry="19"/>
            <ellipse cx="306" cy="112" rx="19" ry="15"/>
            <ellipse cx="487" cy="188" rx="20" ry="17"/>
          </g>
        </g>
        <text x="53" y="89">Type</text>
        <text x="175" y="82">Tokens</text>
        <text x="239" y="39">Figma</text>
        <text x="387" y="39">Prototyping</text>
        <text x="444" y="83">HTML</text>
        <text x="556" y="91">React</text>
        <g className="category">
          <text x="128" y="231">Design</text>
          <text x="305" y="156">Technical</text>
          <text x="488" y="231">Code</text>
        </g>
        <g transform="rotate(-5 105 360)">
          <text x="115" y="337" className="mark">Dive Club</text>
          <text x="115" y="377" className="level">LV 16</text>
          <path d="M65 389q48 -6 102 -3M170 351q12 -23 55 -25l-10 -6m10 6 -10 9" stroke="var(--rd-signal-orange)" strokeWidth="3" fill="none" strokeLinecap="round"/>
        </g>
        <text x="496" y="439" className="mark" transform="rotate(-5 496 439)">What’s next?</text>
      </svg>
      <SkillCharacter level={16}>
        <svg className="skill-paper__cape" viewBox="0 0 384 512">
          <defs>
            <linearGradient id="cape-silk">
              <stop stopColor="var(--sketch-rim)" />
              <stop offset=".3" stopColor="var(--sketch-fold)" />
              <stop offset=".65" stopColor="var(--sketch-shade)" />
              <stop offset="1" stopColor="var(--sketch-edge)" />
            </linearGradient>
          </defs>
          <g strokeLinejoin="round">
            {panels.map(panel => <path key={panel} d={drape(panel, 0, 0)} />)}
          </g>
        </svg>
      </SkillCharacter>
    </>
  );
}

export default function PressSkills() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = section.current!;
    const fabric = root.querySelectorAll('.skill-paper__cape path');
    const links = root.querySelectorAll('a');
    let raf = 0, last = 0, time = 0, gust = 0;
    function animate(now: number) {
      const dt = Math.min((now - last) / 1000, .05);
      last = now;
      time += dt;
      const windy = !!root.querySelector('a:hover, a:focus-visible');
      gust += ((windy ? 1 : 0) - gust) * (1 - Math.exp(-dt * (windy ? 6 : 4)));
      if (prefersReducedMotion() || (!windy && gust < .001)) gust = 0;
      root.style.setProperty('--branch-glow', String(gust * .74));
      fabric.forEach((path, i) => path.setAttribute('d', drape(panels[i], time, gust)));
      raf = gust ? requestAnimationFrame(animate) : 0;
    }
    function start() {
      if (raf || prefersReducedMotion()) return;
      last = performance.now();
      raf = requestAnimationFrame(animate);
    }
    const events = ['pointerenter', 'pointerleave', 'focus', 'blur'];
    links.forEach(link => events.forEach(event => link.addEventListener(event, start)));
    return () => {
      cancelAnimationFrame(raf);
      links.forEach(link => events.forEach(event => link.removeEventListener(event, start)));
    };
  }, []);

  return (
    <section className="skills" id="skill-tree" aria-labelledby="skills-title" ref={section}>
      <div className="wrap">
        <div>
          <small>04　 /　 Skill tree</small>
          <h2 id="skills-title">I drew my résumé as a skill tree<span>.</span></h2>
          <p>It started with a pencil sketch. Sixteen years of design decisions gave me a way to fill it in.</p>
          <Link to="/talent-tree/" className="btn btn--secondary btn--md">Explore the skill tree →</Link>
        </div>
        <Link className="skill-paper" to="/talent-tree/?level=16" aria-label="Explore the skill tree at level 16">
          <PaperTree />
        </Link>
      </div>
    </section>
  );
}
