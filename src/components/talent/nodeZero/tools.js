export const choices = [0, 2, 18, 7, 8, 12, 14];
export const names = {
  0: 'No. 2',
  2: 'Drafting 0.5 mm',
  18: 'X-Acto',
  7: 'Anchor pen',
  8: 'Path finder',
  12: 'Token pen',
  14: 'AI pen',
};
export function tool(i) {
  let black = 'rgb(21 21 27)',
    white = 'rgb(255 249 229)',
    gold = 'rgb(255 203 83)',
    s = '';
  const path = (d, f = black, w = 2.6) => '<path d="' + d + '" fill="' + f + '" stroke-width="' + w + '"/>',
    rect = (x, y, w, h, f, r = 4) =>
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"/>',
    dot = (x, y, r, f) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>',
    star = (x, y, r) =>
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ') scale(' +
      r / 20 +
      ')">' +
      path('M0 -20 Q2 -2 16 0 Q2 2 0 20 Q-2 2 -16 0 Q-2 -2 0 -20', gold, 1.4) +
      '</g>';
  let barrel = (w, h, f) =>
    rect(-w, 0, w * 2, h, f, 4) +
    path('M' + (-w + 4) + ' 5v' + (h - 10), 'none', 2).replace('<path', '<path stroke="white" opacity=".6"') +
    rect(-w - 1, 6, w * 2 + 2, 14, i === 18 ? 'rgb(187 197 211)' : steel, 2) +
    path('M-' + w + ' 13h' + w * 2, 'none', 1);
  let prefix = 'u' + i + '-',
    defs = '';
  function grad(key, colors, t = '') {
    defs +=
      '<linearGradient id="' +
      prefix +
      key +
      '" ' +
      t +
      '>' +
      colors.map((c, j) => '<stop offset="' + j / (colors.length - 1) + '" stop-color="' + c + '"/>').join('') +
      '</linearGradient>';
    return 'url(#' + prefix + key + ')';
  }
  const steel = grad('s', [
      'rgb(68 80 97)',
      'rgb(154 169 186)',
      'var(--rd-paper)',
      'rgb(201 215 230)',
      'rgb(113 129 149)',
      'rgb(224 237 250)',
      'rgb(83 99 122)',
    ]),
    brass = grad('b', [
      'rgb(117 54 4)',
      'rgb(230 138 22)',
      'rgb(255 247 190)',
      'rgb(253 184 45)',
      'rgb(179 82 7)',
      'rgb(255 220 116)',
    ]),
    onyx = grad('o', [
      'rgb(7 9 16)',
      'rgb(37 41 57)',
      'rgb(82 89 106)',
      'rgb(33 35 48)',
      'rgb(8 9 18)',
      'rgb(52 54 69)',
    ]),
    amber = grad(
      'a',
      ['rgb(255 236 175)', 'rgb(255 174 50)', 'rgb(255 100 5)', 'rgb(223 55 0)', 'rgb(135 37 6)'],
      'x1="0" y1="0" x2=".9" y2=".7"'
    );
  const jade = grad('jade', [
    'color-mix(in srgb,var(--studio-jade) 45%,var(--paint-night))',
    'var(--studio-jade)',
    'color-mix(in srgb,var(--studio-jade) 24%,var(--rd-paper))',
    'var(--studio-jade)',
    'color-mix(in srgb,var(--studio-jade) 59%,var(--rd-ink))',
  ]);

  if (i === 0)
    s =
      barrel(13, 187, brass) +
      path('M-13 186L0 231L13 186Q0 195 -13 186', 'rgb(247 215 160)') +
      path('M-4 218L0 231L4 218Z', onyx);
  if (i === 2)
    s =
      barrel(10, 161, steel) +
      rect(-13, 128, 26, 58, onyx) +
      path('M-11 186H11L3 213H-3Z', 'rgb(200 214 223)') +
      rect(-2, 213, 4, 19, onyx);
  if (i === 18) {
    s =
      barrel(14, 151, steel) +
      rect(-16, 50, 32, 86, onyx) +
      rect(-17, 134, 34, 12, amber) +
      rect(-12, 147, 24, 14, steel) +
      path('M-10 161H11L8 232L-11 184Z', steel) +
      path('M-10 163V184L8 232L-2 178Z', white, 1) +
      star(13, 173, 10);
    for (let j = 0; j < 10; j++)
      s += path('M-14 ' + (53 + j * 8) + 'l28 6', 'none', 1.7).replace(
        '<path',
        '<path stroke="rgb(157 166 177)"'
      );
  }
  // The four pens keep the weight of the 0.5 mm pencil. The nib grows slightly with each tool.
  if ([7, 8, 12, 14].includes(i)) {
    const anchor = i === 7,
      paths = i === 8,
      token = i === 12,
      ai = i === 14;
    const shine = 'var(--paint-tooth)',
      goldRim = token || ai ? brass : steel;
    const violetInk = grad('amethyst', [
      'var(--paint-plum)',
      'var(--paint-heather)',
      'var(--paint-lilac)',
      'var(--paint-iris-light)',
      'var(--paint-violet)',
      'var(--paint-violet-deep)',
    ]);
    const ember = grad(
      'tangerine',
      ['var(--paint-sunset)', 'var(--studio-orange)', 'var(--rd-signal-orange)', 'var(--paint-red)'],
      'x2=".9" y2=".72"'
    );
    const resin = anchor ? steel : paths ? jade : token ? violetInk : ember;
    const etch = (d, c, w = 1.5, op = 1) =>
      '<path d="' + d + '" stroke="' + c + '" stroke-width="' + w + '" fill="none" opacity="' + op + '"/>';
    const w = anchor ? 9 : paths ? 9.5 : 10;
    const cap = (y, r, h, paint) => rect(-r, y, 2 * r, h, paint, Math.min(3, h / 3));
    const grip =
      cap(3, w, 177, onyx) +
      cap(8, w + 1, 10, steel) +
      cap(19, w, 6, resin) +
      cap(27, w, 96, resin) +
      etch('M-6 30V112', shine, 1.3, 0.42) +
      cap(122, w, 50, onyx) +
      cap(120, w + 1, 5, goldRim) +
      etch('M-6 129V157', shine, 1.25, 0.32) +
      cap(163, w + 1.5, 6, resin) +
      cap(170, w + 2, 6, goldRim);
    // Same ferrule and spine, with an anchor, overlapping paths, a token or a four point glint.
    let insignia;
    if (anchor || paths) {
      insignia =
        cap(56, 12, 32, onyx) +
        rect(-7.2, 64, 14.4, 15, resin, 2) +
        (anchor ? dot(0, 71.5, 3.7, black) : rect(-1, 70, 10.5, 11, shine, 2));
    } else {
      insignia =
        cap(36, 11, 6, goldRim) +
        cap(44, 11, 6, resin) +
        path('M0 58L15 78L0 98L-15 78Z', onyx, 2.25) +
        etch('M0 61L12 78L0 95L-12 78Z', token ? 'var(--paint-lilac)' : 'var(--studio-orange)', 1.35) +
        (token
          ? path('M0 66L8 78L0 90L-8 78Z', resin, 1.35) + path('M0 66L-1 77L-7 78Z', shine, 0)
          : path('M0 64C1.3 74 3.6 76 10 78C3 79 1 82 0 92C-1 83-3 80-10 78C-3 76-1 73 0 64Z', ember, 0) +
            etch('M0 74V82M-3 78H3', 'var(--paint-paper)', 1.35)) +
        cap(102, 11, 6, resin);
    }
    const az = anchor ? 17.5 : paths ? 18.5 : token ? 19.5 : 21;
    const nib =
      path('M-9 176H9Q12 185 ' + az + ' 194Q6 212 0 234Q-6 212 -' + az + ' 194Q-12 185 -9 176Z', resin, 2.7) +
      etch('M-7 180L-' + (az - 4.7) + ' 194L-6 207', shine, 1.83, 0.94) +
      etch('M8 180L' + (az - 3.5) + ' 194L7 205', black, 1.46, 0.32) +
      etch('M0 196V231', black, 2.23) +
      dot(0, 195, 2.8, black) +
      (ai
        ? etch('M-3.5 178V184L-7 188V193M3.5 178V184L7 188V193', 'var(--paint-light)', 1.35) +
          [-7, 7]
            .map((x) => '<circle cx="' + x + '" cy="193" r="1.55" fill="var(--paint-paper)" stroke="none"/>')
            .join('')
        : '');
    s = grip + insignia + nib;
  }
  return (
    '<svg aria-hidden="true" viewBox="-62 0 124 238" stroke="' +
    black +
    '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><defs>' +
    defs +
    '</defs>' +
    s +
    '</svg>'
  );
}
