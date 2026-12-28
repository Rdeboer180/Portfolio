import { explorations } from './explorations';

// Each skill gets one seat in the chapter rail, independent of how many points it earns.
export function createProgress({ $, $$, stage, S, RYAN, N, R, six, CD, seg, motion, frame, cancel, listen }) {
  const lessons = S.map((s, i) => {
    const list = Object.keys(s.points).sort((a, b) => N[a].pts[0][0] - N[b].pts[0][0]);
    return { lv: s.lv, total: RYAN.total(i), gain: Object.values(s.points).reduce((a, b) => a + b, 0), list };
  });
  lessons.push({ lv: 17, total: lessons[6].total, gain: 0, list: explorations.map((item) => item.icon) });
  const meter = $('#lesson'),
    fill = $('.rail i', meter),
    scaleLine = $('.track', meter),
    seats = $('.seats', meter),
    gainText = $('#gainText'),
    pool = $('#dropLayer');
  let shown = -1,
    pieces = [],
    targets = null,
    flight = 0,
    pointsShown = -1,
    lastTick = 1;
  const spread = (j, n) => (n === 1 ? 0 : j / (n - 1));
  const takeoff = (j, n) => 0.45 + 0.17 * spread(j, n);
  const arrive = (j, n) => 0.74 + 0.2 * spread(j, n);
  const balanced = (v) => v * v * (3 - 2 * v);
  function chooseLesson(i) {
    if (shown === i) return;
    shown = i;
    targets = null;
    const { lv, list, gain } = lessons[i],
      more = i === 7;
    scaleLine.classList.toggle('inProgress', more);
    $('#meterLabel').textContent = more ? 'Toward level 17' : 'Level ' + lv;
    $('#meterPeriod').textContent = more ? 'Now' : S[i].date;
    gainText.innerHTML = more ? 'In progress ↗' : `${list.length} skills <b>+${gain} pts</b> ↗`;
    gainText.setAttribute('aria-controls', 'readStep');
    gainText.setAttribute(
      'aria-label',
      more
        ? 'What I’m exploring in design engineering'
        : 'View all ' + list.length + ' skills from ' + S[i].title + ', ' + gain + ' skill points gained'
    );
    seats.innerHTML = list
      .map((id, j) => {
        if (more) {
          const item = explorations[j];
          return `<button class="seat" type="button" aria-expanded="false" aria-controls="readStep" data-open="${j}" aria-label="${item.title}, in progress"><span class="stamp">${RYAN.icon(id, 1.9)}</span><span class="topicName">${item.label}</span></button>`;
        }
        const value = '+' + S[i].points[id];
        return `<button class="seat" type="button" aria-haspopup="dialog" data-lesson="${id}" aria-label="${RYAN.skill(id).name} ${value}"><span class="stamp">${RYAN.icon(id, 1.9)}</span></button>`;
      })
      .join('');
    pool.innerHTML = more
      ? ''
      : list.map((id) => `<span class="loose" hidden>${RYAN.icon(id, 2)}</span>`).join('');
    pieces = more
      ? []
      : list.map((id, j) => ({
          id,
          mark: seats.children[j],
          copy: pool.children[j],
          begin: takeoff(j, list.length),
          end: arrive(j, list.length),
        }));
  }
  function mapFlights() {
    const box = stage.getBoundingClientRect(),
      factor = stage.offsetWidth / box.width || 1;
    const point = (el) => {
      const r = el.getBoundingClientRect();
      return [(r.x + r.width / 2 - box.x) * factor, (r.y + r.height / 2 - box.y) * factor];
    };
    const phone = stage.classList.contains('phone');
    targets = pieces.map(({ id, mark }) => {
      const [x, y] = point(mark);
      const [tx, ty] = point(N[id].el);
      return { x, y, dx: tx - x, dy: ty - y, phone };
    });
  }
  listen(window, 'resize', () => {
    targets = null;
  });
  function pour(i, t = 1) {
    if (i === shown && t === lastTick) return;
    chooseLesson(i);
    lastTick = t;
    const more = i === 7;
    const progress = more ? 0.5 * balanced(t) : balanced(seg(t, 0.02, 0.4));
    fill.style.transform = 'scaleX(' + progress + ')';
    const percent = Math.round(progress * 100);
    if (
      fill.parentElement.getAttribute('aria-valuenow') !== String(percent) ||
      fill.parentElement.dataset.chapter !== String(i)
    ) {
      fill.parentElement.dataset.chapter = i;
      fill.parentElement.setAttribute('aria-valuenow', percent);
      fill.parentElement.setAttribute(
        'aria-valuetext',
        more ? percent + '% toward level 17, five areas in progress' : percent + '% of level ' + S[i].lv
      );
    }
    for (let j = 0; j < pieces.length; j++) {
      const { mark, copy, begin, end } = pieces[j];
      const at = (j + 0.5) / pieces.length;
      mark.toggleAttribute('data-lit', progress >= at);
      if (!copy) continue;
      const rising = seg(progress, at - 0.08, at + 0.025);
      const falling = seg(t, begin, end);
      const socket = mark.firstElementChild;
      // Once a token lands, its imprint remains available for inspection.
      socket.style.transform = 'scale(' + (1 - 0.16 * falling + 0.095 * Math.sin(Math.PI * rising)) + ')';
      mark.toggleAttribute('data-spent', falling > 0.24);
      const a = rising * (1 - seg(falling, 0.87, 1));
      if (!a) {
        if (!copy.hidden) copy.hidden = true;
        continue;
      }
      if (!targets) mapFlights();
      const { x, y, dx, dy, phone } = targets[j];
      const q = balanced(falling);
      const v = phone ? falling * falling : falling * (0.25 + 0.75 * falling);
      const size = (phone ? 0.73 : 1) * (0.7 + 0.3 * rising + 0.14 * Math.sin(Math.PI * rising) + 0.16 * falling);
      if (copy.hidden) copy.hidden = false;
      copy.style.transform = `translate3d(${x + dx * q}px,${y + dy * v - 8 * Math.sin(falling * Math.PI)}px,0) scale(${size})`;
      copy.style.opacity = a;
    }
  }
  function settlePour() {
    if (flight) cancel(flight);
    flight = 0;
    if (shown >= 0 && lastTick < 1) pour(shown);
  }
  function playLesson(i) {
    settlePour();
    if (motion.matches) return;
    const start = performance.now(),
      duration = 1250 + lessons[i].list.length * 23;
    function animate(n) {
      const v = seg(n, start, start + duration);
      pour(i, v);
      flight = v < 1 ? frame(animate) : 0;
    }
    animate(start);
  }
  function setTotal(n) {
    if (n === pointsShown) return;
    pointsShown = n;
    $('#pts pre').textContent = n;
    $('#pts').setAttribute('aria-label', n + ' skill points');
  }
  function countFX(F, T, u, mid, prior) {
    const list = lessons[T].list;
    CD.forEach((card, j) => {
      const id = six[j],
        old = prior ? R(F, id) : 0,
        rank = N[id].was;
      const index = list.indexOf(id),
        finish = arrive(index, list.length);
      const earned = mid && old < 5 && rank === 5;
      const charge = mid && index >= 0 && u >= finish - 0.055 && u < finish + 0.1 && !earned;
      const v = seg(u, finish, 1),
        burst = earned && v < 1;
      card.classList.toggle('on', rank === 5);
      card.classList.toggle('charging', charge);
      card.classList.toggle('bloom', burst);
      card.style.setProperty(
        '--light',
        'color-mix(in srgb, var(--or) ' + (burst ? 90 * (1 - v) : charge ? 44 : 0) + '%, transparent)'
      );
      card.style.setProperty('--shine', (burst ? 115 - 130 * v : 120) + '%');
      card.style.transform = burst ? 'scale(' + (1 + 0.052 * Math.sin(Math.PI * v)) + ')' : '';
    });
  }
  function cueDelay(i, el, j) {
    const list = lessons[i].list,
      index = list.indexOf(el.dataset.skill);
    return index < 0
      ? Math.min(j * 8, 130)
      : Math.round((1250 + list.length * 23) * arrive(index, list.length)) - 125;
  }

  return {
    lessons,
    arrive,
    balanced,
    seats,
    gainText,
    pour,
    settlePour,
    playLesson,
    setTotal,
    countFX,
    cueDelay,
    get showingNext() {
      return shown === 7;
    },
    get dropping() {
      return !!flight;
    },
  };
}
