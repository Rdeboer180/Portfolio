import React, { useState } from 'react';
import { ARCHIVE_CARDS } from '../../data/archiveCards';
import { PICKS } from './careerPicks';

const projects = [
  ['baxter-building', 'I used comic panels and a cutaway to show what came in the playset box.'],
  ['vitamin-giant', 'Twelve category tiles gave the storefront its structure.'],
  ['grand-lan', PICKS['early-work'].line],
  ['veggietales-toys', 'I laid the graphics directly on the wood grain.'],
  ['fusion', 'One orbit wraps the label. The color changes with the flavor.'],
  ['dc-lawncare', 'The lawn itself forms the letters.'],
  ['grandville-gremlins', 'I drew a mascot and logo for every team in our league.'],
].map(([slug, line]) => ({ ...ARCHIVE_CARDS.find(card => card.slug === slug)!, line }));

const initial = projects.findIndex(project => project.slug === 'grand-lan');
const number = (i: number) => String(i + 1).padStart(2, '0');

export function EarlyWorkTile({ onOpen }: { onOpen: (index: number) => React.MouseEventHandler<HTMLButtonElement> }) {
  const [index, select] = useState(initial);
  const pick = PICKS['early-work'];
  return (
    <article className="pick pick--live" id="early-work" onMouseLeave={() => select(initial)}>
      <div className="pick__art">
        <div className="early-work" role="group" aria-label="Early work">
          <div className="early-work__head"><h3>Early work.</h3><small>01 — 07</small></div>
          {projects.map(({ slug, title, subtitle, hero }, i) => (
            <button key={slug} type="button" aria-label={`Open ${title}, ${subtitle}`} aria-haspopup="dialog"
              onPointerEnter={() => select(i)} onFocus={() => select(i)} onClick={onOpen(i)}>
              <b aria-hidden="true" style={{ backgroundImage: `url(${hero})` }}>{(title + ' ').repeat(5)}</b>
              <small aria-hidden="true">{number(i)}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="pick__copy">
        <p className="tag">{pick.tag}</p>
        <p>{projects[index].line}</p>
        <button type="button" className="pick__open" aria-haspopup="dialog" onClick={onOpen(index)}>
          {pick.open}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg>
        </button>
      </div>
    </article>
  );
}

export function EarlyWorkGallery({ initialCard = initial }: { initialCard?: number }) {
  const [index, select] = useState(initialCard);
  const project = projects[index];
  return (
    <div className="fly__archive">
      <div role="group" aria-label="Early projects">
        {projects.map(({ slug, title }, i) => (
          <button type="button" key={slug} aria-pressed={i === index}
            onPointerEnter={() => select(i)} onFocus={() => select(i)} onClick={() => select(i)}>
            <small aria-hidden="true">{number(i)}</small>{title}
          </button>
        ))}
      </div>
      <figure aria-live="polite">
        <img src={project.hero} alt={project.heroAlt} />
        <figcaption>
          <small>{number(index)} / 07</small>
          <h3>{project.title}</h3>
          <p>{project.line}</p>
        </figcaption>
      </figure>
    </div>
  );
}
