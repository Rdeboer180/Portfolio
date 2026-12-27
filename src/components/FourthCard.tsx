import React from 'react';
import { Link } from 'react-router-dom';
import { ROLE_LINE } from '../data/site';
import SkillCharacter from './talent/SkillCharacter';

// The pack says three cards inside. This is the fourth. Nothing on the page
// mentions it: once all three have been to the front, a corner of it shows
// behind the stack. fourthCardMotion.js owns when it appears and turns.
export function FourthCard() {
  return (
    <div className="fourth" role="button" tabIndex={0} data-card-slot="" aria-label="A fourth card, face down. Turn it over">
      <div className="fourth__card">
        <div className="fourth__back" aria-hidden="true">
          <div className="fourth__row"><b>RD</b><span>Card 04</span></div>
          <strong>?</strong>
        </div>
        <div className="fourth__face" data-foil-card="" aria-hidden="true">
          <div className="fourth__print">
            <span className="fourth__giant">16</span>
            <i className="fourth__burst" />
            <svg className="fourth__inlay" viewBox="0 0 338 485">
              <path d="M12 52h314v262l-26 34h-54l-14 14H106l-14-14H38l-26-34ZM12 72l38 42v57l-38 84M326 72l-38 42v57l38 84" />
              <path strokeWidth="4" d="M-4 208l54 74 64 64M342 208l-54 74-64 64" />
              <path d="M8 398h322M8 444h322M121 408v27M221 408v27" />
            </svg>
            <SkillCharacter level={16}><i className="fourth__cape" /></SkillCharacter>
            <div className="fourth__crown"><b>MVP</b><span>04 / 04</span><b>RD</b></div>
            <div className="fourth__level"><span>Level</span><b>16</b></div>
            <div className="fourth__name">Ryan DeBoer<span>.</span></div>
            <div className="fourth__stats"><span><b>30</b> Skills</span><span><b>6</b> Mastered</span><span><b>91</b> Points</span></div>
            <div className="fourth__role">Product Design Engineer</div>
          </div>
          <span className="card-light" />
        </div>
      </div>
    </div>
  );
}

// What the hero says while the card is up. The work stays the main button.
export function FourthNight() {
  return (
    <>
      <div className="night" aria-hidden="true"><i className="night__edge" /></div>
      <div className="nightCopy" inert>
        <div className="nightCopy__text">
          <div className="tag">{ROLE_LINE}</div>
          <h2 tabIndex={-1}>I started with <span>a pencil.</span></h2>
          <p>
            I used to fold a toy box to see where the type landed. Now I build a prototype to see where
            your eye goes.
          </p>
        </div>
        <div className="nightCopy__actions" data-button-row="">
          <a href="#projects" className="btn btn--primary btn--lg">See the work ↓</a>
          <Link to="/talent-tree/">Skill tree →</Link>
        </div>
      </div>
    </>
  );
}
