import { tool } from './tools';
// The art lives in a 384 × 512 coordinate system. The staff and soles meet y=492.
export const DrawRyan = (() => {
  const ink = 'var(--paint-outline)',
    rim = 'var(--paint-edge)',
    skinLine = 'var(--paint-dimple)',
    brown = 'var(--paint-root)',
    white = 'var(--rd-paper)';
  const P = (d, f = 'none', s = 'none', w = 1, a = 1) =>
    `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`;
  const L = (d, s, w = 1, a = 1) => P(d, 'none', s, w, a);
  const E = (x, y, rx, ry, f, s = 'none', w = 1, a = 1) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`;
  const G = (stuff, tr = '', id = '', a = 1) =>
    `<g${id ? ' data-part="' + id + '"' : ''}${tr ? ' transform="' + tr + '"' : ''}${a === 1 ? '' : ' opacity="' + a + '"'}>${stuff}</g>`;
  const double = (stuff, x = 384) => stuff + G(stuff, 'translate(' + x + ' 0) scale(-1 1)');
  const U = (name) => 'url(#rd-' + name + ')';
  const stops = (s) =>
    s
      .split(' ')
      .map((c, i, A) => '<stop offset="' + (i / (A.length - 1)).toFixed(3) + '" stop-color="' + c + '"/>')
      .join('');
  const grad = (key, c, dir = '.3 1') =>
    '<linearGradient id="rd-' +
    key +
    '" x2="' +
    dir.split(' ')[0] +
    '" y2="' +
    dir.split(' ')[1] +
    '">' +
    stops(c) +
    '</linearGradient>';
  const spot = (key, c, x = 0.42, y = 0.27, r = 0.7) =>
    '<radialGradient id="rd-' +
    key +
    '" cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    r +
    '">' +
    stops(c) +
    '</radialGradient>';
  const palette = () =>
    spot('face', 'var(--paint-paper) var(--paint-skin) var(--paint-chin) var(--paint-shadow)', 0.43, 0.43, 0.62) +
    grad('skin', 'var(--paint-sun) var(--paint-cheek) var(--paint-ear)') +
    grad('ear', 'var(--paint-shadow) var(--paint-skin) var(--paint-ear)') +
    grad('hair', 'var(--paint-lock) var(--paint-hair) var(--paint-root) var(--paint-oak)', '.25 .75') +
    grad('fringe', 'var(--paint-strand) var(--paint-lock) var(--paint-bronze) var(--paint-root)', '.5 1') +
    grad('silver', 'var(--paint-temple) var(--paint-temple-low) var(--paint-grain)') +
    grad('sea', 'var(--paint-iris-shade) var(--paint-iris) var(--paint-eye)', '0 1') +
    grad('frames', 'var(--paint-water) var(--paint-sky) var(--paint-azure) var(--paint-jeans-deep)') +
    grad(
      'glass',
      'var(--paint-ocean) var(--paint-water) var(--paint-sky) var(--paint-water) var(--paint-ocean)',
      '.85 .65'
    ) +
    grad('tshirt', 'var(--paint-ember) var(--paint-fire) var(--paint-fire)', '1 .48') +
    grad('cloth', 'var(--paint-slate) var(--paint-rock) var(--paint-fabric) var(--paint-night)') +
    grad('jersey', 'var(--paint-tire) var(--paint-metal) var(--paint-fabric)', '1 .3') +
    grad('denim', 'var(--paint-jeans) var(--paint-jeans-low) var(--paint-seam) var(--paint-jeans-deep)', '1 .2') +
    grad('blue', 'var(--paint-sky) var(--paint-cobalt) var(--paint-sapphire) var(--paint-deep)') +
    grad(
      'gold',
      'var(--paint-paper) var(--paint-gold-edge) var(--paint-amber) var(--paint-gold) var(--paint-copper)',
      '.18 1'
    ) +
    grad(
      'goldEdge',
      'var(--paint-stamp) var(--paint-gold) var(--paint-gold-flash) var(--paint-gold) var(--paint-rust) var(--paint-gold-light)',
      '1 .3'
    ) +
    grad(
      'armor',
      'var(--paint-tire) var(--paint-metal) var(--paint-fabric) var(--paint-rock) var(--paint-night)'
    ) +
    grad('iron', 'var(--rd-paper) var(--paint-ice) var(--paint-silver) var(--paint-stone) var(--paint-plate)') +
    grad('shoe', 'var(--paint-gold) var(--paint-flare) var(--rd-signal-orange) var(--paint-cloth)') +
    grad('sole', 'var(--paint-tooth) var(--rd-hairline) var(--paint-plate)') +
    grad(
      'cape',
      'var(--paint-silk) var(--rd-signal-orange) var(--paint-brick) var(--paint-cinder) var(--paint-silk) var(--paint-fire) var(--paint-silk)',
      '1 .15'
    ) +
    grad(
      'violet',
      'var(--paint-violet) var(--paint-iris-light) var(--paint-heather) var(--paint-violet) var(--paint-plum)',
      '1 .1'
    ) +
    grad(
      'lining',
      'var(--paint-violet-deep) var(--paint-violet) var(--paint-plum) var(--paint-violet-deep) var(--paint-plum) var(--paint-heather) var(--paint-violet-deep)',
      '1 .18'
    ) +
    grad(
      'silk',
      'var(--paint-fire) var(--paint-sunset) var(--paint-fire) var(--paint-red) var(--paint-silk)',
      '1 .12'
    ) +
    grad('indigo', 'var(--paint-ocean) var(--paint-jeans) var(--paint-twill) var(--paint-deep)', '1 .33') +
    spot(
      'obsidian',
      'var(--paint-temple-low) var(--paint-stone) var(--paint-rock) var(--paint-night)',
      0.56,
      0.32,
      0.77
    ) +
    grad(
      'alloy',
      'var(--paint-ice) var(--paint-steel) var(--paint-rim) var(--paint-ice) var(--paint-slate)',
      '.17 1'
    ) +
    grad(
      'sashIris',
      'var(--paint-plum) var(--paint-heather) var(--paint-iris-light) var(--paint-violet) var(--paint-iris-light) var(--paint-violet)',
      '1 .12'
    ) +
    grad(
      'sashFire',
      'var(--paint-rust) var(--paint-fire) var(--paint-ember) var(--paint-brick) var(--paint-flare) var(--paint-rust)',
      '1 .12'
    ) +
    grad(
      'edgeRound',
      'var(--paint-gold-light) var(--paint-gold-edge) var(--paint-gold) var(--paint-rust)',
      '.14 1'
    ) +
    grad('edgeGold', 'var(--paint-gold-light) var(--paint-gold) var(--paint-amber)', '1 .05') +
    spot('ember', 'var(--paint-paper) var(--paint-gold) var(--paint-fire) var(--paint-silk)', 0.33, 0.2, 0.94) +
    spot('corona', 'var(--paint-light) var(--paint-sunset) var(--paint-cloth)');
  // Landmarks share the same origin across all seven heads. The eyebrows, eyelids,
  // pupils, expression and lenses can still be posed separately at any scale.
  // Let the cheeks and both corners lift a little. The centre of the closed mouth rests.
  function expression(s = 0) {
    const left = 39.5 - 0.68 * s,
      right = 78.9 + 0.88 * s;
    const ly = 114.09 - 1.02 * s,
      ry = 114.39 - 1.79 * s;
    return [
      `M${left} ${ly}C46.7 116.1 52.5 115.8 58.6 116.5C65.4 116.3 71 116.1 ${right} ${ry}Q71 119.62 59.1 119.76Q47 119.45 ${left} ${ly}Z`,
      `M${left} ${ly}C44.4 ${115.72 - s * 0.39} 51 117.03 58.9 117.06C66.7 117.12 73 ${116 - s * 0.7} ${right} ${ry}`,
      `M${left - 1.3} ${ly + 0.95}Q${left - 0.78} ${ly - 0.45} ${left + 1.12} ${ly + 0.34}M${right - 1} ${ry + 0.35}Q${right + 0.58} ${ry - 0.42} ${right + 1.35} ${ry + 0.7}`,
    ];
  }
  function haircut(k, tint, line) {
    if (k < 2) {
      const school =
        'M15 85L10 61L8 63L8 44L5 46Q6 35 15 31L11 30Q17 22 26 20L23 17L36 18Q43 12 56 11L53 8Q64 10 73 3L72 8Q80 8 86 5L85 10Q97 10 102 23L106 20L106 29L112 28L110 36Q115 38 114 44L111 42L111 56L109 55L105 85';
      const outer =
        k === 1
          ? school
          : 'M15 85Q12 77 10 67L7 72L8 52L5 55L8 42L5 43Q6 34 17 29L10 28L24 20L18 16Q28 13 40 16L37 11L52 12L61 3L62 10Q73 6 86 6L82 11L101 14L98 17L108 27L105 28L112 28L110 36Q115 38 114 44L111 42L114 62L110 59L111 74L107 69L105 85';
      const inner =
        'L101 76L98 60Q95 47 88 42.55Q75 38.55 65 43.55Q51 39.55 40 36.55Q31 36.55 25 50L20 65L17 81Z';
      const silver =
        k === 1
          ? G(
              double(
                P('M10 53L20 41L17 49L21 46L14 66Z', U('sides')) + line('M13 54L16 47M15 60L18 53', 'ash', 1.1),
                120
              ),
              '',
              'silver',
              0.145 * (1 - 0.85) * (1 - 0.85)
            )
          : '';
      const waves =
        P(outer + inner, U('crop'), ink, 2.55) +
        '<clipPath id="rd-cut"><path d="' +
        outer +
        inner +
        '"/></clipPath><g clip-path="url(#rd-cut)">' +
        tint('M10 65L11 42L22 37L20 43L29 38L19 59L20 54L15 73Z M99 46L109 56L105 72L102 58Z', 'umber') +
        P(
          'M9 40Q14 26 30 25L23 22Q36 16 41 20Q48 7 68 12L47 21L43 29L34 25L27 34L25 30L14 37L15 34Z',
          U('wave')
        ) +
        P(
          'M33 28C36 13 60 14 77 3L74 12L94 5Q93 13 84 18Q100 9 100 25L103 20L101 32L110 26Q107 40 92 36L97 41C83 33 75 33 63 43Q51 36 49 27L46 33L40 23Z',
          U('wave')
        ) +
        P('M50 35Q48 18 71 13L65 22Q81 10 90 16Q66 22 64 39Q60 26 65 22Q54 25 54 36Z', U('lock')) +
        tint('M59 41Q65 21 87 22C96 21 94 25 102 24Q85 28 81 33Q70 35 65 41L64 35Z', 'roots') +
        P(
          'M23 25Q24 20 34 20L27 22L27 24ZM39 21Q42 15 58 14Q44 18 39 21M49 21Q51 17 63 14L58 18ZM67 22Q76 16 88 16Q77 18 67 22M79 24L91 20L87 23ZM92 30Q99 29 104 25Q99 31 92 30Z',
          U('sunshine')
        ) +
        line(
          'M14 40L19 36M15 46Q18 38 27 35M27 21Q34 20 37 25M37 33Q34 26 43 20M45 31Q41 21 56 17M55 33Q50 22 64 17M61 36Q57 24 73 20M68 36Q74 24 87 25M90 32Q100 34 105 30M104 44L108 48',
          'coal',
          1.35,
          0.74
        ) +
        line('M22 30L29 26M36 22L42 19M54 26L56 23M82 29L87 27M98 35L104 34', 'tan', 1.16, 0.81) +
        silver +
        '</g>';
      const front =
        P(
          'M26 34Q33 14 62 16L70 22Q59 25 64 42Q56 36 56 30Q50 39 55 46Q44 40 44 30Q34 36 36 45L32 40L27 49Z',
          U('wave')
        ) +
        line('M29 37Q35 25 48 22M48 38Q45 30 52 25', 'roots', 1.25) +
        line('M32 28Q40 20 54 20M38 30L45 25', 'hay', 1.48);
      const tousled =
        P(
          'M14 51Q14 33 30 26L23 25Q34 16 45 20Q52 14 66 14L62 18Q75 12 85 14Q72 17 66 27Q79 28 85 42L73 37Q72 45 65 49Q68 40 58 33L57 39L50 35Q45 46 53 56Q41 52 38 40L36 49L32 44Q26 59 19 61L22 49L18 56L19 41Z',
          U('wave')
        ) +
        P(
          'M20 56Q32 29 46 25L34 37L32 43L32 38Q25 52 20 56ZM47 51Q41 37 54 23Q46 39 51 43L48 41ZM59 27Q71 30 69 40Z',
          U('lock')
        ) +
        line('M18 40L31 30M28 31Q37 22 44 22M44 36Q48 22 62 19M55 27L64 21M72 31L78 36', 'hay', 1.35) +
        line('M28 42L33 36M39 43L41 33M54 34L56 29M61 34L65 39', 'roots', 1.4) +
        P('M88 38L99 34L105 44L99 42L104 60L98 55L91 43L86 46Z', U('crop'));
      return waves + (k === 0 ? tousled : G(front, 'translate(6 0.4) scale(0.925 0.972)'));
    }
    // Anchor both sideburns in the same place. Vary the silhouette and
    // the underside of the wave together so each cut reads at figure size.
    const shape = [
      // Print & packaging. A loose wave with two locks falling back over the brow.
      'M15 85L10 61L8 64L9 47L5 50Q6 36 17 30L11 30Q17 22 29 21L23 17Q30 14 46 15L42 11C56 13 69 8 76 3L74 9L94 8L91 12Q102 17 104 26L108 22L109 33L114 37L111 38L113 55L110 52L110 64L108 63L105 85L101 74L98 59Q94 44 85 42Q76 39 63 44L52 41Q52 45 56 49Q45 47 40 38Q33 40 30 48L30 43Q22 49 20 63L17 81Z',
      // Web design. Lift the front away from the brow, with a soft kink at the part.
      'M15 85L10 60L8 62L9 44L6 46Q7 31 22 24L18 22Q25 17 37 17L33 13Q43 11 53 12Q59 9 64 4L64 10Q74 6 86 6L82 10Q100 11 105 26L108 24L110 35L114 38L111 39Q114 51 110 66L108 64L105 85L101 72L98 59Q94 39 78 40Q74 40 67 43Q60 43 53 39Q47 41 40 36Q26 38 20 61L17 81Z',
      // Conferences. A low roll to the other side, split just right of centre.
      'M15 85L10 62L8 52L9 43L6 44Q8 31 19 26L16 23Q25 17 33 17L30 13Q44 13 54 6L53 9C62 5 74 5 84 13L92 12L90 15Q104 20 107 31L110 30L110 36Q116 45 109 65L105 85L101 73L98 58Q92 34 78 39L64 43L59 41Q52 44 43 42L47 39Q31 36 25 48L20 64L17 81Z',
      // Design systems. A higher brushed wave and a distinct left part.
      'M15 85L10 62Q7 51 10 39L7 41Q11 27 23 23L21 21Q25 17 35 17C45 10 51 11 62 6L61 9Q73 4 86 10L83 12Q102 14 106 29L109 28Q114 40 111 55L105 85L101 74L98 59Q94 40 81 40Q74 40 65 43Q53 42 39 36Q27 37 21 60L17 81Z',
      // Prototyping. Tapered sides and a short, swept-back wave above the goggles.
      'M15 85L10 62Q6 46 12 34L9 35Q15 22 30 19L28 17Q36 12 44 13Q51 8 62 6L60 9C70 5 85 8 90 14L95 14L94 16Q109 22 111 42Q113 54 105 85L101 75L98 59Q94 39 82 39Q69 42 64 42Q51 40 40 36Q27 36 21 61L17 81Z',
    ][k - 2];
    const strands = (light, mid, deep) =>
      P(light, U('sunshine'), 'none', 0, 0.86) + tint(mid, 'tan', 0.91) + tint(deep, 'coal', 0.71);
    const temples = double(
      tint('M8 61Q10 41 28 32L23 42L30 38Q20 53 16 78L15 64L13 73Z', 'umber') +
        tint('M10 55Q12 45 21 41Q14 47 13 57L17 51L14 65Z', 'maple', 0.77) +
        line('M12 40Q17 33 25 31M16 52Q19 45 24 42M13 60L14 56', 'roots', 1.33, 0.82),
      120
    );
    let crown;
    if (k === 2) {
      crown =
        P('M6 46Q12 29 27 27L21 24L42 16L54 20Q47 24 36 37L32 34Q19 36 13 47L14 40Z', U('wave')) +
        P(
          'M24 34Q33 15 60 14L54 11Q64 11 79 3L75 10L94 6L89 13Q104 12 103 30L109 27Q105 38 92 38L98 46Q83 36 64 44L56 43L61 50Q43 47 40 36L29 49L32 36Z',
          U('wave')
        ) +
        P(
          'M15 48C28 27 45 29 62 21Q77 16 84 10Q81 20 66 25L75 24C61 34 48 29 39 34L42 32Q35 35 27 44L29 38Z',
          U('lock')
        ) +
        P('M37 40C52 28 74 36 95 16Q90 31 69 34L78 33Q66 40 53 37Q51 41 55 49Q44 44 43 37Z', U('lock')) +
        tint('M63 43Q75 32 88 31L83 35Q96 32 101 25Q100 36 95 37L102 43Q78 35 63 43', 'roots') +
        strands(
          'M12 35Q16 27 31 26L22 29L24 29ZM29 27Q38 19 60 16Q48 21 41 21ZM42 27Q70 21 78 14Q70 24 42 27M56 32Q75 30 85 23Q78 31 56 32',
          'M16 39Q20 31 31 31L25 33ZM31 30Q36 26 49 24L40 27ZM54 14L72 9L64 13ZM91 17Q98 17 100 27L96 21ZM43 38Q46 42 52 46Q46 44 43 38ZM95 34L103 30L100 33Z',
          'M27 44Q30 33 47 30Q34 34 31 39ZM37 26Q47 21 55 21L47 24ZM42 36L51 33L47 36L48 42ZM55 40Q82 36 91 24Q87 34 73 37L80 36L65 43ZM90 33L98 24L96 29ZM98 42L101 36L110 46L104 43L104 48Z'
        ) +
        line('M20 25L32 23M29 34Q35 29 42 28M55 26Q73 22 81 16M90 25L93 21', 'hay', 1.02, 0.94);
    } else if (k === 3) {
      crown =
        P('M8 43Q17 26 25 27L22 23L42 15L54 23L36 36L38 31L22 39L24 34L13 43L16 37Z', U('wave')) +
        P(
          'M41 38Q33 26 44 19L39 16Q53 16 65 4L64 12Q80 5 91 7L86 12Q99 12 106 26L98 23L102 29Q81 23 67 40L61 43L56 36L52 40L48 31L49 37Z',
          U('wave')
        ) +
        P(
          'M19 39Q24 24 49 18Q36 24 38 34L33 32L26 41L28 34Z M44 29Q49 17 69 13Q51 22 53 31L57 24Q55 36 64 46Q56 43 51 37L50 31L47 37Z',
          U('lock')
        ) +
        P('M58 31Q67 17 89 16L78 21Q101 18 106 36L99 32L104 40Q81 31 66 44L63 42L69 34L60 37L64 26Z', U('lock')) +
        strands(
          'M12 36Q18 28 29 27Q20 30 12 36ZM25 25Q37 16 49 16L38 20ZM41 24Q46 15 62 12L51 18ZM57 24Q63 15 81 13Q66 18 57 24ZM77 26Q88 21 95 24L85 24Z',
          'M29 31L40 24L34 30ZM43 32Q41 25 50 21L46 27ZM55 28Q52 22 66 17L59 22ZM64 35L73 27L70 32ZM80 17Q92 12 96 18L90 16ZM96 32L106 38L98 36Z',
          'M17 41L22 33L28 30L22 36ZM30 39Q32 28 42 22L37 29L35 36ZM46 35Q42 25 57 18Q46 26 49 36ZM61 43Q54 36 63 23Q60 33 63 37L75 29L67 40ZM68 29Q78 19 96 20L84 22ZM82 39Q93 31 106 43L91 38Z'
        ) +
        line('M19 32L27 28M34 22L41 20M51 27Q54 18 68 14M68 25Q75 19 87 18M99 26L103 30', 'hay', 1.22, 0.93);
    } else if (k === 4) {
      crown =
        P(
          'M10 40Q12 27 25 26L20 23L41 16L44 22Q34 23 27 35L29 29Z M77 27L81 14Q101 14 108 35L101 30L105 38L91 30L98 39L78 35Z',
          U('wave')
        ) +
        P(
          'M20 37Q28 16 42 16L36 13L59 5L56 10C73 4 85 12 87 25L78 21L82 28Q73 26 67 39L54 43L59 37Q37 44 32 35L27 39L30 32Z',
          U('wave')
        ) +
        P(
          'M28 36Q39 30 51 21Q60 14 73 16C57 18 53 33 40 34L48 33L39 39L32 36Z M41 42C61 34 65 20 76 23Q68 25 66 32L70 29L65 41L58 45L59 39Z',
          U('lock')
        ) +
        tint('M65 43Q76 31 75 25Q81 26 84 32L82 28Q95 30 99 45L84 40Z', 'roots', 0.86) +
        strands(
          'M16 33Q21 25 32 24L24 29ZM28 27Q36 16 53 14L44 18ZM40 27Q56 10 73 13Q59 13 50 22ZM58 29Q68 16 79 21Q70 19 58 29ZM84 18Q98 18 103 27L96 22Z',
          'M17 39Q19 34 28 32L24 35ZM36 34L53 24L47 30ZM52 36Q66 23 69 24L59 33ZM72 10L81 15L74 13ZM85 24Q97 24 100 30L95 27ZM98 37L106 41L102 40Z',
          'M24 39L31 28L42 22Q32 30 31 37ZM34 38Q42 33 52 31L43 36ZM46 41Q63 34 66 26Q63 36 50 42ZM64 41Q74 28 72 24L76 27L72 35ZM77 20Q85 23 88 34L80 25ZM92 30Q101 32 108 40L103 37Z'
        ) +
        line('M21 29L28 25M35 24Q41 18 51 15M50 25Q63 14 73 16M63 32L69 27M88 22L94 24', 'hay', 1.18, 0.89);
    } else if (k === 5) {
      crown =
        P('M8 43Q11 30 22 28L21 25Q26 20 38 19L46 24Q29 26 25 33L27 28L16 41L18 35Z', U('wave')) +
        P(
          'M32 32C33 18 48 11 66 6L61 11C85 3 98 14 104 26L97 22L103 34L91 28L98 39Q86 33 70 40L60 43Q48 39 42 31L44 36Z',
          U('wave')
        ) +
        P(
          'M34 33C39 19 64 13 78 13C63 15 46 23 49 35L56 26L55 35L73 22L62 36L65 44L47 37L43 30L41 36Z',
          U('lock')
        ) +
        P(
          'M57 38C63 22 81 14 95 23Q80 22 71 34L79 30L69 42L61 43Z M81 39Q91 31 107 39L98 38L105 46L94 40L88 44Z',
          U('lock')
        ) +
        strands(
          'M12 36Q17 25 35 24Q22 27 12 36ZM36 28Q40 16 61 13C50 16 45 20 36 28ZM49 28Q64 11 86 15Q65 15 49 28ZM65 28Q74 19 86 21L78 23Z',
          'M17 38L27 30L24 34ZM45 30Q46 22 57 19Q48 26 47 34ZM51 34Q57 23 69 20L60 26ZM70 11L82 10L77 12ZM85 28L95 27L91 29ZM96 31L105 37L101 36Z',
          'M18 43Q22 33 38 24Q31 28 26 38ZM32 33Q34 24 50 17Q37 25 38 36ZM44 35Q42 28 51 24L47 31L51 38ZM59 43Q49 33 68 23Q57 32 59 43ZM64 44Q74 26 91 26Q76 29 70 42ZM89 34Q95 33 104 43L98 40Z'
        ) +
        line(
          'M19 29L26 26M42 26Q48 18 62 15M56 29Q63 21 73 19M78 27Q85 24 93 26M97 21L101 25',
          'hay',
          1.18,
          0.92
        );
    } else {
      crown =
        P(
          'M8 42Q13 25 36 21L30 17Q45 8 60 15L48 24Q29 22 20 38L21 33Z M78 32L85 15Q102 16 110 39L103 32L107 43L95 33Z',
          U('wave')
        ) +
        P(
          'M27 35C29 20 44 11 55 12L51 10Q64 8 77 9Q91 12 98 27L88 23L92 31Q81 29 68 40L58 42Q45 37 42 30L42 36L35 30Z',
          U('wave')
        ) +
        P(
          'M21 34Q27 21 46 16L39 23L48 18Q42 25 51 37L39 31L39 27L31 32L34 27Z M54 37Q45 22 62 14Q55 20 57 29Q62 18 82 13C67 21 65 29 66 41L61 43Z M68 33Q81 18 97 25L85 26L75 34Z',
          U('lock')
        ) +
        strands(
          'M11 36Q17 25 32 23Q22 26 11 36ZM28 25Q36 15 49 14Q39 17 28 25ZM42 27Q41 15 57 12Q46 17 42 27ZM53 26Q52 17 70 11Q58 17 53 26ZM64 26Q75 14 88 18Q78 17 64 26M91 20L104 28L98 22Z',
          'M19 35L28 25L25 31ZM34 28Q36 20 43 19L38 24ZM48 30Q41 22 53 17Q47 24 48 30ZM62 19L75 12L71 16ZM76 26Q83 19 94 21L89 23ZM98 29L105 38L103 32Z',
          'M19 43Q24 31 38 24L30 31ZM36 38Q29 31 42 21Q35 27 40 35ZM53 36Q43 20 59 15Q49 20 53 36ZM61 40Q51 26 64 19Q58 25 61 40ZM64 34Q68 17 86 17Q73 21 69 32ZM89 26Q99 28 106 39L96 32Z'
        ) +
        line(
          'M19 30L28 24M33 23Q40 16 46 16M49 24Q50 18 55 16M58 27Q59 20 63 18M71 26L77 22M95 23L101 29',
          'hay',
          1.15,
          0.92
        );
    }
    // Ash-blond strands emerge first in the short temple hair. Follow the part
    // above the frames where the strap hides the longer strands at Level 16.
    const grey = [0, 0, 0, 0, 0.115, 0.46, 0.56][k];
    let silver = '';
    if (grey) {
      const taper =
        P('M10 55Q15 44 24 40L16 52L24 46L17 62L16 59L15 73Z', U('sides'), 'none', 0, 0.79) +
        tint(
          'M10 51Q17 42 23 42L18 45ZM11 57Q15 46 20 45L16 51ZM14 69L14 60L18 53L16 61ZM16 67Q17 57 22 51L19 57Z',
          'ash',
          0.94
        ) +
        line('M11.4 48L15.5 43M14 55Q16 49 22 46M14.6 64L15 68', 'gloss', 0.87, 0.86) +
        line('M11.7 56L12.8 59M16 54L18.1 51M18.6 58L20.3 53.8', 'ash', 0.97);
      const threads =
        k === 5
          ? 'M14 40Q19 30 32 28Q20 33 14 40ZM21 40L26 33L29 32ZM38 30Q40 22 49 19L43 24ZM49 33Q51 23 64 19Q54 25 49 33ZM68 26Q73 20 82 21L75 22ZM96 30L103 35L99 34ZM98 37Q104 39 106 45Z'
          : 'M15 39Q18 30 27 27L22 30ZM25 32Q30 22 36 22L31 25ZM34 30Q35 21 46 17Q38 23 34 30ZM45 31Q42 21 52 16Q45 22 45 31ZM55 27Q54 22 58 19L56 23ZM62 26Q65 17 76 15Q68 19 62 26ZM78 23Q84 18 92 24L86 22ZM96 26Q102 28 105 35L100 30Z';
      const sun =
        k === 5
          ? 'M18 39L22 35M47 30L50 26M56 23L60 21M88 27L91 27'
          : 'M27 30L32 25M39 26L42 22M53 20L57 17M67 23L73 18M98 32L102 36';
      silver = G(
        taper +
          G(taper, 'translate(120 0) scale(-1 1)', '', 0.82) +
          (k > 4 ? tint(threads, 'ash') + line(sun, 'ash', 0.92, 0.95) : ''),
        '',
        'silver',
        grey
      );
    }
    return (
      P(shape, U('crop'), ink, 2.55) +
      '<clipPath id="rd-cut"><path d="' +
      shape +
      '"/></clipPath><g clip-path="url(#rd-cut)">' +
      temples +
      crown +
      silver +
      '</g>' +
      L(shape, ink, 1.24)
    );
  }

  function portrait(k) {
    const paint = (name) => `var(--portrait-${name})`;
    const tint = (d, c, a = 1) => P(d, paint(c), 'none', 0, a);
    const line = (d, c, w = 1, a = 1) => L(d, paint(c), w, a);
    const defs =
      '<defs>' +
      spot(
        'complexion',
        'var(--portrait-lit) var(--portrait-apricot) var(--portrait-honey) var(--portrait-shade)',
        0.395,
        0.425,
        0.69
      ) +
      grad(
        'jawline',
        'var(--paint-edge) var(--paint-edge) var(--paint-edge) var(--paint-edge) var(--paint-edge) var(--paint-root)',
        '0 1'
      ) +
      grad(
        'whisker',
        'var(--portrait-tan) var(--portrait-bevel) var(--portrait-roots) var(--portrait-coal)',
        '0 1'
      ) +
      grad('crop', 'var(--portrait-umber) var(--portrait-roots) var(--portrait-coal)', '.12 1') +
      grad(
        'wave',
        'var(--portrait-hay) var(--portrait-maple) var(--portrait-umber) var(--portrait-coal)',
        '.23 .92'
      ) +
      grad(
        'lock',
        'var(--portrait-tan) var(--portrait-maple) var(--portrait-roots) var(--portrait-coal)',
        '1 .65'
      ) +
      grad('sunshine', 'var(--portrait-gloss) var(--portrait-hay) var(--portrait-umber)', '.74 .2') +
      grad('waterline', 'var(--portrait-iris-dark) var(--portrait-iris-blue) var(--portrait-iris-glass)', '0 1') +
      grad('mouth', 'var(--portrait-mahogany) var(--portrait-russet)', '0 1') +
      grad('smile', 'var(--portrait-ivory) var(--rd-paper) var(--portrait-ivory)', '1 .14') +
      grad('earskin', 'var(--portrait-lit) var(--portrait-honey) var(--portrait-rose)', '.08 1') +
      grad('flax', 'var(--portrait-ash) var(--portrait-gloss) var(--portrait-tan)', '.35 1') +
      grad('sides', 'var(--portrait-ash) var(--portrait-tin) var(--portrait-umber)', '.24 1') +
      '</defs>';

    // One Design school outline and one set of landmarks for all seven chapters.
    // Only the haircut, temple streaks, stubble and equipment vary with the level.
    const h = 138.9;
    const skull =
      'M17 53Q25 25 59 26Q99 24 103 55L103.8 81L100.7 98Q98.19 111.39 95.09 116.39Q93.09 121.19 87.79 124.99L71.3 136.3Q67 138.9 60 138.9Q53 138.9 47.7 136.1L30.71 123.99Q22.71 117.39 22.51 109.89L17 96L16.6 76Z';
    const ears = double(
      P('M17.6 78.5C12.2 69 6 73 6.1 82.3Q6.3 101 19.8 104L21 95Z', U('earskin'), rim, 2.15) +
        tint('M17 81C10 77 8.6 82 13.4 92.7L12.3 95L18.1 99Z', 'rose') +
        line('M10.1 82Q12.1 76.4 15.2 82.4L13.1 87.8L16 92.5', 'mouth-line', 1.23, 0.7),
      120
    );
    // Short, angled strokes grow down the cheeks and turn at the chin.
    // A single clipped group keeps the hair inside the existing jaw.
    const density = [0, 0, 0, 0, 0.09, 0.174, 0.278][k];
    function beard() {
      const edge =
        'M17 78Q22 84 23 94Q26 103 35 107L40 115Q45 122 54 121L60 120L66 121Q76 122 82 112L86 107Q96 103 98 92L103 78L106 116L80 142H39L14 115Z';
      const shade =
        P(edge, U('whisker'), 'none', 0, 0.64) +
        tint(
          'M17 81L23 100Q27 112 36 116L45 126L56 128L62 127L72 129L90 113L101 90L102 112L76 141H44L16 118Z',
          'coal',
          0.22
        ) +
        tint(
          'M20 88Q26 102 34 104Q44 101 50 102Q60 104 70 102Q78 103 86 106Q96 101 101 84L91 112L84 120L80 114Q76 110 62 111L56 111Q42 109 39 114L38 116L29 111Z',
          'bevel',
          0.26
        ) +
        tint(
          'M33 113Q42 102 53 104L59 106L66 104Q81 104 86 117Q80 113 73 111L66 110L63 109L57 110Q43 109 36 115Z',
          'roots',
          0.34
        ) +
        tint('M48 118Q60 119.6 71 118.6L66 123L60 122L56 124Z', 'bevel', 0.61);
      const growth =
        'M19.2 86l1 3M21 93l.6 3.6M23 98l1.1 2M21 99l1 3M25 102l1 3M24 105l1.4 3M27.5 104l1.5 2.8M30 107l1.8 3M27 108l1.3 2.7M24 110l1.3 3M32 112l1.6 2M30 113l1.6 2.1M34 108.5l1.1 2M26.7 114l1.8 2.8M29.4 116.6l1.3 2.5M32 117l2 2M35.4 115l1.6 2.5M36 119l1.7 2.4M32.8 121l2.2 2M39 119l1.8 2.5M35.8 123l1.8 2.1M39 123l2.3 2.7M43 122l1.5 2M43.3 126.3l1.3 2.5M39.6 127l1.7 1.6M47 124l1 2M46 129l1.5 3M49.5 127l1 2M51 123l.9 2.4M53 127l.9 2M50 131l1.7 3M54 132l1.1 3M56.8 125l.5 2M57.6 129l.3 2M58.3 134l.3 1.7M55 120l.8 1.3M58 120l.2 1.6M37 109l-1 .8M38 110l-.7 1M40 108l-1.1 1.2M45 106l-1.6 .9M43 108l-1.1 1.1M48 107l-1 .8M51 105.5l-1.1 1.4M53 106.8l-1.1 1.1M57 106.3l-.4 1';
      const glints =
        'M24 100l.7 2M31 111l1.1 1.7M27 111l.9 1.4M33 115l1 1.3M38 121l1.3 1.5M43 124l.8 1M47 127l1.1 1.5M51 126l.6 1.6M53 131l.7 1.4M56 132l.6 1.6M49 108l.8-1';
      return G(
        shade + double(line(growth, 'coal', 0.66, 0.4) + line(glints, 'ash', 0.54, 0.36), 120),
        '',
        'stubble',
        density
      );
    }
    const whiskers = density ? beard() : '';
    const planes =
      P(skull, U('complexion')) +
      '<clipPath id="rd-jaw"><path d="' +
      skull +
      '"/></clipPath><g clip-path="url(#rd-jaw)">' +
      tint('M13 78L15 35L60 25L102 38L104 87L97 67L88 46Q76 40 60 45L45 39L33 40L24 55Z', 'bronze', 0.17) +
      tint('M89 45L101 57L101 95L97 100L94 86L96 70Z', 'bronze', 0.23) +
      tint('M18 77L24 63L28 52L23 76L21 88L23 99L19 94Z', 'lit', 0.51) +
      tint('M24 95Q28 91 34 92Q32 96 24 96Z M84 93Q90 90 94 94Q92 99 84 93Z', 'lit', 0.34) +
      tint('M21 103L32 97L43 97L33 102L27 111Z M77 98L94 100L91 111L84 104Z', 'rose', 0.22) +
      tint(`M17 89L25 107Q31 121 48 128Q62 132 75 125L90 113L100 87L103 147L14 147Z`, 'bevel', 0.02895) +
      tint(
        `M15 106Q25 124 35 ${h - 13}L49 ${h - 5}Q59 ${h - 1} 72 ${h - 6}L89 ${h - 18}Q95 110 102 94L103 149L11 146Z`,
        'mouth-line',
        0.108
      ) +
      tint(`M42 ${h - 14}Q55 ${h - 18} 74 ${h - 15}Q65 ${h - 7} 51 ${h - 10}Z`, 'lit', 0.22) +
      whiskers +
      '</g>' +
      P(skull, 'none', U('jawline'), 2.04);
    function eye(right) {
      const tag = right ? 'r' : 'l';
      const aperture = 'M26.9 81.9Q30 76.9 37.6 76.9Q44.7 76.9 50.3 82.7C45.1 87.9 32.2 88.4 26.9 81.9Z';
      const x = 38.9,
        dy = right ? 1.65 : 0.58;
      const pupil =
        E(x, 81.15, 5.52, 5.48, U('waterline'), 'var(--paint-pupil)', 1.02) +
        E(x, 81.1, 2.97, 3.27, 'var(--paint-pupil)') +
        E(x + (right ? 1.8 : -1.8), 79.2, 1.09, 1.14, white) +
        E(x + (right ? -2.7 : 2.7), 82, 0.59, 0.55, 'var(--paint-ice)');
      const iris =
        P(aperture, 'var(--paint-tooth)', paint('bronze'), 0.83) +
        '<clipPath id="rd-lid-' +
        tag +
        '"><path d="' +
        aperture +
        '"/></clipPath><g clip-path="url(#rd-lid-' +
        tag +
        ')">' +
        G(pupil, '', 'iris-' + tag) +
        tint('M24 65H54V84Q42 74 25 83Z', 'coal', 0.21) +
        '</g>' +
        tint(
          'M24.8 81.4Q26.8 81 28.6 78.7C34.2 74 45.2 73.6 50.8 83.1Q43.5 76.6 36.1 77.9Q32 78.2 27.4 82.3Z',
          'coal'
        ) +
        line('M26.6 81.6C31 75.4 43.8 74.8 50 82.4', 'roots', 1.27) +
        line('M27.4 81.7Q34 88.8 45 85.4', 'bronze', 0.83, 0.54);
      const brow = right
        ? 'M22.2 72C30 65.5 41.6 66.9 51.7 69.2L54.6 73.4Q51.8 74.5 45.7 72.7Q30.4 68.6 22.2 72Z'
        : 'M21.6 71.6C30.8 64.9 43.2 66.8 53.5 69.7L54.2 73.6Q48.3 73.5 42.3 71.6Q31.6 68.6 21.6 71.6Z';
      const eyePaint =
        tint('M21 74L28 69L50 70L55 75L56 83L49 79Q43 72 34 74Z', 'bronze', 0.32) +
        tint('M25 76Q36 69 48 74.3L51 79Q40 70 25 76', 'mouth-line', 0.18) +
        line('M27 77.6C33 71.8 43.2 72.7 48.9 78.6', 'mouth-line', 0.97, 0.55) +
        G(
          G(iris, '', 'eye-' + tag),
          'translate(39 81) scale(.96775 ' + (right ? 1.03955 : 1.05755) + ') translate(-39 -81)'
        ) +
        G(line('M26.5 81Q37 87 50.1 81.6', 'roots', 1.82), '', 'lid-' + tag, 0) +
        tint('M28 84.1Q36 89 45 86Q38.2 91 28 84.1', 'bronze', 0.125) +
        G(
          P(brow, U('crop'), paint('roots'), 1.32) +
            tint('M47.4 71L47 68.1L49.4 70.4L50 68.5L52.3 70.7L53.6 69.2L54.8 73.7L51.4 73.3Z', 'roots') +
            line('M28.3 68.6Q35.5 66.3 44 69.1', 'tan', 1, 0.68),
          '',
          'brow-' + tag
        );
      return G(eyePaint, right ? 'translate(120 ' + dy + ') scale(-1 1)' : 'translate(0 ' + dy + ')');
    }
    const nose = G(
      tint('M61 81L66.1 96.7L70.8 100.2Q68.9 105.7 59.8 106L51 103Q59.5 96.1 61 81Z', 'bronze', 0.33) +
        tint('M58.6 81.2L54.7 97.8L51 100Q58 97 61.7 101.3L60.3 94Z', 'sun', 0.76) +
        tint(
          'M48.3 101.3Q54.4 96.5 59 97.1Q66.8 97.6 69.8 101.6Q65 104.5 59 105.3Q53 103.6 48.3 101.3',
          'rose',
          0.67
        ) +
        line(
          'M48.8 97.8Q45.3 101.9 51 102.5M68.8 98.6Q73.1 102.1 67.4 103M55.6 103.9Q59.4 106.2 63.3 104.2',
          'mouth-line',
          1.33,
          0.89
        ) +
        tint('M49.6 102.7Q52 100 56.1 104L52.1 103.2ZM62.3 104.5Q66 100.9 68.9 102.9L66.9 103.1Z', 'maho', 0.88) +
        line('M54 99.5Q57.1 97.9 59.7 99.2', 'lit', 1.94, 0.89),
      `translate(59 81) scale(.96205 .93025) translate(-59 -81)`
    );
    // One continuous closed line. The expression changes only at its corners.
    const mouth = expression();
    const grin = G(
      tint(mouth[0], 'russet', 0.13) +
        line(mouth[1], 'maho', 1.28, 0.96) +
        line(mouth[2], 'mouth-line', 0.92, 0.55) +
        tint('M52 121.4Q59 122.1 65.5 121.55Q60 122.9 52 121.4Z', 'bronze', 0.19),
      '',
      'grin'
    );
    const hair = G(haircut(k, tint, line), 'translate(60 81) scale(1 .979) translate(-60 -81)', 'hair');
    // The outer rim projects beyond the lens seal and casts a shallow shadow.
    const brass = 'var(--paint-flag)',
      sun = 'var(--paint-gold-light)',
      shade = 'var(--paint-night)',
      ice = 'var(--paint-glint)',
      ray = 'var(--paint-sky)';
    const band = double(
      P('M10 39L23 36L23 49L11 53Z', U('jersey'), ink, 2.45) + L('M12 42L20 40', 'var(--paint-rim)', 1.42),
      120
    );
    const shadow = P('M13 41Q39 30 61 39Q88 31 107 41L106 51Q89 68 61 50Q37 66 13 51Z', ink, 'none', 0, 0.36);
    const cutout = 'M17 40L25 31L47 30L57 37L56 49L46 57L26 56L19 50Z';
    const tile =
      G(P(cutout, 'var(--paint-root)', 'var(--paint-root)', 3.25, 0.11), 'translate(.4 4.45)') +
      G(P(cutout, 'var(--paint-root)', 'var(--paint-root)', 1.92, 0.22), 'translate(.15 3.84)') +
      G(P(cutout, U('jersey'), ink, 2.18), 'translate(0 2.35)') +
      L('M20 51L26.5 57.2L46 58L55 50', 'var(--paint-rim)', 1.4, 0.68) +
      P(cutout, U('obsidian'), ink, 2.32) +
      P('M17.8 40L25.4 31.6L46.7 30.6L55.7 37L51 40L44 35L27 36L21 43Z', U('edgeGold')) +
      L('M20 38L25.6 31.7L45.8 30.8', sun, 1.21, 0.95) +
      P('M19.3 44L25 48L47 48L55.7 42L55.2 49L46 56.5L26.5 55.3L19.7 49Z', U('sashFire')) +
      L('M21 49L27 54.2L45 55.2L53.7 48.7', 'var(--paint-sunset)', 1.34, 0.95) +
      P('M20.8 40L26.6 33.8L45.7 32.85L53.7 38L53 47.4L44.6 53.6L28 53L22.4 48.2Z', U('reefLens'), shade, 2.14) +
      L('M22.3 41L27.4 35.2L45 34.3L52.3 38.8', 'var(--paint-navy)', 1.73, 0.73) +
      P('M27 35.6L44.7 34.9L51.6 39.7L51.5 41.2Q39 40 22.9 46L22.5 41Z', ice, 'none', 0, 0.17) +
      L('M27.4 41.6L32 36.8M29 47L39.2 36.3', ice, 1.83, 0.9) +
      L('M26 49L30 51L44 50.9L50 46.2', ray, 1.32, 0.75);
    const glintLight = P('M47 36L48.3 40L52 41L48.3 42L47 46L45.8 42L42 41L45.8 40Z', white, 'none', 0, 0.94);
    const facet =
      '<defs>' +
      grad(
        'reefLens',
        'var(--pd-teal) var(--paint-water) var(--paint-ocean) var(--paint-navy) var(--paint-night)',
        '.38 1'
      ) +
      '</defs>' +
      P('M50 37L60 35L70 37L68 51L60 48L52 51Z', ink, 'none', 0, 0.33) +
      P('M49 36L60 34L71 36L68 47L60 44L52 47Z', U('jersey'), ink, 2) +
      P('M60 34L65 39L60 44L55 39Z', U('ember'), ink, 1.52) +
      L('M57 39L60 35.8L62 38', sun, 1.13) +
      double(P('M11 39L21 36V50L12 52Z', U('armor'), ink, 2) + L('M14 42V47', brass, 2.1) + tile, 120) +
      G(glintLight, 'translate(120 0) scale(-1 1)');
    const goggles = G(shadow + band + facet, '', 'goggles');
    const cut = `translate(192 4.85) scale(0.7828 .912) translate(-60 0)`;
    const lips = G(
      tint('M32 116Q34 110 42 109L38 113Z M75 111Q84 112 85 117L80 115Z', 'bronze', 0.048) + grin,
      `translate(59 113.902) rotate(-.27) scale(0.95 1) translate(-59 -116)`
    );
    return G(
      defs +
        ears +
        planes +
        eye(false) +
        eye(true) +
        nose +
        lips +
        hair +
        (k === 6 ? G(goggles, 'translate(60 -3) scale(1.045 1.07) translate(-60 0)') : ''),
      cut
    );
  }
  // The feet and contact shadow are fixed landmarks across costume changes.
  function lowerBody(k) {
    const shoes =
      P(
        'M120 449L156 451L158 478Q153 482 145 482C132 491 105 495 98 487Q95 479 103 472L120 459Z',
        U('shoe'),
        ink,
        2.65
      ) +
      P(
        'M99 478Q104 487 129 481Q151 472 157 472L157 480L146 482Q121 497 99 488Q96 486 99 478Z',
        U('sole'),
        ink,
        1.9
      ) +
      P('M146 457L154 459L151 467L140 471L136 473L129 470Z', 'var(--paint-cloth)') +
      L('M102 475Q112 468 128 479M119 460L147 463', 'var(--paint-gold-edge)', 1.7) +
      L('M112 470Q122 468 132 474M117 465Q127 464 137 470M122 461Q132 461 140 465', 'var(--paint-light)', 2.35) +
      L('M147 469Q138 472 133 476', 'var(--paint-paper)', 1.6);
    // Denim is matte. Only the side seam, inside leg and hem catch a change of value.
    const pants = P(
      'M192 248L149 248Q141 269 139 312L134 347L136 361L128 394L118 436L119 440L113 450Q117 458 134 456L153 463Q162 464 161 453L165 444L163 439L170 402L175 379L177 363L192 303L207 363L209 379L214 402L221 439L219 444L223 453L231 463L250 456Q267 458 271 450L265 440L266 436L256 394L248 361L250 347L245 312Q243 267 235 248Z',
      'var(--paint-jeans-low)',
      ink,
      3.2
    );
    const leg =
      P(
        'M146 284L191 280L192 303L177 363L175 377L163 439L165 444L155 456L149 454L158 438L169 372L166 365L157 360Q172 361 171 346L182 304L172 295L148 289Z',
        'var(--paint-jeans-deep)',
        'none',
        0,
        0.45
      ) +
      P(
        'M141 347L149 357L161 361L151 361L143 359L137 367L136 360Z M120 438Q137 434 150 443L140 441Q130 437 117 445Z M117 451L124 447Q135 450 154 451L144 454L154 460L135 454Z',
        'var(--paint-seam)',
        'none',
        0,
        0.74
      ) +
      L('M148 297L143 343M140 367L125 432M125 448Q137 447 149 453', 'var(--paint-rim)', 1.45, 0.4) +
      L('M140 373L149 367M175 352L161 363M149 284Q169 300 176 294', 'var(--paint-jeans-deep)', 1.42, 0.55);
    return (
      double(shoes) + pants + double(leg) + L('M182 279Q182 307 194 304L197 281', 'var(--paint-jeans-deep)', 1.68)
    );
  }
  function neck(fitted = false) {
    const edge = fitted
      ? 'M173 114L211 114L212 131L215 135Q206 146 192 154Q178 146 169 135L172 130Z'
      : 'M174 112L211 112L211 131L216 135Q209 150 192 161Q173 149 168 135L173 131Z';
    const lining = fitted ? 'M163 136L173 133H211L221 136L192 180Z' : 'M160 137L173 133H210L223 137L192 175Z';
    return G(
      P(lining, U('tshirt'), brown, 2) +
        P(edge, U('skin'), brown, 1.85) +
        P('M173 120V129Q188 141 198 139L211 131V120Z', 'var(--paint-flush)', 'none', 0, 0.31),
      '',
      'neck'
    );
  }
  // The inner fold sits over the shoulder rim. Keep the front lip clear of the chest plate.
  function facing(k) {
    return double(
      P('M171 124C164 123 155 126 151 130Q152 143 165 154L178 159Q166 145 171 124Z', U('cloth'), ink, 2.15) +
        P('M169 126Q162 128 161 133L168 145L167 132Z', 'var(--paint-night)', 'none', 0, 0.6) +
        L('M154 130Q156 142 167 152', 'var(--paint-plate)', 1.42, 0.68) +
        (k === 5 || k === 6
          ? P('M157 131Q160 145 171 154L165 152Q156 143 154 132Z', k === 5 ? U('violet') : U('edgeRound')) +
            L('M155 132Q158 145 166 151', k === 5 ? 'var(--paint-lilac)' : 'var(--paint-gold-light)', 1.36)
          : '')
    );
  }
  // A rolled fleece collar opens into a short center zip. Plates and the pass sit over it.
  function quarterZip() {
    const night = 'var(--paint-night)',
      rim = 'var(--paint-rim)',
      steel = 'var(--paint-steel)';
    const roll =
      P(
        'M173 125Q155 123 144 137Q140 144 149 151L166 161Q174 167 185 180L192 181L178 154Q162 136 173 125Z',
        U('cloth'),
        ink,
        2.5
      ) +
      P('M171 126Q160 132 168 144L184 171L162 155Q141 143 149 136Q156 127 171 126Z', U('jersey'), ink, 1.8) +
      P('M171 126Q158 133 168 146L182 168L175 150Q166 135 173 126Z', night) +
      L('M157 130Q141 139 155 148L165 154', steel, 1.55, 0.72) +
      L('M148 151L167 164L180 177', night, 2.3, 0.44) +
      L('M166 141Q174 158 190 179', ink, 3.7) +
      L('M168 147Q175 161 187 176', rim, 1.34, 0.89);
    const placket =
      P('M186 176L192 179L198 176V208Q192 214 186 208Z', U('cloth'), ink, 1.52) +
      L('M192 180V207', night, 5) +
      L('M192 181V207', rim, 1.7) +
      L('M189 208H195', steel, 1.27, 0.74) +
      L('M186.5 180V206', rim, 0.94, 0.52);
    const slider =
      P('M188 178H196L195 184H189Z', U('iron'), ink, 1.63) +
      P('M190 182L194 182L195 192Q192 194 189 192Z', U('iron'), ink, 1.56) +
      L('M192 187V190', night, 1.7);
    return G(double(roll) + placket + slider, '', 'quarterZip');
  }
  function shirtPoints() {
    const seam = 'var(--paint-cinder)',
      shade = 'var(--paint-brick)';
    const leaf =
      P('M171 130L167 138L172 158L184 152L192 157L192 155Z', ink, 'none', 0, 0.4) +
      P('M172 128Q167 132 167 139L173 155L184 149L191 156Q174 142 172 128Z', 'var(--paint-fire)', seam, 1.65) +
      P('M171 133L169 139L174 152L182 149Z', 'var(--paint-flare)') +
      L('M169 138L174 152L181 149', 'var(--paint-sunset)', 1.12, 0.92) +
      L('M173 137Q177 144 184 149', shade, 1.14);
    return G(double(leaf), '', 'shirtCollar');
  }
  function shirtButton() {
    const placket =
      P('M188.5 153L192 155L195.5 153L195 172L192 177L189 172Z', 'var(--paint-fire)') +
      L('M188.5 154L189 170M195.5 154L195 170', 'var(--paint-brick)', 1.1, 0.69) +
      E(192, 163, 1.7, 1.7, 'var(--paint-light)', 'var(--paint-cinder)', 1);
    return placket;
  }

  const systemFit = 'translate(192 0) scale(.957 1) translate(-192 0)';
  // The shirt, sweatshirt and quarter zip all finish at the First sketch hem.
  // Fit changes across the shoulders only. The garment follows the breathing rig.
  const shirtDrop =
    'L141 250L138 258L140 261L134 293Q154 299 177 299L185 297L205 300Q225 301 250 293L244 259L246 254L241 221';
  function knitHem(hooded) {
    const cuff = 'M137 282Q165 288 192 287Q217 289 247 282';
    const rib =
      P(
        'M137 282Q165 288 192 287Q217 289 247 282L249 292Q225 299 205 299L185 296L177 298Q153 298 135 292Z',
        U('jersey'),
        'none',
        0,
        0.42
      ) +
      L(cuff, ink, 1.6, 0.78) +
      L('M139 284Q166 290 189 289M195 289Q217 291 245 284', 'var(--paint-rim)', 1.04, 0.54) +
      L('M138 290Q158 295 179 295M205 296Q230 296 246 290', 'var(--paint-metal)', 1.17, 0.69);
    const folds =
      P('M141 262Q192 251 243 262L246 282Q196 292 138 282Z', 'var(--paint-metal)', 'none', 0, 0.24) +
      double(
        P('M141 256Q147 256 155 253L146 266L141 282L143 263L149 259Z', 'var(--paint-slate)', 'none', 0, 0.39) +
          P('M145 249Q156 259 178 254L159 261L151 273L155 259Z', 'var(--paint-night)', 'none', 0, 0.6) +
          P('M152 283L165 269L160 284Z', ink, 'none', 0, 0.43) +
          L('M141 278L143 268', 'var(--paint-metal)', 1.38, 0.73)
      );
    const pocket = double(
      L('M168 257Q159 273 142 278', ink, 2.35, 0.9) +
        L('M168 260Q161 273 145 279', 'var(--paint-slate)', 1.34, 0.87) +
        L('M183 258V295', 'var(--paint-rim)', 1.21, 0.6)
    );
    return G(folds + rib + (hooded ? pocket : ''), '', 'knitHem');
  }
  function torso(k) {
    const tee = k <= 1;
    const base =
      P(
        'M173 119L171 134Q166 138 146 142L133 156L143 221' + shirtDrop + 'L251 156L238 142L213 134L210 119Z',
        k === 0 ? U('tshirt') : U('cloth'),
        ink,
        2.8
      ) +
      double(
        P(
          'M142 165L159 194Q159 218 175 221L181 248L143 245L149 207Z',
          tee ? 'var(--paint-cloth)' : 'var(--paint-night)',
          'none',
          1,
          tee ? 0.21 : 0.44
        ) +
          L(
            'M154 198L168 209M147 227L155 225',
            tee ? 'var(--paint-cloth)' : 'var(--paint-rim)',
            1.6,
            tee ? 0.25 : 0.6
          )
      ) +
      neck(k >= 2);
    const hem = double(
      P(
        'M142 244L161 248L151 253L142 283L148 255L142 258Z M160 296L166 274L166 296Z',
        'var(--paint-cloth)',
        'none',
        1,
        0.25
      ) + L('M137 289Q158 295 191 295', 'var(--paint-brick)', 1.55, 0.27)
    );
    if (k === 0)
      return base + hem + L('M163 138Q174 156 192 166Q212 154 221 138', 'var(--paint-cloth)', 1.84, 0.66);
    if (k === 1) {
      const opening = P(
        'M168 144Q179 154 192 161Q204 154 216 144L216 224L202 297L182 297L168 224Z',
        U('tshirt'),
        ink,
        2.16
      );
      const hood =
        P(
          'M185 193Q176 168 167 148Q162 135 173 126Q158 125 143 139L132 161L135 245L133 257L137 264L134 293Q153 299 177 299L185 297L187 261Z',
          U('cloth'),
          ink,
          2.6
        ) +
        P('M173 126Q156 132 167 143L183 180L149 150Q137 142 148 135Q158 124 173 126Z', U('jersey'), ink, 2.1) +
        L('M152 134Q142 138 151 146L164 154M142 160V199', 'var(--rd-steel)', 1.36, 0.7) +
        P('M152 141Q138 147 134 176L132 204L143 199L147 163Q147 151 157 147Z', 'var(--rd-ink)', ink, 2) +
        P('M133 170L146 171L145 181L132 180Z', U('iron'), ink, 1.65) +
        L('M136 175L143 176', 'var(--paint-road)', 3) +
        L('M165 163Q171 177 169 199', 'var(--paint-night)', 4) +
        L('M165 163Q171 177 169 199', 'var(--paint-ice)', 1.6) +
        L('M169 193V200', 'var(--paint-tooth)', 2.4);
      return (
        base +
        opening +
        double(hood) +
        knitHem(true) +
        ['var(--paint-gold)', 'var(--paint-ember)', 'var(--sticker-release-paper)']
          .map((c, j) => P('M' + (207 + 6 * j) + ' 198l-1 -23l2 -6l2 6v22Z', c, ink, 1.4))
          .join('') +
        P('M203 186L225 185L223 209L205 207Z', U('jersey'), ink, 1.5) +
        L('M207 189H221', 'var(--paint-steel)', 1.3)
      );
    }
    return base + knitHem(false) + (k >= 3 ? shirtButton() : '') + quarterZip();
  }
  function tire() {
    // The center rib follows the arc of the sleeve. Both sides use the same cross sections.
    const defs =
      '<defs>' +
      grad('rubber', 'var(--paint-stone) var(--paint-road) var(--paint-pine) var(--paint-night)', '0 1') +
      spot(
        'tread',
        'var(--paint-plate) var(--paint-rim) var(--paint-stone) var(--paint-pine)',
        0.31,
        0.05,
        0.99
      ) +
      grad('bead', 'var(--paint-temple-low) var(--paint-slate) var(--paint-rock) var(--paint-stone)', '.5 1') +
      '</defs>';
    const wall = P(
      'M104 192C106 151 132 133 156 138Q163 138 165 145Q144 158 142 193Q142 201 133 201L111 199Q102 198 104 192Z',
      U('rubber'),
      ink,
      3.1
    );
    const track = 'M105 191C107 151 130 134 158 139C141 153 137 172 135 194Q119 196 105 191Z';
    const ribs =
      P(track, U('tread'), 'var(--paint-night)', 2) +
      L('M114 193C115 173 124 147 143 139M121 194C122 170 132 147 149 139', 'var(--paint-night)', 2.1) +
      L('M115.5 192C117 169 125 148 143 140M123 193C124 170 133 149 150 139', 'var(--paint-plate)', 1.1, 0.55);
    const cuts = [
      'M106 185Q111 185 114 188L121 188Q127 184 135 187',
      'M107 178Q112 178 115 181L123 180Q129 176 136 179',
      'M108 171Q114 171 117 175L124 173Q131 169 137 172',
      'M111 164Q117 164 119 168L126 166Q133 162 139 165',
      'M115 157Q119 157 122 161L129 159Q135 156 142 159',
      'M119 151Q124 151 126 155L133 153Q140 150 145 153',
      'M124 146Q129 146 131 149L137 148Q143 145 149 148',
      'M130 142Q134 142 136 145L142 144Q149 141 153 144',
    ]
      .map(
        (d, i) =>
          G(L(d, 'var(--paint-ice)', 1.45, i > 2 ? 0.42 : 0.16), 'translate(.45 1.15)') +
          L(d, 'var(--paint-night)', i > 5 ? 1.35 : 1.86, 0.94)
      )
      .join('');
    const edge = 'M106 193Q110 197 132 197Q138 197 138 191Q141 161 161 143';
    const side =
      L(edge, 'var(--paint-night)', 7.9) +
      L(edge, U('bead'), 5.1) +
      L('M137 188Q141 157 159 143M108 194Q117 197 130 196', 'var(--paint-ice)', 1.05, 0.55) +
      L('M106 182Q111 154 130 144', 'var(--paint-plate)', 1.1, 0.5);
    return defs + G(double(wall + ribs + cuts + side), '', 'tires');
  }
  function conference() {
    const defs =
      '<defs>' +
      spot(
        'nickel',
        'var(--rd-paper) var(--paint-ice) var(--paint-plate) var(--paint-tire) var(--paint-stone)',
        0.51,
        0.36,
        0.76
      ) +
      grad('rolled', 'var(--paint-rim) var(--paint-ice) var(--paint-plate) var(--paint-road)', '.1 1') +
      '</defs>';
    const back =
      P('M105 174L99 192Q117 197 129 193L141 177Z', U('nickel'), ink, 2.95) +
      L('M102 189Q115 192 126 190L132 185', 'var(--paint-ice)', 2.5) +
      P('M106 177L103 184L135 188L145 175Z', ink, 'none', 0, 0.44);
    const collar =
      P('M131 143C133 119 151 134 154 156Q157 165 151 171L143 168Z', U('rolled'), ink, 2.4) +
      L('M136 135Q144 133 149 151', 'var(--sticker-release-paper)', 2.35);
    const plate =
      P('M101 175C102 158 117 141 131 140Q146 138 149 164Q146 181 124 179Z', U('nickel'), ink, 2.9) +
      P('M115 153Q123 144 132 145L137 151Q129 152 121 159Z', white, 'none', 0, 0.94) +
      P('M111 161L114 155L119 160L114 166Z', white, 'none', 0, 0.45) +
      L('M106 168Q109 151 127 144M136 145Q145 154 143 161', white, 1.46, 0.86) +
      E(141, 165, 3, 3, 'var(--paint-ice)', 'var(--paint-slate)', 1.28);
    const lip = 'M99 178Q101 175 107 176L127 178Q139 177 150 166';
    const hem =
      L(lip, ink, 8.6) +
      L(lip, U('rolled'), 5.25) +
      L('M101 176Q105 174 124 177Q135 177 148 166', white, 1.19, 0.92);
    const pass =
      double(P('M153 145L160 143L194 203L189 208Q167 181 153 145Z', U('tshirt'), ink, 2.1)) +
      P('M179 208H205Q207 208 207 210V234H177V210Q177 208 179 208Z', white, ink, 1.95) +
      P('M188 201H196L197 211H187Z', U('iron'), ink, 1.65) +
      L('M183 217H197', 'var(--paint-flare)', 2.75) +
      L('M183 222H201', 'var(--paint-rim)', 1.4);
    const link =
      L('M160 168Q192 180 224 168', ink, 5.7) +
      L('M160 167Q192 179 224 167', 'var(--paint-plate)', 2.16) +
      double(E(161, 167, 7.3, 7.85, U('armor'), ink, 2) + E(161, 166, 4.96, 5.2, U('nickel')));
    return defs + G(pass + double(back + collar + plate + hem) + link, '', 'conference');
  }
  function gem(x, y, r) {
    return G(
      E(0, 0, 15.3, 13.3, U('ember'), 'var(--paint-brow)', 2.55) +
        P('M-14 -2L-9 -10L-1 -12L5 -5L-6 -3L-8 5Z', 'var(--paint-gold)') +
        P('M5 -5L12 -4L14 1L8 10L3 5L-6 -3Z', 'var(--paint-flare)') +
        P('M-6 -3L3 4L-6 10L-12 6Z', 'var(--paint-fire)') +
        P('M3 4L9 10L-3 12L-7 10Z', 'var(--paint-red)') +
        P('M-6 -3L-1 -12L5 -5Z', 'var(--paint-gold-light)') +
        L('M-13 -3Q-12 -10 -3 -11', white, 1.9) +
        P('M-7 -13L-5 -8L-1 -7L-5 -6L-7 -1L-8 -6L-12 -7L-8 -8Z', white),
      'translate(' + x + ' ' + y + ') rotate(-33) scale(' + r / 15 + ')'
    );
  }
  // A ruler laid across the fitted shell. The spacing control becomes the pen's spark at Dive.
  function measureMarks(x, y, steps, stepSize, run, short, long) {
    return G(
      Array.from({ length: steps }, (_, j) =>
        L('M' + j * stepSize + ' 0v' + (j % 3 ? run * 0.55 : run), j % 3 ? short : long, j % 3 ? 1.18 : 1.62)
      ).join(''),
      'translate(' + x + ' ' + y + ')'
    );
  }
  function spacingMark(color) {
    return L('M-16 -5V5M16 -5V5M-11 0H11M-7 -4L-11 0L-7 4M7 -4L11 0L7 4', color, 1.95);
  }
  function sash(dive) {
    const edge = dive ? 'var(--paint-lock)' : 'var(--paint-plum)';
    const hi = dive ? 'var(--paint-gold-light)' : 'var(--paint-lilac)';
    const lo = dive ? 'var(--paint-gold-edge)' : 'var(--paint-iris-light)';
    const compass = 'M-21 -10H20L24 -6V6L20 10H-21L-24 6V-6Z';
    const tape = 'M-56 -11H51L55 -6V6L50 11H-62L-64 6L-60 -7Z';
    // The last level connects two control points in the space between the ruler marks.
    const trace =
      L('M18 3H29L35 -3H43', hi, 1.76) +
      E(44, -3, 2.17, 2.17, hi) +
      L('M21 -4H27', lo, 1.52) +
      L('M37 4H48', lo, 1.3);
    const woven =
      P(tape, ink, ink, 4.6) +
      P(tape, dive ? U('sashFire') : U('sashIris'), edge, 1.7) +
      L('M-58 -6L-55 -9H49L53 -5', hi, 1.55) +
      L('M-61 8H49', edge, 2.1) +
      (dive
        ? trace + G(trace, 'rotate(180)')
        : measureMarks(-51, -8, 8, 3.7, 6.8, lo, hi) + measureMarks(25.8, -8, 7, 3.7, 6.8, lo, hi)) +
      P('M-62 -10H-54L-50 11L-63 12L-65 8Z', U('jersey'), ink, 1.96) +
      L('M-55 -8L-52 10', dive ? hi : 'var(--paint-ice)', 2.33);
    const slider =
      P(compass, U('jersey'), ink, 2.4) +
      L('M-22 -5L-19 -8H19L22 -5', 'var(--paint-steel)', 1.4) +
      L('M-20 6H20', 'var(--paint-night)', 2.1) +
      spacingMark('var(--paint-glint)');
    return G(
      woven + (dive ? '' : slider),
      dive ? 'translate(192 195) rotate(-36) scale(.91 .86)' : 'translate(192 188) rotate(-36)'
    );
  }
  function systemPlate() {
    const lilac = 'var(--paint-lilac)',
      cyan = 'var(--paint-sky)',
      ice = 'var(--paint-ice)';
    const violet = 'var(--paint-heather)',
      purple = 'var(--paint-violet-deep)';
    const metal = (d, w = 3.6) =>
      L(d, ink, w + 2.8) + L(d, U('alloy'), w) + G(L(d, ice, w * 0.24, 0.78), 'translate(0 -.56)');
    const chest =
      P('M151 158L192 176L233 158L241 192L227 230L191 242L157 230L143 192Z', U('jersey'), ink, 2.8) +
      double(
        P('M153 157L178 169L192 175L192 223L155 209L147 180Z', U('obsidian'), ink, 2.4) +
          P('M150 177L163 190L177 199L185 217L155 206Z', 'var(--paint-leather)', 'none', 0, 0.85) +
          L('M151 176L163 190L172 194L178 209', ice, 1.95, 0.68) +
          L('M154 174L165 186L174 190', cyan, 1.7) +
          metal('M149 163L153 202L157 209L192 225', 2.2) +
          L('M155 215L187 230', violet, 2.4)
      ) +
      sash(false);
    // Two matched, swept caps carry the same set of registration points into Prototyping.
    const joint = E(153, 159, 6.4, 6.4, U('iron'), ink, 2.2) + E(153, 159, 3.59, 3.59, U('glass'), ink, 1.65);
    const under =
      P('M110 164L102 186Q115 194 135 191L149 167Z', U('jersey'), ink, 2.8) +
      P('M109 171L104 185L131 188L141 177Z', U('violet'), purple, 1.5) +
      L('M109 179L124 182L135 181', lilac, 1.62) +
      metal('M102 186Q114 192 134 190L142 178', 3.34) +
      P('M105 167L144 166L141 178L131 183L105 177Z', ink, 'none', 0, 0.58);
    const dome =
      P('M98 166C102 149 119 132 138 133Q150 134 154 158L134 176Z', U('obsidian'), ink, 3) +
      P('M104 162Q111 143 134 137L126 146L118 161Z', 'var(--paint-slate)', 'none', 0, 0.7) +
      L('M101 161Q113 139 134 136', ice, 1.9) +
      P('M137 135L151 160L134 174L109 168Q138 164 137 135Z', purple, 'none', 0, 0.52) +
      L('M106 163L109 156L114 152M134 142L140 145L144 153', cyan, 1.92) +
      G(
        P('M-12 0L0 -12L12 0L0 12Z', U('iron'), ink, 1.96) +
          P('M-9 0L0 -9L9 0L0 9Z', U('violet'), purple, 1.55) +
          P('M-9 0L0 -9V0Z', lilac) +
          P('M0 0H9L0 9Z', violet) +
          L('M-4 0L0 -4L4 0L0 4Z', ice, 1.06),
        'translate(125.5 153) rotate(-17)'
      );
    const rim =
      metal('M97 166L125 173Q133 175 137 171L153 159', 5.2) +
      L('M153 159Q150 139 139 131', ink, 10.52) +
      L('M153 159Q150 139 139 131', U('violet'), 7.24) +
      L('M151.6 156Q148 139 138 131', lilac, 1.9) +
      joint;
    return { torso: G(torso(5) + chest, systemFit), shoulders: G(double(under + dome + rim), systemFit) };
  }
  // At Dive the lead elbow bends over the pen. The other arm falls down the side.
  // Brass follows the plate edges, leaving the dark fabric and forearm visible.
  const brass = 'var(--paint-flag)',
    cloth = 'var(--paint-pine)';
  const bind = (d, w = 2.85) =>
    L(d, ink, w + 2.25) +
    L(d, U('brass'), w) +
    G(L(d, 'var(--paint-gold-light)', w * 0.27, 0.76), 'translate(0 -.7)');
  function diveBody() {
    const defs =
      '<defs>' +
      grad('brass', 'var(--paint-gold-light) var(--paint-flag) var(--paint-lock) var(--paint-flag)', '1 .36') +
      spot(
        'pauldron',
        'var(--paint-temple-low) var(--paint-slate) var(--paint-rock) var(--paint-night)',
        0.39,
        0.24,
        0.79
      ) +
      spot(
        'blackened',
        'var(--paint-grain) var(--paint-rock) var(--paint-pine) var(--paint-night)',
        0.49,
        0.3,
        0.91
      ) +
      grad('strap', 'var(--paint-bronze) var(--paint-hair) var(--paint-bronze) var(--paint-oak)', '.15 .97') +
      '</defs>';
    const helm = U('blackened');
    // All registration points use the same x=192 center as the face, pen and boots.
    const coat =
      G(
        P(
          'M166 134L135 149L114 199L132 221L138 238' + shirtDrop + 'L270 199L249 149L218 134Z',
          U('jersey'),
          ink,
          2.8
        ) + knitHem(false),
        'translate(192 0) scale(.87 1) translate(-192 0)'
      ) + G(neck(true) + shirtButton() + quarterZip(), systemFit);
    const star = 'M192 179Q194 192 204 195Q194 198 192 211Q190 198 180 195Q190 192 192 179Z';
    const badge = 'M192 174L212 189V201L192 217L172 201V189Z';
    const plate = 'M160 163Q192 175 224 163Q234 187 232 207Q209 213 192 224Q175 213 152 207Q150 187 160 165Z';
    const lower = 'M146 192L238 192L236 226L230 261L192 276L154 261L148 226Z';
    const bib =
      P(lower, helm, ink, 2.7) +
      P('M146 196Q192 214 238 196L229 228L192 246L155 228Z', U('armor'), ink, 2.26) +
      bind('M150 206Q152 221 157 228L192 246L227 228Q232 221 234 206', 2.84) +
      double(bind('M148 234L162 244L175 236M159 250L181 261', 2.13)) +
      P(plate, helm, ink, 3.25) +
      bind(plate, 3.11) +
      P('M165 172Q192 183 219 172L226 198L192 216L158 198Z', 'var(--paint-temple-low)', 'none', 0, 0.13) +
      double(
        P('M156 179L166 186L171 201L166 197Z', 'var(--paint-rock)') +
          L('M158 177L164 185L169 187', brass, 1.84) +
          E(166, 173.5, 4.65, 4.65, U('edgeRound'), ink, 1.83)
      ) +
      sash(true) +
      P(badge, U('obsidian'), ink, 3.7) +
      bind(badge, 2.26) +
      P('M192 176L208 190V200L192 214L176 200V190Z', U('blackened'), 'var(--paint-lock)', 1.21) +
      P(star, U('ember'), ink, 1.54) +
      P('M192 179Q191 191 180 195H192Z', 'var(--paint-gold-light)') +
      P('M192 211Q194 198 204 195H192Z', 'var(--paint-gold)') +
      P('M192 186Q193 194 199 195Q193 196 192 204Q191 196 185 195Q191 194 192 186Z', 'var(--paint-tooth)') +
      double(E(175, 195, 1.65, 1.65, brass, ink, 1.1));
    const skirt =
      double(
        P('M149 278L139 326Q156 326 173 310L180 281Z', helm, ink, 2.49) +
          bind('M140 322L141 326Q166 322 174 308L180 287', 2.46) +
          P('M151 268L141 301Q151 312 177 294L181 276Z', helm, ink, 2.4) +
          bind('M143 301Q149 310 176 294L180 281', 2.56)
      ) +
      P('M174 274H210L209 311L192 329L175 311Z', helm, ink, 2.6) +
      bind('M178 278V312L192 323L206 312V278', 2.74) +
      P('M144 261Q192 276 240 261L241 278Q192 296 143 278Z', U('strap'), ink, 2.82) +
      L('M149 265Q192 277 235 265', 'var(--paint-strand)', 1.46) +
      double(
        [153, 165, 177].map((x) => E(x, 277 - 0.0035 * (x - 192) ** 2, 1.77, 1.66, brass, brown, 1)).join('')
      ) +
      P('M180 270H204V286H180Z', U('brass'), ink, 2.1);
    const pad = divePad();
    const shoulders = G(G(pad, '', 'padL') + G(G(pad, 'translate(384 0) scale(-1 1)'), '', 'padR'), systemFit);
    return { torso: defs + coat + skirt + bib, shoulders };
  }

  function divePad() {
    // The same curve and hinge as Design systems, with a brass guard and a third tier.
    const metal = (d, w) =>
      L(d, ink, w + 3.2) +
      L(d, U('edgeRound'), w) +
      G(L(d, 'var(--paint-gold-flash)', w * 0.24, 0.9), 'translate(0 -.88)');
    const enamel = U('obsidian'),
      ridge = 'var(--paint-gold-light)';
    const lining =
      P('M115 163L105 199Q121 205 137 201L153 171Z', U('blackened'), ink, 2.8) +
      P('M110 176Q130 183 145 177L137 196L108 193Z', U('armor')) +
      metal('M105 198Q119 203 134 200L140 191', 3) +
      P('M108 180L106 192Q123 198 139 194L146 177Z', ink, 'none', 0, 0.66);
    const tier =
      P('M109 164L101 183Q113 190 135 189L149 171Z', enamel, ink, 2.7) +
      L('M112 177L110 184M124 179L123 187', 'var(--paint-rock)', 1.92) +
      metal('M101 184Q117 190 135 188L143 178', 4.06) +
      P('M105 162L150 160L140 179Q135 185 125 182L104 176Z', ink, 'none', 0, 0.69);
    const crown =
      P('M98 166C102 149 119 132 138 133Q150 134 154 158L134 176Z', U('pauldron'), ink, 3) +
      P('M103 165Q115 141 135 139Q128 144 126 153L116 166Z', 'var(--paint-rim)', 'none', 0, 0.36) +
      P('M134 135Q155 152 151 162L133 173L110 167Q138 162 134 135Z', 'var(--paint-night)', 'none', 0, 0.54) +
      L('M102 161Q113 138 134 136', 'var(--paint-ice)', 1.7, 0.9) +
      L('M107 157Q119 135 138 138', 'var(--paint-stone)', 1.37) +
      P('M110 148Q118 139 131 137L125 141L116 147L109 155Z', 'var(--paint-glint)', 'none', 0, 0.54) +
      L('M107 166Q108 158 114 156M136 143Q143 147 145 155', ridge, 1.42, 0.91) +
      L('M109 163Q115 159 116 162Q116 164 114 164M143 158C139 153 133 160 137 162Q138 163 139 161', brass, 1.8) +
      E(125.5, 152.3, 11.2, 10.1, U('goldEdge'), ink, 1.98) +
      gem(125.5, 151.6, 9.2);
    const rim =
      metal('M97 166L125 173Q133 175 137 171L153 159', 6.62) +
      L('M153 159Q150 139 139 131', ink, 12.1) +
      L('M153 159Q150 139 139 131', U('edgeGold'), 8.35) +
      L('M151.6 156Q148 139 138 131', ridge, 2.2, 0.85) +
      E(153, 159, 6.45, 6.45, U('goldEdge'), ink, 2.12) +
      E(153, 159, 3.74, 3.74, U('edgeRound'), 'var(--paint-rust)', 1.38);
    return lining + tier + crown + rim;
  }
  function diveCape(t, w) {
    const l = 90 + 3.6 * Math.sin(t * 1.5) + 9 * w,
      r = 294 + 4.1 * Math.sin(t * 1.5 - 0.7) + 26 * w,
      y = 427 + 1.8 * Math.sin(t * 1.4) - 21 * w;
    const back = P(
      `M136 155L246 150Q253 240 ${r} ${y - 11}Q${r - 30} ${y - 21} 216 ${y - 7}Q167 ${y + 4} ${l} ${y - 12}Z`,
      U('cape'),
      ink,
      2.72
    );
    const side =
      P(
        `M133 156C123 296 ${l} 379 ${l} ${y - 13}Q${l + 1} ${y + 2} ${l + 22} ${y + 12}Q${l + 14} 400 164 163Z`,
        'var(--paint-brick)',
        ink,
        2.67
      ) +
      P(
        `M133 197Q${l + 2} ${y - 63} ${l + 3} ${y - 13}Q${l + 3} ${y - 1} ${l + 20} ${y + 9}Q${l + 9} ${y - 42} 140 239Z`,
        'var(--paint-ember)'
      ) +
      P(`M138 174Q${l + 26} 311 ${l + 22} ${y + 7}Q${l + 14} ${y - 37} 130 210Z`, 'var(--paint-fire)') +
      P(
        `M243 156Q${r} 328 ${r} ${y - 16}Q${r} ${y + 1} ${r - 19} ${y + 7}Q${r - 10} ${y - 50} 216 155Z`,
        'var(--paint-cloth)',
        ink,
        2.76
      ) +
      P(
        `M247 233Q${r - 1} 361 ${r - 2} ${y - 15}Q${r - 2} ${y - 3} ${r - 16} ${y + 3}Q${r - 10} ${y - 33} 247 233Z`,
        'var(--paint-fire)'
      ) +
      L(
        `M124 275Q${l + 2} 385 ${l + 5} ${y - 7}M255 271Q${r - 3} 410 ${r - 5} ${y - 16}`,
        'var(--paint-sunset)',
        2.5,
        0.58
      );
    return back + side;
  }
  function arms(k) {
    const bare = k === 0;
    const shade = bare ? U('skin') : U('jersey'),
      outer = bare ? 'var(--paint-ochre)' : 'var(--rd-ink)';
    const base =
      P(
        'M117.5 167L144.5 177.5L146.5 215Q153 218.5 176 223.5L172 248.5C137.5 248.5 106 251 103.25 234C101.5 225 106 201 117.5 167Z',
        shade,
        ink,
        2.8
      ) +
      P(
        'M113 184.5L144 200.5L145.5 213L120.5 212.5Q113 214 107 223Z',
        bare ? 'var(--paint-flush)' : 'var(--paint-night)',
        'none',
        0,
        0.46
      ) +
      P(
        'M104.25 230C111 248 145 244 174 239.5L172 248Q109 249 104.25 230Z',
        bare ? 'var(--paint-lip)' : 'var(--paint-night)',
        'none',
        0,
        0.65
      ) +
      L('M114 220.5Q126.5 211.5 145 215', outer, 1.65) +
      L('M113 223.5Q130 215.5 150 221', bare ? 'var(--paint-sun)' : 'var(--paint-rim)', 1.5, 0.78);
    const sleeve = bare
      ? P('M151 141Q121.5 142.5 112 162L98 198.5L145.5 211L148.5 185', U('tshirt'), ink, 2.8) +
        L('M102 194.5L141.5 205', 'var(--paint-cloth)', 1.6, 0.52) +
        P('M144.5 172Q139 189 131 193L143.5 191L140 205L145.5 205Z', 'var(--paint-red)', 'none', 0, 0.44)
      : P('M139 145Q112.5 147 106 178L103.25 214.5Q111 211 121 213L142 210.5L146.5 182', U('jersey'), ink, 2.6) +
        L('M113 205.5Q122 204 136.5 210.5L132.5 203.5L138.5 204.5', 'var(--paint-fabric)', 2) +
        P('M160.5 221L174 221.5L175 249.5L160.5 250.5Q152.5 235 160.5 221Z', U('cloth'), ink, 1.8) +
        L('M161 229V240', 'var(--rd-graphite)', 1.2);
    return double(base + sleeve);
  }
  function hands(armored = false, dive = false) {
    const far =
      P(
        'M214 224Q206 217 191 225L176 235Q166 240 168 249L172 252Q174 260 182 256Q186 263 191 257Q204 260 212 246L218 241Q222 232 214 224Z',
        U('skin'),
        ink,
        2.1
      ) +
      L('M172 252L179 244M182 256Q183 249 189 246M191 257Q194 250 197 249', skinLine, 1.6) +
      L(
        'M214 224Q206 217 191 225L176 235Q166 240 168 249L172 252Q174 260 182 256Q186 263 191 257Q204 260 212 246L218 241Q222 232 214 224Z',
        ink,
        2.1
      );
    const near =
      P(
        'M166 226L179 221Q186 219 192 222L210 232Q214 236 214 242Q212 247 208 244Q208 250 202 249Q201 255 196 253L189 247L182 246L176 248L166 244Q161 236 166 226Z',
        U('skin'),
        ink,
        2.35
      ) +
      P('M166 226Q180 222 187 223L207 234L185 228Q173 232 166 236Z', 'var(--paint-sun)') +
      L('M191 227L204 236L208 244M186 233L198 240L202 249M182 238L190 242L195 250', skinLine, 1.4) +
      L('M174 225L183 222M198 235L194 232', 'var(--paint-light)', 1.55) +
      L(
        'M166 226L179 221Q186 219 192 222L210 232Q214 236 214 242Q212 247 208 244Q208 250 202 249Q201 255 196 253L189 247L182 246L176 248L166 244Q161 236 166 226Z',
        ink,
        2.35
      );
    if (!armored) return G(far + near, '', 'hands');
    const mitt =
      P(
        'M163 225L177 221Q183 219 190 222L198 227L189 227L184 231L180 237L177 245L166 245L161 240Z',
        U('jersey'),
        ink,
        1.98
      ) +
      P('M165 228L177 224L184 225L176 240L166 239Z', U('cloth')) +
      L('M164 242L176 243L182 231L188 226L195 226', brass, 1.64) +
      L('M164 228L176 225', 'var(--paint-rim)', 1.48) +
      P('M172 229L176 233L172 237L168 233Z', U('ember'), ink, 1.27);
    return G(G((dive ? '' : far) + near + (dive ? mitt : ''), 'translate(0 10.5)'), '', 'hands');
  }
  function vambrace(dive, lead) {
    const shell = 'M-14.9 10Q-6.5 2 6 4Q15.75 4 16.9 16L12.5 52Q11.5 58 7.5 58H-10.5Q-15.9 36-14.9 10Z';
    const trim = 'M-11.9 13Q-5.5 6 5 7Q13.75 7 13.85 17L9.5 52Q9.5 55 5.5 55L-8.5 54Q-12.85 32-11.9 13Z';
    const inlay = dive ? 'var(--paint-gold-light)' : 'var(--paint-glint)';
    const tic = dive ? brass : 'var(--paint-sky)';
    const surface =
      P('M-13.8 22H14.8L10.3 62L-10.3 62Z', U('jersey'), ink, 2.22) +
      P(shell, dive ? U('blackened') : U('jersey'), ink, 2.8) +
      P('M-10.85 11L6 8L11.5 12L-3.5 46L-10.5 51Z', 'var(--paint-slate)', 'none', 0, 0.42) +
      (dive
        ? bind(trim, 2.65)
        : L(trim, ink, 4.25) +
          L(trim, U('alloy'), 2.1) +
          P(
            'M-11.9 15L-9.85 21L-9.7 46L-13.7 42L-14.9 20Z M13.85 14L16.9 17L13.65 42L10.5 49Z',
            U('violet'),
            ink,
            1.29
          )) +
      L('M-7 57H7', dive ? brass : 'var(--paint-iris-light)', 1.6);
    const glyph =
      lead === dive
        ? G(
            spacingMark(inlay) + (dive ? E(0, 0, 3.18, 3.18, U('ember'), ink, 1.17) : ''),
            'translate(0 32) rotate(90) scale(.96 1)'
          )
        : G(
            measureMarks(0, 0, 10, 3.63, 6.26, tic, inlay) +
              (dive
                ? L('M0 9H12L16 12H31', brass, 1.52) + E(31, 12, 1.94, 1.94, U('ember'), brass, 1.15)
                : L('M0 11H32', tic, 1.7)),
            lead ? 'translate(-5 15) rotate(90) scale(1 -1)' : 'translate(6 15) rotate(90)'
          );
    return surface + glyph;
  }
  function armLayers(dive) {
    // One continuous sleeve carries the bend. No separate disc at the elbow.
    const upper =
      P('M0 0', U('jersey'), ink, 2.74) +
      P('M0 0', cloth, 'none', 0, 0.79) +
      L('M0 0', 'var(--paint-rim)', 1.57, 0.52) +
      P('M0 0', ink, 'none', 0, 0.72) +
      L('M0 0', 'var(--paint-slate)', 1.52, 0.79);
    // Each fingertip bends from its middle joint, below the edge of the glove.
    const digit = ([key, x, y, , knuckle, tip]) =>
      G(
        P(`M-3.04 0Q0-4 3.04 0L3.04 ${knuckle}a3.04 3.04 0 0 1-6.08 0Z`, 'var(--paint-cheek)', ink, 1.66) +
          G(
            P(
              `M-3.04 -.42C-3.18 1.6-3.09 ${tip - 2}-2.85 ${tip - 1.5}Q-1.78 ${tip + 1.27} 1.12 ${tip}Q3.06 ${tip - 0.78} 3.04 .25V-.42`,
              'var(--paint-chin)',
              ink,
              1.63
            ) + L('M-2 -.42Q-.36 -1.1 1.32 -.55', skinLine, 0.95, 0.58),
            pt(0, knuckle),
            key + 'Tip'
          ),
        pt(x, y),
        key
      );
    const thumb = G(
      P('M-7 2Q-13 5-14 11L-15 18Q-15.4 23.1-11.4 21.6Q-9.5 19-8 15L-4 12L-3 7Z', U('skin'), ink, 1.86) +
        P('M-8 0Q-12 2-14 8L-11.9 12.4L-5 11L-3 8Z', U('jersey'), ink, 1.64),
      '',
      'thumb'
    );
    const fingers =
      thumb +
      rests.map(digit).join('') +
      P('M-9 -2Q-12 3 -11.4 12L-10.6 17L-5.2 18.9L.3 20.1L6 20.1L10.9 17Q13 8 9-1L2-3Z', U('jersey'), ink, 2.15) +
      P('M-8 2L8 3L9 13L5 17L-2 15L-8 12Z', U('blackened')) +
      L('M-9 10Q-3 12 5 13M-10 4L7 5', 'var(--paint-slate)', 1.45) +
      L('M-9 3L9 4', brass, 1.34) +
      L('M-10.6 17L-5.2 18.9L.3 20.1L6 20.1L10.9 17', ink, 2.1);
    const sleeves = G(upper, 'translate(384 0) scale(-1 1)', 'support') + G(upper, '', 'upper');
    const grip = G(G(vambrace(dive, true), '', 'braceHold'), 'translate(384 0) scale(-1 1)');
    const free = (dive ? G(fingers, '', 'wrist') : '') + G(vambrace(dive, false), '', 'forearm');
    // The hand closest to the camera crosses the staff, on the viewer’s left.
    const arms = dive ? 'translate(384 0) scale(-1 1)' : '';
    const front = dive ? grip + hands(true, true) + free : free + grip + hands(true, false);
    return { sleeves: dive ? G(sleeves, arms) : sleeves, front: G(dive ? G(front, arms) : front, '', 'armPlane') };
  }

  function folds(t, w, level) {
    if (level === 6) return diveCape(t, w);
    const s = level === 5 ? U('violet') : U('silk'),
      hot = level === 5 ? 'var(--paint-lilac)' : 'var(--paint-gold-edge)';
    const a = Math.sin(t * 1.36 + 0.45),
      b = Math.sin(t * 1.36 - 0.96),
      low = 5 * b + 9 * w,
      hi = 1.9 * a + 3 * w;
    const hem = 409 + 2 * a - 4 * w;
    const mesh =
      P(
        `M133 156Q96 260 ${80 + hi} 336L${74 + low} ${hem}Q${137 + hi} ${hem - 18} 195 404Q241 386 ${307 + low} ${hem + 4}L${304 + low} 318L252 155Z`,
        level === 5 ? U('lining') : U('cape'),
        ink,
        2.7
      ) +
      P(
        `M137 160Q${108 + hi} 248 ${103 + low} 401L${116 + low} 398L162 201Z M248 161L${286 + low} 402L${264 + low} 398L226 206Z`,
        ink,
        'none',
        0,
        0.26
      );
    const wing = (flip) => {
      let x = flip ? 78 - low : 76 + low,
        y = flip ? hem + 5 : hem,
        p = flip ? -hi : hi;
      return G(
        P(
          `M130 143C115 224 ${x + p} 290 ${x - 2} ${y - 83}Q${x - 12} ${y - 9} ${x + 25} ${y + 10}Q${x + 37 + p} 308 162 157Z`,
          s,
          ink,
          2.45
        ) +
          P(
            `M139 190Q${x + 27 + p} 342 ${x + 25} ${y + 10}Q${x + 12 + p} ${y - 52} 136 195Z`,
            level === 5 ? 'var(--paint-plum)' : 'var(--paint-silk)',
            'none',
            0,
            0.62
          ) +
          L(
            `M126 189Q${x + 4 + p} 314 ${x + 4} ${y - 65}Q${x - 1} ${y - 17} ${x + 19} ${y + 2}`,
            hot,
            2.7,
            0.97
          ) +
          L(`M120 218Q${x + 13 + p} 331 ${x + 10} ${y - 46}`, hot, 1.2, 0.8),
        flip ? 'translate(384 0) scale(-1 1)' : ''
      );
    };
    return mesh + wing(false) + wing(true);
  }
  const sparkle = 'M0-13C1.5-3 3-1.5 10 0C3 1.5 1.5 3 0 13C-1.5 3-3 1.5-10 0C-3-1.5-1.5-3 0-13Z';
  const glint = (id) =>
    G(
      P(sparkle, 'var(--paint-gold-light)', 'var(--paint-ochre)', 1.3) +
        P('M0-8Q1 0 7 0Q0 1 0 8Q-1 0-7 0Q0-1 0-8Z', 'var(--paint-tooth)'),
      'scale(0)',
      id
    );
  // The original vector tools are nested SVGs with independent paint servers.
  function staff(which) {
    const detail = tool(which).replace(
      '<svg ',
      [7, 8, 12, 14].includes(which)
        ? '<svg x="-62" y="-7" width="124" height="245" preserveAspectRatio="none" '
        : '<svg x="-62" y="0" width="124" height="238" '
    );
    const pen = which === 14;
    const bits = pen ? [0, 1, 2, 3].map((n) => glint('pen' + n)).join('') : '';
    return G(
      G(bits, '', 'far') +
        detail +
        G(bits, '', 'near') +
        G(P('M-8-5L8-12V-7L-8 1Z', white, 'none', 0, 0.57), '', 'shine', 0),
      'translate(192 256)',
      'weapon'
    );
  }
  function render(k, n) {
    const uniform = k === 3 ? tire() : k === 4 ? conference() : '';
    const final = k === 6 ? diveBody() : k === 5 ? systemPlate() : null;
    const gear = final ? armLayers(k === 6) : null;
    const torsoStack = final
      ? final.torso + gear.sleeves + final.shoulders + G(facing(k) + shirtPoints(), systemFit)
      : G(
          torso(k) + arms(k) + uniform + (k >= 3 ? shirtPoints() : ''),
          k === 2
            ? systemFit
            : 'translate(192 0) scale(' + (k === 1 ? 1 : k === 3 ? 0.99 : 0.926) + ' 1) translate(-192 0)'
        );
    return `<svg id="ryan" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512" role="presentation" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
 <defs>${palette()}</defs>${E(192, 489, 113, 8, 'var(--paint-night)', 'none', 0, 0.25)}
 ${k >= 5 ? G(folds(0, 0, k), '', 'cape') : ''}
 ${k === 6 ? G(lowerBody(k), 'translate(192 492) scale(.856 .91) translate(-192 -492)') : lowerBody(k)}
 ${G(torsoStack + G(portrait(k), '', 'head'), '', 'chest')}
 ${staff(n)}${gear ? gear.front : hands()}
 ${k > 3 ? G(glint('gemL') + glint('gemR'), '', 'flash') : ''}
 </svg>`;
  }

  // Pose the drawing at a time in seconds. The same sampler drives live gestures and scrubbing.
  const lim = (x) => Math.min(1, Math.max(0, x)),
    wave = Math.sin;
  const ease = (x) => (1 - Math.cos(Math.PI * lim(x))) * 0.5;
  const hill = (t, a, b, c) => ease((t - a) / (b - a)) - ease((t - b) / (c - b));
  const slide = (node, value) => node && node.setAttribute('transform', value);
  const alpha = (node, n) => node && node.setAttribute('opacity', lim(n).toFixed(3));
  const pt = (x, y) => 'translate(' + x.toFixed(3) + ' ' + y.toFixed(3) + ')';
  // newMotion_hand.mov, 30 fps. First column is source frame, then the
  // watch centre in the reference crop and the two local angles in degrees.
  // Map the wrist into the shorter, frontal character. Keep the source clock
  // including the slow, uneven return to the thigh. Level 12 uses row zero.
  const take = [
    [16, 132, 116, 10.4, 106],
    [19, 128, 122, 10.1, 104],
    [21, 123, 134, 9.3, 101],
    [23, 114, 151, 8.5, 90],
    [25, 107, 170, 7.9, 73],
    [27, 98, 189, 7.85, 55],
    [29, 91, 206, 8.2, 38],
    [31, 86, 215, 8, 25],
    [33, 80, 222, 7.6, 15],
    [35, 75, 226, 7.1, 9],
    [39, 68, 228, 6.7, 4],
    [43, 66, 229, 6.4, 0],
    [46, 70, 232, 6.5, -2],
    [51, 77, 236, 6.7, 2],
    [57, 77, 237, 6.65, 6],
    [66, 73, 236, 6.5, 5],
  ];
  const gesture = take.map(([frame, x, y, upper, palm]) => [
    (frame - 16) / 30,
    214.6 + (132 - x) * 0.766,
    246.84 + (y - 116) * 0.457,
    upper,
    palm,
  ]);
  const slopes = gesture.map((a, i) =>
    a.map((x, j) => {
      const b = gesture[i - 1],
        c = gesture[i + 1];
      if (!b || !c || (x - b[j]) * (c[j] - x) <= 0) return 0;
      const l = (x - b[j]) / (a[0] - b[0]),
        r = (c[j] - x) / (c[0] - a[0]);
      return (2 * l * r) / (l + r);
    })
  );
  function jointPose(t) {
    if (t <= 0) return gesture[0];
    if (t >= gesture[gesture.length - 1][0]) return gesture[gesture.length - 1];
    const i = gesture.findIndex((a) => a[0] >= t),
      a = gesture[i - 1],
      b = gesture[i],
      h = b[0] - a[0];
    const u = (t - a[0]) / h,
      v = 1 - u;
    return a.map(
      (x, j) => x + (b[j] - x) * u * u * (3 - 2 * u) + h * u * v * (slopes[i - 1][j] * v - slopes[i][j] * u)
    );
  }

  // Digit, base x and y, relaxed curl, distance to the knuckle and fingertip.
  const rests = [
    ['little', 7.72, 15.4, 12, 5.5, 5.6],
    ['ring', 2.51, 16.8, 9.7, 6.75, 6.7],
    ['middle', -2.7, 17, 7.2, 7.63, 7.94],
    ['index', -8.13, 15.6, 4.2, 7.35, 6.8],
  ];
  function poseArm(sleeve, guard, parts, t) {
    const [, wx, wy, upper, roll] = jointPose(t),
      rad = Math.PI / 180;
    const open = hill(t, 0.01, 0.2, 0.55),
      weight = ease((t - 0.16) / 0.86);
    const sx = 249 + open * 0.45,
      sy = 169 + open * 1.15 + weight * 1.4;
    const a = upper * rad,
      st = Math.sin(a),
      ct = Math.cos(a);
    const humerus = 68.5 + 5.45 * ease((t - 0.07) / 0.48) + 2.25 * hill(t, 0.1, 0.31, 0.68);
    const ex = sx + humerus * st,
      ey = sy + humerus * ct;
    // Reconstruct the bend and foreshortening from the two endpoints. The cuff
    // stays on the wrist even while the forearm swings toward the viewer.
    const dx = ex - wx,
      dy = wy - ey;
    const len = Math.hypot(dx, dy),
      sf = dx / len,
      cf = dy / len;
    const f = Math.atan2(dx, dy),
      fore = f / rad;
    // Upper and lower sleeve tangents meet at the elbow. Round the outside and
    // gather the inside seam where the two layers of fabric compress.
    const point = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
    const girth = 1.055;
    const u = (h, r) => point(ex + h * st + r * girth * ct, ey + h * ct - r * girth * st);
    const v = (h, r) => point(ex - h * sf + r * girth * cf, ey + h * cf + r * girth * sf);
    const arc = Math.tan((a + f) / 4) * 21.34 * girth,
      bulge = Math.tan((a + f) / 2),
      fold = 14 * bulge * girth;
    const pinch = (r) => u(-r * bulge * girth, -r);
    const bend = `M${u(-67, -16)}Q${u(-57, 20)} ${u(-58, 19)}
  C${u(-39, 19)} ${u(-20, 14.8)} ${u(0, 16)}
  C${u(arc, 16)} ${v(-arc, 16)} ${v(0, 16)}
  Q${v(22, 16)} ${v(len - 2, 10)}L${v(len - 1, -10)}
  Q${v(25, -14)} ${v(fold + 3, -14)}Q${pinch(14)} ${u(-fold - 3, -14)}
  Q${u(-32, -16)} ${u(-67, -16)}Z`;
    const contour = `M${u(-47, 15)} Q${u(-22, 5)} ${u(0, 9)}
  Q${v(3, 12)} ${v(22, 11)}L${v(21, 14)}L${v(0, 15)}
  C${v(-arc, 15)} ${u(arc, 15)} ${u(0, 15)}Z`;
    const sheen = `M${u(-37, 14)}Q${u(-21, 12)} ${u(-3, 14)}`;
    const pleat = `M${u(-fold - 4, -14)}Q${u(-fold - 12, 1)} ${u(-fold - 7, 9)}
  Q${u(-fold - 7, -4)} ${u(-fold, -6)}L${v(fold + 8, -10)}L${v(fold + 2, -13)}
  Q${pinch(13)} ${u(-fold - 4, -14)}Z`;
    const edge = `M${u(-fold - 7, -11)}Q${u(-fold - 13, 0)} ${u(-fold - 8, 7)}`;
    const shapes = sleeve.children;
    [bend, contour, sheen, pleat, edge].forEach((d, i) => shapes[i].setAttribute('d', d));
    slide(guard, pt(ex, ey) + ' rotate(' + fore + ') scale(1 ' + len / 60 + ')');
    if (!parts) return;
    slide(parts.padL, 'rotate(' + (1.15 * open - 0.46 * weight) + ' 153 159)');
    if (!parts.wrist) return;
    // First the thumb clears the stationary grip. Turning the palm edge-on
    // narrows the glove as the hand passes the belt. The fingers close last.
    const grasp = 1 - ease((t - 0.04) / 0.23),
      profile = ease((t - 0.29) / 0.54);
    slide(
      parts.wrist,
      pt(wx, wy) + ' rotate(' + roll + ') scale(' + (1 - 0.19 * profile) + ' ' + (1.06 + 0.09 * grasp) + ')'
    );
    const thumb = 2 * grasp + 36 * hill(t, 0.012, 0.225, 0.62) + 20 * hill(t, 0.32, 0.55, 0.81) + 7 * weight;
    slide(parts.thumb, 'rotate(' + thumb + ' -8 4)');
    rests.forEach(([key, px, py, curl, knuckle], i) => {
      const lag = i * 0.014;
      const peel = ease((t - 0.042 - lag) / 0.21),
        fall = ease((t - 0.32 - lag) / 0.35);
      const fold = ease((t - 0.44 - lag) / 0.39),
        recover = ease((t - 0.77 - lag) / 0.52);
      const trail =
        -(21 - 1.8 * i) * (1 - peel) + (4 + 1.44 * i) * (peel - fall) + curl * fold + 7 * hill(t, 0.43, 0.68, 1.11);
      const bend = -(18 - i) * (1 - peel) + (12 - 2 * i) * peel + (29 - 2 * i) * fold - 11 * recover;
      const reach = 1 - 0.18 * (1 - peel) - (0.19 - 0.038 * i) * fold;
      slide(parts[key], pt(px, py) + ' rotate(' + trail + ')');
      slide(parts[key + 'Tip'], pt(0, knuckle) + ' rotate(' + bend + ') scale(1 ' + reach + ')');
    });
  }

  function rig(svg, k, id) {
    const parts = Object.fromEntries([...svg.querySelectorAll('[data-part]')].map((el) => [el.dataset.part, el]));
    // Keep static sleeve paths out of the animation loop.
    let lastRelease = -1;
    if (parts.upper) {
      poseArm(parts.support, parts.braceHold, null, 0);
      if (k !== 6) poseArm(parts.upper, parts.forearm, null, 0);
    }
    const hem = parts.cape ? [...parts.cape.querySelectorAll('path')] : [];
    const fireflies = ['far', 'near'].map((side) => (parts[side] ? [...parts[side].children] : []));
    const paint = ([step, glyph]) => {
      if (!hem.length) return;
      const data = folds(step, glyph, k).matchAll(/ d="([^"]+)"/g);
      let j = 0;
      for (const path of data) hem[j++].setAttribute('d', path[1]);
    };
    // Foreshortened paths about the staff. Move from the far to the near layer at the silhouette.
    function floatStars(t, accent) {
      if (id !== 14) return;
      const space = [
        [46, 20, 1.35, 0.79, 0.48],
        [81, 23, 3.94, 0.63, 0.41],
        [127, 19, 2.38, 0.91, 0.41],
        [177, 25, 5.19, 0.68, 0.33],
      ];
      space.forEach(([y, r, angle, speed, size], j) => {
        const u = angle + t * speed + 0.18 * wave(t * 1.4 + j) + accent * 0.48;
        const z = Math.cos(u),
          x = r * wave(u),
          height = y + 5 * wave(t * 1.41 + j * 2.13) + z * 2.8;
        const flicker = 0.5 + 0.5 * wave(t * 2.55 + 2 * j);
        const scale = size * (0.74 + 0.34 * flicker + 0.16 * z + 0.22 * accent);
        const matrix = pt(x, height) + ' rotate(' + 12 * wave(t * 1.7 + j) + ') scale(' + scale + ')';
        const inFront = z >= 0;
        fireflies.forEach((group, layer) => {
          const node = group[j];
          const show = inFront === (layer === 1);
          alpha(
            node,
            show
              ? (0.36 + 0.39 * flicker + 0.14 * z + 0.2 * accent) * (1 - 0.67 * lim((15 - Math.abs(x)) / 6))
              : 0
          );
          if (show) slide(node, matrix);
        });
      });
    }
    function pose(seconds, options = {}) {
      const { focus = '', elapsed = 0, wind = 0, gust = 0, look = [0, 0], still = false } = options;
      const t = still ? 0 : seconds,
        rest = still ? 0 : 1,
        beat = still ? 0 : hill(elapsed, 0, 0.42, 1.63);
      const choice = (key) => (focus === key ? beat : 0);
      const breath = (0.5 - 0.5 * Math.cos(t * 1.43)) * 0.76 + choice('breath') * 1.18;
      const release = (still ? 6 : (options.release ?? 6)) - 2;
      const give = k === 6 ? hill(release, 0, 0.18, 0.62) : 0;
      const shift = 0.72 * wave(t * 0.94) * rest + 0.96 * choice('breath') + give * 0.56;
      const eyeTime = (t + 1.3) % 8.9,
        sideLook = hill(eyeTime, 2.74, 3.32, 4.26);
      const glanceX = rest * (0.63 * sideLook + 1.02 * look[0] + 2.14 * choice('glance'));
      const glanceY = rest * (0.36 * sideLook + 0.65 * look[1] - 0.68 * choice('glance'));
      const blink =
        rest *
        Math.max(
          hill(eyeTime, 2.34, 2.439, 2.58),
          hill(eyeTime, 6.52, 6.61, 6.746),
          focus === 'blink' ? hill(elapsed, 0.12, 0.221, 0.393) : 0
        );
      const happy = choice('smile') + 0.28 * hill(t % 10.4, 2.45, 3.48, 5.2);
      const raise = choice('brow') + 0.42 * hill(t % 9.15, 1.1, 1.9, 3.1);
      const nod = choice('nod') + gust * 0.56 + 0.21 * hill(t % 11.3, 5.38, 6.24, 7.17);
      const tilt = (-0.61 * wave(t * 1.07) + 0.54 * sideLook + look[0] * 0.68 + choice('nod') * 2.9) * rest;
      const pressure =
        give * 0.36 + (k === 6 ? 0 : choice('grip')) + gust * 0.55 + 0.26 * hill(t % 9.5, 3.9, 4.6, 5.9);
      const armX = shift * 0.41 + pressure * 1.6;
      slide(
        parts.chest,
        pt(shift, -1.48 * breath) +
          ' translate(192 249) scale(' +
          (1 + 0.0052 * breath) +
          ' ' +
          (1 + 0.0048 * breath) +
          ') translate(-192 -249)'
      );
      if (parts.upper) {
        slide(parts.armPlane, parts.chest.getAttribute('transform'));
        if (k === 6) {
          const move = Math.min(gesture[gesture.length - 1][0], Math.max(0, release));
          if (move !== lastRelease) {
            poseArm(parts.upper, parts.forearm, parts, move);
            lastRelease = move;
          }
        }
      }
      slide(parts.head, pt(glanceX * 0.4, 2.48 * nod + breath * 0.65) + ' rotate(' + tilt + ' 192 120)');
      slide(
        parts.hands,
        pt(parts.upper ? armX - shift : armX, (parts.upper ? 0.7 : -0.76) * breath - pressure * 1.25) +
          ' rotate(' +
          -pressure * 2.2 +
          ' 192 250)'
      );
      slide(
        parts.weapon,
        pt(192, 493) + ' rotate(' + (armX * 0.25 + 0.155 * wave(t * 1.04) * rest) + ' 0 0) translate(0 -237)'
      );
      ['l', 'r'].forEach((q, index) => {
        const sc = Math.max(0.022, 1 - 0.98 * blink - 0.082 * happy);
        slide(parts['eye-' + q], 'translate(0 81) scale(1 ' + sc + ') translate(0 -81)');
        alpha(parts['eye-' + q], 1 - lim((blink - 0.8) * 6));
        alpha(parts['lid-' + q], lim((blink - 0.8) * 6));
        slide(
          parts['brow-' + q],
          pt(0, index * 0.38 - 0.36 + blink * 0.42 - (index ? 2.6 : 0.62) * raise - 0.24 * happy)
        );
        slide(parts['iris-' + q], pt(index ? -glanceX : glanceX, glanceY));
      });
      if (parts.grin) {
        const lips = expression(Math.min(1, happy));
        lips.forEach((d, i) => parts.grin.children[i].setAttribute('d', d));
      }
      slide(parts.goggles, pt(0, 0.44 * nod));
      if (hem.length) paint([t, gust + 0.68 * wind + choice('cape')]);
      if (parts.flash)
        ['gemL', 'gemR'].forEach((which, i) => {
          const sparkle =
            (0.16 + 0.84 * hill((t + i * 2.3) % 6.2, 1.2, 1.7, 2.31) + gust * 0.68 + choice('spark') * 0.55) *
            rest;
          slide(
            parts[which],
            pt(
              (i ? 384 : 0) + (i ? -1 : 1) * (k >= 5 ? 128.35 : 119) + shift,
              (k === 4 ? 152 : k === 6 ? 151.6 : 153) - 2.2 * breath
            ) +
              ' rotate(' +
              15 * wave(t * 3) +
              ') scale(' +
              sparkle * 0.69 +
              ')'
          );
          alpha(parts[which], sparkle * 0.8);
        });
      floatStars(t, Math.max(gust, choice('spark')));
      const highlight = focus === 'grip' || focus === 'spark';
      const wipe = highlight ? lim(elapsed * 0.92) : ((t + 0.8) % 6.44) / 1.72;
      slide(parts.shine, pt(0, 15 + wipe * 113));
      alpha(parts.shine, rest * ((highlight ? 0.84 : 0.35) * hill(wipe, 0, 0.5, 1)));
    }
    return { pose, k };
  }
  return { render, rig };
})();
