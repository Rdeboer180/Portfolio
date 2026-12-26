let serial = 0;
const names = [
  'No. 2',
  'Carpenter',
  'Drafting 0.5 mm',
  'Non-photo blue',
  'Grid ruler',
  'CSS caliper',
  'Bézier pen',
  'Anchor pen',
  'Path finder',
  'Blackletter',
  'Git branch',
  'Black keyboard',
  'Token pen',
  'React stylus',
  'AI pen',
  'Token stack',
  'Optical mouse',
  'Auto layout',
  'X-Acto',
  'Pull request',
  'Storybook',
  'API connector',
  'Variant dial',
  'Flow tester',
  'Circuit pen',
  'Code editor',
  'AI wand',
  'Prompt terminal',
];
const presets = [
  [0, 1, 3],
  [2, 6, 3],
  [18, 7, 8],
  [7, 16, 25],
  [8, 13, 23],
  [12, 15, 20],
  [14, 26, 27],
];
function tool(i) {
  let color = [
      '#ffbc18',
      '#ff6133',
      '#94adbf',
      '#43c6ff',
      '#ff4773',
      '#dfa834',
      '#ff8234',
      '#3bb8ff',
      '#856dea',
      '#ead5a0',
      '#32e197',
      '#9e78ff',
      '#48bcff',
      '#ff687d',
      '#ffa32d',
      '#efe2cb',
      '#fe6335',
      '#69bbb5',
      '#ccd6de',
      '#ffb641',
      '#c07638',
      '#31c6df',
      '#926fff',
      '#f35a83',
      '#41c5ff',
      '#3cd998',
      '#fba530',
      '#ff7731',
    ][i],
    black = '#15151b',
    white = '#fff9e5',
    gold = '#ffcb53',
    s = '';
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
    txt = (y, t, z = 23) =>
      '<text y="' +
      y +
      '" fill="' +
      white +
      '" stroke="none" text-anchor="middle" font-family="Menlo,monospace" font-weight="bold" font-size="' +
      z +
      '">' +
      t +
      '</text>',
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
  if (i < 5) {
    let w = [13, 20, 10, 14, 16][i];
    s =
      barrel(w, 187) +
      path('M-' + w + ' 186L0 231L' + w + ' 186Q0 195 -' + w + ' 186', '#f7d7a0') +
      path('M-4 218L0 231L4 218Z', i === 3 ? color : black);
    if (i === 2)
      s =
        barrel(10, 161) +
        rect(-13, 128, 26, 58, black) +
        path('M-11 186H11L3 213H-3Z', '#c8d6df') +
        rect(-2, 213, 4, 19, black);
    if (i === 1) s += rect(-12, 37, 24, 106, black) + txt(68, 'H', 17) + txt(94, 'B', 17);
    if (i === 4)
      for (let j = 0; j < 6; j++)
        s += rect(
          -15,
          29 + j * 24,
          30,
          23,
          ['#ff795a', gold, '#58ce84', '#49b9fc', '#8165dc', '#ec6789'][j],
          0
        );
    if (i === 3) s += rect(-17, 32, 34, 27, white) + path('M-9 45h18M0 36v18', 'none');
  } else if (i < 15) {
    let w = [23, 30, 33, 35, 24, 29, 31, 33, 30, 36][i - 5],
      f = i === 5 ? gold : i === 9 ? white : color;
    s =
      barrel(i < 7 ? 13 : 16, 148, i === 5 || i === 9 ? black : color) +
      rect(-18, 114, 36, 33, black) +
      rect(-20, 139, 40, 9, gold) +
      path('M-16 148L-' + w + ' 175Q-11 195 0 230Q11 195 ' + w + ' 175L16 148Z', f) +
      path('M-12 155L-' + (w - 8) + ' 174L-6 197', 'none', 2).replace('<path', '<path stroke="white"') +
      path('M0 175V228', 'none') +
      dot(0, 174, 5, black);
    if (i === 6 || i === 10 || i === 13)
      s +=
        path('M-44 117Q0 19 44 117M-44 68H44', 'none', 4) +
        [-44, 44].map((x) => dot(x, 68, 6, f) + rect(x - 6, 111, 12, 12, white, 1)).join('') +
        rect(-7, 61, 14, 14, white, 1);
    if (i === 7 || i === 8)
      s +=
        rect(-23, 44, 46, 48, black) +
        rect(-14, 54, 28, 28, f, 0) +
        (i === 8 ? rect(-4, 64, 26, 26, white, 0) : dot(0, 68, 7, white));
    if (i === 9) s += rect(-23, 40, 46, 48, black) + txt(75, 'T', 31);
    if (i === 11 || i === 12 || i === 14)
      for (let j = 0; j < 5; j++)
        s += rect(
          -20,
          31 + j * 16,
          40,
          14,
          i === 11 ? ['#ff5735', '#fe9282', '#a675ff', '#54c3ff', '#43ce97'][j] : j % 2 ? black : gold,
          5
        );
    if (i >= 12) s += path('M0 75L26 101L0 127L-26 101Z', black) + path('M0 86L14 101L0 116L-14 101Z', f);
    if (i === 14) s += star(30, 53, 22) + star(-32, 87, 14) + star(34, 139, 10);
  } else if (i < 18) {
    s =
      path('M0 0 C-67 65 52 40 0 105', 'none', 8) +
      rect(-41, 89, 82, 124, color, 38) +
      path('M-40 147H40M0 89V147', 'none') +
      rect(-6, 101, 12, 29, black, 6);
    if (i === 17) s += dot(0, 151, 26, '#ef5946') + dot(-8, 142, 6, white);
    if (i === 16) s += path('M-32 165Q0 211 32 165', black);
    if (i === 15) s += rect(-21, 91, 42, 53, white, 6);
  } else {
    s = barrel(11, 119, black);
    if (i === 18)
      s =
        barrel(11, 166, color) +
        rect(-13, 102, 26, 59, '#747f87') +
        path('M-10 163H10V229L-10 186Z', white) +
        path('M-8 111l16 8 -16 8 16 8 -16 8 16 8', 'none', 1.4);
    if (i === 19) {
      s = barrel(19, 229, color) + txt(52, 'T');
      for (let k = 0; k < 20; k++) s += path('M-18 ' + (62 + 8 * k) + 'h' + (k % 4 ? 9 : 21), 'none', 2);
    }
    if (i === 20)
      s +=
        rect(-23, 93, 46, 46, '#bccbda') +
        path('M-20 140C-64 194 7 197 -3 228Q54 193 20 140Z', '#ad5733') +
        path('M-29 174Q2 188 29 174Q27 205 -3 228Q0 200 -29 174Z', color);
    if (i === 21)
      s +=
        path('M-50 190Q0 30 50 190M-53 110H53', 'none', 6) +
        [-50, 50].map((x) => dot(x, 110, 9, color) + rect(x - 8, 180, 16, 16, white)).join('') +
        rect(-11, 99, 22, 22, color);
    if (i === 22 || i === 24)
      for (let j = 0; j < 4; j++)
        s +=
          '<g transform="translate(0 154) rotate(' +
          (i === 22 ? 45 : 0) +
          ')">' +
          rect((j % 2) * 40 - 38, Math.floor(j / 2) * 40 - 38, 36, 36, j % 2 ? color : white, 5) +
          '</g>';
    if (i === 23)
      s +=
        path('M0 87C95 112 -99 181 0 213', 'none', 9) +
        dot(0, 92, 14, color) +
        dot(0, 151, 14, white) +
        dot(0, 210, 14, color);
    if (i === 25 || i === 27)
      s +=
        rect(-55, 96, 110, 96, color, 10) +
        rect(-48, 116, 96, 70, black) +
        txt(161, i === 25 ? '&lt;/&gt;' : ' >_', 32) +
        (i === 27 ? star(36, 94, 20) : '');
    if (i === 26) s += star(0, 156, 56) + star(38, 102, 15) + star(-35, 210, 11);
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
  let glass = grad('g', ['#fff', '#afaaff', '#5344dd', '#151939'], 'x1=".3" y1="0" x2=".6" y2="1"');
  const rod = (h, c = onyx) => barrel(13, h, c) + rect(-16, h - 14, 32, 12, brass);
  if (i === 16) {
    s =
      path('M0 0C-72 48 45 43 1 88', 'none', 9) +
      path('M-2 0C-74 48 43 43 -1 88', 'none', 2).replace('<path', '<path stroke="#8d9aad"') +
      rect(-16, 70, 32, 30, onyx) +
      rect(-49, 86, 102, 143, onyx, 46) +
      rect(-53, 79, 99, 141, amber, 45) +
      path('M-51 142Q-6 130 44 145L36 158Q-10 141 -50 154Z', onyx) +
      path('M-5 80V137', 'none', 4) +
      rect(-16, 89, 22, 44, onyx, 11) +
      rect(-12, 94, 14, 31, steel, 6) +
      path('M-10 101H0M-10 108H0M-10 115H0', 'none', 1.6) +
      path('M-43 129Q-41 90 -17 89Q-34 101 -35 126Z', '#ffe7af', 0) +
      path('M-43 161Q-39 202 -11 207Q-32 204 -43 188Z', '#ffae61', 0) +
      path('M-9 169l-8 16h12l-3 11 19-21H1l5-6Z', white, 1.6) +
      rect(44, 128, 9, 30, steel);
  } else if (i === 18) {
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
  } else if (i === 11) {
    s = rod(61) + rect(-56, 56, 114, 155, onyx, 11) + rect(-57, 51, 110, 152, '#454959', 10);
    for (let j = 0; j < 7; j++)
      for (let k = 0; k < 5; k++) {
        let x = k * 21 - 54,
          y = 55 + j * 21;
        s +=
          rect(x, y, 19, 19, black, 4) +
          rect(x + 1, y, 16, 14, j + k === 0 || j + k === 10 ? amber : onyx, 3) +
          path('M' + (x + 5) + ' ' + (y + 6) + 'h6', 'none', 1.2).replace('<path', '<path stroke="white"');
      }
  } else if (i === 4 || i === 5) {
    s = rod(220, i === 4 ? blue : steel);
    for (let j = 0; j < 18; j++) s += path('M-12 ' + (29 + 9 * j) + 'h' + (j % 4 ? 9 : 19), 'none', 2);
    if (i === 4)
      s +=
        rect(-48, 44, 96, 67, onyx) + [0, 1, 2, 3].map((x) => rect(-40 + x * 21, 51, 16, 53, blue)).join('');
    else
      s +=
        path('M-52 34H47L56 70L30 54H-35L-54 72Z', steel) +
        path('M-52 171H47L56 135L30 151H-35L-54 132Z', steel) +
        rect(-37, 83, 74, 42, onyx) +
        txt(111, 'px');
  } else if (i === 10 || i === 19 || i === 21) {
    let hue = i === 10 ? amber : i === 19 ? violet : blue;
    s =
      rod(90) +
      path('M-29 107L0 87L29 107', 'none', 10) +
      path('M-29 110V207M-29 181Q29 170 29 131V108', 'none', 12) +
      path('M-29 110V207M-29 181Q29 170 29 131V108', 'none', 6).replace('<path', '<path stroke="#abb6c6"') +
      dot(-29, 108, 16, hue) +
      dot(-29, 206, 16, hue) +
      dot(29, 108, 16, hue);
    if (i === 19) s += path('M29 128V193H2M16 180L2 193L16 205', 'none', 8) + star(31, 193, 10);
    if (i === 21)
      s =
        rod(87) +
        rect(-48, 77, 96, 86, blue, 13) +
        rect(-39, 89, 78, 46, onyx) +
        txt(120, 'API') +
        [-29, 0, 29].map((x) => rect(x - 9, 162, 18, 43, steel)).join('');
  } else if (i === 15 || i === 17 || i === 20 || i === 22 || i === 23) {
    s = rod(105);
    if (i === 15)
      for (let j = 2; j >= 0; j--)
        s +=
          '<g transform="translate(0 ' +
          (103 + 36 * j) +
          ')">' +
          path('M-52 0L0 -26L52 0V16L0 42L-52 16Z', onyx) +
          path('M-52 0L0 -26L52 0L0 26Z', [blue, violet, amber][j]) +
          '</g>';
    if (i === 17)
      s +=
        rect(-54, 88, 108, 122, onyx, 10) +
        rect(-43, 98, 86, 40, blue) +
        rect(-43, 160, 86, 40, violet) +
        path('M-37 149H37M-31 144l-6 5 6 5M31 144l6 5 -6 5', 'none', 3).replace(
          '<path',
          '<path stroke="white"'
        );
    if (i === 20)
      s +=
        rect(-40, 89, 96, 126, onyx) +
        rect(-47, 85, 95, 123, white) +
        rect(-51, 77, 96, 122, '#ff4275') +
        rect(-44, 77, 10, 122, onyx) +
        txt(154, 'S', 53) +
        path('M13 76V108L24 98L33 108V76Z', brass);
    if (i === 22)
      s +=
        dot(0, 146, 58, steel) +
        dot(0, 146, 49, onyx) +
        [0, 1, 2, 3]
          .map(
            (j) =>
              '<g transform="rotate(' +
              j * 90 +
              ' 0 146)">' +
              path('M0 104L16 122L0 140L-16 122Z', [violet, blue, brass, amber][j]) +
              '</g>'
          )
          .join('');
    if (i === 23)
      s +=
        rect(-47, 83, 94, 137, onyx, 16) +
        rect(-39, 102, 78, 98, glass) +
        path('M-13 126L25 151L-13 176Z', white) +
        rect(-11, 91, 22, 4, steel);
  } else if (i === 24 || i === 26) {
    s = rod(180, i === 24 ? blue : violet) + dot(0, 173, 42, brass) + dot(0, 173, 34, onyx);
    if (i === 24)
      s +=
        rect(-21, 152, 42, 42, blue) +
        txt(180, '{}', 18) +
        [-1, 1]
          .map((x) => [0, 1, 2].map((j) => rect(x * 48 - 9, 154 + j * 15, 18, 7, steel)).join(''))
          .join('');
    else s += star(0, 168, 41) + star(35, 102, 19) + star(-29, 62, 13) + star(-38, 198, 12);
  } else if (i === 25 || i === 27) {
    s =
      rod(108) +
      rect(-54, 91, 112, 112, onyx, 12) +
      rect(-57, 84, 111, 112, i === 25 ? blue : amber, 12) +
      rect(-51, 106, 99, 84, onyx, 6) +
      txt(158, i === 25 ? '&lt;/&gt;' : '&gt;_', 33) +
      [-41, -30, -19].map((x) => dot(x, 96, 3, white)).join('') +
      (i === 27 ? star(39, 94, 18) : '');
  } else if (i === 13) {
    s =
      barrel(15, 146, onyx) +
      rect(-19, 128, 38, 17, blue) +
      path('M-15 146L-31 175L0 229L31 175L15 146Z', blue) +
      dot(0, 175, 6, black) +
      path('M0 176V224', 'none') +
      dot(0, 77, 11, blue) +
      [0, 60, 120]
        .map(
          (a) =>
            '<ellipse cx="0" cy="77" rx="54" ry="20" transform="rotate(' +
            a +
            ' 0 77)" stroke="#41cfff" stroke-width="5" fill="none"/>'
        )
        .join('');
  } else {
    let c = [0, 1, 2, 3, 6, 7, 8, 9, 12, 14].includes(i)
      ? { 0: brass, 1: amber, 2: steel, 3: blue, 6: amber, 7: blue, 8: violet, 9: onyx, 12: blue, 14: amber }[
          i
        ]
      : onyx;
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

export { held, names, presets, tool };
