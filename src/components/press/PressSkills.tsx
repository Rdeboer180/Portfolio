// "Where 16 years of practice went": the talent tree's three branches, the
// tools I reach for, and the pencil sketch the tree started from.
import React from 'react';
import { Link } from 'react-router-dom';
import { PRESS_IMG } from './pressData';

const TOOLS = ['Figma', 'Illustrator', 'Photoshop', 'VS Code', 'GitHub', 'Claude'];
const BRANCHES = [['Design', 33], ['Technical', 37], ['Code', 19]] as const;

const PressSkills: React.FC = () => (
  <section className="skills" aria-labelledby="skills-title">
    <div className="wrap">
      <div>
        <span className="meta">04 / Visual Problem Solver + Context Carrier</span>
        <h2 id="skills-title">Where 16 years of practice went</h2>
        <p>I turned my degree, time on the job and hours outside work into 89 points. You can see where I spent them.</p>
        <div className="tools">
          {TOOLS.map((t, i) => (
            <span key={t} className="tool" data-tool={t}><img loading="lazy" src={`${PRESS_IMG}/tool-${i}.svg`} alt={t} width={38} height={38} /></span>
          ))}
        </div>
        <Link to="/talent-tree" className="btn btn--secondary btn--md">Open the skill tree →</Link>
        <div className="master">
          {BRANCHES.map(([name, pts]) => <div key={name}><b>{name}</b><small>{pts} points</small></div>)}
        </div>
      </div>
      {/* the sketch is the picture; the button above is the way in (one link per destination) */}
      <div className="sketch">
        <img src={`${PRESS_IMG}/skill-sketch.webp`} alt="My original pencil sketch of the skill tree" loading="lazy" />
      </div>
    </div>
  </section>
);

export default PressSkills;
