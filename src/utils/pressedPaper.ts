// The ridges pressed into a card: a blind emboss, one curve per subject. Drawn
// in the browser as one image per card, so the page itself ships none of it.
// The paper, the edge and the light are in _pressed-paper.scss.
export type Paper = 'cool' | 'steel' | 'peach';
type Curve = (u: number) => number;

export const PAPERS: Paper[] = ['cool', 'steel', 'peach'];

const hill = (u: number, at: number, wide: number) => Math.exp(-((u - at) ** 2) / (2 * wide * wide));
const step = (u: number, from: number, to: number) => {
  const t = Math.min(1, Math.max(0, (u - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const CURVES: Record<string, Curve> = {
  // The three cards in the pack: one peak, three steps, a wave.
  product: (u) => hill(u, 0.4, 0.22),
  systems: (u) => 0.32 * step(u, 0.04, 0.24) + 0.34 * step(u, 0.36, 0.56) + 0.34 * step(u, 0.7, 0.9),
  code: (u) => 0.5 + 0.5 * Math.cos(u * Math.PI * 2.1 + 0.5),
  // The six mastered skills.
  typography: (u) => step(u, 0.08, 0.3) * (1 - step(u, 0.7, 0.92)),
  html: (u) => 0.5 + 0.5 * Math.sin(u * 9),
  cms: (u) => step(u, 0.3, 0.7),
  figma: (u) => hill(u, 0.5, 0.13),
  tokens: (u) => Math.max(hill(u, 0.25, 0.13), hill(u, 0.76, 0.13)),
  prototyping: (u) => 0.18 * hill(u, 0.2, 0.12) + step(u, 0.42, 0.86),
};

// Every other skill gets its own two hills, always the same for the same name.
function curveFor(id: string): Curve {
  if (CURVES[id]) return CURVES[id];
  let seed = 7;
  for (const c of id) seed = (seed * 31 + c.charCodeAt(0)) % 9973;
  const first = 0.18 + (seed % 97) / 97 * 0.3, second = 0.58 + (seed % 89) / 89 * 0.28;
  const low = 0.35 + (seed % 53) / 53 * 0.4;
  return (u) => 0.9 * hill(u, first, 0.14) + low * hill(u, second, 0.16);
}

// Steel Dark and Orange Deep, as the press leaves them in each stock.
const PRESS: Record<Paper, { high: number; low: string; band: string }> = {
  cool: { high: 1, low: 'rgb(94 108 124/.42)', band: 'rgb(94 108 124/.08)' },
  steel: { high: 0.85, low: 'rgb(50 62 78/.34)', band: 'rgb(60 74 92/.045)' },
  peach: { high: 0.85, low: 'rgb(170 60 20/.4)', band: 'rgb(194 48 1/.07)' },
};

export type Press = { id: string; paper: Paper; width: number; height: number; lines: number; top: number; rise: number };

export function ridgeLines({ id, width, height, lines, top, rise }: Press) {
  const curve = curveFor(id);
  // From just past one edge to just past the other, in even steps.
  const steps = Math.ceil((width + 4) / (width > 120 ? 6 : 3)), stride = (width + 4) / steps;
  return Array.from({ length: lines }, (_, i) => {
    const t = i / (lines - 1), base = height * top + height * (1.02 - top) * t ** 1.12;
    let d = '';
    for (let n = 0; n <= steps; n++) {
      const x = n * stride - 2;
      d += (d ? 'L' : 'M') + +x.toFixed(1) + ' ' + (base - rise * (1 - 0.72 * t) * curve(x / width)).toFixed(1);
    }
    return d;
  });
}

const image = (width: number, height: number, body: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/[()']/g, (c) => '%' + c.charCodeAt(0).toString(16))}")`;
};

// Two pictures of the same ridges: at rest, and with the light on them.
export function pressedImages(press: Press) {
  const { width, height, paper } = press, tone = PRESS[paper], paths = ridgeLines(press);
  const weight = width > 120 ? 1.1 : 0.8, all = paths.join('');
  const bands = paths
    .filter((_, i) => i % 5 === 0)
    .map((d) => `<path d="${d}V${height + 90}H-2Z"/>`)
    .join('');
  const stops = [[0, 0.5], [0.42, 1], [1, 0.42]]
    .map(([at, power]) => `<stop offset="${at}" stop-color="#fff" stop-opacity="${power * tone.high}"/>`)
    .join('');
  return {
    rest: image(width, height,
      `<defs><linearGradient id="h" gradientUnits="userSpaceOnUse" x1="0" x2="${width}">${stops}</linearGradient><path id="r" d="${all}"/></defs>` +
      `<g fill="${tone.band}">${bands}</g><g fill="none" stroke-width="${weight}">` +
      `<use href="#r" y="${weight}" stroke="${tone.low}"/><use href="#r" stroke="url(#h)"/></g>`),
    lit: image(width, height, `<path d="${all}" fill="none" stroke="#fff" stroke-width="${weight}"/>`),
  };
}

// The rest layer is always there. The lit one is optional: a small tile has none.
export function pressPaper(press: Press, rest: HTMLElement | null, lit?: HTMLElement | null) {
  const images = pressedImages(press);
  if (rest) rest.style.backgroundImage = images.rest;
  if (lit) lit.style.backgroundImage = images.lit;
}
