// Fixed architecture. Only the lights change as the story plays.
export function createValley(sky) {
  const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const grp = (x, y, s, content) => `<g transform="translate(${x} ${y}) scale(${s})">${content}</g>`;
  const shadow = 'var(--paint-fabric)',
    slate = 'var(--paint-stone)',
    gray = 'var(--paint-tire)',
    coal = 'var(--paint-pine)',
    green = 'var(--paint-road)';
  const ink = 'var(--paint-night)',
    stone = 'url(#stone)',
    tin = 'var(--paint-rim)';
  const lamp = 'var(--paint-rim)',
    tint = 'var(--paint-tire)';
  const line = (d, c = ink, w = 1.7, o = 1) =>
    path(d, 'none', `stroke="${c}" stroke-width="${w}" opacity="${o}"`);
  const circle = (x, y, r, c, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`;
  const row = (n, step, render) => Array.from({ length: n }, (_, i) => grp(i * step, 0, 1, render(i))).join('');
  const shutters = (x, y, n, dx, w = 7, h = 13) =>
    grp(
      x,
      y,
      1,
      row(
        n,
        dx,
        () => path(`M0 0h${w}v${h}H0Z`, coal, 'stroke-width="1.4"') + line(`M0 ${h * 0.37}H${w}`, gray, 1.15)
      )
    );
  const flag = (x, y, s = 1) =>
    grp(x, y, s, line('M0 26V0', tin, 2) + '<path data-banner stroke-width="1.15" fill="' + gray + '"/>');
  const lightpost = (x, y, s = 1) =>
    grp(
      x,
      y,
      s,
      line('M0 0V-39Q0 -47 12 -47', shadow, 3) +
        path('M6 -43Q12 -56 19 -43Z', gray) +
        line('M10 -42H16', tin, 2.7)
    );
  const stairs = path('M-22 0V-6H22V0H27V5H-27V0Z', gray) + line('M-21 0H20');
  const school =
    path('M-59 0V-44H59V0Z', stone) +
    path('M-66 -43L-54 -57H54L66 -43Z', coal) +
    shutters(-53, -35, 3, 11, 6) +
    shutters(24, -35, 3, 11, 6) +
    shutters(-53, -17, 3, 11, 6, 10) +
    shutters(24, -17, 3, 11, 6, 10) +
    path('M-20 0V-49L0 -67L20 -49V0Z', gray) +
    path('M-10 -59V-78H10V-59Z', slate) +
    path('M-14 -76L0 -88L14 -76Z', shadow) +
    path('M-26 -45L0 -69L26 -45H20L0 -61L-20 -45Z', green) +
    circle(0, -44, 9, lamp) +
    line('M0 -49V-44L4 -42') +
    path('M-11 0V-20A11 11 0 0 1 11 -20V0Z', coal) +
    line('M0 -23V-7', gray) +
    stairs +
    flag(46, -78, 0.87);
  const bus =
    grp(
      -10,
      -3,
      1,
      path('M-57 -4V-33Q-57 -40 -51 -40H24Q30 -40 32 -27L35 -20L51 -16L54 -4Z', lamp) +
        path('M-57 -5V-12H51L56 -5Z', green) +
        path('M15 -34H26L32 -19H15Z', slate) +
        line('M-55 -16H8', ink, 3) +
        row(6, 11, (i) => path('M-52 -34H-44V-22H-52Z', i === 2 ? gray : coal)) +
        [-37, 34].map((x) => circle(x, -4, 8, shadow) + circle(x, -4, 3.5, tin)).join('') +
        line('M46 -14h5', lamp, 3.8)
    ) + lightpost(55, 4, 1.34);
  const hall =
    path('M-71 0V-40H71V0Z', stone) +
    shutters(-66, -32, 2, 12) +
    shutters(47, -32, 2, 12) +
    path('M-42 -3V-49H42V-3Z', coal) +
    path('M-51 -48L0 -77L51 -48V-43H-51Z', gray) +
    path('M-36 -50L0 -70L36 -50Z', green) +
    circle(0, -57, 4, lamp) +
    grp(
      -39,
      -43,
      1,
      row(5, 17.3, (i) => path('M0 0H10V4H8V32H10V36H0V32H2V4H0Z', i === 2 ? tin : gray))
    ) +
    path('M-46 1V-8H46V1Z', slate) +
    stairs +
    flag(-61, -64, 0.74) +
    flag(62, -64, 0.74);
  const cap = (x, y, s, a) =>
    grp(
      x,
      y,
      s,
      `<g transform="rotate(${a})"><g data-toss>` +
        path('M-13 1V11Q1 19 14 10V0Z', coal) +
        path('M-28 0L0 -11L28 0L0 11Z', gray) +
        line('M1 0L21 4V16L19 20M21 15L23 20', lamp, 2.17) +
        '</g></g>'
    );
  const shop =
    path('M-70 1V-46L-31 -68V-46L9 -68V-46L48 -68V-36H64V1Z', slate) +
    path('M-62 -45L-36 -59V-45ZM-23 -45L4 -59V-45ZM18 -45L43 -59V-45Z', coal) +
    line('M-71 -46L-31 -68M-30 -46L9 -68M10 -46L48 -68', tin, 2.35) +
    path('M-57 1V-32H-15V1Z M27 1V-25H48V1Z', shadow) +
    shutters(-6, -31, 3, 9, 6) +
    line('M-63 -33H-9M23 -27H52', tint, 4) +
    line('M-54 -27H-18M-54 -22H-18M-54 -17H-18', gray);
  const parcel = (x, y, s, open = false) =>
    grp(
      x,
      y,
      s,
      path('M-25 -32L0 -44L25 -32L25 -10L0 2L-25 -10Z', gray) +
        path('M-25 -32L0 -20V2L-25 -10Z', slate) +
        path('M0 -20L25 -32V-10L0 2Z', green) +
        (open
          ? path('M-25 -32L0 -44L25 -32L0 -20Z', coal) +
            path(
              'M-25 -32L-33 -40L-9 -51L0 -44L10 -51L34 -40L25 -32L34 -22L9 -10L0 -20L-8 -10L-34 -22Z M-25 -32L0 -20L25 -32L0 -44Z',
              tin,
              'fill-rule="evenodd"'
            )
          : line('M-13 -37L13 -26V-16', lamp, 5))
    );
  const boxes =
    parcel(34, -8, 0.76) +
    parcel(-37, -5, 0.71) +
    '<g data-box>' +
    parcel(0, -1, 1.11, true) +
    '</g>' +
    path('M-58 3V-3H57V3Z', green);
  const wheel = (x, y, r) =>
    circle(x, y, r, shadow) +
    circle(x, y, r * 0.75, slate) +
    circle(x, y, r * 0.52, coal) +
    Array.from(
      { length: 5 },
      (_, i) =>
        `<g transform="translate(${x} ${y}) rotate(${72 * i})">` +
        line('M0 0V-' + r * 0.49, tin, r * 0.112) +
        '</g>'
    ).join('') +
    circle(x, y, r * 0.142, gray);
  const garage =
    path('M-69 0V-55H66V0Z', slate) +
    path('M-74 -40V-58H70V-40Z', coal) +
    line('M-72 -41H68', tint, 4) +
    grp(
      -62,
      0,
      1,
      row(
        3,
        42,
        () =>
          path('M0 0V-33H36V0Z', coal) + line('M1 -28H35M1 -22H35M1 -17H35', gray) + shutters(3, -14, 3, 11, 7, 5)
      )
    ) +
    wheel(0, -60, 19);
  const car =
    path('M-67 -9V-20L-39 -28L-25 -42L11 -44L36 -28L56 -23L60 -9Z', slate) +
    path('M-30 -28L-22 -38H-7V-28ZM-3 -38H10L27 -28H-3Z', shadow) +
    wheel(-40, -10, 12) +
    wheel(34, -10, 12) +
    line('M-63 -19H-55', lamp, 4) +
    lightpost(62, 2, 1.38);

  const convention =
    path('M-70 -1V-48Q-11 -89 65 -56V-3Z', stone) +
    path('M-74 -47Q-12 -97 71 -56V-49Q-10 -74 -74 -40Z', coal) +
    line('M-71 -42Q-19 -74 67 -51', tin, 2.26) +
    grp(
      -61,
      -37,
      1,
      row(8, 15, (i) => path('M0 0H12V34H0Z', i === 3 || i === 4 ? coal : gray) + line('M0 14H12', green))
    ) +
    stairs +
    [-53, -34, 33, 52]
      .map((x) => grp(x, -51, 0.86, path('M0 0H14V33L7 27L0 33Z', tint) + line('M4 9H10', lamp, 2.15)))
      .join('');
  const systems =
    grp(
      -60,
      0,
      1,
      [1, 2, 3, 2]
        .map((n, i) =>
          grp(
            i * 31,
            0,
            1,
            Array.from({ length: n }, (_, j) =>
              grp(
                0,
                -27 * j,
                1,
                path('M0 1V-26H33V1Z', slate) +
                  path('M3 -2V-22H28V-2Z', i + j === 3 ? tint : coal) +
                  line('M11 -2V-22M20 -2V-22M3 -16H28', gray, 1.45) +
                  line('M0 -25H33', tin, 2.25)
              )
            ).join('')
          )
        )
        .join('')
    ) + stairs;
  const lighthouse =
    path('M-84 4L-64 -8L-46 -9L-41 -14L-13 -24L15 -20L42 -9L70 -3L85 5Z', coal) +
    path('M-25 -13L-16 -78H4L14 -16Z', gray) +
    path('M-20 -50L7 -56L9 -41L-22 -35Z', tint) +
    path('M-17 -19V-29Q-10 -36 -5 -29V-19Z M-20 -77V-90H7V-77Z', coal) +
    path('M-25 -91L-7 -104L12 -91ZM-26 -79H14V-74H-26Z', shadow) +
    line('M-7 -104V-111M-25 -80V-85H11V-80', gray, 2) +
    line('M-15 -85H2', lamp, 6) +
    path('M18 -13V-32L36 -44L55 -32V-9Z', slate) +
    path('M14 -31L36 -49L59 -31Z', shadow) +
    shutters(25, -29, 2, 12, 7, 9);
  const water =
    path('M-70 -4Q-55 -11 -38 -4T-1 -4T39 -4L77 -8V9H-70Z', green) +
    line('M-58 0H-36M-22 3H13M26 0H64M-45 9H-3M11 8H33', tin, 1.88, 0.65);
  const boat =
    water +
    '<g data-sail>' +
    path('M-40 -18H39L24 -6H-29Z', coal) +
    line('M-4 -87V-18', tin, 2.1) +
    path('M-8 -77V-25H-35Z', gray) +
    path('M0 -74L35 -25H1Z', slate) +
    path('M1 -61V-47L21 -34Z', tint) +
    path('M-6 -84H-25L-7 -76Z', lamp) +
    '</g>' +
    line('M-50 -52Q-45 -58 -40 -52Q-35 -59 -30 -54M25 -79Q30 -84 35 -78Q40 -85 45 -81', tin, 1.91);

  const matte = (x, y, w, h) =>
    `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" stroke="none" opacity=".56" fill="var(--paint-night)"/>`;
  const curb = (w) =>
    path(`M-${w} 0L-${w - 8} -4H${w - 8}L${w} 0L${w - 5} 5H-${w - 5}Z`, green) +
    line(`M-${w - 3} 0H${w - 8}`, gray, 1.7, 0.7);
  const fronts = [
    school + grp(43, 4, 0.5, bus),
    hall +
      path('M-16 -7V-32H15V-7Z', shadow) +
      line('M0 -31V-7M-15 -24H15', gray, 1.7) +
      stairs +
      cap(0, -57, 0.44, -4),
    shop + grp(42, 5, 0.56, boxes),
    garage + grp(38, 9, 0.74, car),
    convention +
      line('M-62 -38L57 -38', tin, 3) +
      path('M-18 -2V-23H18V-2Z', coal) +
      line('M-6 -20V-3M6 -20V-3', gray) +
      stairs,
    systems + line('M-60 -24H-32M-29 -52H2 M3 -79H36M34 -52H65', tin, 2.6),
    lighthouse + grp(76, -2, 0.52, boat),
  ];
  const lampGlass = 'var(--glass)',
    light = 'var(--light)';
  const beam = (d, alpha = 1, c = lampGlass) => path(d, c, `stroke="none" opacity="${alpha}"`);
  const strip = (d, w = 1.8, a = 0.85) => line(d, light, w, a);
  const glow = (x, y, w, h = w, a = 1) =>
    `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#lit@)" stroke="none" opacity="${a}"/>`;
  const windowRow = (x, y, n, step, w, h) =>
    grp(
      x,
      y,
      1,
      row(
        n,
        step,
        (k) => beam(`M0 0h${w}v${h}H0Z`, [0.82, 0.55, 1, 0.64][k % 4]) + line(`M0 ${h * 0.36}h${w}`, coal, 1, 0.8)
      )
    );
  const litMotifs = [
    glow(0, -44, 27) +
      circle(0, -44, 8, lampGlass, 'stroke="none"') +
      line('M0 -49V-44L4 -42', shadow, 2.1) +
      windowRow(-52, -34, 3, 11, 4, 11) +
      windowRow(25, -34, 3, 11, 4, 11) +
      windowRow(-41, -16, 2, 11, 4, 8) +
      strip('M64 -5h3', 2) +
      glow(65, -5, 9),
    glow(0, -23, 46, 27, 0.58) +
      strip('M-46 -45H46', 2) +
      strip('M-46 -6H46', 1.8, 0.6) +
      windowRow(-65, -31, 2, 12, 5, 11) +
      windowRow(48, -31, 2, 12, 5, 11) +
      windowRow(-12, -22, 2, 14, 10, 13) +
      grp(
        -35,
        -41,
        1,
        row(5, 17.3, () => strip('M0 0V31', 2, 0.64))
      ) +
      strip('M-32 -49l32 -16 31 16', 1.3, 0.6),
    glow(-33, -32, 51, 29, 0.56) +
      beam('M-61 -46L-37 -57V-46ZM-22 -46L3 -57V-46ZM19 -46L42 -57V-46Z', 0.78) +
      strip('M-61 -34H-11', 2.8) +
      windowRow(-5, -30, 3, 9, 4, 11) +
      strip('M-52 -25H-21M-52 -19H-21', 1.5, 0.55),
    glow(0, -60, 36, 33, 0.42) +
      circle(0, -60, 16, 'none', 'stroke="var(--glass)" stroke-width="2.2"') +
      strip('M-69 -41H65', 2.7) +
      grp(
        -58,
        -13,
        1,
        row(3, 42, () => windowRow(0, 0, 3, 11, 5, 3))
      ) +
      glow(-15, -13, 31, 25, 0.6) +
      glow(-8, -5, 19, 10, 0.55) +
      strip('M-8 -5h4', 2.2) +
      beam('M-8 -5L-61 0V7L-8 -3Z', 0.23),
    glow(0, -23, 54, 36, 0.55) +
      strip('M-65 -45Q-19 -74 65 -52', 2.4, 0.6) +
      strip('M-57 -38H54', 2.7) +
      windowRow(-17, -20, 3, 12, 10, 15) +
      [-53, -34, 33, 52].map((x) => strip(`M${x + 3} -44h6`, 2.7) + glow(x + 5, -44, 9, 17, 0.66)).join(''),
    glow(15, -46, 64, 49, 0.5) +
      [
        [-56, -15],
        [-25, -42],
        [6, -69],
        [37, -42],
        [6, -15],
      ]
        .map(([x, y]) => windowRow(x, y, 3, 8.5, 6.8, 10))
        .join('') +
      strip('M-58 -25H-29V-52H2V-79H33V-52H64', 2, 0.65),
    '<g data-beam>' +
      beam('M-6 -85L147 -66V-31Z', 0.83, 'url(#shoreBeam)') +
      '</g>' +
      glow(-6, -85, 39, 34, 0.6) +
      line('M-17 -85H3', lampGlass, 6) +
      strip('M-16 -76H5', 2, 0.7) +
      windowRow(26, -28, 2, 12, 5, 7) +
      glow(35, -22, 22) +
      strip('M4 -5H28M-13 -2H12M11 1H22', 1.9, 0.57),
  ];
  const landmarks = [
    'High school',
    'Kendall College',
    'Packaging workshop',
    'Tire Rack',
    'Conference hall',
    'Design systems',
    'Dive Club',
  ];
  const tones = [
    'var(--paint-flag)',
    'var(--tool-tier-2)',
    'var(--tool-tier-3)',
    'var(--tool-tier-4)',
    'var(--tool-tier-5)',
    'var(--tool-tier-6)',
    'var(--tool-tier-7)',
  ];
  const drawPlace = (art, i) => {
    const ledges = [76, 79, 76, 78, 78, 70, 79],
      w = ledges[i];
    const color = tones[i];
    const grad = `<radialGradient id="lit${i}"><stop stop-color="${color}"/><stop offset=".46" stop-color="${color}" stop-opacity=".34"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
    const parts = glow(0, -27, w * 1.54, 88, 0.2) + glow(0, 5, w * 0.84, 11, 0.32) + litMotifs[i];
    return `<g data-place="${i}" data-name="${landmarks[i]}" style="--light:${color};--glass:color-mix(in srgb,var(--light) 66%,var(--paint-ice))">
   <defs>${grad}</defs>
   <g data-masonry>${matte(0, 4, w + 13, 7)}${i === 6 ? '' : curb(w)}${art}</g>
   <g data-light opacity="0">${parts.replaceAll('lit@', 'lit' + i)}</g>
   </g>`;
  };
  const pine = (x, y, s) =>
    grp(
      x,
      y,
      s,
      path('M-3 1L-2 -42H4L8 1Z', shadow) +
        path(
          'M0 -136Q-10 -99 -22 -94L-12 -95L-29 -68L-13 -74Q-20 -55 -35 -47L-22 -48L-44 -21L-25 -24L-30 -16L-7 -22L-4 -18L1 -24L15 -18L13 -24L36 -17L29 -29L43 -25L21 -52L34 -47L17 -75L26 -71L11 -97L20 -92Q7 -112 0 -136Z',
          green
        ) +
        path(
          'M-3 -118L-6 -97L-1 -101L-11 -69L-11 -81L-21 -75L-7 -99L-15 -97Z M-18 -57L-13 -58L-19 -39L-11 -45L-15 -30L-34 -26L-19 -42L-25 -42Z',
          gray,
          'stroke="none"'
        ) +
        path('M0 -87L16 -65L9 -70L24 -41L16 -48L27 -23L10 -29L9 -26L2 -37L-6 -35Z', coal, 'stroke="none"')
    );

  const stage = sky.parentNode;
  const landmarksMarkup = fronts.map(drawPlace).join('');
  const trees = (entries) => entries.map((a) => pine(...a)).join('');
  const ridge =
    path(
      'M-5 496L59 476 110 481 213 443 282 478 384 470 482 500 548 519 708 498 802 508 945 457 1035 482 1095 471 1195 463 1239 475 1350 444V760H-5Z',
      coal
    ) + path('M-5 513Q124 455 316 514T637 516Q794 443 986 499Q1040 532 1156 485T1350 486V760H-5Z', slate);
  const forest = Array.from({ length: 65 }, (_, i) => {
    const x = i * 21,
      y = 528 + 17 * Math.sin(x / 174 - 1) + 7 * Math.cos(x / 45);
    return pine(x, y + 4, 0.14 + 0.23 * (0.5 + 0.5 * Math.cos(i * 3.42)));
  }).join('');
  const terraces =
    path(
      'M-15 357Q56 387 116 376T263 385Q350 365 423 459L426 550H-15Z M941 468Q997 369 1081 389T1240 372Q1304 366 1359 390V549H931Z',
      green
    ) +
    path('M-15 407Q87 379 218 428T432 475V566H-15ZM964 477Q1066 456 1138 429T1360 411V548H955Z', coal) +
    line('M-4 389Q107 386 251 403T392 467 M944 422Q1129 389 1240 394L1350 393', gray, 4) +
    trees([
      [2, 408, 0.44],
      [192, 399, 0.43],
      [388, 440, 0.61],
      [967, 433, 0.61],
      [1157, 409, 0.44],
      [1330, 397, 0.47],
    ]);
  const avenue = 'M-9 551C107 539 257 547 390 562S687 590 811 576S1050 556 1200 568Q1289 584 1363 562';
  const ground =
    path(
      'M-10 535C87 522 243 530 410 548S645 571 807 553S1056 539 1212 551Q1280 565 1360 545V770H-10Z',
      'url(#ground)'
    ) +
    path('M1017 569Q1138 551 1242 554Q1308 558 1350 546V614L1230 605Z', gray, 'opacity=".48"') +
    line(
      'M1130 565H1170M1179 568H1200M1243 558H1283M1296 563H1318M1220 578H1294M1231 568H1247M1318 573H1340',
      tin,
      1.6,
      0.61
    ) +
    line(avenue, ink, 14) +
    line(avenue, slate, 10) +
    path(avenue, 'none', 'stroke="var(--paint-rim)" stroke-width="1.5" stroke-dasharray="7 12" opacity=".44"') +
    path('M0 590Q157 543 338 581Q534 631 700 612T963 583Q1143 570 1344 598V765H0Z', coal) +
    path('M-4 628C162 555 390 632 553 627S826 616 977 603S1188 645 1352 592V765H-4Z', green) +
    path('M0 646Q148 609 350 635Q573 668 857 636T1351 634V765H0Z', slate);
  const highway =
    path(
      'M609 581Q715 572 764 583C811 594 720 601 685 612S582 647 683 674Q803 707 935 779H555Q433 695 515 650C576 615 717 602 720 593Q725 586 609 584Z',
      'url(#lane)'
    ) +
    line('M739 584C806 600 501 606 565 673Q589 697 677 726', tin, 1.65, 0.87) +
    line('M751 586C783 596 665 609 636 629S603 668 702 698Q775 719 835 758', tin, 2, 0.76) +
    path(
      'M751 587C790 602 478 618 621 683Q767 749 777 776',
      'none',
      'stroke="var(--paint-plate)" opacity=".52" stroke-width="2" stroke-dasharray="7 9"'
    );
  const front = path('M-10 675Q183 622 428 683T941 672Q1176 614 1360 669V764H-10Z', green);
  const evergreens = trees([
    [3, 611, 0.67],
    [25, 622, 0.43],
    [265, 595, 0.24],
    [398, 602, 0.36],
    [571, 598, 0.52],
    [601, 603, 0.32],
    [760, 613, 0.65],
    [801, 622, 0.45],
    [970, 599, 0.28],
    [1100, 611, 0.45],
    [1311, 610, 0.43],
    [1340, 613, 0.76],
  ]);
  const edge = trees([
    [-7, 687, 0.9],
    [39, 670, 0.49],
    [310, 667, 0.52],
    [349, 671, 0.32],
    [998, 682, 0.35],
    [1030, 678, 0.46],
    [1314, 682, 0.53],
    [1344, 678, 0.7],
  ]);
  sky.innerHTML = `<svg id="landscape" aria-hidden="true" viewBox="0 0 1344 756" width="100%" height="100%" preserveAspectRatio="none" stroke="var(--paint-night)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
  <defs>
   <linearGradient id="stone"><stop stop-color="var(--paint-road)"/><stop offset=".63" stop-color="var(--paint-castle)"/><stop offset="1" stop-color="var(--paint-rock)"/></linearGradient>
   <linearGradient id="ground" x2="0" y2="1"><stop stop-color="var(--paint-stone)"/><stop offset="1" stop-color="var(--paint-road)"/></linearGradient>
   <linearGradient id="lane" x2=".15" y2="1"><stop stop-color="var(--paint-stone)"/><stop offset="1" stop-color="var(--paint-castle)"/></linearGradient>
   <linearGradient id="shoreBeam"><stop stop-color="var(--tool-tier-7)" stop-opacity=".71"/><stop offset="1" stop-color="var(--tool-tier-7)" stop-opacity="0"/></linearGradient>
  </defs>
  <g data-town>
   <g stroke="none" opacity=".27">${ridge}</g>
   <g data-terraces opacity=".85">${terraces}</g>
   <g opacity=".53">${forest}</g>
   <g opacity=".86">${ground}</g>
   <g data-front opacity=".52">${front}</g>
   <g data-highway>${highway}</g>
   <g data-place-group>${landmarksMarkup}</g>
   <g opacity=".8" data-forest>${evergreens}</g>
   <g data-edge opacity=".55">${edge}</g>
  </g>
 </svg>`;
  const landscape = sky.querySelector('#landscape'),
    flags = [...landscape.querySelectorAll('[data-banner]')];
  const beamNode = landscape.querySelector('[data-beam]'),
    sail = landscape.querySelector('[data-sail]');
  const views = [...landscape.querySelectorAll('[data-place]')].map((e) => ({
    node: e,
    lights: e.querySelector('[data-light]'),
  }));
  const town = landscape.querySelector('[data-town]');
  // At phone width, two terraces keep the buildings on either side of the figure.
  const desktop = [
    [79, 538, 0.74],
    [204, 540, 0.71],
    [333, 552, 0.81],
    [472, 564, 0.9],
    [884, 561, 0.92],
    [1018, 558, 0.86],
    [1140, 561, 0.86],
  ];
  const split = [
    [100, 375, 1.07],
    [283, 390, 1.06],
    [88, 528, 1.03],
    [277, 544, 1.1],
    [1066, 390, 1.08],
    [1255, 375, 1.03],
    [1129, 548, 1.37],
  ];
  function fit() {
    const w = landscape.clientWidth,
      h = landscape.clientHeight;
    if (!w || !h) return;
    const phone = stage.classList.contains('phone');
    const ratio = ((w / h) * 756) / 1344;
    const drop = phone ? 0 : Math.max(-2, Math.min(35, (0.89 - ratio) * 132));
    // Extend the road below the feet as the viewport gets taller.
    // Cancel that extra stretch on the buildings to keep their proportions.
    const stretch = phone ? 1 : 1 + (Math.max(0, h - 900) * 1.1) / h;
    town.setAttribute('transform', `translate(0 ${drop + 756 * (1 - stretch)}) scale(1 ${stretch})`);
    const places = phone ? split : desktop;
    views.forEach(({ node }, i) => {
      const [x, y, s] = places[i];
      const sy = phone
        ? Math.min(0.89, ratio * s)
        : Math.min([0.55, 0.577, 0.73, 0.83, 0.81, 0.747, 0.695][i], s * ratio);
      const sx = phone ? sy / ratio : Math.max(s * 0.62, Math.min(s, (1.17 * sy) / ratio));
      node.setAttribute('transform', `translate(${x} ${y}) scale(${sx} ${sy / stretch})`);
    });
  }
  const observer = window.ResizeObserver && new window.ResizeObserver(fit);
  observer?.observe(landscape);
  fit();
  let current = -1,
    flash;
  const dim = (el, v) => el.setAttribute('opacity', v.toFixed(3));
  const smooth = (v) => {
    v = Math.max(0, Math.min(v, 1));
    return v * v * (3 - 2 * v);
  };
  function chapter(from, to, p) {
    if (from === to && current === to) return;
    flash?.cancel();
    flash = null;
    const same = from === to;
    // Match the light to the selected chapter. One set of windows at a time.
    const active = same || p >= 0.5 ? to : from;
    const power = same
      ? 1
      : p < 0.5
        ? 1 - 0.94 * smooth((p - 0.26) / 0.24)
        : 0.06 + 0.94 * smooth((p - 0.5) / 0.25);
    for (let i = 0; i < views.length; i++) {
      const v = views[i];
      if (i === active || v.node.hasAttribute('data-active')) {
        v.node.toggleAttribute('data-active', i === active);
        dim(v.lights, i === active ? power : 0);
      }
    }
    current = same ? to : -1;
  }
  function retrace(i) {
    flash?.cancel();
    flash = views[i].lights.animate?.([{ opacity: 0.08 }, { opacity: 1 }], {
      duration: 680,
      easing: 'cubic-bezier(.2,.72,.25,1)',
    });
  }
  function pose(t) {
    flags.forEach((flag, i) => {
      const a = 1.85 * Math.sin(t * 1.6 + 0.7 * i),
        b = 1.9 * Math.cos(t * 1.6 + 0.7 * i);
      flag.setAttribute('d', `M0 1Q9 ${-2 + a} 15 4T31 ${5 + b}L28 ${16 + b}Q20 19 14 15T0 13Z`);
    });
    beamNode.setAttribute('transform', `rotate(${3.7 * Math.sin(t * 0.66)} -7 -85)`);
    sail.setAttribute(
      'transform',
      `translate(0 ${1.28 * Math.sin(t * 1.46)}) rotate(${0.83 * Math.sin(t * 1.06)})`
    );
  }
  chapter(0, 0, 1);
  pose(0);
  return {
    pose,
    chapter,
    retrace,
    fit,
    destroy() {
      observer?.disconnect();
      flash?.cancel();
    },
  };
}
