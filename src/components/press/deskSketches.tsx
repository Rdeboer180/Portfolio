// The first pass at each thing on the desk: a pencil sketch and the notes beside it, on a sheet of
// paper (Ryan, 14 Dec 2026). The sheet lies on the wood before the cut-out of the real prototype
// is taped over it. Every stroke carries pathLength=1, so the stylesheet can draw it on in order
// (--i is the stroke's place in the queue). The drawings are decorative: the exhibit's own text
// in the list says what it is.
import React from 'react';

export interface DeskSketch {
  /** The question at the top of the sheet. */
  ask: string;
  /** Margin notes, in the order they were written. */
  notes: string[];
  /** Pencil strokes, in drawing order (viewBox 0 0 320 200). `o` marks the one stroke in orange. */
  strokes: { d: string; o?: boolean }[];
  /** Small labels inside the drawing: [x, y, text]. Keep them clear of the lower right: the cut-out lies there. */
  labels: [number, number, string][];
}

export const SKETCHES: Record<string, DeskSketch> = {
  fitment: {
    ask: 'Can anyone read a sidewall?',
    notes: ['pick the car first', 'sizes that don’t fit fold away', 'check it on the tire itself'],
    strokes: [
      { d: 'M14 150 C40 62 118 30 186 58' },
      { d: 'M36 158 C58 92 116 66 170 84' },
      { d: 'M70 92 L96 78 M100 76 L122 70 M127 69 L150 70' },
      { d: 'M208 40 h92 v26 h-92 z' },
      { d: 'M208 76 h92 v26 h-92 z' },
      { d: 'M208 112 h92 v26 h-92 z' },
      { d: 'M204 84 L304 96 M204 120 L304 132' },
      { d: 'M160 104 C176 116 188 86 204 54', o: true },
      { d: 'M196 58 L205 53 L206 64', o: true },
    ],
    labels: [[66, 118, '225 / 65 R17'], [222, 58, 'fits'], [236, 30, '24 → 1']],
  },
  motion: {
    ask: 'Bronze isn’t made in your size. Now what?',
    notes: ['find the closest finish', 'say exactly what changed', 'the code lights up as it moves'],
    strokes: [
      { d: 'M62 96 m-38 0 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0' },
      { d: 'M62 96 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0' },
      { d: 'M62 84 V60 M72 102 L94 114 M52 102 L30 114' },
      { d: 'M30 62 L96 132 M96 62 L30 132' },
      { d: 'M112 96 C132 82 150 82 168 94', o: true },
      { d: 'M158 86 L169 95 L156 100', o: true },
      { d: 'M222 96 m-38 0 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0' },
      { d: 'M222 96 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0' },
      { d: 'M222 84 V60 M232 102 L254 114 M212 102 L190 114' },
      { d: 'M270 60 h34 M270 74 h26 M270 88 h30' },
    ],
    labels: [[40, 160, 'bronze'], [202, 48, 'closest'], [276, 48, 'diff']],
  },
  curtain: {
    ask: 'Which of these colors already has a token?',
    notes: ['46 flagged on my own PR', 'match what the system knows', 'look closer at the rest'],
    strokes: [
      { d: 'M20 44 h22 v22 h-22 z M50 44 h22 v22 h-22 z M80 44 h22 v22 h-22 z M110 44 h22 v22 h-22 z' },
      { d: 'M20 76 h22 v22 h-22 z M50 76 h22 v22 h-22 z M80 76 h22 v22 h-22 z M110 76 h22 v22 h-22 z' },
      { d: 'M20 108 h22 v22 h-22 z M50 108 h22 v22 h-22 z M80 108 h22 v22 h-22 z M110 108 h22 v22 h-22 z' },
      { d: 'M158 26 C152 70 166 110 158 160', o: true },
      { d: 'M170 26 C164 70 178 110 170 160', o: true },
      { d: 'M196 54 l8 9 l16 -18 M196 88 l8 9 l16 -18' },
      { d: 'M192 118 l16 16 M208 118 l-16 16' },
      { d: 'M232 56 h60 M232 90 h48 M232 126 h54' },
    ],
    labels: [[36, 158, '46 flagged'], [236, 40, 'token?']],
  },
  snow: {
    ask: 'How far is 25 feet from behind the wheel?',
    notes: ['draw both stops to scale', 'same road, same speed', 'let the gap open up'],
    strokes: [
      { d: 'M12 70 C90 66 220 72 308 68' },
      { d: 'M12 136 C96 132 214 138 308 134' },
      { d: 'M40 82 h46 v18 h-46 z M48 82 l8 -10 h22 l8 10' },
      { d: 'M40 108 h46 v18 h-46 z M48 108 l8 -10 h22 l8 10' },
      { d: 'M92 91 h84 M92 117 h148' },
      { d: 'M178 80 v22 M242 106 v22' },
      { d: 'M178 150 v10 h64 v-10', o: true },
      { d: 'M20 52 l4 4 M36 48 l4 4 M270 50 l4 4 M290 46 l4 4 M150 44 l4 4' },
    ],
    labels: [[144, 164, '25 ft'], [250, 100, 'stop'], [184, 62, 'stop']],
  },
  icons: {
    ask: 'If every icon shines, what makes a win special?',
    notes: ['five levels of finish', 'most icons stay quiet', 'save the last one for one moment'],
    strokes: [
      { d: 'M18 132 h40 v40 h-40 z' },
      { d: 'M74 112 h40 v40 h-40 z' },
      { d: 'M130 92 h40 v40 h-40 z' },
      { d: 'M186 72 h40 v40 h-40 z' },
      { d: 'M242 52 h44 v44 h-44 z', o: true },
      { d: 'M38 144 v16 M30 152 h16 M94 124 v16 M86 132 h16 M150 104 v16 M142 112 h16 M206 84 v16 M198 92 h16' },
      { d: 'M264 60 l5 10 l11 2 l-8 8 l2 11 l-10 -6 l-10 6 l2 -11 l-8 -8 l11 -2 z', o: true },
      { d: 'M296 40 l8 -8 M300 58 h10 M282 34 v-10' },
    ],
    labels: [[22, 190, '1'], [78, 170, '2'], [134, 150, '3'], [190, 130, '4'], [204, 46, 'the win']],
  },
};

export const SketchSheet: React.FC<{ id: string }> = ({ id }) => {
  const s = SKETCHES[id];
  if (!s) return null;
  // the pencil first, in order; the one orange stroke is the answer, so it is drawn last
  const pencil = s.strokes.filter((k) => !k.o).length;
  let nextPencil = 0;
  let nextOrange = pencil;
  const place = s.strokes.map((k) => { const n = k.o ? nextOrange : nextPencil; if (k.o) nextOrange += 1; else nextPencil += 1; return n; });
  return (
    <div className="deskSheet__in" aria-hidden="true">
      <b className="deskSheet__ask">{s.ask}</b>
      <svg className="deskSheet__art" viewBox="0 0 320 200">
        {s.strokes.map((k, i) => (
          <path key={k.d} d={k.d} pathLength={1} className={k.o ? 'is-o' : undefined} style={{ '--i': place[i] } as React.CSSProperties} />
        ))}
        {s.labels.map(([x, y, t], i) => (
          <text key={`${t}-${x}`} x={x} y={y} style={{ '--i': pencil - s.labels.length + i } as React.CSSProperties}>{t}</text>
        ))}
      </svg>
      <ol className="deskSheet__notes">
        {s.notes.map((n, i) => <li key={n} style={{ '--i': i } as React.CSSProperties}>{n}</li>)}
      </ol>
    </div>
  );
};
