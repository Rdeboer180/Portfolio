import { HISTORY } from '../../../data/talent/history';
import outfits from '../../../images/press/level-16/outfits.webp';
import chapters from './chapters.json';
import { RYAN_NODE_NOTES } from '../../../data/talent/ryan';
import { runStudy, studyMarkup } from './motionStudy';
import { carried, held, names } from './tools';
import { shell } from './shell';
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
export function mountNodeZero(host) {
  host.innerHTML = shell;
  const controller = new AbortController();
  const frames = new Set();
  function listen(el, type, handler, capture = false) {
    el.addEventListener(type, handler, capture);
    controller.signal.addEventListener("abort", () => el.removeEventListener(type, handler, capture));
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
    lerp: (a, b, u) => a + (b - a) * u,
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
    /* one element showing one cell of a sheet cut by cut.cjs. put(k) picks the cell. */
    sprite(el, url, { cols, rows = 1, w, h, scale = 1, pixel = false }) {
      el.style.cssText += `;width:${w * scale}px;height:${h * scale}px;background:url(${url}) 0 0/${
        w * scale * cols
      }px ${h * scale * rows}px no-repeat;${pixel ? 'image-rendering:pixelated' : ''}`;
      let was = -1;
      return (k) => {
        if (k === was) return;
        was = k;
        el.style.backgroundPosition = `${-(k % cols) * w * scale}px ${-Math.floor(k / cols) * h * scale}px`;
      };
    },
  };
  /* The drawing was made with a 60px bar of its own on top (54px on phones). The site
     header stands there now, so fit() slides the drawing up by that much. */
  const BAR = 60,
    PHONE_BAR = 54,
    header = host.parentElement?.querySelector('.hero__nav');
  function room() {
    const bar = header?.offsetHeight || 0,
      w = window.innerWidth,
      h = Math.max(1, window.innerHeight - bar),
      /* a phone on its side is wide enough for the board, but the board would shrink past reading */
      tiny = w < 1000 && h / (900 - BAR) < 0.6;
    return { w, h, bar, phone: w < 800 || w / h < 1.12 || tiny };
  }
  function kit(o) {
    const { $, $$, clamp, ease } = K,
      N = 6,
      hold = o.hold || 1.5,
      move = o.move || 0.95,
      stage = $('#stage'),
      rm = matchMedia('(prefers-reduced-motion: reduce)');
    let p = 0,
      goal = 0,
      clock = 0,
      raf = 0,
      last = 0,
      cur = -1,
      from = 0,
      to = 0,
      scene = false,
      picked = null,
      inside = false,
      t0 = 0,
      p0 = 0,
      dur = 1;
    function fit() {
      const { w, h, bar, phone } = room(),
        z = phone ? 1 : Math.min(w / 1440, h / (900 - BAR)),
        width = w / z,
        height = h / z + BAR,
        span = phone ? 1 : width / 1440,
        wordScale = Math.min(0.54, (w - 115) / 795);
      stage.classList.toggle('phone', phone);
      Object.assign(stage.style, {
        width: width + 'px',
        height: phone ? '' : height + 'px',
        transform: phone ? 'none' : 'scale(' + z + ')',
        transformOrigin: '0 0',
        marginTop: -(phone ? PHONE_BAR : BAR) * z + 'px',
      });
      host.style.height = phone ? 'auto' : h + 'px';
      for (let [name, v] of Object.entries({
        span,
        /* the scene's scale, never above 1: the card's close stays a 44px target on a small window */
        fit: Math.min(1, z),
        ring: Math.min(span, 1.17),
        bodySize: (height - 321) / 571,
        panelSize: Math.min(1.13, span),
        offset: Math.max(0, (height - 900) * 0.45) + 'px',
        nav: bar + 'px',
        field: Math.max(230, Math.min(405, h * 0.45)) + 'px',
        fieldN: Math.max(230, Math.min(405, h * 0.45)) / 320,
        wordScale,
        /* how far the big word outgrows its phone row, so the row of points starts under it */
        wordDrop: Math.max(0, 138 * wordScale - 48) + 'px',
      }))
        stage.style.setProperty('--' + name, v);
      $$('.nd,.th').forEach((el) => {
        el.dataset.initial ??= parseFloat(el.style.left);
        el.style.left = el.dataset.initial * span + 'px';
      });
    }
    listen(window, 'resize', fit);
    fit();
    const S = () => {
      const a = Math.floor(p + 1e-6),
        u = clamp(p - a);
      if (u > 1e-4) {
        from = a;
        to = Math.min(N, a + 1);
      } else from = to = Math.round(p);
      return {
        i: Math.round(p),
        from,
        to,
        u: u > 1e-4 ? u : 1,
        e: u > 1e-4 ? ease(u) : 1,
        t: clock,
        still: rm.matches,
        scene,
      };
    };
    function draw() {
      const s = S();
      if (s.i !== cur) {
        cur = s.i;
        o.stop && o.stop(cur, s);
        marks();
      }
      o.render && o.render(p, s);
    }
    function marks() {
      $$('[data-go]').forEach((b) => {
        const k = +b.dataset.go;
        b.toggleAttribute('data-on', k === cur);
        b.toggleAttribute('data-past', k <= cur);
        k === cur ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current');
      });
      $$('[data-next]').forEach((b) => b.setAttribute('aria-disabled', cur >= N && !o.wrap));
      $$('[data-prev]').forEach((b) => b.setAttribute('aria-disabled', cur <= 0));
      $$('[data-skill]').forEach((e) => e.toggleAttribute('data-picked', e.dataset.skill === picked));
    }
    function loop(n) {
      if (!veil.hidden) {
        t0 += n - last;
        last = n;
        raf = frame(loop);
        return;
      }
      const dt = Math.min(0.05, (n - last) / 1000);
      last = n;
      clock += dt;
      const x = clamp((n - t0) / 1000 / dur);
      if (p !== goal) {
        p = x >= 1 ? goal : p0 + (goal - p0) * (Math.abs(goal - p0) > 1 ? ease(x) : x);
      }
      draw();
      if (p !== goal || (o.idle && inside && !rm.matches && !scene)) raf = frame(loop);
      else raf = 0;
    }
    function wake() {
      if (!raf && !scene) {
        last = performance.now();
        raf = frame(loop);
      }
    }
    function go(k) {
      k = clamp(k, 0, N);
      scene = false;
      if (rm.matches || k < p || k - p > 1.01) {
        p = goal = k;
        draw();
        return;
      }
      if (k === goal && p === goal) return;
      goal = k;
      p0 = p;
      t0 = performance.now();
      dur = Math.min(2.65, Math.max(0.35, move * Math.pow(Math.abs(goal - p0), 0.55)));
      wake();
    }
    function pick(id) {
      if (id === picked) return;
      picked = id;
      $$('[data-skill]').forEach((e) => e.toggleAttribute('data-picked', e.dataset.skill === id));
      o.pick && o.pick(id, S());
    }
    listen(stage, 'click', (e) => {
      const g = e.target.closest('[data-go]'),
        n = e.target.closest('[data-next]'),
        v = e.target.closest('[data-prev]'),
        k = e.target.closest('[data-skill]');
      if (g) go(+g.dataset.go);
      else if (n) go(cur >= N && o.wrap ? 0 : goal + 1);
      else if (v) go(goal - 1);
      else if (k) pick(k.dataset.skill);
    });
    listen(stage, 'pointerover', (e) => {
      const k = e.target.closest('[data-skill]');
      if (k && e.pointerType !== 'touch') pick(k.dataset.skill);
    });
    listen(stage, 'pointerout', (e) => {
      const k = e.target.closest('[data-skill]');
      if (
        k &&
        e.pointerType !== 'touch' &&
        !k.contains(e.relatedTarget) &&
        !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('[data-skill]'))
      )
        pick(null);
    });
    listen(stage, 'focusin', (e) => {
      const k = e.target.closest('[data-skill]');
      if (k) pick(k.dataset.skill);
    });
    listen(stage, 'focusout', (e) => {
      const k = e.target.closest('[data-skill]');
      if (k && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('[data-skill]')))
        pick(null);
    });
    listen(stage, 'pointerenter', () => {
      inside = true;
      scene = false;
      if (o.idle && !rm.matches) wake();
    });
    listen(stage, 'pointerleave', () => {
      inside = false;
    });
    const first = 1.3,
      step = hold + move,
      clicks = Array.from({ length: N }, (_, i) => first + i * step);
    function seek(t) {
      scene = true;
      cancel(raf);
      raf = 0;
      clock = t;
      const k = clicks.filter((start) => t >= start).length;
      p = goal = k ? k - 1 + clamp((t - clicks[k - 1]) / move) : 0;
      pick(null);
      draw();
    }
    marks();
    draw();
    document.fonts?.ready.then(() => {
      if (!controller.signal.aborted) {
        fit();
        o.fonts();
        draw();
      }
    });
    return {
      jump(k) {
        scene = false;
        p = goal = k;
        draw();
        marks();
      },
      go,
      pick,
      seek,
    };
  }

  const { $, $$, clamp, seg, ease } = K,
    S = RYAN.stops,
    R = RYAN.rank,
    TOTAL = RYAN.total(S.length - 1),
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
  const line = (a, b) =>
      a[0] === b[0] || a[1] === b[1] ? `M${a}L${b}` : `M${a}V${a[1] + 43}H${b[0]}V${b[1]}`,
    g = (d) => `<g><path d="${d}"/><path d="${d}"/></g>`;
  ORD.forEach((ids, j) => {
    const P = ids.map((id, k) => [OX[j] + CX[k] + (!j && CX[k] > 60), 278 + 87 * ROW[k]]),
      t = RYAN.trees[j];
    h += `<div class="th" style="position:absolute;left:${P[0][0] + 16}px;width:${j ? 158 : 176}px">${
      t.name.split(' ')[0]
    }<i style="right:0"></i></div>`;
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
      const len = [0];
      pts.forEach(
        (c, i) => i && len.push(len[i - 1] + Math.abs(c[0] - pts[i - 1][0]) + Math.abs(c[1] - pts[i - 1][1]))
      );
      N[id] = { id, j, k, par: a && ids[PAR[k]], pts, len, was: -1 };
      if (a) {
        sv += g(line(a, b));
        L.push([ids[PAR[k]], id]);
      }
      h += `<button class="nd" data-skill="${id}" style="left:${b[0]}px;top:${b[1]}px">${RYAN.icon(
        id
      )}<span class="r"></span><span class="n">${SHORT[id] || RYAN.skill(id).name}</span></button>`;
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
        `<button class="cd k${k % 3}" data-skill="${id}" style="--c:${
          ['#d5dbe6', '#1b1b1b', '#fdece7'][k % 3]
        }"><em>0${k + 1}</em>${RYAN.icon(id, 1.6)}<span>${RYAN.skill(id).name}<b>.</b></span></button>`
    )
    .join('');
  const CD = $$('.cd');
  $('#plinth').insertAdjacentHTML(
    'beforeend',
    S.map(
      (s, i) =>
        `<button data-go="${i}" aria-label="Level ${s.lv}, ${s.word}"><small>${s.lv}</small>${s.word}</button>`
    ).join('')
  );
  const AI = {
    'visual-problem-solver': 'layout',
    'system-memory': 'handoff',
    'guardrail-architect': 'tokens',
    'agent-wrangler': 'ai-tools',
  };
  $('#abil').innerHTML = RYAN.abil
    .map(
      (a, k) =>
        `<button class="ab" style="position:absolute;left:${k < 2 ? 24 : 1150}px;top:${
          k % 2 ? 856 : 810
        }px"><i>${RYAN.icon(AI[a.id])}</i><span>${a.name}<small>LV ${
          S[S.findIndex((_, i) => RYAN.abilities(i).includes(a))].lv
        }</small></span></button>`
    )
    .join('');
  const AB = $$('.ab');
  $('#fx').innerHTML = '<div class="pu" style="position:absolute"></div>'.repeat(36);
  const PU = $$('.pu');
  $('#pts pre').textContent = [...Array(TOTAL + 1).keys()].join('\n');
  $('#lv pre').textContent = S.map((s) => s.lv).join('\n');
  const mk = (q, d) => {
      $(q).innerHTML = S.map((s) => `<span aria-hidden="true">${s.word.toUpperCase() + d}</span>`).join('');
      return $$(q + ' span');
    },
    W = mk('#word', '<b>.</b>'),
    GH = mk('#ghost', '.');
  const H = { cols: 4, rows: 2, w: 384, h: 512, scale: 1.115 },
    HE = $$('#hero i'),
    put = HE.map((e) => K.sprite(e, outfits, H)),
    OFF = [0, 0, 0, 0, 0, 0, 0],
    fr = (k, f) => {
      put[k](f === 2 ? 0 : f);
      HE[k].dataset.suit = f;
      HE[k].style.top = OFF[f] + 'px';
    };
  const at = (n, f) => {
      const d = f * n.len[n.len.length - 1];
      let i = 1;
      while (n.len[i] < d) i++;
      const a = n.pts[i - 1],
        b = n.pts[i],
        t = (d - n.len[i - 1]) / (n.len[i] - n.len[i - 1] || 1);
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    },
    io = (x) => (x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x));
  let lastOutfit = -1,
    cur = 0,
    pk = null,
    told = -1;
  function tip() {
    const t = $('#tip');
    $('#note').style.visibility = pk ? 'hidden' : '';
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
    t.innerHTML = `<i>${RYAN.trees[n.j].name.split(' ')[0]} · ${R(cur, pk)} / 5</i><b>${k.name}</b><p>${
      k.means
    }</p>${e && `<u>${e}</u>`}`;
    t.style.left = [18, 296, 953][n.j] + 'px';
    t.style.visibility = 'visible';
  }
  const stage = $('#stage'),
    veil = $('#veil'),
    motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sets = [
    'Photoshop|Illustrator',
    'Illustrator|Photoshop',
    'Illustrator',
    'Dreamweaver|GitHub',
    'Adobe XD|Figma',
    'Figma|React|Storybook',
    'Claude|Codex',
  ];
  const marks = 'Ps Ai Dw GH Xd Fi Re Sb Cl Cx'.split(' ');
  function equip(i) {
    $('#hero .held')?.remove();
    $('#hero').insertAdjacentHTML('beforeend', held(carried[i], i));
    $('#hero').setAttribute('aria-label', 'Ryan with ' + names[carried[i]]);
  }
  function actions(f, id, k, num) {
    const foot = $('footer', f),
      buttons =
        k < 0
          ? S.map((s, i) =>
              s.points[id]
                ? '<button data-stop="' + i + '">' + s.name + ' +' + s.points[id] + ' ↗</button>'
                : ''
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
  const route = S.flatMap((s) => Object.entries(s.points).flatMap(([id, n]) => Array(n).fill(id)));
  stage.insertAdjacentHTML(
    'beforeend',
    '<div id="pathway" aria-hidden="true">' +
      route.map((id) => '<i class="lane' + N[id].j + '">' + RYAN.icon(id) + '</i>').join('') +
      '<b></b></div><div id="up"></div>'
  );
  const spaces = $$('#pathway i'),
    chip = $('#pathway b'),
    up = $('#up'),
    echoLayer = $('#ghost').cloneNode(false);
  echoLayer.id = 'ripple';
  $('#ghost').after(echoLayer);
  echoLayer.innerHTML = '<span></span>';
  let seen = -1;
  function countFX(F, T, u, mid, whole, fraction) {
    if (whole !== seen) {
      seen = whole;
      spaces.forEach((el, j) => el.classList.toggle('visited', j < whole));
    }
    const hop = Math.sin(fraction * Math.PI);
    chip.style.left = ((whole - 0.5 + fraction) * 100) / TOTAL + '%';
    chip.style.transform = 'translate(-50%,' + -hop * 13 + 'px) scale(' + (1 + hop * 0.17) + ')';
    chip.style.opacity = mid && u < 0.7 ? 1 : 0;
    const wave = seg(u, 0.63, 0.985),
      p = seg(u, 0.06, 0.62),
      gain = RYAN.total(T) - RYAN.total(F);
    up.hidden = !mid;
    let content =
      u < 0.645 ? '+' + (whole - RYAN.total(F)) + ' <em>PTS</em>' : '<em>LEVEL UP</em> ' + S[T].lv;
    if (up.innerHTML !== content) up.innerHTML = content;
    up.style.opacity = Math.min(1, u * 12, (1 - u) * 6);
    up.style.transform =
      'translate(-50%,' +
      (-10 * p - wave * 28) +
      'px) scale(' +
      (u < 0.645 ? 1 + 0.08 * hop : 0.9 + 0.35 * Math.sin(Math.min(1, wave * 1.7) * Math.PI)) +
      ')';
    const el = echoLayer.firstChild;
    el.textContent = S[T].word.toUpperCase() + '.';
    el.style.transform = 'scaleX(' + (GH[T].z || 1) + ')';
    el.style.fontStretch = GH[T].style.fontStretch;
    const r = 14 + wave * 82;
    echoLayer.style.opacity = mid ? seg(wave, 0, 0.085) * Math.pow(1 - wave, 1.8) : 0;
    echoLayer.style.maskImage =
      'radial-gradient(ellipse 55% 115% at 50% 50%,rgba(0,0,0,.85),black ' +
      r +
      '%,rgba(0,0,0,.25) ' +
      (r + 6) +
      '%,transparent ' +
      (r + 24) +
      '%)';
    const won = [],
      added = [];
    CD.forEach((card, j) => {
      const id = six[j],
        old = R(F, id),
        rank = N[id].was,
        points = rank - old;
      const first = route.indexOf(id, RYAN.total(F)),
        last = route.lastIndexOf(id, RYAN.total(T) - 1);
      const time = (n) => 0.06 + (0.55 * (n - RYAN.total(F))) / Math.max(1, gain);
      const finish = time(last + 1),
        earned = mid && old < 5 && rank === 5;
      const charge = mid && S[T].points[id] && u >= time(first) && u < finish + 0.1 && !earned;
      const v = seg(u, finish, finish + 0.29),
        burst = earned && v < 1;
      card.classList.toggle('on', rank === 5);
      card.classList.toggle('charging', !!charge);
      card.classList.toggle('bloom', burst);
      card.style.setProperty(
        '--light',
        'rgba(255,107,17,' +
          (burst ? 0.9 * (1 - v) : charge ? 0.42 * (1 - seg(u, finish, finish + 0.1)) : 0) +
          ')'
      );
      card.style.setProperty('--shine', (burst ? 115 - 130 * v : 120) + '%');
      card.style.transform = burst ? 'scale(' + (1 + 0.085 * Math.sin(Math.PI * seg(v, 0, 0.56))) + ')' : '';
      if (points > 0) added.push({ id, j, points });
      if (earned) won.push({ id, j, points });
    });
    const recap = $('#recap'),
      list = won.length ? won : added.slice(-1);
    if (mid && list.length) {
      let key = 'reward' + list.map((x) => x.id + x.points).join();
      if (currentRank !== key) {
        currentRank = key;
        recap.innerHTML =
          '<span class="award"><small>' +
          (won.length ? (won.length > 1 ? 'MASTERED SKILLS' : 'MASTERED SKILL') : 'SKILL GAIN') +
          '</small><strong>' +
          list
            .map(
              (x) =>
                '<span>' + RYAN.icon(x.id) + '<b>+' + x.points + '</b> ' + RYAN.skill(x.id).name + '</span>'
            )
            .join('') +
          '</strong></span>';
        recap.onclick = () => {
          card(CD[list[list.length - 1].j]);
          originEl = recap;
        };
      }
      const first = route.indexOf(list[0].id, RYAN.total(F)),
        start = 0.06 + (0.55 * (first + 1 - RYAN.total(F))) / gain;
      const reveal = ease(seg(u, start, start + 0.105));
      recap.style.transform = 'translate(' + -22 * (1 - reveal) + 'px,' + 14 * (1 - reveal) + 'px)';
      recap.style.opacity = reveal;
    } else {
      recap.style.transform = '';
      recap.style.opacity = '';
      summary(mid ? F : T);
    }
  }
  let currentRank = '';
  function summary(i) {
    /* Dive rests on what comes next: Motion. Its mastery is announced on the way in. */
    let id = ['typography', 'typography', 'typography', 'cms', 'prototyping', 'tokens', 'motion'][i],
      r = N[id].was;
    if (currentRank === id + r) return;
    currentRank = id + r;
    $('#recap').innerHTML =
      RYAN.icon(id) +
      '<span><small>' +
      (r === 5 ? 'MASTERED' : 'IN PROGRESS') +
      '　' +
      r +
      '/5</small><strong>' +
      RYAN.skill(id).name +
      ' ↗</strong></span>';
    $('#recap').onclick = () => {
      card(CD[six.indexOf(id)] || N[id].el);
      originEl = $('#recap');
    };
  }
  function change(i) {
    const sheet = $('#hero i img');
    sheet.onload = () => sheet.classList.add('loaded');
    if (sheet.complete && sheet.naturalWidth) sheet.onload();
    equip(i);
    if (stage.classList.contains('phone')) $('#plinth').scrollLeft = Math.max(0, i * 64 - 130);
    $('#advance').textContent = i === 6 ? 'What’s next? →' : 'Level up →';
    stage.style.setProperty(
      '--tier',
      ['#99a2b2', '#aeb8c4', '#38ad66', '#4fa6ec', '#a271ef', '#50b9ff', '#ff6715'][i]
    );
    $('#tools').innerHTML = sets[i]
      .split('|')
      .map(
        (a) =>
          '<span><b>' +
          marks[
            'Photoshop|Illustrator|Dreamweaver|GitHub|Adobe XD|Figma|React|Storybook|Claude|Codex'
              .split('|')
              .indexOf(a)
          ] +
          '</b>' +
          a +
          '</span>'
      )
      .join('');
  }
  const briefs = {
    typography:
      'At Kendall I practiced spacing and hierarchy. Designing a playset box taught me to check both before the artwork went to print.',
    html: 'I learned to read the markup behind my designs at Tire Rack. That let me take a change all the way to a pull request.',
    cms: 'At Tire Rack I learned how content gets published and how a template needs to hold up when the words change.',
    figma: 'I learned how to build Figma components that match the way developers use them in React.',
    tokens:
      'I name shared decisions like color and spacing so one change can reach every component that uses it.',
    prototyping:
      'I use Claude and Codex to turn a design question into something I can click through and test.',
  };
  const details = [
    'I use Figma and working HTML to test an idea before I ask someone to build it.',
    'I document why a component works the way it does so the next person can change it safely.',
    'I turn token and accessibility decisions into checks that run when code changes.',
    'I give Claude and Codex the project rules and examples they need to build a prototype I can review.',
  ];
  let originEl;
  /* while a card is open, only the card answers */
  function hold(on) {
    [...stage.children].forEach((e) => (e.inert = on && e !== veil));
    if (header) header.inert = on;
  }
  function dismiss() {
    if (veil.hidden) return;
    veil.hidden = true;
    hold(false);
    originEl?.focus({ preventScroll: true });
    timeline.pick(null);
  }
  function card(el) {
    if (replayOn) {
      pauseRun();
      chooseStep(cur);
    }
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
            .join(' · ') || 'First point at ' + S.find((s) => s.points[id])?.name;
    const tone = num % 3,
      ink = tone === 1,
      /* what this skill's points were for, where Ryan has named them, up to this chapter */
      learned = S.slice(0, cur + 1).flatMap((s) => s.learned?.[id] || []);
    originEl = el;
    timeline.pick(null);
    veil.hidden = false;
    hold(true);
    veil.innerHTML =
      '<article id="foil" style="--face:' +
      (['#d5dbe6', '#1b1b1b', '#fdece7'][tone] || 'white') +
      ';--print:' +
      (ink ? 'white' : 'var(--ink)') +
      ';--stamp:' +
      (ink ? 'var(--or)' : 'var(--ink)') +
      '"><button class="overlay-button" aria-label="Close card"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button><small>' +
      (num < 0 ? 'SKILL' : String(num + 1).padStart(2, '0')) +
      '　/　' +
      (k >= 0
        ? rank
          ? 'EQUIPPED'
          : 'REQUIRES'
        : (rank === 5 ? 'MASTERED' : 'RANK') + '　' + rank + ' / 5') +
      '</small>' +
      (learned.length ? '' : RYAN.icon(k >= 0 ? AI[a.id] : id, 1.35)) +
      '<h2 id="ct">' +
      a.name +
      '<b>.</b></h2><p>' +
      (k >= 0 ? details[k] : (learned.length && RYAN_NODE_NOTES[id].note) || (rank === 5 && briefs[id]) || a.means) +
      '</p>' +
      (learned.length ? studyMarkup(learned) : '') +
      '<footer>' +
      proof +
      '</footer></article>';
    const f = $('#foil'),
      b = $('#foil button');
    actions(f, id, k, num);
    if (learned.length) runStudy(f, { frame, ease, still: motion.matches });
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
  veil.onclick = (e) => {
    if (e.target === veil) dismiss();
  };
  listen(
    window,
    'keydown',
    (e) => {
      if (veil.hidden) return;
      e.stopImmediatePropagation();
      if (e.key === 'Escape') dismiss();
      if (e.key === 'Tab') {
        e.preventDefault();
        let a = $$('#veil button');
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
        e.stopImmediatePropagation();
        card(el);
      }
    },
    true
  );

  const horizon = document.createElement('div');
  horizon.id = 'horizon';
  horizon.setAttribute('aria-hidden', 'true');
  horizon.innerHTML = '<i></i>'.repeat(route.length);
  $('#pathway').after(horizon);
  $('#word').insertAdjacentHTML('afterend', '<h1 id="question">What’s next<b>?</b></h1>');
  $('#plinth').insertAdjacentHTML('beforeend', '<button id="ahead"><small>+</small>What’s next?</button>');
  const rise = $('#question'),
    ahead = $('#ahead'),
    diveBtn = $('[data-go="6"]');
  let ending = 0,
    waiting = false,
    readyAt = 0,
    endFrame = 0;
  function finish(p) {
    ending = p;
    const t = ease(seg(p, 0, 0.68)),
      push = ease(seg(p, 0.19, 0.88)),
      reveal = seg(p, 0.3, 1);
    rise.style.transform = 'translateY(' + (1 - t) * 120 + 'px)';
    rise.style.opacity = t;
    $('#word').style.transform = 'translateY(' + -115 * t + 'px)';
    $('#word').style.opacity = 1 - t;
    $('#word').setAttribute('aria-hidden', t > 0.5);
    rise.setAttribute('aria-hidden', t <= 0.5);
    stage.style.setProperty('--drop', push * 31 + 'px');
    stage.style.setProperty('--shrink', 1 - push * 0.054);
    horizon.style.opacity = Math.min(1, reveal * 5);
    horizon.style.clipPath = 'inset(0 ' + (100 - reveal * 100) + '% 0 0)';
    ahead.toggleAttribute('data-on', p > 0.4);
    if (cur === 6) {
      diveBtn.toggleAttribute('data-on', p <= 0.4);
      diveBtn.toggleAttribute('aria-current', p <= 0.4);
    }
    if (p > 0.4) ahead.setAttribute('aria-current', 'step');
    else ahead.removeAttribute('aria-current');
    if (p > 0.4) {
      $('#advance').textContent = 'Replay ↻';
      $('#story b').textContent = 'Still learning.';
      $('#story i').textContent = '';
      $('#story span').textContent =
        'Every time I build something, I find another skill I want to get better at.';
      $('#tools').style.visibility = 'hidden';
    } else {
      $('#tools').style.visibility = '';
      if (cur === 6) {
        $('#advance').textContent = 'What’s next? →';
        $('#story b').textContent = S[6].name;
        $('#story i').textContent = S[6].date;
        $('#story span').textContent =
          'After 150+ hours of Dive Club and Dive Radio, I’m testing design decisions in code with Claude and Codex.';
      }
    }
  }
  function cancelEnd() {
    clearTimeout(readyAt);
    cancel(endFrame);
    waiting = false;
  }
  function roll() {
    cancelEnd();
    waiting = true;
    if (motion.matches) {
      finish(1);
      return;
    }
    const start = performance.now();
    function tick(n) {
      const v = seg(n, start, start + 720);
      finish(v);
      if (v < 1) endFrame = frame(tick);
    }
    endFrame = frame(tick);
  }
  function follow(p, s) {
    if (s.scene || inspecting || ending > 0) return;
    if (p < 6) {
      if (ending || waiting) {
        cancelEnd();
        finish(0);
      }
      return;
    }
    if (!waiting && !ending) {
      waiting = true;
      readyAt = setTimeout(function check() {
        if (!veil.hidden) {
          readyAt = setTimeout(check, 300);
          return;
        }
        roll();
      }, 780);
    }
  }
  stage.insertAdjacentHTML(
    'beforeend',
    '<div id="rays" aria-hidden="true"></div><div id="earnedNow" aria-hidden="true"></div><button id="toSkills" aria-controls="cards">Explore skills　↓</button>'
  );
  const rays = $('#rays'),
    award = $('#earnedNow'),
    toSkills = $('#toSkills');
  toSkills.onclick = () => {
    showDetails(false);
    $('#cards').scrollIntoView({ block: 'start', behavior: motion.matches ? 'instant' : 'smooth' });
    CD[0].focus({ preventScroll: true });
  };
  let lastFlight = -1;
  const actor = $('#hero');
  actor.insertAdjacentHTML(
    'beforeend',
    '<svg id="cloth" viewBox="0 0 384 512" aria-hidden="true"><defs><linearGradient id="silk"><stop stop-color="#f95a02"/><stop offset=".3" stop-color="#ae2600"/><stop offset=".65" stop-color="#871a02"/><stop offset="1" stop-color="#fc6505"/></linearGradient></defs><g stroke-linejoin="round"><path fill="url(#silk)" stroke="#241005" stroke-width="3"/><path fill="#ff7505" stroke="#321200" stroke-width="2.8"/><path fill="#ff6304" stroke="#321200" stroke-width="2.8"/><path fill="none" stroke="#ffbc42" stroke-width="3"/><path fill="none" stroke="#ffbc42" stroke-width="3"/><path fill="#b13400"/><path fill="#bd3000"/></g></svg><svg id="glints" viewBox="0 0 384 512" aria-hidden="true"><defs><clipPath id="plates"><path d="M92 170Q110 132 147 131L162 165L123 193L92 185Z M292 170Q274 132 237 131L222 165L261 193L292 185Z M147 171H237L232 216H152Z M110 218L158 226L159 250L114 244Z M274 218L226 226L225 250L270 244Z"/></clipPath><linearGradient id="gleam"><stop stop-color="white" stop-opacity="0"/><stop offset=".5" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient></defs><g clip-path="url(#plates)"><rect id="sweep" fill="url(#gleam)" width="48" height="167" y="110"/></g><g id="stars"></g></svg>'
  );
  actor.insertAdjacentHTML(
    'beforeend',
    '<svg id="temples" viewBox="0 0 384 512" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" aria-hidden="true"><path d="M151 69Q153 66 159 64L154 70L160 68L154 74L153 81Z M232 69Q230 66 224 64L229 70L223 68L229 74L230 81Z" fill="#e3ded1"/></svg>'
  );
  const cape = $('#cloth'),
    gleam = $('#glints'),
    fabric = $$('#cloth g path');
  const sparks = [
    [125, 153],
    [262, 155],
    [190, 187],
    [247, 231],
    [137, 233],
    [214, 305],
    [169, 360],
    [194, 428],
  ];
  $('#stars').innerHTML = sparks
    .map(
      () =>
        '<path fill="white" stroke="#ffcf51" stroke-width="1.4" d="M0 -19Q2 -2 15 0Q2 2 0 19Q-2 2 -15 0Q-2 -2 0 -19Z"/>'
    )
    .join('');
  let instantStart = -1,
    renderKey = '';
  function motionGear(f, u) {
    const late = f >= 5;
    const key = f + '-' + u.toFixed(3);
    if (key === renderKey) return;
    renderKey = key;
    $('#temples').style.opacity = f === 5 ? 0.62 : f === 6 ? 0.8 : 0;
    cape.style.display = late ? 'block' : 'none';
    gleam.style.display = late && u > 0 && u < 1 ? 'block' : 'none';
    if (!late) return;
    const gust = Math.sin(Math.PI * u) ** 1.35,
      wind = (f === 6 ? 1 : 0.82) * gust;
    const drift = wind * (47 + 9 * Math.sin(8 * u)),
      lift = wind * (42 + 11 * Math.cos(9 * u)),
      w = Math.sin(8 * u - 1) * wind * 17;
    const left = 78 + drift * 0.43,
      right = 306 + drift * 1.35,
      hem = 425 - lift;
    const paths = [
      'M120 152H264L' +
        right +
        ' ' +
        hem +
        ' Q' +
        (207 + drift) +
        ' ' +
        (397 + lift * 0.21) +
        ' ' +
        left +
        ' 420Z',
      'M124 151 C126 245 ' +
        (left - 7 + w) +
        ' 356 ' +
        left +
        ' 400 Q' +
        left +
        ' 416 ' +
        (left + 24) +
        ' 427 Q110 356 162 171Z',
      'M257 149 C273 246 ' +
        (right + 21 - w) +
        ' ' +
        (hem - 100) +
        ' ' +
        right +
        ' ' +
        (hem - 21) +
        ' Q' +
        (right - 3) +
        ' ' +
        hem +
        ' ' +
        (right - 28) +
        ' ' +
        (hem + 8) +
        ' Q' +
        (282 + drift * 1.1) +
        ' ' +
        (hem - 86) +
        ' 222 166Z',
      'M127 161 Q' + (left + 8 + w) + ' 371 ' + (left + 7) + ' 412',
      'M255 156 C280 292 ' + (right + 6 - w) + ' ' + (hem - 92) + ' ' + (right - 6) + ' ' + (hem - 16),
      'M135 210 Q' + (left + 11 + w) + ' 365 ' + (left + 22) + ' 419L' + (left + 32) + ' 370Z',
      'M251 203 Q' +
        (right - 11 - w) +
        ' ' +
        (hem - 81) +
        ' ' +
        (right - 24) +
        ' ' +
        (hem + 3) +
        'L' +
        (right - 36) +
        ' ' +
        (hem - 42) +
        'Z',
    ];
    paths.forEach((d, j) => fabric[j].setAttribute('d', d));
    const t = seg(u, 0.04, 0.85);
    $('#sweep').setAttribute('transform', 'translate(' + (63 + 337 * t) + ' 0) skewX(-17)');
    $('#sweep').setAttribute('opacity', 0.43 * Math.sin(t * Math.PI));
    [...$('#stars').children].forEach((e, j) => {
      const q = seg(
        u,
        [0.04, 0.34, 0.2, 0.45, 0.27, 0.37, 0.48, 0.57][j],
        [0.38, 0.72, 0.58, 0.79, 0.64, 0.76, 0.9, 0.99][j]
      );
      const a = Math.sin(Math.PI * q);
      e.setAttribute(
        'transform',
        'translate(' +
          sparks[j].join(' ') +
          ') rotate(' +
          (38 * q - 20) +
          ') scale(' +
          a * (f === 6 ? 0.78 : 0.64) +
          ')'
      );
      e.style.opacity = 0.48 * a * a;
    });
  }
  function playGust(i) {
    if (i < 5 || motion.matches) return;
    const stamp = (instantStart = performance.now());
    function go(t) {
      if (stamp !== instantStart || lastOutfit !== i) return;
      const p = clamp((t - stamp) / 950);
      motionGear(i, p);
      if (p < 1) frame(go);
      else instantStart = -1;
    }
    frame(go);
  }

  function mobileGain(T, u, active) {
    if (!stage.classList.contains('phone')) return;
    if (!active) {
      rays.hidden = true;
      award.hidden = true;
      stage.classList.remove('power');
      return;
    }
    if (T !== lastFlight) {
      lastFlight = T;
      const pairs = Object.entries(S[T].points);
      rays.innerHTML = pairs
        .map(
          ([id, value], j) =>
            '<span class="rise ' +
            (j % 2 ? 'right' : '') +
            '" style="--lane:' +
            N[id].j +
            '"><i style="height:' +
            (34 + value * 13) +
            '%"></i><b>+' +
            value +
            '</b> ' +
            (SHORT[id] || RYAN.skill(id).name) +
            '</span>'
        )
        .join('');
      const wins = six.filter((id) => R(T, id) === 5 && R(T - 1, id) < 5);
      award.innerHTML = wins.length
        ? '<small>✦　 MASTERY　 ✦</small><strong>' +
          wins.map((id) => RYAN.skill(id).name).join(' + ') +
          '</strong>'
        : '';
    }
    rays.hidden = false;
    let count = rays.children.length,
      rows = Math.ceil(count / 2);
    [...rays.children].forEach((e, k) => {
      let start = 0.035 + (0.43 * Math.floor(k / 2)) / Math.max(rows - 1, 1) + (k % 2) * 0.032;
      let q = seg(u, start, start + 0.39);
      e.style.opacity = 0.74 * Math.min(1, q * 6, (1 - q) * 3.8);
      e.style.transform =
        'translateY(' + -q * $('.phone #hero').getBoundingClientRect().height * 0.82 + 'px)';
    });
    let phase = seg(u, 0.57, 0.995),
      won = !!award.innerHTML;
    award.hidden = !won || !phase;
    stage.classList.toggle('power', won && phase > 0 && phase < 1);
    const alpha = Math.min(1, phase * 6, (1 - phase) * 6);
    award.style.opacity = alpha;
    award.style.transform =
      'translate(-50%,' +
      -16 * ease(phase) +
      'px) scale(' +
      (0.78 + 0.22 * ease(seg(phase, 0, 0.26)) + 0.08 * Math.sin(seg(phase, 0, 0.42) * Math.PI)) +
      ')';
    stage.style.setProperty('--power', alpha);
  }
  $('#plinth').insertAdjacentHTML('beforeend', '<button id="again">↻ Replay</button>');
  stage.insertAdjacentHTML(
    'beforeend',
    '<div id="moves"><button id="inspectStep" aria-expanded="false" aria-controls="readStep">Chapter details ↓</button><button id="advance" data-next>Level up →</button></div><section id="readStep" hidden></section>'
  );
  const readStep = $('#readStep'),
    inspectStep = $('#inspectStep'),
    again = $('#again');
  let inspecting = false,
    runId = 0,
    replayOn = false;
  function showDetails(open) {
    readStep.hidden = !open;
    inspectStep.setAttribute('aria-expanded', open);
    if (!open) return;
    const i = cur,
      s = S[i],
      next = ending > 0.4;
    const entries = Object.entries(s.points),
      count = entries.reduce((sum, p) => sum + p[1], 0);
    readStep.innerHTML =
      '<button id="closeStep" aria-label="Close details">×</button><div><small>' +
      (next ? 'WHAT’S NEXT?' : 'LV ' + s.lv + '　/　' + s.word.toUpperCase() + '　/　' + names[carried[i]]) +
      '</small><h2>' +
      $('#story b').textContent +
      '</h2><p>' +
      $('#story span').textContent +
      '</p></div><div><small>' +
      (next ? 'SKILLS WITH ROOM TO GROW' : '+' + count + ' POINTS　/　' + entries.length + ' SKILLS') +
      '</small><div class="chips">' +
      (next
        ? NL.filter((n) => n.was > 0 && n.was < 5)
            .slice(0, 6)
            .map((n) => [n.id, n.was])
        : entries
      )
        .map(
          ([id, value]) =>
            '<button data-read="' +
            id +
            '">' +
            RYAN.icon(id) +
            RYAN.skill(id).name +
            '<b>' +
            (next ? value + '/5' : '+' + value) +
            '</b></button>'
        )
        .join('') +
      '</div></div>';
    $('#closeStep').onclick = () => {
      showDetails(false);
      inspectStep.focus({ preventScroll: true });
    };
    $$('[data-read]').forEach(
      (b) =>
        (b.onclick = () => {
          card(N[b.dataset.read].el);
          originEl = b;
        })
    );
  }
  function pauseRun() {
    cancel(runId);
    replayOn = false;
    again.textContent = '↻ Replay';
  }
  function highlight(i) {
    inspecting = true;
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
    spaces.forEach((el, j) =>
      el.classList.toggle(
        'changed',
        j >= RYAN.total(i) - Object.values(pts).reduce((a, b) => a + b, 0) && j < RYAN.total(i)
      )
    );
    if (!motion.matches)
      $$('.changed').forEach((el, j) => {
        el.animate?.(
          [
            { filter: 'brightness(1)' },
            { filter: 'brightness(1.55) drop-shadow(0 0 6px #ff9d46)' },
            { filter: 'brightness(1)' },
          ],
          { duration: 450, delay: Math.min(j * 9, 150) }
        );
        if (el.matches('.cd.on'))
          el.animate?.([{ backgroundPosition: '120% center' }, { backgroundPosition: '-20% center' }], {
            pseudoElement: '::after',
            duration: 560,
          });
      });
  }
  function chooseStep(i) {
    if (stage.classList.contains('phone')) host.scrollIntoView({ block: 'start', behavior: 'instant' });
    pauseRun();
    cancelEnd();
    finish(0);
    waiting = true;
    timeline.pick(null);
    instantStart = -1;
    timeline.jump(i);
    playGust(i);
    highlight(i);
    $('#advance').textContent = i === 6 ? 'What’s next? →' : 'Level up →';
    if (!readStep.hidden) showDetails(true);
  }
  function resetView() {
    cancelEnd();
    finish(0);
    inspecting = false;
    stage.classList.remove('inspecting');
    showDetails(false);
  }
  function replay() {
    host.scrollIntoView({ block: 'start', behavior: 'instant' });
    if (replayOn) {
      pauseRun();
      chooseStep(cur);
      return;
    }
    resetView();
    if (motion.matches) {
      chooseStep(0);
      return;
    }
    replayOn = true;
    again.textContent = 'Ⅱ Pause';
    const start = performance.now();
    function tick(n) {
      if (!replayOn) return;
      let time = (n - start) / 1000;
      sc.seek(Math.min(scEnd, time));
      if (time < scEnd) runId = frame(tick);
      else pauseRun();
    }
    runId = frame(tick);
  }
  function upcoming() {
    pauseRun();
    resetView();
    waiting = true;
    timeline.jump(6);
    waiting = true;
    roll();
  }
  inspectStep.onclick = () => {
    if (!inspecting && ending < 0.4) chooseStep(cur);
    showDetails(readStep.hidden);
    if (!readStep.hidden) $('#closeStep').focus({ preventScroll: true });
  };
  listen(
    stage,
    'click',
    (e) => {
      let b = e.target.closest('[data-go],#ahead,#advance,#again,#pathway i');
      if (!b) {
        if (replayOn && e.target.closest('button')) {
          pauseRun();
          chooseStep(cur);
        }
        return;
      }
      e.stopImmediatePropagation();
      if (b === again || (b.id === 'advance' && ending > 0.4)) return replay();
      if (b === ahead || (b.id === 'advance' && cur === 6)) return upcoming();
      if (b.matches('[data-go]')) return chooseStep(+b.dataset.go);
      if (b.matches('i')) {
        let j = spaces.indexOf(b);
        return chooseStep(S.findIndex((_, k) => RYAN.total(k) > j));
      }
      pauseRun();
      resetView();
      timeline.go(cur + 1);
    },
    true
  );
  listen(
    window,
    'keydown',
    (e) => {
      if (!veil.hidden || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === 'Escape' && !readStep.hidden) {
        showDetails(false);
        inspectStep.focus();
        return;
      }
      let k =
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
      if (k !== null) {
        e.preventDefault();
        e.stopImmediatePropagation();
        k === 7 ? upcoming() : chooseStep(Math.max(0, k));
      }
    },
    true
  );
  finish(0);

  const narrow = room().phone,
    scEnd = narrow ? 26.4 : 17.1;
  const timeline = kit({
    wrap: true,
    move: narrow ? 2.65 : 1.35,
    hold: narrow ? 1.2 : 0.9,
    idle: true,
    tail: [],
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
      follow(p, s);
      const mid = s.u < 1,
        u = mid ? s.u : 1,
        F = s.from,
        T = s.to,
        ids = NL.filter((n) => S[T].points[n.id]).map((n) => n.id),
        m = Math.max(1, ids.length - 1),
        A = (x) => 0.2 + (0.26 * x) / m;
      /* 1 the word rolls over */
      const pos = mid ? F + ease(seg(u, 0, 0.24)) : T,
        now = Math.round(pos);
      [W, GH].forEach((r, q) =>
        r.forEach((w, k) => {
          const d = k - pos;
          w.style.visibility = Math.abs(d) < 1 ? 'visible' : 'hidden';
          w.style.transform = `translateY(${d * (q ? 384 : 158)}px) scaleX(${w.z || 1})`;
        })
      );
      if (mid && !s.still && !stage.classList.contains('phone')) {
        const amount = Math.min(seg(u, 0, 0.16), 1 - seg(u, 0.91, 1));
        const w = W[now],
          cap = Math.min(1, 528 / Math.max(1, w.offsetWidth * (w.z || 1)));
        w.style.transform += ' scaleX(' + (1 - (1 - cap) * amount) + ')';
      }
      if (now !== told) {
        told = now;
        const o = S[now];
        $('#word').setAttribute('aria-label', o.word);
        $('#story b').textContent = o.name;
        $('#story i').textContent = o.date;
        $('#story span').textContent = [
          'I started with a pencil, then opened Photoshop and Illustrator.',
          o.line,
          o.line,
          o.line,
          'At HOW, Smashing, An Event Apart and Config, I kept asking how other designers worked.',
          o.line,
          'After 150+ hours of Dive Club and Dive Radio, I’m testing design decisions in code with Claude and Codex.',
        ][now];
      }
      /* 2 its points land on the tree, then run the paths home into Ryan */
      let start = RYAN.total(F),
        end = RYAN.total(T),
        progress = start + (end - start) * seg(u, 0.06, 0.61),
        whole = Math.floor(progress + 0.00001),
        fraction = progress - whole,
        tally = {};
      for (let z = start; z < whole; z++) tally[route[z]] = (tally[route[z]] || 0) + 1;
      let tot = whole,
        home = whole;
      const sum = [0, 0, 0];
      NL.forEach((n) => {
        const x = mid ? ids.indexOf(n.id) : -1,
          a = A(x),
          r = R(F, n.id) + (tally[n.id] || 0);
        sum[n.j] += r;
        if (r !== n.was) {
          n.was = r;
          n.r.textContent = r;
          n.el.classList.toggle('has', r > 0);
          n.el.classList.toggle('max', r === 5);
          n.el.setAttribute('aria-label', RYAN.skill(n.id).name + ', ' + r + ' of 5');
        }
        n.el.style.transform =
          x >= 0 ? `scale(${1 + 0.24 * Math.max(0, 1 - Math.abs(u - a - 0.025) / 0.05)})` : '';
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
      PU.forEach((e, i) => {
        const x = i % 12,
          q = (i / 12) | 0,
          f = mid && x < ids.length ? seg(u, A(x), A(x) + 0.24) - q * 0.035 : 0;
        if (f > 0 && f < 1 - q * 0.035) {
          const c = at(N[ids[x]], io(f));
          e.style.opacity = 0.26 - q * 0.09;
          e.style.transform = `translate(${c[0]}px,${c[1]}px) scale(${1 - q * 0.27})`;
        } else e.style.opacity = 0;
      });
      $('#pts pre').style.transform = `translateY(${-60 * tot}px)`;
      $('#pts').setAttribute('aria-label', Math.round(tot) + ' points earned');
      $('#xp i').style.transform = `scaleX(${tot / TOTAL})`;
      $('#arc').setAttribute('stroke-dasharray', `${(986.5 * home) / TOTAL} 999`);
      /* 3 the ring takes them: flash, new armour, next level */
      const fl = mid ? Math.max(0, 1 - Math.abs(u - 0.72) / 0.09) * 0.54 : 0,
        sw = !mid || u >= 0.72,
        f = sw ? T : F;
      if (f !== lastOutfit) {
        change(f);
        lastOutfit = f;
      }
      fr(0, f);
      fr(1, f);
      HE[1].style.opacity = fl;
      if (mid || s.scene) instantStart = -1;
      if (instantStart < 0) motionGear(f, mid && sw && !s.still ? seg(u, 0.72, 1) : 1);
      $('#mf').setAttribute('opacity', fl * 0.8);
      $('#hero').style.transform = `scale(${1 + fl * 0.03},${
        1 + fl * 0.03 + (mid || s.still ? 0 : Math.sin(s.t * 2.1) * 0.004)
      })`;
      const wv = mid ? seg(u, 0.72, 1) : 0;
      $('#wave').setAttribute('r', 157 + ease(wv) * 150);
      $('#wave').setAttribute('opacity', wv ? 1 - wv : 0);
      $('#lv pre').style.transform = `translateY(${-30 * (mid ? F + ease(seg(u, 0.72, 0.9)) : T)}px)`;
      $('#lv').setAttribute('aria-label', 'Level ' + S[sw ? T : F].lv);
      countFX(F, T, u, mid && !s.still, whole, fraction);
      mobileGain(T, u, mid && !s.still);
      const ab = RYAN.abilities(F),
        ac = RYAN.abilities(T);
      AB.forEach((e, k) => {
        const a = RYAN.abil[k];
        e.classList.toggle('on', ab.includes(a) || (ac.includes(a) && u >= 0.78 + k * 0.05));
      });
    },
  });
  const seek0 = timeline.seek,
    sc = {};
  sc.seek = (t) => {
    inspecting = false;
    stage.classList.remove('inspecting');
    showDetails(false);
    cancelEnd();
    if (!veil.hidden) dismiss();
    seek0(t);
    finish(motion.matches ? +(t >= scEnd - 2.42) : seg(t, scEnd - 2.42, scEnd - 1.7));
  };

  return () => {
    controller.abort();
    if (header) header.inert = false;
    clearTimeout(readyAt);
    frames.forEach(cancel);
    host.replaceChildren();
  };
}
