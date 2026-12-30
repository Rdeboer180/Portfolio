import { HISTORY } from '../../../data/talent/history';
import chapters from './chapters.json';
import { RYAN_ABILITY_PROOF, RYAN_NODE_PROOF } from '../../../data/talent/ryan';
import { mountCompare } from './compareMotion';
import { runStudy, studyMarkup } from './motionStudy';
import { shell } from './shell';
import { reviewHref } from '../../../utils/reviewRoutes';
import { choices, names } from './tools';
import { mountPortrait } from './portrait';
import { createProgress } from './progress';
import { explorations } from './explorations';
import { createTimeline, isCompact } from './timeline';
import { createValley } from './landscape';
const RYAN = ((d) => {
  const all = d.trees.flatMap((t) => t.skills.map((s) => ({ ...s, tree: t.id }))),
    by = Object.fromEntries(all.map((s) => [s.id, s]));
  const snap = d.stops.map((_, i) => {
    const r = {};
    d.stops.slice(0, i + 1).forEach((s) => {
      for (const k in s.points) r[k] = (r[k] || 0) + s.points[k];
    });
    return r;
  });
  return Object.assign(d, {
    all,
    skill: (id) => by[id],
    rank: (i, id) => (id ? snap[i][id] || 0 : snap[i]),
    total: (i) => Object.values(snap[i]).reduce((a, b) => a + b, 0),
    mastered: (i) => all.filter((s) => snap[i][s.id] === 5),
    isNew: (i, id) => !!d.stops[i].points[id],
    abilities: (i) => d.abil.filter((a) => Object.entries(a.needs).every(([k, v]) => (snap[i][k] || 0) >= v)),
    icon: (id, w) =>
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${
        w || 1.8
      }" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${by[id].icon}</svg>`,
  });
})({ ...chapters, stops: HISTORY.map((version, i) => ({ ...version, ...chapters.stops[i] })) });
// Scope all callbacks to this route, including replay, ambient motion and delayed rewards.

export function mountNodeZero(host, { level = 16, navigate, onChapterChange }) {
  host.innerHTML = shell;
  const controller = new AbortController();
  const frames = new Set();
  function listen(el, type, handler, capture = false) {
    el.addEventListener(type, handler, capture);
    controller.signal.addEventListener('abort', () => el.removeEventListener(type, handler, capture));
  }
  function frame(callback) {
    const id = window.requestAnimationFrame((time) => {
      frames.delete(id);
      callback(time);
    });
    frames.add(id);
    return id;
  }
  function cancel(id) {
    frames.delete(id);
    window.cancelAnimationFrame(id);
  }
  const K = {
    clamp: (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    seg: (v, a, b) => (v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a)),
    /* the house ease, cubic-bezier(.2,.8,0,1): fast start, long soft landing, no bounce */
    ease: (() => {
      const f = (a, b, u) => 3 * a * u * (1 - u) * (1 - u) + 3 * b * u * u * (1 - u) + u * u * u;
      return (x) => {
        if (x <= 0) return 0;
        if (x >= 1) return 1;
        let a = 0,
          b = 1;
        for (let i = 0; i < 18; i++) {
          const m = (a + b) / 2;
          f(0.2, 0, m) < x ? (a = m) : (b = m);
        }
        return f(0.8, 1, (a + b) / 2);
      };
    })(),
    $: (s, r) => (r || host).querySelector(s),
    $$: (s, r) => [...(r || host).querySelectorAll(s)],
  };
  const header = host.parentElement?.querySelector('.hero__nav');
  const scrollHome = () => {
    if (window.scrollY) window.scrollTo(0, 0);
  };
  const Valley = createValley(K.$('#sky'));
  const narrow = isCompact();
  const scEnd = narrow ? 29.4 : 20.1;
  function scopeLinks(container) {
    container.querySelectorAll('a[data-route]').forEach((link) => {
      const { route } = link.dataset;
      link.href = reviewHref(route);
      link.onclick = (event) => {
        // The portfolio can already have opened a reading panel or an unlock prompt in capture.
        if (
          event.defaultPrevented ||
          event.button ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        navigate(route);
      };
    });
  }
  scopeLinks(host);
  const { $, $$, seg, ease } = K,
    S = RYAN.stops,
    R = RYAN.rank,
    six = ['typography', 'html', 'cms', 'figma', 'tokens', 'prototyping'],
    ORD = [
      'typography layout interaction motion tokens components accessibility governance research information-architecture',
      'cms qa-and-analytics figma prototyping handoff storybook documentation skills-and-plugins ai-tools internal-tools',
      'html css git automation javascript performance typescript react react-native production-ownership',
    ].map((s) => s.split(' ')),
    SHORT = {
      'information-architecture': 'IA',
      'qa-and-analytics': 'QA',
      documentation: 'Docs',
      'skills-and-plugins': 'Plugins',
      css: 'CSS',
      'production-ownership': 'Ownership',
    },
    /* the live page's tree, measured: ten places per tree, the same nine links in each */
    CX = [50, 168, 50, 168, 0, 109, 206, 0, 103, 206],
    ROW = [0, 0, 1, 1, 2, 2, 2, 3, 3, 3],
    PAR = [-1, 0, 0, 1, 2, 4, 3, 4, 5, 6],
    OX = [42, 306, 950],
    BUS = 215,
    TRUNK = [
      [
        [551, BUS],
        [551, 372],
        [558, 372],
      ],
      [
        [551, BUS],
        [551, 372],
        [558, 372],
      ],
      [
        [902, BUS],
        [902, 372],
        [882, 372],
      ],
    ],
    N = {},
    L = [];
  let h = '',
    sv = '';
  const line = (a, b) => (a[0] === b[0] || a[1] === b[1] ? `M${a}L${b}` : `M${a}V${a[1] + 43}H${b[0]}V${b[1]}`),
    g = (d) => `<g><path d="${d}"/><path d="${d}"/></g>`;
  ORD.forEach((ids, j) => {
    const P = ids.map((id, k) => [OX[j] + CX[k] + (!j && CX[k] > 60), 278 + 87 * ROW[k]]),
      t = RYAN.trees[j];
    h += `<div class="th" style="position:absolute;left:${P[0][0] + 16}px;width:${j ? 158 : 176}px">${t.name.split(' ')[0]}<i style="right:0"></i></div>`;
    ids.forEach((id, k) => {
      const a = P[PAR[k]],
        b = P[k],
        pts = [b];
      let q = k;
      while (PAR[q] >= 0) {
        const u = P[PAR[q]],
          v = P[q];
        if (u[0] !== v[0] && u[1] !== v[1]) pts.push([v[0], u[1] + 43], [u[0], u[1] + 43]);
        pts.push(u);
        q = PAR[q];
      }
      pts.push([P[0][0], BUS], ...TRUNK[j]);
      N[id] = { id, j, k, pts, was: -1 };
      if (a) {
        sv += g(line(a, b));
        L.push([ids[PAR[k]], id]);
      }
      h += `<button class="nd" aria-haspopup="dialog" data-skill="${id}" style="left:${b[0]}px;top:${b[1]}px">${RYAN.icon(id)}<span class="r"></span><span class="n">${SHORT[id] || RYAN.skill(id).name}</span></button>`;
    });
  });
  $('#links').innerHTML =
    sv +
    g(`M558 372H551V${BUS}H92V260`) +
    g(`M356 ${BUS}V260`) +
    g(`M882 372H902V${BUS}H1000V260`) +
    '<path id="tr"/>';
  L.push(['typography'], ['cms'], ['html']);
  $('#trees').innerHTML = h;
  const G = $$('#links g'),
    HD = $$('.th i'),
    NL = Object.values(N);
  NL.forEach((n) => {
    n.el = $(`.nd[data-skill="${n.id}"]`);
    n.r = $('.r', n.el);
  });
  $('#cards div').innerHTML = six
    .map(
      (id, k) =>
        `<button class="cd k${k % 3}" data-skill="${id}" aria-haspopup="dialog" style="--c:${['rgb(213 219 230)', 'var(--rd-ink)', 'rgb(253 236 231)'][k % 3]}"><em>0${k + 1}</em>${RYAN.icon(id, 1.6)}<span>${RYAN.skill(id).name}<b>.</b></span></button>`
    )
    .join('');
  const CD = $$('.cd');
  $('#plinth').insertAdjacentHTML('beforeend', S.map((s, i) => `<button data-go="${i}" ></button>`).join(''));
  const AI = {
    'visual-problem-solver': 'layout',
    'system-memory': 'handoff',
    'guardrail-architect': 'tokens',
    'agent-wrangler': 'ai-tools',
  };
  $('#abil').innerHTML = RYAN.abil
    .map(
      (a, k) =>
        `<button class="ab" aria-haspopup="dialog" ><i>${RYAN.icon(AI[a.id])}</i><span>${a.name}<small>LV ${S[S.findIndex((_, i) => RYAN.abilities(i).includes(a))].lv}</small></span></button>`
    )
    .join('');
  const AB = $$('.ab');
  $('#lv pre').textContent = S.map((s) => s.lv).join('\n');

  const headlines = S.map((s) => s.title),
    chapterNames = S.map((s) => s.chapter);
  const mk = (q, d) => {
      $(q).innerHTML = S.map(
        (s, i) => `<span aria-hidden="true">${(q === '#word' ? headlines[i] : s.word.toUpperCase()) + d}</span>`
      ).join('');
      return $$(q + ' span');
    },
    W = mk('#word', '<b>.</b>'),
    GH = mk('#ghost', '.');
  let lastOutfit = -1,
    cur = 0,
    pk = null,
    told = -1;
  function tip() {
    const t = $('#tip');
    $('#tr').setAttribute('d', pk ? 'M' + N[pk].pts.join('L') : '');
    if (!pk) {
      t.style.visibility = 'hidden';
      return;
    }
    const n = N[pk],
      k = RYAN.skill(pk),
      e = S.slice(0, cur + 1)
        .filter((s) => s.points[pk])
        .map((s) => s.name + ' +' + s.points[pk])
        .join(', ');
    t.innerHTML = `<i>${RYAN.trees[n.j].name.split(' ')[0]} · ${R(cur, pk)} / 5</i><b>${k.name}</b><p>${k.means}</p>${e && `<u>${e}</u>`}`;
    t.style.left = [18, 296, 953][n.j] + 'px';
    t.style.visibility = 'visible';
  }
  const stage = $('#stage'),
    veil = $('#veil'),
    motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const progress = createProgress({ $, $$, stage, S, RYAN, N, R, six, CD, seg, motion, frame, cancel, listen });
  const {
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
  } = progress;
  function actions(f, id, k, num) {
    const foot = $('footer', f),
      buttons =
        k < 0
          ? S.map((s, i) =>
              s.points[id] ? '<button data-stop="' + i + '">' + s.name + ' +' + s.points[id] + ' ↗</button>' : ''
            ).join('')
          : Object.entries(RYAN.abil[k].needs)
              .map(
                ([key, v]) =>
                  '<button data-ref="' +
                  key +
                  '">' +
                  RYAN.skill(key).name +
                  ' ' +
                  Math.min(v, R(cur, key)) +
                  '/' +
                  v +
                  ' ↗</button>'
              )
              .join('');
    foot.innerHTML =
      '<small>' +
      (k < 0 ? 'Explore the journey' : 'Explore required skills') +
      '</small><div>' +
      buttons +
      '</div>' +
      (num >= 0
        ? '<nav><button data-turn="-1">← Previous</button><button data-turn="1">Next →</button></nav>'
        : '');
    foot.onclick = (e) => {
      const d = e.target.dataset;
      if (d.stop) {
        dismiss();
        chooseStep(+d.stop);
      } else if (d.ref || d.turn) {
        let first = originEl;
        card(d.ref ? N[d.ref].el : [...CD, ...AB][(num + 10 + Number(d.turn)) % 10]);
        originEl = first;
      }
    };
  }
  function openLearned(el) {
    stopPlayback();
    settlePour();
    if (el.dataset.lesson) {
      card(N[el.dataset.lesson].el);
      originEl = el;
      return;
    }
    const index = Number(el.dataset.open || 0);
    const expanded = el.getAttribute('aria-expanded') === 'true';
    if (!readStep.hidden && expanded) {
      showDetails(false);
      el.focus({ preventScroll: true });
      return;
    }
    showDetails(true, index, el);
    const target = readStep.querySelector('[aria-pressed=true]') || $('#closeStep');
    target.focus({ preventScroll: true });
  }
  seats.onclick = (e) => {
    const b = e.target.closest('button');
    if (b) openLearned(b);
  };
  gainText.onclick = () => openLearned(gainText);
  function change(i) {
    portraitMotion.equip(i);
    if (stage.classList.contains('phone')) $('#plinth').scrollLeft = Math.max(0, i * 64 - 130);
    stage.style.setProperty('--tier', `var(--tool-tier-${i + 1})`);
  }
  const briefs = {
    typography:
      'At Kendall I practiced spacing and hierarchy. Designing a playset box taught me to check both before the artwork went to print.',
    html: 'I learned to read the markup behind my designs at Tire Rack. That let me take a change all the way to a pull request.',
    cms: 'At Tire Rack I learned how content gets published and how a template needs to hold up when the words change.',
    figma: 'I learned how to build Figma components that match the way developers use them in React.',
    tokens:
      'I name shared decisions like color and spacing so one change can reach every component that uses it.',
    prototyping: 'I use Claude and Codex to turn a design question into something I can click through and test.',
  };
  const details = [
    'I use Figma and working HTML to test an idea before I ask someone to build it.',
    'I document why a component works the way it does so the next person can change it safely.',
    'I turn token and accessibility decisions into checks that run when code changes.',
    'I built a harness for my agents. They can look up the components on this site and check their work against my design system. I still make the call on what ships.',
  ];
  let originEl;
  /* while a card is open, only the card answers */
  function hold(on) {
    [...stage.children].forEach((e) => (e.inert = on && e !== veil));
    if (header) header.inert = on;
  }
  const shipped = (id) =>
    (RYAN_NODE_PROOF[id] || [])
      .map(
        (p) =>
          '<p class="shipped"><a class="text-link" data-route="' +
          p.to +
          '" href="' +
          p.to +
          '">' +
          p.label +
          ' <i>→</i></a> ' +
          p.detail +
          '</p>'
      )
      .join('');
  function dismiss() {
    if (veil.hidden) return;
    veil.hidden = true;
    portraitMotion?.close();
    hold(false);
    originEl?.focus({ preventScroll: true });
    timeline.pick(null);
  }
  function evidenceLink(id, ability, earned) {
    if (cur !== 6) return '';
    if (ability < 0) return shipped(id);
    const proof = RYAN_ABILITY_PROOF[RYAN.abil[ability].id];
    return proof && earned
      ? `<p class="shipped"><a data-route="${proof.to}" href="${proof.to}">${proof.label} →</a></p>`
      : '';
  }
  function card(el) {
    if (replayOn) stopPlayback();
    const id = el.dataset.skill,
      k = AB.indexOf(el),
      a = k >= 0 ? RYAN.abil[k] : RYAN.skill(id),
      num = k >= 0 ? k + 6 : six.indexOf(id),
      rank = k >= 0 ? +el.classList.contains('on') : R(cur, id);
    const proof =
      k >= 0
        ? Object.entries(a.needs)
            .map(([key, n]) => RYAN.skill(key).name + ' ' + Math.min(n, R(cur, key)) + '/' + n)
            .join(' · ')
        : S.slice(0, cur + 1)
            .filter((s) => s.points[id])
            .map((s) => s.name + ' +' + s.points[id])
            .join(' · ') || 'First point at ' + (S.find((s) => s.points[id])?.name || 'a future level');
    const tone = num % 3,
      ink = tone === 1;
    originEl = el;
    timeline.pick(null);
    veil.hidden = false;
    hold(true);
    veil.innerHTML =
      '<article id="foil" style="--face:' +
      (['rgb(213 219 230)', 'var(--rd-ink)', 'rgb(253 236 231)'][tone] || 'white') +
      ';--print:' +
      (ink ? 'white' : 'var(--ink)') +
      ';--stamp:' +
      (ink ? 'var(--or)' : 'var(--ink)') +
      '"><button aria-label="Close card">×</button><small>' +
      (num < 0 ? 'SKILL' : String(num + 1).padStart(2, '0')) +
      '　/　' +
      (k >= 0 ? (rank ? 'EQUIPPED' : 'REQUIRES') : (rank === 5 ? 'MASTERED' : 'RANK') + '　' + rank + ' / 5') +
      '</small>' +
      RYAN.icon(k >= 0 ? AI[a.id] : id, 1.35) +
      '<h2 id="ct">' +
      a.name +
      '<b>.</b></h2><p>' +
      (k >= 0 ? details[k] : (rank === 5 && briefs[id]) || a.means) +
      '</p>' +
      evidenceLink(id, k, rank) +
      '<footer>' +
      proof +
      '</footer></article>';
    scopeLinks(veil);
    const f = $('#foil'),
      b = $('#foil button');
    actions(f, id, k, num);
    if (cur === 6 && id === 'motion') studyMotion(f);
    b.onclick = dismiss;
    b.focus({ preventScroll: true });
    f.onpointermove = (e) => {
      if (motion.matches) return;
      let box = f.getBoundingClientRect(),
        x = (e.clientX - box.left) / box.width,
        y = (e.clientY - box.top) / box.height;
      f.style.setProperty('--shine', 100 * (1 - x) + '%');
      f.style.transform = 'rotateX(' + (0.5 - y) * 11 + 'deg) rotateY(' + (x - 0.5) * 15 + 'deg)';
    };
    f.onpointerleave = () => {
      f.style.transform = '';
      f.style.removeProperty('--shine');
    };
  }
  // A project or password dialog above the tree owns the keyboard until it closes.
  const outsideScene = (event) =>
    host.closest('[inert]') ||
    (event.target instanceof Element && event.target !== document.body && !host.contains(event.target));
  veil.onclick = (e) => {
    if (e.target === veil) dismiss();
  };
  listen(
    window,
    'keydown',
    (e) => {
      if (veil.hidden || outsideScene(e)) return;
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        dismiss();
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        let a = $$('#veil button:not([disabled]), #veil a[href]').filter((b) => b.getClientRects().length);
        if (a.length)
          a[(a.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + a.length) % a.length].focus();
      }
    },
    true
  );
  listen(
    stage,
    'click',
    (e) => {
      let el = e.target.closest('.ab,.cd,.nd');
      if (el) {
        settlePour();
        e.stopImmediatePropagation();
        card(el);
      }
    },
    true
  );
  $('#word').insertAdjacentHTML(
    'afterend',
    '<h1 id="question" aria-label="What’s next?">What’s next<b>?</b></h1>'
  );
  $('#plinth').insertAdjacentHTML('beforeend', '<button id="ahead"><small>+</small>What’s next?</button>');
  $('#pts span:last-child').textContent = 'skill points';
  const rise = $('#question'),
    ahead = $('#ahead'),
    diveBtn = $('[data-go="6"]');
  let ending = 0,
    endFrame = 0;
  function finish(p) {
    ending = p;
    const t = motion.matches ? Number(p > 0.4) : ease(seg(p, 0, 0.68));
    rise.style.transform = 'translateY(' + (1 - t) * 28 + 'px)';
    rise.style.opacity = t;
    $('#word').style.transform = 'translateY(' + -28 * t + 'px)';
    $('#word').style.opacity = 1 - t;
    $('#word').setAttribute('aria-hidden', t > 0.5);
    rise.setAttribute('aria-hidden', t <= 0.5);
    if (p > 0.4) pour(7, motion.matches ? 1 : seg(p, 0.4, 1));
    else if (progress.showingNext) pour(lastOutfit < 0 ? 0 : lastOutfit);
    ahead.toggleAttribute('data-on', p > 0.4);
    if (cur === 6) {
      diveBtn.toggleAttribute('data-on', p <= 0.4);
      p <= 0.4 ? diveBtn.setAttribute('aria-current', 'step') : diveBtn.removeAttribute('aria-current');
    }
    if (p > 0.4) ahead.setAttribute('aria-current', 'step');
    else ahead.removeAttribute('aria-current');
    if (p > 0.4) {
      $('#story b').textContent = 'Still learning.';
      $('#story i').textContent = '';
      $('#story span').textContent = 'How much of my taste can I teach an agent before it stops surprising me?';
    } else {
      if (cur === 6) {
        $('#story b').textContent = S[6].name;
        $('#story i').textContent = '';
        $('#story span').textContent = S[6].line;
      }
    }
    syncUI();
  }
  function cancelEnd() {
    settlePour();
    cancel(endFrame);
  }
  function roll(rate = 1) {
    cancelEnd();
    if (motion.matches) {
      finish(1);
      return;
    }
    const start = performance.now();
    function tick(n) {
      const v = seg(n, start, start + 720 / rate);
      finish(v);
      if (v < 1) endFrame = frame(tick);
    }
    endFrame = frame(tick);
  }
  stage.insertAdjacentHTML('beforeend', '<button id="toSkills" aria-controls="cards">Explore skills　↓</button>');
  const toSkills = $('#toSkills');
  toSkills.onclick = () => {
    showDetails(false);
    $('#cards').scrollIntoView({ block: 'start', behavior: motion.matches ? 'instant' : 'smooth' });
    CD[0].focus({ preventScroll: true });
  };

  function playGust(i) {
    if (motion.matches) return;
    portraitMotion.pulse(i);
    Valley.retrace?.(i);
  }
  stage.insertAdjacentHTML(
    'beforeend',
    '<button id="inspectStep" aria-expanded="false" aria-controls="readStep">What I learned ↑</button><section id="readStep" aria-label="Chapter details" hidden></section>'
  );
  const readStep = $('#readStep'),
    inspectStep = $('#inspectStep');
  let runId = 0,
    replayOn = false;
  // The same five questions are reachable from the rail and the chapter details.
  function renderExplorations(initial) {
    readStep.innerHTML = `<button id="closeStep" type="button" aria-label="Close details">×</button>
  <div class="choices">
   <small>DESIGN ENGINEERING　/　IN PROGRESS</small>
   <div class="chips" role="group" aria-label="What I’m exploring">
    ${explorations.map((item, j) => `<button type="button" data-topic="${j}" aria-controls="fieldNote" aria-label="${item.title}">${RYAN.icon(item.icon)}${item.label}</button>`).join('')}
   </div>
  </div>
  <div id="fieldNote" aria-live="polite" aria-atomic="true"></div>`;
    const options = $$('[data-topic]', readStep);
    function select(j) {
      const item = explorations[j];
      options.forEach((el, i) => el.setAttribute('aria-pressed', j === i));
      $$('.seat', seats).forEach((el, i) => el.setAttribute('aria-expanded', j === i));
      if (item.branch) {
        $('#fieldNote').innerHTML = `<small>${item.place}</small><h2>${item.title}.</h2>
    <dl class="practicePair">
     ${item.branch.map(({ title, line }) => `<div><dt>${title}</dt><dd>${line}</dd></div>`).join('')}
    </dl>
    <footer><button type="button" id="seeArm" aria-haspopup="dialog">${motion.matches ? 'See the pose' : 'Watch the hand release'} ↗</button>
    <a data-route="/${item.path}/" href="/${item.path}/">${item.link} ↗</a></footer>`;
        scopeLinks(readStep);
        $('#seeArm').onclick = (e) => portraitMotion.showRelease(e.currentTarget);
        return;
      }
      $('#fieldNote').innerHTML = `<small>${item.place}</small><h2>${item.title}.</h2>
   <p>${item.thought}</p>
   <footer>${j === 0 ? '<button type="button" id="seeChoice">Compare motion →</button>' : ''}<a data-route="/${item.path}/" href="/${item.path}/">${item.link} ↗</a></footer>`;
      scopeLinks(readStep);
      if (j === 0)
        $('#seeChoice').onclick = () => {
          jump(6);
          study.show(0);
        };
    }
    options.forEach((el, i) => (el.onclick = () => select(i)));
    select(initial);
  }
  let returnToStep;
  function exitDetails() {
    const from = returnToStep;
    showDetails(false);
    (from?.isConnected ? from : inspectStep).focus({ preventScroll: true });
  }
  function showDetails(open, topic = 0, origin = inspectStep) {
    readStep.hidden = !open;
    gainText.setAttribute('aria-expanded', open);
    inspectStep.setAttribute('aria-expanded', open);
    readStep.classList.toggle('practice', open && ending > 0.4);
    if (!open) {
      for (const el of seats.querySelectorAll('[aria-expanded=true]')) el.setAttribute('aria-expanded', 'false');
      return;
    }
    returnToStep = origin;
    readStep.scrollTop = 0;
    if (ending > 0.4) {
      renderExplorations(topic);
    } else {
      const i = cur,
        s = S[i],
        entries = Object.entries(s.points),
        count = entries.reduce((sum, p) => sum + p[1], 0);
      readStep.innerHTML = `<button id="closeStep" aria-label="Close details">×</button>
   <div><small>LV ${s.lv}　/　CHAPTER ${i + 1}　/　${names[choices[i]]}</small><h2>${$('#story b').textContent}</h2><p>${$('#story span').textContent}</p></div>
   <div><small>+${count} POINTS　/　${entries.length} SKILLS</small><div class="chips">${entries.map(([id, value]) => `<button data-read="${id}">${RYAN.icon(id)}${RYAN.skill(id).name}<b>+${value}</b></button>`).join('')}</div></div>`;
      addProof(i);
      $$('[data-read]').forEach(
        (b) =>
          (b.onclick = () => {
            card(N[b.dataset.read].el);
            originEl = b;
          })
      );
    }
    if (ending <= 0.4) scopeLinks(readStep);
    $('#closeStep').onclick = exitDetails;
  }

  function pauseRun() {
    cancel(runId);
    replayOn = false;
  }
  const chapterFlashes = [];
  function clearFlashes() {
    for (const flash of chapterFlashes) flash.cancel();
    chapterFlashes.length = 0;
  }
  function highlight(i, still = false) {
    clearFlashes();
    stage.classList.add('inspecting');
    const pts = S[i].points;
    NL.forEach((n) => n.el.classList.toggle('changed', !!pts[n.id]));
    CD.forEach((e) => e.classList.toggle('changed', !!pts[e.dataset.skill]));
    AB.forEach((e, j) =>
      e.classList.toggle(
        'changed',
        RYAN.abilities(i).includes(RYAN.abil[j]) && (!i || !RYAN.abilities(i - 1).includes(RYAN.abil[j]))
      )
    );
    L.forEach((ids, j) =>
      G[j].classList.toggle(
        'affected',
        ids.some((k) => pts[k])
      )
    );
    if (!still && !motion.matches && stage.animate)
      $$('.changed').forEach((el, j) => {
        chapterFlashes.push(
          el.animate(
            [
              { filter: 'brightness(1)' },
              { filter: 'brightness(1.55) drop-shadow(0 0 6px rgb(255 157 70))' },
              { filter: 'brightness(1)' },
            ],
            { duration: 450, delay: cueDelay(i, el, j) }
          )
        );
        if (el.matches('.cd.on'))
          chapterFlashes.push(
            el.animate([{ backgroundPosition: '120% center' }, { backgroundPosition: '-20% center' }], {
              pseudoElement: '::after',
              duration: 560,
            })
          );
      });
  }
  function chooseStep(i, still = false) {
    elapsed = i ? landing(i) : 0;
    phase = i ? 'browse' : 'start';
    if (stage.classList.contains('phone')) scrollHome();
    pauseRun();
    cancelEnd();
    finish(0);
    timeline.pick(null);
    timeline.jump(i);
    if (!still) {
      playGust(i);
      playLesson(i);
    }
    highlight(i, still);
    syncUI();
    if (!readStep.hidden) showDetails(true);
  }
  function resetView() {
    study.close();
    clearFlashes();
    cancelEnd();
    finish(0);
    stage.classList.remove('inspecting');
    showDetails(false);
  }
  function upcoming(rate = 1) {
    if (isCompact()) scrollHome();
    elapsed = scEnd;
    phase = 'end';
    pauseRun();
    resetView();
    timeline.jump(6);
    portraitMotion?.seek(0, 0, 6);
    roll(rate);
  }
  const watch = $('#watch'),
    today = $('#today'),
    skyLight = $('#skyLight'),
    proof = $('#caseLink'),
    subtitle = $('#subtitle');
  function addProof(i) {
    const col = $('#readStep div'),
      desc = $('p', col);
    desc.textContent = S[i].evidence;
    if (i === 5)
      col.insertAdjacentHTML(
        'beforeend',
        '<a data-route="/design-system/" href="/design-system/">Explore my design system ↗</a>'
      );
    if (i === 6) {
      $('h2', col).textContent = 'After Dive Radio.';
      col.insertAdjacentHTML(
        'beforeend',
        `<p>I joined the Discord to compare notes with other designers trying out new AI models. I wrote a skill to teach Claude and Codex what I’d keep, what I’d cut and why.</p>
   <footer><a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=SFZ-em_X5IY">Watch Dive Radio ↗</a><a data-route="/notes/my-discernment-deployed-as-an-agent/" href="/notes/my-discernment-deployed-as-an-agent/">Read about my agent ↗</a></footer>`
      );
    }
  }
  let phase = 'start',
    elapsed = 0,
    previous = '',
    lastPlayers = '';
  let compactLabels = narrow;
  function labelChapters() {
    $$('[data-go]').forEach((el, i) => {
      el.innerHTML =
        '<small>LV ' +
        S[i].lv +
        '</small>' +
        (isCompact() && i === 5 ? 'Systems' : i === 2 ? 'Print &amp; packaging' : headlines[i]);
      el.setAttribute(
        'aria-label',
        'Chapter ' + (i + 1) + ' of 7, ' + headlines[i] + ', level ' + S[i].lv + ', ' + S[i].date
      );
    });
  }
  labelChapters();
  const light = (night) => {
    stage.classList.toggle('night', night);
    const label = night ? 'Switch to daylight' : 'Switch to night';
    skyLight.setAttribute('aria-label', label);
    $('span', skyLight).textContent = label;
  };
  // Only the switch, its halo and the lit windows react to the contact.
  let contact = [];
  function clearContact() {
    contact.forEach((animation) => animation.cancel());
    contact = [];
  }
  skyLight.onclick = () => {
    clearContact();
    const night = !stage.classList.contains('night');
    stage.classList.add('lit');
    light(night);
    if (motion.matches || !skyLight.animate) return;
    const timing = { duration: 345, easing: 'linear' };
    const spark = night ? 'var(--rd-paper)' : 'var(--gd)';
    const glow = (size, intensity) =>
      '0 0 ' + size + 'px ' + size / 6 + 'px color-mix(in srgb,' + spark + ' ' + intensity + '%,transparent)';
    contact.push(
      skyLight.animate(
        [
          { offset: 0, scale: 1 },
          { offset: 0.12, scale: 0.93, boxShadow: glow(3, 4), filter: 'brightness(.68)' },
          { offset: 0.24, scale: 1, boxShadow: glow(27, 68), filter: 'brightness(1.17)' },
          { offset: 0.37, scale: 0.985, boxShadow: glow(8, 10), filter: 'brightness(.82)' },
          { offset: 0.53, scale: 1, boxShadow: glow(24, 49), filter: 'brightness(1.05)' },
          { offset: 1, scale: 1 },
        ],
        timing
      )
    );
    const windows = $('#landscape [data-active] [data-light]');
    if (windows)
      contact.push(
        windows.animate(
          [
            { offset: 0 },
            { offset: 0.12, opacity: 0.18 },
            { offset: 0.24, opacity: 0.94 },
            { offset: 0.37, opacity: 0.47 },
            { offset: 0.6, opacity: 1 },
            { offset: 1 },
          ],
          timing
        )
      );
    contact.push(
      $('#moon').animate(
        [
          { offset: 0, opacity: 1 },
          { offset: 0.12, opacity: 0.78 },
          { offset: 0.24, opacity: 1 },
          { offset: 0.37, opacity: 0.91 },
          { offset: 0.62, opacity: 1 },
          { offset: 1, opacity: 1 },
        ],
        timing
      )
    );
  };
  listen(motion, 'change', clearContact);
  function landing(i) {
    return i ? timeline.clicks[i - 1] + timeline.move : 0;
  }
  function syncUI() {
    const done = ending > 0.4,
      idx = done ? 7 : Math.max(0, told),
      x = Math.min(6, timeline.p);
    stage.style.setProperty('--horizonX', 12 + x * 12.6 + '%');
    const count = CD.filter((c) => c.classList.contains('on')).length;
    if (previous !== idx + '/' + count) {
      previous = idx + '/' + count;
      onChapterChange?.(idx);
      $('#tally').textContent = count + '/6';
      subtitle.innerHTML = done
        ? isCompact()
          ? '<strong>Design engineering</strong>Toward level 17'
          : '<strong>Beyond Dive</strong>Design engineering'
        : '<span>Chapter ' +
          (idx + 1) +
          (isCompact() ? '' : ' of 7') +
          '</span><strong>' +
          chapterNames[idx] +
          '</strong>';
      const picked = [
        ['typography', 'layout'],
        ['typography', 'motion'],
        ['typography', 'layout'],
        ['cms', 'html'],
        ['interaction', 'prototyping'],
        ['figma', 'tokens'],
        ['motion', 'prototyping'],
        [],
      ][idx];
      const gains = $('#gains');
      gains.setAttribute('aria-label', 'Skills gained');
      gains.innerHTML = picked
        .map(
          (id) =>
            '<button type="button" data-lesson="' +
            id +
            '">' +
            RYAN.icon(id) +
            RYAN.skill(id).name +
            ' <b>+' +
            S[idx].points[id] +
            '</b> ↗</button>'
        )
        .join('');

      inspectStep.textContent = done
        ? 'What I’m exploring ↑'
        : idx === 6
          ? 'How I keep up ↑'
          : 'What I learned ↑';
    }
    checkChapter();
    const showWork = done || cur === 6;
    today.hidden = showWork;
    proof.hidden = !showWork;
    const timeLeft = Math.max(1, Math.round(scEnd - elapsed));
    const mode =
      done || phase === 'end'
        ? 'again'
        : phase === 'playing'
          ? 'pause'
          : phase === 'paused'
            ? 'resume'
            : phase === 'browse'
              ? 'continue'
              : 'start';
    const text = motion.matches
      ? done
        ? 'Start over'
        : cur === 6
          ? 'What’s next?'
          : 'Next chapter'
      : {
          again: 'Replay',
          start: 'Watch my story',
          pause: 'Pause',
          resume: 'Resume',
          continue: cur === 6 ? 'Watch my story' : 'Play from here',
        }[mode];
    const seconds = mode === 'again' || (mode === 'continue' && cur === 6) ? Math.round(scEnd) : timeLeft;
    const next = text + seconds;
    if (next !== lastPlayers) {
      lastPlayers = next;
      $('#watch b').textContent = text;
      $('#watch time').hidden = motion.matches || text === 'What’s next?';
      $('#watch time').textContent = '0:' + String(seconds).padStart(2, '0');
      $('#symbol').setAttribute(
        'd',
        mode === 'pause'
          ? 'M2 1h4v14H2zm8 0h4v14h-4Z'
          : mode === 'again'
            ? 'M1 1v6h6L4.8 4.8A5 5 0 1 1 3.2 9h-2a7 7 0 1 0 2.15-5.6Z'
            : 'M3 1L15 8 3 15Z'
      );
      watch.setAttribute(
        'aria-label',
        text +
          ($('#watch time').hidden
            ? ''
            : ', ' + seconds + (mode === 'pause' || mode === 'resume' ? ' seconds remaining' : ' seconds'))
      );
    }
  }
  function tickTo(t) {
    elapsed = Math.min(scEnd, t);
    if (ending > 0.4 && elapsed < scEnd - 2.42) finish(0);
    timeline.seek(elapsed);
    finish(seg(elapsed, scEnd - 2.42, scEnd - 1.7));
    syncUI();
  }
  function stopPlayback() {
    if (!replayOn) return;
    pauseRun();
    phase = 'paused';
    syncUI();
  }
  function play() {
    if (!replayOn && phase === 'playing') {
      phase = 'paused';
      syncUI();
      return;
    }
    if (replayOn) {
      stopPlayback();
      if (ending <= 0.4) return;
      phase = 'end';
    }
    if (motion.matches) {
      if (ending > 0.4) chooseStep(0);
      else if (cur === 6) upcoming();
      else chooseStep(cur + 1);
      return;
    }
    if (phase === 'browse' && cur === 6) elapsed = 0;
    if (phase === 'end' || elapsed >= scEnd) elapsed = 0;
    resetView();
    scrollHome();
    phase = 'playing';
    replayOn = true;
    const start = performance.now() - elapsed * 1000;
    function advanceClock(n) {
      if (!replayOn) return;
      tickTo(Math.max(0, (n - start) / 1000));
      if (elapsed < scEnd) runId = frame(advanceClock);
      else {
        pauseRun();
        phase = 'end';
        syncUI();
      }
    }
    runId = frame(advanceClock);
  }
  watch.onclick = play;
  today.onclick = () => {
    showDetails(false);
    chooseStep(6);
    watch.focus({ preventScroll: true });
  };
  inspectStep.onclick = () => {
    stopPlayback();
    showDetails(readStep.hidden);
    if (!readStep.hidden) $('#closeStep').focus({ preventScroll: true });
  };
  function jump(i) {
    study.close();
    showDetails(false);
    if (i >= 7) {
      scrollHome();
      upcoming();
    } else chooseStep(Math.max(0, i));
  }
  listen(
    stage,
    'click',
    (e) => {
      if (!veil.hidden) return;
      if (e.target.closest('#watch,#skyLight')) return;
      if (replayOn && e.target.closest('button,a')) stopPlayback();
      const b = e.target.closest('[data-go],#ahead');
      if (!b) return;
      e.stopImmediatePropagation();
      jump(b === ahead ? 7 : +b.dataset.go);
    },
    true
  );
  listen(
    window,
    'keydown',
    (e) => {
      if (!veil.hidden || e.altKey || e.metaKey || e.ctrlKey || outsideScene(e)) return;
      if (e.key === 'Escape') {
        if (!readStep.hidden) exitDetails();
        else if (study.open) study.close(true);
        return;
      }
      const i =
        e.key === 'ArrowRight'
          ? cur + 1
          : e.key === 'ArrowLeft'
            ? ending > 0.4
              ? 6
              : cur - 1
            : e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? 7
                : /^[1-7]$/.test(e.key)
                  ? +e.key - 1
                  : null;
      if (i !== null) {
        e.preventDefault();
        e.stopImmediatePropagation();
        jump(i);
      }
    },
    true
  );
  listen(
    window,
    'scroll',
    () => {
      if (window.scrollY > 30) stopPlayback();
    },
    { passive: true }
  );
  listen(document, 'visibilitychange', () => {
    if (document.hidden) stopPlayback();
  });
  listen(motion, 'change', () => {
    settlePour();
    stopPlayback();
    clearFlashes();
    study.close();
    if (motion.matches) {
      const future = ending > 0.4;
      if (future) upcoming();
      else chooseStep(cur, true);
    }
    lastPlayers = '';
    syncUI();
  });
  function studyMotion(f) {
    f.classList.add('studyFace');
    $('p', f).textContent = 'I’m going deeper on how motion feels and how light behaves.';
    $('footer', f).insertAdjacentHTML('beforebegin', studyMarkup(HISTORY[6].learned.motion));
    runStudy(f, { frame, ease, still: motion.matches });
  }
  stage.insertAdjacentHTML('beforeend', '<div id="gains" role="group"></div>');
  $('#gains').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) openLearned(b);
  };
  function place(el) {
    const scene = stage.getBoundingClientRect(),
      z = scene.width / stage.offsetWidth || 1,
      box = el.getBoundingClientRect();
    return {
      x: (box.left + box.width / 2 - scene.left) / z,
      y: (box.top + box.height / 2 - scene.top) / z,
      w: box.width / z,
      h: box.height / z,
    };
  }
  const study = mountCompare({
    $,
    $$,
    stage,
    skill: N.prototyping.el,
    card: CD[5],
    icon: RYAN.icon('prototyping'),
    place,
    seg,
    frame,
    cancel,
    motion,
  });

  const compare = $('#compare');
  compare.onclick = () => {
    stopPlayback();
    showDetails(false);
    study.show(0);
  };
  function checkChapter() {
    const dive = told === 6 && ending <= 0.4;
    stage.classList.toggle('dive', dive);
    stage.classList.toggle('future', ending > 0.4);
    compare.hidden = !dive || replayOn;
    if (!dive) study.close();
  }
  const portraitMotion = mountPortrait({
    $,
    stage,
    veil,
    frame,
    cancel,
    listen,
    seg,
    motion,
    Valley,
    S,
    hold,
    dismiss,
    stopPlayback,
    returnFocus: (el) => {
      originEl = el;
    },
    isPaused: () => phase === 'paused',
    isPlaying: () => replayOn,
  });
  const timeline = createTimeline({
    ...K,
    host,
    header,
    listen,
    motion,
    narrow,
    o: {
      resize() {
        if (compactLabels !== isCompact()) {
          compactLabels = isCompact();
          previous = '';
          labelChapters();
          syncUI();
        }
        Valley.fit();
      },
      fonts() {
        W.forEach((w) => {
          let a = 75,
            b = 125;
          w.style.fontStretch = '125%';
          if (w.offsetWidth > 790) {
            for (let i = 0; i < 7; i++) {
              const m = (a + b) / 2;
              w.style.fontStretch = m + '%';
              w.offsetWidth > 790 ? (b = m) : (a = m);
            }
            w.style.fontStretch = a + '%';
          }
          w.z = Math.min(1, 790 / w.offsetWidth);
        });
      },
      stop(i) {
        cur = i;
        tip();
      },
      pick(id) {
        pk = id;
        tip();
      },
      render(p, s) {
        const mid = s.u < 1,
          u = mid ? s.u : 1,
          F = s.from,
          T = s.to;
        Valley.chapter?.(F, T, s.still ? 1 : u);
        /* 1 the word rolls over */
        const pos = mid ? F + (T - F) * ease(seg(u, 0, 0.24)) : T,
          now = Math.round(pos);
        [W, GH].forEach((r, q) =>
          r.forEach((w, k) => {
            const d = k - pos;
            w.style.visibility = Math.abs(d) < 1 ? 'visible' : 'hidden';
            w.style.transform = `translateY(${d * (q ? 384 : 158)}px) scaleX(${w.z || 1})`;
          })
        );
        if (now !== told) {
          told = now;
          const o = S[now];
          $('#word').setAttribute('aria-label', headlines[now]);
          $('#story b').textContent = o.name;
          $('#story i').textContent = '';
          $('#story span').textContent = o.line;
        }
        // Land each skill once. Progress tracks the chapter, independent of the number of points.
        const first = s.scene && s.t < 1.3 && T === 0 && (phase === 'playing' || phase === 'paused') && !s.still;
        const rolling = (mid || first) && !s.still;
        const step = first ? seg(s.t, 0, 1.25) : s.still ? 1 : u;
        const start = first ? 0 : RYAN.total(F),
          end = RYAN.total(T),
          sum = [0, 0, 0];
        if (!progress.dropping && (ending <= 0.4 || T !== 6)) pour(T, step);
        const list = lessons[T].list;
        NL.forEach((n) => {
          const index = list.indexOf(n.id),
            edge = arrive(index, list.length);
          const r = rolling && index >= 0 && step < edge ? (first ? 0 : R(F, n.id)) : R(T, n.id);
          sum[n.j] += r;
          if (r !== n.was) {
            n.was = r;
            n.r.textContent = r;
            n.el.classList.toggle('has', r > 0);
            n.el.classList.toggle('max', r === 5);
            n.el.setAttribute('aria-label', RYAN.skill(n.id).name + ', ' + r + ' of 5');
          }
          const land = rolling && index >= 0 ? Math.sin(Math.PI * seg(step, edge - 0.02, edge + 0.06)) : 0;
          n.el.style.transform = land > 0.001 ? 'scale(' + (1 + 0.13 * land) + ')' : '';
        });
        L.forEach((l, i) =>
          G[i].classList.toggle(
            'on',
            l.every((id) => N[id].was > 0)
          )
        );
        HD.forEach((e, j) => {
          const v = sum[j] + ' pts';
          if (e.textContent !== v) e.textContent = v;
        });
        setTotal(rolling && step < 0.74 ? start : end);
        const levelFraction = (first ? 0 : F + 1) + (T - (first ? -1 : F)) * balanced(seg(step, 0.45, 0.85));
        $('#arc').setAttribute('stroke-dasharray', (986.5 * levelFraction) / S.length + ' 999');
        /* 3 the ring takes them: flash, new armour, next level */
        const fl = mid ? Math.max(0, 1 - Math.abs(u - 0.72) / 0.09) * 0.54 : 0,
          sw = !mid || u >= 0.72,
          f = sw ? T : F;
        if (f !== lastOutfit) {
          change(f);
          lastOutfit = f;
        }
        $('#ryan').style.filter = fl ? 'brightness(' + (1 + fl * 1.4) + ')' : '';

        if (s.scene)
          portraitMotion.seek(
            s.t,
            mid && sw && !s.still ? Math.sin(Math.PI * seg(u, 0.72, 1)) : 0,
            s.t - (landing(6) - timeline.move * 0.28)
          );
        $('#mf').setAttribute('opacity', fl * 0.8);
        $('#hero').style.transform = fl ? 'scale(' + (1 + fl * 0.03) + ')' : '';
        const wv = mid ? seg(u, 0.72, 1) : 0;
        $('#wave').setAttribute('r', 157 + ease(wv) * 150);
        $('#wave').setAttribute('opacity', wv ? 1 - wv : 0);
        $('#lv pre').style.transform = `translateY(${-30 * (mid ? F + (T - F) * ease(seg(u, 0.72, 0.9)) : T)}px)`;
        $('#lv').setAttribute('aria-label', 'Level ' + S[sw ? T : F].lv);
        countFX(F, T, step, rolling, start);
        const ab = RYAN.abilities(F),
          ac = RYAN.abilities(T);
        AB.forEach((e, k) => {
          const a = RYAN.abil[k];
          e.classList.toggle('on', ab.includes(a) || (ac.includes(a) && u >= 0.78 + k * 0.05));
        });
      },
    },
  });
  light(true);
  const start = S.findIndex((s) => s.lv === level);
  chooseStep(start < 0 ? 6 : start, true);
  if (!motion.matches) portraitMotion.pulse(lastOutfit);
  document.fonts?.ready.then(() => {
    if (!controller.signal.aborted) timeline.fit();
  });
  return () => {
    controller.abort();
    frames.forEach(cancel);
    clearFlashes();
    clearContact();
    Valley.destroy();
    if (header) header.inert = false;
    host.replaceChildren();
  };
}
