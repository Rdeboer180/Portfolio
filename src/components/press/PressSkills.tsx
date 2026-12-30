import React from 'react';
import { Link } from 'react-router-dom';
import SkillComparison from '../talent/SkillComparison';
import '../../styles/components/_press-skills.scss';

export default function PressSkills() {
  return (
    <section className="skills" id="skill-tree" aria-labelledby="skills-title">
      <div className="wrap">
        <div className="copy">
          <small>04　 /　 Skill tree</small>
          <h2 id="skills-title">
            I built a talent&nbsp;tree to show how my design skills grew<em>.</em>
          </h2>
          <p>
            I started with typography and layout. Drag to see where I’m strongest today, from design systems to
            prototyping.
          </p>
          <Link to="/talent-tree/" className="goTree">
            Explore all 30 skills
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 12H20M13 5L20 12L13 19" />
            </svg>
          </Link>
        </div>
        <SkillComparison />
      </div>
    </section>
  );
}
