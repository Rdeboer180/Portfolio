import React from 'react';

// Ten layouts off one prompt, the three worth keeping starred in pencil. Each
// board is 54 × 72; a block is [x, y, width, height, weight].
type Block = [number, number, number, number, 'ink' | 'steel' | 'light'];
const BOARDS: Block[][] = [
  [[6, 6, 42, 6, 'ink'], [6, 18, 12, 46, 'light'], [21, 18, 12, 46, 'light'], [36, 18, 12, 46, 'light']],
  [[0, 0, 54, 40, 'steel'], [6, 47, 34, 7, 'ink'], [6, 58, 22, 3, 'light'], [6, 64, 26, 3, 'light']],
  [[6, 8, 38, 9, 'ink'], [6, 20, 28, 9, 'ink'], [6, 36, 42, 30, 'steel']],
  [[0, 0, 16, 72, 'steel'], [22, 8, 26, 6, 'ink'], [22, 20, 26, 3, 'light'], [22, 27, 26, 3, 'light'], [22, 34, 18, 3, 'light']],
  [[6, 6, 20, 28, 'light'], [28, 6, 20, 18, 'steel'], [6, 37, 20, 29, 'steel'], [28, 27, 20, 39, 'light']],
  [[10, 24, 34, 8, 'ink'], [16, 37, 22, 3, 'light'], [19, 45, 16, 7, 'steel']],
  [[6, 6, 42, 14, 'light'], [6, 23, 42, 14, 'light'], [6, 40, 42, 14, 'light'], [6, 58, 20, 6, 'ink']],
  [[27, 0, 27, 72, 'steel'], [6, 26, 17, 6, 'ink'], [6, 36, 15, 3, 'light'], [6, 42, 12, 3, 'light']],
  [[6, 6, 42, 26, 'steel'], [6, 37, 19, 29, 'light'], [29, 37, 19, 29, 'light']],
  [[6, 6, 9, 60, 'ink'], [19, 6, 29, 36, 'steel'], [19, 47, 29, 3, 'light'], [19, 54, 21, 3, 'light']],
];
const STARRED = [2, 3, 10];

/** Ten concepts on one sheet: the dictation note's art, on the index and at the top of the note. */
const NoteIdeas: React.FC = () => (
  <div className="note-art note-ideas" data-note-art="ideas" aria-hidden="true">
    <span className="note-ideas__cast" data-art-cast />
    <svg className="note-ideas__sheet" data-art-body viewBox="0 0 340 226" focusable="false">
      {BOARDS.map((blocks, i) => {
        const n = i + 1;
        const starred = STARRED.includes(n);
        return (
          <g key={n} transform={`translate(${18 + (i % 5) * 62.5} ${i < 5 ? 18 : 121})`}>
            <g className={starred ? undefined : 'note-ideas__rest'} data-art-rest={starred ? undefined : ''}>
              <rect className="note-ideas__board" width="54" height="72" />
              {blocks.map(([x, y, w, h, weight]) => <rect key={`${x}-${y}`} className={`is-${weight}`} x={x} y={y} width={w} height={h} />)}
              <text y="84">{n}</text>
            </g>
            {starred && <path className="note-ideas__star" d="M31 78 40 45 51 77 26 57 57 55 30 79" transform={`rotate(${(n % 4) * 7 - 12} 41 62)`} />}
          </g>
        );
      })}
    </svg>
  </div>
);

export default NoteIdeas;
