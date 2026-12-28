import React, { useState } from 'react';
import { ARCHIVE_CARDS } from '../../data/archiveCards';
import OverlayButton from '../OverlayButton';
import { PICKS } from './careerPicks';

const archived = (slug: string, line: string) => ({
  ...ARCHIVE_CARDS.find(card => card.slug === slug)!, line,
});

const projects = [
  archived('baxter-building', 'I used comic panels and a cutaway to show what came in the playset box.'),
  archived('vitamin-giant', 'Twelve category tiles gave the storefront its structure.'),
  {
    slug: 'notre-dame', title: 'Notre Dame', subtitle: 'Technology department',
    line: PICKS['early-work'].line, hero: null, heroAlt: '',
  },
  archived('grand-lan', 'I folded a G and an L into a roof for event flyers and business cards.'),
  archived('veggietales-toys', 'I laid the graphics directly on the wood grain.'),
  archived('fusion', 'One orbit wraps the label. The color changes with the flavor.'),
  archived('dc-lawncare', 'The lawn itself forms the letters.'),
  archived('grandville-gremlins', 'I drew a mascot and logo for every team in our league.'),
];

const initial = projects.findIndex(project => project.slug === 'notre-dame');
const number = (i: number) => String(i + 1).padStart(2, '0');

export function EarlyWorkTile({ onOpen }: { onOpen: (index: number) => React.MouseEventHandler<HTMLButtonElement> }) {
  const [index, select] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const pick = PICKS['early-work'];
  return (
    <article className="pick pick--live" id="early-work">
      <div className="pick__art">
        <div className="early-work" data-playing={playing} onMouseLeave={() => select(initial)}>
          <div className="early-work__head">
            <h3>Early work.</h3>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => setPlaying(!playing)}>
              {playing ? 'Pause' : 'Play'}<span className="sr-only"> project titles</span>
            </button>
          </div>
          <div className="early-work__rows" role="group" aria-label="Early work">
            {projects.map(({ slug, title, subtitle, hero }, i) => (
              <button key={slug} type="button" data-active={index === i} aria-label={`Open ${title}, ${subtitle}`} aria-haspopup="dialog"
                onPointerEnter={() => select(i)} onFocus={() => select(i)} onClick={onOpen(i)}>
                <b aria-hidden="true" style={hero ? { backgroundImage: `url(/images/archive/titles/${slug}.webp)` } : undefined}>{(title + ' ').repeat(6)}</b>
                {hero && <img alt="" loading="lazy" src={`/images/archive/worn/${slug}.webp`} />}
                <small aria-hidden="true">{number(i)}</small>
              </button>
            ))}
          </div>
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
            onPointerMove={event => {
              // The opening drawer can pass beneath a stationary pointer.
              if (event.pointerType === 'mouse' && (event.movementX || event.movementY)) select(i);
            }}
            onFocus={() => select(i)} onClick={() => select(i)}>
            <small aria-hidden="true">{number(i)}</small>{title}
          </button>
        ))}
      </div>
      <figure aria-live="polite">
        {project.hero ? <img src={project.hero} alt={project.heroAlt} /> : (
          <div className="fly__year">
            <small>April – September</small>
            <strong>2009</strong>
            <small>{project.subtitle}</small>
          </div>
        )}
        <figcaption>
          <small>{number(index)} / {number(projects.length - 1)}</small>
          <h3>{project.title}</h3>
          <p>{project.line}</p>
        </figcaption>
        <nav aria-label="Early work navigation">
          <OverlayButton glyph="previous" label="Previous project" onClick={() => select((index + projects.length - 1) % projects.length)} />
          <OverlayButton glyph="next" label="Next project" onClick={() => select((index + 1) % projects.length)} />
        </nav>
      </figure>
    </div>
  );
}
