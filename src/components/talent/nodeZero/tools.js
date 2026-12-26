// The tool Ryan carries in each of the seven chapters, first to last. The other
// drawings from the equipment study came out with the tool picker on
// 26 December 2026; they are in this file's history.
let serial = 0;
const names = {
  0: 'No. 2',
  2: 'Drafting 0.5 mm',
  7: 'Anchor pen',
  8: 'Path finder',
  12: 'Token pen',
  14: 'AI pen',
  18: 'X-Acto',
};
const carried = [0, 2, 18, 7, 8, 12, 14];
function tool(i) {
  const color = {
      0: '#ffbc18',
      2: '#94adbf',
      7: '#3bb8ff',
      8: '#856dea',
      12: '#48bcff',
      14: '#ffa32d',
      18: '#ccd6de',
    }[i],
    black = '#15151b',
    white = '#fff9e5',
    gold = '#ffcb53';
  let s = '';
  const path = (d, f = black, w = 2.6) => '<path d="' + d + '" fill="' + f + '" stroke-width="' + w + '"/>',
    rect = (x, y, w, h, f, r = 4) =>
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="' +
      r +
      '" fill="' +
      f +
      '"/>',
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
  let barrel = (w, h, f = color) =>
    rect(-w, 0, w * 2, h, f, 4) +
    path('M' + (-w + 4) + ' 5v' + (h - 10), 'none', 2).replace('<path', '<path stroke="white" opacity=".6"') +
    rect(-w - 1, 6, w * 2 + 2, 14, '#bbc5d3', 2) +
    path('M-' + w + ' 13h' + w * 2, 'none', 1);
  if (i === 0)
    s =
      barrel(13, 187) +
      path('M-13 186L0 231L13 186Q0 195 -13 186', '#f7d7a0') +
      path('M-4 218L0 231L4 218Z');
  else if (i === 2)
    s =
      barrel(10, 161) +
      rect(-13, 128, 26, 58, black) +
      path('M-11 186H11L3 213H-3Z', '#c8d6df') +
      rect(-2, 213, 4, 19, black);
  else if (i !== 18) {
    const w = { 7: 33, 8: 35, 12: 33, 14: 36 }[i];
    s =
      barrel(16, 148) +
      rect(-18, 114, 36, 33, black) +
      rect(-20, 139, 40, 9, gold) +
      path('M-16 148L-' + w + ' 175Q-11 195 0 230Q11 195 ' + w + ' 175L16 148Z', color) +
      path('M-12 155L-' + (w - 8) + ' 174L-6 197', 'none', 2).replace('<path', '<path stroke="white"') +
      path('M0 175V228', 'none') +
      dot(0, 174, 5, black);
    if (i === 7 || i === 8)
      s +=
        rect(-23, 44, 46, 48, black) +
        rect(-14, 54, 28, 28, color, 0) +
        (i === 8 ? rect(-4, 64, 26, 26, white, 0) : dot(0, 68, 7, white));
    else {
      for (let j = 0; j < 5; j++) s += rect(-20, 31 + j * 16, 40, 14, j % 2 ? black : gold, 5);
      s += path('M0 75L26 101L0 127L-26 101Z') + path('M0 86L14 101L0 116L-14 101Z', color);
    }
    if (i === 14) s += star(30, 53, 22) + star(-32, 87, 14) + star(34, 139, 10);
  }
  let prefix = 'u' + ++serial,
    defs = '';
  function grad(key, colors, t = '') {
    defs +=
      '<linearGradient id="' +
      prefix +
      key +
      '" ' +
      t +
      '>' +
      colors
        .map((c, j) => '<stop offset="' + j / (colors.length - 1) + '" stop-color="' + c + '"/>')
        .join('') +
      '</linearGradient>';
    return 'url(#' + prefix + key + ')';
  }
  const steel = grad('s', ['#445061', '#9aa9ba', '#fff', '#c9d7e6', '#718195', '#e0edfa', '#53637a']),
    brass = grad('b', ['#753604', '#e68a16', '#fff7be', '#fdb82d', '#b35207', '#ffdc74']),
    onyx = grad('o', ['#070910', '#252939', '#52596a', '#212330', '#080912', '#343645']),
    amber = grad(
      'a',
      ['#ffecaf', '#ffae32', '#ff6405', '#df3700', '#872506'],
      'x1="0" y1="0" x2=".9" y2=".7"'
    ),
    blue = grad('h', ['#0645ad', '#48c9ff', '#f1ffff', '#1482fc', '#2126aa']),
    violet = grad('v', ['#380f88', '#9263ff', '#f0dfff', '#874dff', '#472195']);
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
      s += path('M-14 ' + (53 + j * 8) + 'l28 6', 'none', 1.7).replace('<path', '<path stroke="#9da6b1"');
  } else {
    const c = { 0: brass, 2: steel, 7: blue, 8: violet, 12: blue, 14: amber }[i];
    s = s
      .replaceAll('fill="' + color + '"', 'fill="' + c + '"')
      .replaceAll('fill="' + black + '"', 'fill="' + onyx + '"')
      .replaceAll('fill="' + gold + '"', 'fill="' + brass + '"')
      .replaceAll('#bbc5d3', steel);
    if (i === 14) s += star(0, 104, 12) + star(-22, 187, 11);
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
function held(i, k) {
  return (
    '<span class="held" style="margin-left:' +
    0 +
    'px;top:' +
    (k >= 4 ? 293 : 288) +
    'px">' +
    tool(i) +
    '</span>'
  );
}

export { carried, held, names };
