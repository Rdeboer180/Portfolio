// Single-line lettering for the podcast sketch. Each path is one pen contact.
// Coordinates use a 16-unit cap height, with the baseline at 18.
const letters = {
  T:[13,'M-1 3Q6 1 13 2','M6 3Q5 11 6 19'],
  F:[12,'M2 3Q1 10 2 19','M1 3Q7 1 12 2','M0 10L9 9'],
  R:[14,'M2 3L2 18','M0 4C12 -4 19 7 3 11Q8 16 13 19'],
  H:[15,'M2 2L1 18','M0 11L13 9','M13 1Q12 12 13 18'],
  P:[13,'M2 3L2 19','M0 5C12 -5 19 10 3 12'],
  D:[15,'M2 3L2 18','M0 3C14 -2 21 16 1 18'],
  L:[12,'M2 2Q1 13 2 18L11 17'],
  N:[15,'M1 18L2 2Q8 12 12 18L13 1'],
  I:[6,'M3 2L2 18'],
  W:[19,'M0 2Q1 11 4 18L9 6Q10 14 13 18L18 1'],
  Y:[14,'M0 2L7 11','M13 1Q6 10 6 19'],
  B:[14,'M2 3L2 18','M0 4C10 -3 17 5 3 10C17 6 16 18 1 18'],
  C:[14,'M12 5C11 -3 -2 5 2 15Q5 21 13 15'],
  M:[18,'M1 18L2 2L8 13L15 2Q15 12 17 18'],
  a:[11,'M8 10C5 6 -2 16 2 18Q5 19 9 9Q8 16 10 18'],
  b:[11,'M2 2L1 17C3 8 10 6 9 12Q8 17 3 18'],
  c:[9,'M8 11C7 4 -4 17 3 18Q6 18 8 16'],
  d:[11,'M8 11C4 5 -2 18 2 18Q7 18 9 2Q8 14 10 18'],
  e:[10,'M1 14Q10 13 7 9C3 7 -3 20 6 18L9 16'],
  g:[11,'M8 11C4 4 -2 19 3 17Q6 16 9 9C9 31 -4 27 3 22L10 17'],
  h:[11,'M2 2L1 18C5 7 9 7 9 12L10 18'],
  i:[5,'M2 10L2 18','M2 5L2.3 4.5'],
  l:[5,'M2 2Q1 15 3 18'],
  n:[11,'M1 10L1 18C5 7 9 7 9 12L10 18'],
  o:[10,'M6 9C2 8 -1 18 4 18C9 18 11 9 5 9'],
  r:[8,'M1 10L1 18Q3 8 7 9'],
  s:[9,'M7 10C4 7 -1 12 4 13C11 15 5 20 1 17'],
  t:[8,'M4 4Q2 20 7 17','M0 10L8 9'],
  u:[11,'M1 10Q0 26 9 10L10 18'],
  v:[10,'M1 10L4 18Q9 11 8 9'],
  y:[10,'M1 10C1 21 6 19 9 10Q8 26 2 24'],
  '-':[10,'M1 13L8 12']
};

export function letterPodcasts(pad) {
  pad.querySelectorAll('li span').forEach((label, row) => {
    const title = label.textContent;
    if ([...title].some(c => c !== ' ' && !letters[c])) return;
    let x = 1;
    const strokes = [...title].map((c, index) => {
      if (c === ' ') {
        x += 7;
        return '';
      }
      const [advance, ...paths] = letters[c];
      const beat = index * 7.3 + row * 4.1;
      const y = .48 * Math.sin(beat);
      const weight = 2.06 + .15 * Math.cos(beat);
      const position = 'translate(' + x + ' ' + y + ') rotate(' + 2 * Math.cos(beat) + ')';
      x += advance + .5;
      return `<g transform="${position}" stroke-width="${weight}" data-lift="${title[index-1] === ' '}">
        ${paths.map(d => `<path pathLength="1" d="${d}"/>`).join('')}
      </g>`;
    }).join('');
    const width = x + 6;
    const underline = row === 0 ? `<path pathLength="1" stroke="var(--rd-deep)" stroke-width="1.6" d="M4 26 Q${x*.48} 24 ${x} 25"/>` : '';
    label.insertAdjacentHTML('beforeend', `<svg aria-hidden="true" width="${width/25}em" height="1.12em" viewBox="0 0 ${width} 28" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
      <g transform="translate(6 1) skewX(-15)">${strokes}</g>${underline}
    </svg>`);
    label.firstChild.replaceWith(Object.assign(document.createElement('em'), {textContent:title}));
  });
}

// One pen at a time. The hand accelerates through a word and lifts at spaces.
export function writePodcasts(panel, active) {
  // Let the first pick and underline land before the pen picks up speed.
  let start = 270;
  const pace = [1.72, 1.16, .86, 1, .92, .91, .83, .92, .95, 1.08];
  panel.querySelectorAll('.pad8 li').forEach((line, i) => {
    const rate = i === 0 ? 1.3 : 1.5;
    let time = 0;
    const timing = duration => ({delay:start + time / rate, duration:duration / rate, fill:'backwards'});
    active.push(line.querySelector('b').animate([{opacity:0},{opacity:1}],
      timing(85)));
    time += 24;
    line.querySelectorAll('path').forEach((path, j) => {
      const group = path.parentNode;
      const flourish = group.tagName === 'svg';
      const first = group.firstElementChild === path;
      if (first && group.dataset.lift === 'true') time += 26;
      if (!first) time += 9;
      const rhythm = (pace[i] || 1) * (1 + .24 * Math.sin(j * 2.4 + i));
      const duration = flourish ? 155 : (first ? 19 : 10) * rhythm;
      if (flourish) time += 50;
      path.style.strokeDasharray = '1.01 1.01';
      active.push(path.animate([
        {strokeDashoffset:1.01, opacity:0},
        {strokeDashoffset:.96, opacity:1, offset:.05},
        {strokeDashoffset:0, opacity:1}
      ], {...timing(duration), easing:'cubic-bezier(.32,.07,.4,1)'}));
      time += duration;
    });
    start += (time + (i === 0 ? 120 : 58 + (i % 3) * 16)) / rate;
  });
}
