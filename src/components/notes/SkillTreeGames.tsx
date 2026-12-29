import React, { useEffect, useRef, useState } from 'react';

const GAMES = [
  { id: 'fantasy-talents', name: 'Fantasy talents', caption: '“it feels like WOW.” I wanted this world.' },
  { id: 'after-school-tv', name: 'After-school TV', caption: '“truest to me.” I wanted this guy.' },
  { id: 'fighter-select', name: 'Fighter select', caption: 'Every slot is me at a different level.' },
  { id: 'power-up', name: 'Power-up', caption: 'The eyes fill the screen right before he levels up.' },
  { id: 'board-game', name: 'Board game', caption: 'The piece hops one space for every point.' },
];
export const LEVELS = [
  { lv: 1, word: 'Open' },
  { lv: 2, word: 'Designed' },
  { lv: 3, word: 'Box' },
  { lv: 5, word: 'Why' },
  { lv: 8, word: 'How' },
  { lv: 12, word: 'System' },
  { lv: 16, word: 'Dive' },
];

/** The five skill tree concepts that made the cut, playable where the note talks about them. Each is its own page in public/lab. */
const SkillTreeGames: React.FC = () => {
  const [game, setGame] = useState(GAMES[0]);
  const [stop, setStop] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);

  // A game has level buttons of its own. It says which one it is on, so the two rows agree.
  useEffect(() => {
    const heard = (event: MessageEvent) => {
      const at = event.source === frame.current?.contentWindow ? event.data?.lv : null;
      if (typeof at === 'number' && LEVELS[at]) setStop(at);
    };
    window.addEventListener('message', heard);
    return () => window.removeEventListener('message', heard);
  }, []);

  const pick = (next: typeof game) => {
    setGame(next);
    setStop(0);
  };
  const go = (to: number) => {
    setStop(to);
    frame.current?.contentWindow?.postMessage({ go: to }, window.location.origin);
  };
  const src = `/lab/skill-tree-games/${game.id}/`;

  return (
    <figure className="note-embed notes__games">
      <div className="segmented" role="group" aria-label="Game">
        {GAMES.map((g) => (
          <button key={g.id} type="button" aria-pressed={g === game} onClick={() => pick(g)}>{g.name}</button>
        ))}
      </div>
      {/* A new frame for each game: changing the address of one would add a step to the Back button. */}
      <iframe key={game.id} ref={frame} className="notes__games-screen" src={src} title={`${game.name}, playable`} loading="lazy" />
      <div className="segmented" role="group" aria-label="Level">
        {LEVELS.map(({ lv, word }, i) => (
          <button key={lv} type="button" aria-label={`Level ${lv}, ${word}`} aria-pressed={i === stop} onClick={() => go(i)}>{lv}</button>
        ))}
      </div>
      <figcaption>
        <span aria-live="polite">{game.caption}</span>{' '}
        <a className="text-link" href={src} target="_blank" rel="noopener noreferrer">
          Open it full size <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
};

export default SkillTreeGames;
