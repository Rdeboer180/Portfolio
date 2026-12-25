import { DIVE_CHANNEL, DIVE_STORY, HISTORY } from '../../data/talent/history';
import { MASTERED, POINTS, SKILLS } from './historyTree';
import GL from './hubotOutlines.json';
import { RYAN_NODE_PROOF, RYAN_ABILITY_PROOF } from '../../data/talent/ryan';
import { levelType, stackedLevelType } from '../LevelType';
import { treeShell } from './treeShell';

// Only authored portfolio data and the local Hubot outlines enter this scene.
export function mountTree(host) {
  const controller = new AbortController();
  function listen(el, type, listener) {
    el.addEventListener(type, listener);
    controller.signal.addEventListener('abort', () => el.removeEventListener(type, listener), { once: true });
  }
  host.innerHTML = treeShell;
  // The version history owns the order, ranks and skill names for both views.
  const nameFor = (i) => (SKILLS[i].name === 'CSS/SASS' ? 'CSS' : SKILLS[i].name);
  const DATA = {
    total: POINTS.length,
    mastered: MASTERED.map((p) => nameFor(p.skill)),
    short: { Typography: 'Type', Prototyping: 'Proto' },
    abilities: ['Visual Problem Solver', 'System Memory', 'Guardrail Architect', 'Agent Wrangler'],
    chapters: [
      { word: 'Open', line: 'Photoshop and Illustrator. I set out to master both.' },
      { word: 'Designed', line: 'At Kendall I practiced type, spacing and hierarchy until I could see what was off.' },
      { word: 'Box', line: 'A playset box. Graphics on wooden toys. Print gives you one shot.' },
      {
        word: 'Why',
        line: 'Peers with 10+ years of code. I asked why until I could turn an idea into a pull request.',
      },
      { word: 'How', line: 'I kept showing up.' },
      { word: 'System', line: 'I learned to connect Figma to Storybook and design components for React.' },
      { word: 'Dive', line: DIVE_STORY, channel: DIVE_CHANNEL },
    ].map((ch, i) => ({ ...ch, h: HISTORY[i].name })),
    icons: {
      Typography: '<path d="M5 19 12 5l7 14"/><path class="a" d="M8 14h8"/>',
      HTML: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/><path class="a" d="m13.5 5-3 14"/>',
      CMS: '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9h16M9 9v11"/><rect class="af" x="11.5" y="11.5" width="6" height="4"/>',
      Figma: '<path d="M8 3v18M16 3v18M3 8h18M3 16h18"/><rect class="af" x="10" y="10" width="4" height="4"/>',
      Tokens:
        '<path d="M9 4C7 4 6.5 5 6.5 6.5v3C6.5 11 5.5 12 4 12c1.5 0 2.5 1 2.5 2.5v3C6.5 19 7 20 9 20M15 4c2 0 2.5 1 2.5 2.5v3c0 1.5 1 2.5 2.5 2.5-1.5 0-2.5 1-2.5 2.5v3c0 1.5-.5 2.5-2.5 2.5"/><rect class="af" x="10" y="10" width="4" height="4"/>',
      Prototyping: '<path d="M6 4l12 7-5.2 1.4L10.5 18z"/><circle class="a" cx="17.5" cy="17.5" r="2.5"/>',
    },
  };
  /* ---------- timeline, in screens of scroll ---------- */
  const T = {
    p1: 0.16,
    p2: 0.3,
    iris0: 0.52,
    iris1: 1.18,
    str0: 1.22,
    str1: 1.44,
    eq0: 1.42,
    eq1: 1.62,
    lock0: 1.66,
    lock1: 2.17,
    rise0: 2.34,
    rise1: 2.48,
    ext0: 2.5,
    ext1: 2.68,
    tum1: 2.68,
    b1: 3.1,
    b2: 3.24,
    tum2: 3.66,
    flat0: 4.03,
    flat1: 4.17,
    shr0: 4.17,
    shr1: 4.34,
    type0: 4.34,
    type1: 4.98,
    sw0: 5.14,
    sw1: 5.46,
    grow0: 5.62,
    grow1: 6.62,
    cut0: 6.7,
    cut1: 6.8,
    col0: 6.8,
    col1: 7.22,
    bld0: 7.28,
    bld1: 7.98,
    tok0: 8.0,
    tok1: 8.14,
    ink0: 8.22,
    ink1: 8.3,
    sink0: 8.3,
    sink1: 8.74,
    let0: 8.72,
    pts0: 8.5,
    pts1: 9.26,
    deep0: 9.5,
    deep1: 9.9,
    end: 10,
  };
  const BOUND = [0.08, 1.24, 2.6, 3.8, 5.55, 6.72, 8.32, 9.6]; // where the copy rolls to the next stop
  const STOPS = [0, 0.48, 2.33, 3.56, 5.13, 5.62, 8.18, 9.42, 10]; // rest pose of the intro, each word, the close
  const LOGIC = [0, 1.1, 2.46, 3.62, 5.38, 6.6, 8.2, 9.5, 10]; // matching ledger time for reduced motion
  const FD = 0.15,
    LIFT = 0.06,
    CF = 0.36;
  /* ---------- small helpers ---------- */
  const $ = (s, p) => (p || host).querySelector(s);
  const el = (tag, cls, parent, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const lerp = (a, b, f) => a + (b - a) * f;
  const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const io = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const r2 = (v) => Math.round(v * 100) / 100;
  function bez(x1, y1, x2, y2) {
    const N = 32,
      xs = [],
      ys = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N,
        a = 3 * u * (1 - u) * (1 - u),
        b = 3 * u * u * (1 - u),
        c = u * u * u;
      xs.push(a * x1 + b * x2 + c);
      ys.push(a * y1 + b * y2 + c);
    }
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let i = 1;
      while (xs[i] < x) i++;
      const f = (x - xs[i - 1]) / (xs[i] - xs[i - 1] || 1);
      return ys[i - 1] + f * (ys[i] - ys[i - 1]);
    };
  }
  const ez = bez(0.2, 0.8, 0, 1); // the house ease, no bounce
  const setT = (e, s) => {
    if (e._t !== s) {
      e._t = s;
      e.style.transform = s;
    }
  };
  const setO = (e, v) => {
    if (e._o !== v) {
      e._o = v;
      e.style.opacity = v;
    }
  };
  const setC = (e, s) => {
    if (e._c !== s) {
      e._c = s;
      e.style.clipPath = s;
    }
  };
  const ty = (e, v) => setT(e, 'translateY(' + r2(v) + 'px)');
  const xy = (e, x, y, k) =>
    setT(
      e,
      'translate(' + r2(x) + 'px,' + r2(y) + 'px)' + (k == null || k === 1 ? '' : ' scale(' + r2(k * 1000) / 1000 + ')')
    );
  const box = (e, x, y, w, h) =>
    setT(e, 'translate(' + r2(x) + 'px,' + r2(y) + 'px) scale(' + r2(w) + ',' + r2(h) + ')');
  const root = $('#levelRoot'),
    track = $('#track'),
    pin = $('#pin'),
    stage = $('#stage'),
    fly = $('#fly');
  const L = {}; // layout, recomputed on resize only
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  /* ---------- glyphs ---------- */
  function dOf(g) {
    let d = '';
    for (const l of g.o.concat(g.h)) {
      d += 'M' + l[0] + ' ' + l[1];
      for (let i = 2; i < l.length; i += 2) d += 'L' + l[i] + ' ' + l[i + 1];
      d += 'Z';
    }
    return d;
  }
  function ext(g) {
    if (!g.x) {
      let a = 1e9,
        b = -1e9;
      for (const l of g.o)
        for (let i = 0; i < l.length; i += 2) {
          a = Math.min(a, l[i]);
          b = Math.max(b, l[i]);
        }
      g.x = [a, b];
    }
    return g.x;
  }
  function glyph(set, ch, parent, s, cls) {
    // anchor sits at the glyph origin on the baseline
    const g = GL[set][ch],
      a = el('div', 'g' + (cls ? ' ' + cls : ''), parent);
    a.innerHTML =
      '<svg viewBox="-40 -1030 ' +
      (g.a + 80) +
      ' 1060" width="' +
      r2((g.a + 80) * s) +
      '" height="' +
      r2(1060 * s) +
      '" style="left:' +
      r2(-40 * s) +
      'px;top:' +
      r2(-1030 * s) +
      'px"><path fill-rule="evenodd" d="' +
      dOf(g) +
      '"/></svg>';
    a.g = g;
    return a;
  }
  function setWord(str, set, s, xr, tr) {
    // ink of the last letter ends at xr
    const gs = [...str].map((c) => GL[set][c]),
      xs = [];
    let x = 0;
    gs.forEach((g, i) => {
      xs.push(x);
      x += (g.a + tr) * s;
    });
    const shift = xr - (xs[xs.length - 1] + ext(gs[gs.length - 1])[1] * s);
    return gs.map((g, i) => ({ ch: str[i], g, set, x: xs[i] + shift }));
  }
  const loopPts = (f, ox, oy, s) => {
    const o = [];
    for (let i = 0; i < f.length; i += 2) o.push([ox + f[i] * s, oy + f[i + 1] * s]);
    return o;
  };
  const areaOf = (p) => {
    let a = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      a += p[i][0] * q[1] - q[0] * p[i][1];
    }
    return a / 2;
  };
  function bbox(p) {
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]);
      b = Math.min(b, q[1]);
      c = Math.max(c, q[0]);
      d = Math.max(d, q[1]);
    }
    return { x: a, y: b, w: c - a, h: d - b };
  }
  function norm(p) {
    if (areaOf(p) < 0) p = p.slice().reverse();
    const b = bbox(p);
    let bi = 0,
      bd = 1e9;
    p.forEach((q, i) => {
      const d = q[0] - b.x + q[1] - b.y;
      if (d < bd) {
        bd = d;
        bi = i;
      }
    });
    return p.slice(bi).concat(p.slice(0, bi));
  }
  function resample(p, n) {
    const m = p.length,
      len = [0];
    for (let i = 0; i < m; i++) {
      const a = p[i],
        b = p[(i + 1) % m];
      len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    const tot = len[m],
      o = [];
    let j = 0;
    for (let k = 0; k < n; k++) {
      const d = (k / n) * tot;
      while (len[j + 1] < d) j++;
      const f = (d - len[j]) / (len[j + 1] - len[j] || 1),
        a = p[j],
        b = p[(j + 1) % m];
      o.push([a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])]);
    }
    return o;
  }
  function chaikin(p, n) {
    for (let k = 0; k < n; k++) {
      const o = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i],
          b = p[(i + 1) % p.length];
        o.push(
          [a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25],
          [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]
        );
      }
      p = o;
    }
    return p;
  }
  const NP = 40,
    SQ = resample(
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      NP
    );
  function plug(poly) {
    // a counter that will leave as a point
    const b = bbox(poly),
      q = resample(norm(poly), NP).map((v) => [(v[0] - b.x) / b.w, (v[1] - b.y) / b.h]);
    return { x: b.x, y: b.y, w: b.w, h: b.h, poly: q };
  }
  const polyCss = (a, b, f) =>
    'polygon(' +
    a
      .map((v, i) => r2((v[0] + (b[i][0] - v[0]) * f) * 100) + '% ' + r2((v[1] + (b[i][1] - v[1]) * f) * 100) + '%')
      .join(',') +
    ')';
  /* ---------- layout ---------- */
  let K = 1;
  const PHQ = window.matchMedia('(max-width:699px)');
  // Keep the controls at a uniform scale. The animated type has its own
  // drawing space so it can fill the remaining height even on tall screens.
  function fit() {
    const phone = PHQ.matches;
    const designWidth = phone ? 390 : 1440;
    const vw = host.clientWidth || document.documentElement.clientWidth || designWidth;
    const vh = host.clientHeight || window.innerHeight || (phone ? 844 : 900);
    K = Math.min(vw / designWidth, vh / (phone ? 740 : 805));
    const wide = vw / K;
    const scH = vh / K;
    const pad = (wide - designWidth) / 2;
    const top = phone ? cl(scH - 690, 115, 154) : cl(180 + (scH - 900) / 2, 136, 180);
    const nav = phone ? top - 66 : Math.max(56, top - 92);
    const bh = phone ? 270 : 392 + cl((scH - 900) * 0.52, 0, 275);
    const bottom = phone ? 24 : Math.min(46, scH / 23);
    const art = scH - top - bh - (phone ? 185 : 48) - bottom;
    const stack = phone || scH > 1370;
    const sx = wide / (stack ? 390 : 1440);
    const sy = (scH - top - bh - (phone ? 139 : 29)) / (stack ? 403 : 300);
    Object.assign(L, { phone, stack, scH, wide, pad, top, bh, sx, sy });
    pin.classList.toggle('portrait', !phone && bh > 555);
    root.style.width = wide + 'px';
    root.style.transform = 'scale(' + K + ')';
    for (const [key, value] of Object.entries({ H: scH, pad, nav, top, bh, art, bottom })) {
      root.style.setProperty('--' + key, value + 'px');
    }
    stage.style.transform = 'scale(' + sx + ',' + sy + ')';
    const stackedTitle = stack && !phone;
    if (stackedTitle !== finished.classList.contains('stacked')) {
      finished.classList.toggle('stacked', stackedTitle);
      finished.querySelector('svg').outerHTML = stackedTitle ? stackedLevelType : levelType;
    }
    L.nav = nav / sy;
  }
  function layout() {
    const ph = L.stack;
    const W = ph ? 390 : 1440;
    const H = L.scH / L.sy;
    L.W = W;
    L.H = H;
    stage.style.width = W + 'px';
    stage.style.height = H + 'px';
    L.m = ph ? 20 : (45 * W) / 1440;
    L.u = (W - 2 * L.m) / (ph ? 15 : 27);
    L.cap = 5 * L.u;
    L.s = L.cap / 1000;
    L.base = H - L.u;
    L.lead = ph ? 10 : 0;
    L.pip = ph ? 7 : 10;
    L.ps = L.u;
    L.px = W - L.m - L.u;
    L.py = L.base - L.u;
    L.xr = L.px - 0.3 * L.u;
    L.cx = L.px + L.ps;
    L.cy = L.base; // the corner the period never leaves
  }
  /* ---------- points ---------- */
  const PTS = POINTS.map((p) => ({ ci: p.version, k: p.cell, sk: nameFor(p.skill), master: p.level === 4 }));
  const chPts = (ci) => PTS.filter((p) => p.ci === ci);
  // The animation and its text alternative share the same seven chapters.
  let SENT = [],
    CARDS = [],
    DIG = [];
  function buildStory() {
    const sen = $('#sentence');
    SENT = DATA.chapters.map((c, i) => {
      const li = el('li', '', sen),
        b = el('button', '', li, c.word + '.<span class="w" aria-hidden="true">' + c.word + '<i>.</i></span>');
      b.type = 'button';
      b.setAttribute('aria-label', 'Jump to ' + c.word + ', word ' + (i + 1) + ' of 7');
      b.addEventListener('click', () => jump(i + 1));
      return b.lastChild;
    });
    // rack
    const slots = $('#slots');
    DATA.mastered.forEach((m, i) => el('div', 'slot', slots, '0' + (i + 1)));
    $('#rackText').textContent =
      'Six skills reach five points, in this order: ' +
      DATA.mastered.join(', ') +
      '. ' +
      DATA.total +
      ' points in total.';
    ['d1', 'd0'].forEach((id) => {
      const d = $('#' + id);
      d.innerHTML =
        '<span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>0</span>';
      const w = el('span', '', null);
      while (d.firstChild) w.appendChild(d.firstChild);
      w.style.display = 'block';
      d.appendChild(w);
      DIG.push(w);
    });
  }
  function buildCards() {
    CARDS = DATA.mastered.map((m, i) => {
      const e = el(
        'div',
        'skillCard k' + (i % 3),
        fly,
        '<div class="cb"></div><div class="cf"><div class="in"><span class="no">0' +
          (i + 1) +
          '</span><svg viewBox="0 0 24 24">' +
          DATA.icons[m] +
          '</svg><span class="nm"><span class="f">' +
          m +
          '</span><span class="s">' +
          (DATA.short[m] || m) +
          '</span><i>.</i></span></div></div>'
      );
      return { el: e, cb: e.firstChild, cf: e.lastChild, p: PTS.find((p) => p.master && p.sk === m) };
    });
  }
  function rel(e) {
    const a = e.getBoundingClientRect(),
      b = pin.getBoundingClientRect();
    return { x: (a.left - b.left) / K, y: (a.top - b.top) / K, w: a.width / K, h: a.height / K };
  }
  function measure() {
    // layout reads happen here, never in the loop
    PTS.forEach((p) => {
      const n = nodes.find((n) => n.name === p.sk),
        r = rel(board);
      p.lane = n.i;
      p.dst = {
        x: r.x + (L.phone ? 0 : n.i * 343.33) + (parseFloat(n.btn.style.left) + 22) - 5,
        y: r.y + (parseFloat(n.btn.style.top) + 22) - 5,
      };
      p.s0 = null;
    });
    const sl = [...host.querySelectorAll('.slot')];
    CARDS.forEach((c, i) => {
      const r = rel(sl[i]);
      c.w = r.w;
      c.h = r.h;
      c.cx = r.x + r.w / 2;
      c.cy = r.y + r.h / 2;
    });
    L.dh = DIG[0].firstChild.getBoundingClientRect().height / K;
  }
  /* ---------- per-frame: tiles ---------- */
  const advance = $('#advance'),
    path = $('#sentence');
  let chapter = 0;
  function renderTiles(t) {
    chapter = BOUND.filter((v) => t >= v).length;
    updateTree(t);
    const progress = STOPS.slice(2, 8).reduce((n, b, i) => n + seg(t, STOPS[i + 1], b), 0);
    path.style.setProperty('--path', (100 * progress) / 6 + '%');
    SENT.forEach((w, i) => {
      const b = w.parentNode;
      b.classList.toggle('done', i <= progress);
      if (i === Math.min(6, Math.max(0, chapter - 1))) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });

    // running total, rolled like a counter
    let v = 0;
    for (const p of PTS) v += seg(t, p.ts, p.ts + 0.035);
    const ones = v % 10,
      tens = Math.floor(v / 10) + (ones > 9 ? ones - 9 : 0);
    ty(DIG[1], -Math.min(ones, 10) * L.dh);
    ty(DIG[0], -tens * L.dh);
    // the sentence so far
    const on = [-1, T.lock1, T.tum1 + 0.34, T.tum2 + 0.34, T.sw1, T.tok1, T.let0 + 0.58];
    SENT.forEach((w, i) => setO(w, t >= on[i] ? 1 : 0));
  }
  /* ---------- per-frame: points and cards ---------- */
  const s0 = (p) => p.s0 || (p.s0 = Object.assign({}, p.src(p.ts)));
  function renderPoints(t) {
    for (const p of PTS) {
      let on = 1,
        x,
        y,
        w,
        h,
        m = 0;
      if (t < p.tv) on = 0;
      else if (t < p.ts) {
        const s = p.src(t);
        x = s.x;
        y = s.y;
        w = s.w;
        h = s.h;
      } else {
        const s = s0(p),
          P = L.pip;
        if (p.master) {
          const f = ez(seg(t, p.ts, p.ts + LIFT));
          if (f >= 1) on = 0;
          else {
            w = lerp(s.w, P, f);
            h = lerp(s.h, P, f);
            x = s.x + s.w / 2 - w / 2;
            y = s.y + s.h / 2 - 34 * f - h / 2;
            m = f;
          }
        } else {
          const f = ez(seg(t, p.ts, p.ts + FD));
          if (f >= 1) on = 0;
          else {
            w = lerp(s.w, P, f);
            h = lerp(s.h, P, f);
            const hidden = L.phone && p.lane !== branch,
              dx = (hidden ? L.pad + 20 + 58 + p.lane * 116 : p.dst.x) - s.x,
              dy = (hidden ? L.top + 16 : p.dst.y) - s.y,
              arc = Math.min(44, Math.hypot(dx, dy) * 0.1) * Math.sin(Math.PI * f);
            x =
              lerp(s.x + s.w / 2, s.x + dx + P / 2, f) - w / 2 + (p.wob ? Math.sin(f * 9 + p.k) * p.wob * (1 - f) : 0);
            y = lerp(s.y + s.h / 2, s.y + dy + P / 2, f) - h / 2 - arc;
            m = cl(f * 2.4);
          }
        }
      }

      setO(p.el, on);
      if (on) {
        box(p.el, x, y, w / 20, h / 20);
        if (p.poly) setC(p.el, m <= 0 ? p.poly0 : m >= 1 ? 'none' : polyCss(p.poly, SQ, m));
      }
    }
  }
  function renderCards(t) {
    for (const c of CARDS) {
      const p = c.p,
        t0 = p.ts + LIFT;
      if (t < t0) {
        setO(c.el, 0);
        continue;
      }
      setO(c.el, 1);
      const f = ez(seg(t, t0, t0 + CF)),
        s = s0(p),
        lx = s.x + s.w / 2,
        ly = s.y + s.h / 2 - 34;
      const snap = RM.matches ? 0 : Math.sin(Math.PI * seg(f, 0.83, 1));
      const x = lerp(lx, c.cx, f),
        y = lerp(ly, c.cy, f) - Math.sin(Math.PI * f) * 30 + snap * 4;
      c.cf.style.setProperty('--flash', -160 + 320 * seg(t, t0 + CF * 0.45, t0 + CF * 1.06) + '%');
      const cs = Math.cos(Math.PI * seg(f, 0.06, 0.7)),
        k = Math.max(0.03, Math.abs(cs));
      setT(
        c.el,
        'translate(' +
          r2(x - c.w / 2) +
          'px,' +
          r2(y - c.h / 2) +
          'px) rotate(' +
          r2(Math.sin(Math.PI * f) * -9) +
          'deg) scale(' +
          r2(lerp(L.pip / c.w, 1, f) * k * 1000) / 1000 +
          ',' +
          r2(lerp(L.pip / c.h, 1, f) * 1000) / 1000 +
          ')'
      );
      setT(c.cf, 'perspective(380px) rotateX(' + r2(-32 * Math.sin(Math.PI * seg(f, 0.52, 1))) + 'deg)');
      setO(c.cb, cs > 0 ? 1 : 0);
      setO(c.cf, cs > 0 ? 0 : 1);
    }
  }
  /* ---------- the stage: seven words, one fixed period ---------- */
  let pageA, room, roomIn, deep, period, cellLayer, diveLayer, ptLayer;
  const ROOM = { ty: 0 };
  function rayHit(p, c, d) {
    let best = 0;
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length],
        ex = b[0] - a[0],
        ey = b[1] - a[1],
        den = d[0] * ey - d[1] * ex;
      if (Math.abs(den) < 1e-9) continue;
      const l = ((a[0] - c[0]) * ey - (a[1] - c[1]) * ex) / den,
        mu = ((a[0] - c[0]) * d[1] - (a[1] - c[1]) * d[0]) / den;
      if (l > 0 && mu >= 0 && mu <= 1) best = Math.max(best, l);
    }
    return best || 1;
  }
  function shape(parent, g, loops, s, fill) {
    const a = el('div', 'g', parent);
    let d = '';
    for (const l of loops) {
      d += 'M' + l[0] + ' ' + l[1];
      for (let i = 2; i < l.length; i += 2) d += 'L' + l[i] + ' ' + l[i + 1];
      d += 'Z';
    }
    a.innerHTML =
      '<svg viewBox="-40 -1030 ' +
      (g.a + 80) +
      ' 1060" width="' +
      r2((g.a + 80) * s) +
      '" height="' +
      r2(1060 * s) +
      '" style="left:' +
      r2(-40 * s) +
      'px;top:' +
      r2(-1030 * s) +
      'px;fill:' +
      fill +
      '"><path d="' +
      d +
      '"/></svg>';
    return a;
  }
  const lineY = (li, n) => L.base - (n - 1 - li) * (L.cap + L.lead);
  function buildStage() {
    stage.innerHTML = '';
    if (!ptLayer) {
      ptLayer = el('div', '', null);
      fly.insertBefore(ptLayer, fly.firstChild);
    }
    ptLayer.innerHTML = '';
    pageA = el('div', '', stage);
    pageA.id = 'pageA';
    room = el('div', '', stage);
    room.id = 'room';
    roomIn = el('div', '', room);
    roomIn.id = 'roomIn';
    const grid = el('div', '', roomIn),
      g = L.u / 2;
    grid.id = 'grid';
    grid.style.backgroundSize = g + 'px ' + g + 'px';
    grid.style.backgroundPosition = r2(L.m - g / 2) + 'px ' + r2(L.base - g / 2) + 'px';
    const bl = el('div', '', roomIn);
    bl.id = 'baseline';
    bl.style.cssText = 'left:' + L.m + 'px;top:' + L.base + 'px;width:' + (L.W - 2 * L.m) + 'px';
    deep = el('div', '', stage);
    deep.id = 'deep';
    cellLayer = el('div', '', stage);
    diveLayer = el('div', '', stage);
    period = el('div', '', stage);
    period.id = 'period';
    // the period sits on whole pixels: nothing is left to round when it is scaled thirty times over
    const pl = Math.round(L.px),
      pt = Math.round(L.py);
    L.pox = Math.round(L.cx);
    L.poy = Math.round(L.cy);
    L.pbw = L.pox - pl;
    L.pbh = L.poy - pt;
    period.style.cssText = 'left:' + pl + 'px;top:' + pt + 'px;width:' + L.pbw + 'px;height:' + L.pbh + 'px';
    PTS.forEach((p) => {
      p.el = el('i', 'pt', ptLayer);
      p.s0 = null;
      p.poly = null;
      p.wob = 0;
    });
  }
  /* 1. OPEN. Counterform: the two counters are the first two points, and the O is the way in. */
  const C1 = {
    build() {
      const s = L.s,
        lines = L.stack ? ['OP', 'EN'] : ['OPEN'],
        n = lines.length;
      this.it = [];
      lines.forEach((ln, li) =>
        setWord(ln, 'k125', s, L.xr, -52).forEach((it) => {
          it.y = lineY(li, n);
          it.el = glyph('k125', it.ch, pageA, s);
          xy(it.el, it.x, it.y);
          this.it.push(it);
        })
      );
      const O = this.it[0],
        P = this.it[1],
        hO = loopPts(O.g.h[0], O.x, O.y, s),
        hP = loopPts(P.g.h[0], P.x, P.y, s),
        pts = chPts(0);
      [hO, hP].forEach((h, i) => {
        const p = pts[i],
          pl = plug(h);
        p.ts = p.tv = i ? T.p2 : T.p1;
        p.poly = pl.poly;
        p.poly0 = polyCss(pl.poly, SQ, 0);
        p.src = () => pl;
      });
      this.fill = [hO, hP].map((h) => {
        const b = bbox(h),
          f = el('div', 'fillc', null);
        pageA.insertBefore(f, pageA.firstChild);
        f.style.cssText =
          'left:' +
          Math.floor(b.x - 1) +
          'px;top:' +
          Math.floor(b.y - 1) +
          'px;width:' +
          Math.ceil(b.w + 3) +
          'px;height:' +
          Math.ceil(b.h + 3) +
          'px';
        return f;
      }); // the counters start full: two points, in the type
      const hole = chaikin(norm(hO), 3),
        b = bbox(hole),
        c = [b.x + b.w / 2, b.y + b.h / 2];
      let S = 1;
      [
        [0, L.nav],
        [L.W, L.nav],
        [0, L.H],
        [L.W, L.H],
      ].forEach((k) => {
        S = Math.max(S, 1 / rayHit(hole, c, [k[0] - c[0], k[1] - c[1]]));
      });
      this.hole = hole;
      this.c = c;
      this.hb = b;
      this.lnS = Math.log(S * 1.06);
      pageA.style.transformOrigin = r2(c[0]) + 'px ' + r2(c[1]) + 'px';
      // one handwritten note, on the first page only
      const top = lineY(0, n) - L.cap,
        nt = el('div', 'note', pageA, 'scroll to level up type and layout');
      this.nt = nt;
      setT(
        nt,
        'translate(' + r2(O.x + L.cap * 0.5) + 'px,' + r2(top - L.cap * (L.stack ? 0.42 : 0.3)) + 'px) rotate(-4deg)'
      );
      const ar = el(
        'div',
        '',
        pageA,
        '<svg width="56" height="50" viewBox="0 0 56 50" fill="none" stroke="var(--slate)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="M50 4C30 2 12 14 8 42"/><path d="M2 33l6 10 9-7"/></svg>'
      );
      setT(
        ar,
        'translate(' + r2(O.x + L.cap * 0.5 - 66) + 'px,' + r2(top - L.cap * (L.stack ? 0.42 : 0.3) + 6) + 'px)'
      );
      this.ar = ar;
    },
    frame(x0, y0, x1, y1) {
      // the next word waits, small, inside the O
      const b = this.hb,
        s0 = Math.min((b.w * 0.8) / (x1 - x0), (b.h * 0.74) / (y1 - y0));
      this.s0 = s0;
      this.fx = (this.c[0] - (s0 * (x0 + x1)) / 2) / (1 - s0);
      this.fy = (this.c[1] - (s0 * (y0 + y1)) / 2) / (1 - s0);
    },
    q(t) {
      return sm(seg(t, T.iris0, T.iris1));
    },
    zoom(t) {
      if (t >= T.iris1) return null;
      const s = Math.pow(this.s0, 1 - this.q(t));
      return { s, x: this.fx * (1 - s), y: this.fy * (1 - s) };
    },
    render(t) {
      setO(pageA, t < T.iris1 ? 1 : 0);
      setO(room, t < T.p1 ? 0 : 1); // the room shows through the O once its point has left
      if (t >= T.iris1) {
        setC(room, 'none');
        return;
      }
      setC(this.fill[0], t < T.p1 ? 'none' : 'inset(50%)');
      setC(this.fill[1], t < T.p2 ? 'none' : 'inset(50%)');
      setC(this.ar, 'inset(0 0 ' + r2(sm(seg(t, 0.31, 0.36)) * 100) + '% 0)');
      setC(this.nt, 'inset(-8px ' + r2(sm(seg(t, 0.34, 0.45)) * 104) + '% -8px -4px)'); // the note is un-written once its job is done
      const k = Math.exp(this.q(t) * this.lnS),
        c = this.c; // we go through the counter: the page flies past, the period stays
      setT(pageA, k > 1 ? 'scale(' + r2(k * 1000) / 1000 + ')' : 'none');
      setC(
        room,
        'polygon(' +
          this.hole.map((p) => r2(c[0] + (p[0] - c[0]) * k) + 'px ' + r2(c[1] + (p[1] - c[1]) * k) + 'px').join(',') +
          ')'
      );
    },
  };
  /* 2. DESIGNED. Spacing: seven uneven gaps, each one closed, each one a point. */
  const C2 = {
    build() {
      const s = L.s,
        cap = L.cap,
        k = cap / 250,
        set = L.stack ? 'k87' : 'k75',
        lines = L.stack ? ['DES', 'IGN', 'ED'] : ['DESIGNED'],
        n = lines.length;
      this.layer = el('div', '', roomIn);
      this.layer.style.transformOrigin = '0 0';
      this.let = [];
      this.gaps = [];
      lines.forEach((ln, li) =>
        setWord(ln, set, s, L.xr, -48).forEach((it) => {
          it.y = lineY(li, n);
          it.li = li;
          this.let.push(it);
        })
      );
      this.let.forEach((a, i) => {
        const b = this.let[i + 1];
        if (!b) return;
        if (b.li === a.li) {
          const ar = a.x + ext(a.g)[1] * s,
            bl = b.x + ext(b.g)[0] * s;
          this.gaps.push({ v: 0, i, mid: (ar + bl) / 2, ig: bl - ar, y: a.y });
        } else this.gaps.push({ v: 1, i, li: a.li, y: a.y, ig: L.lead });
      });
      const E0 = L.stack ? [9, -3, 12, 10, 3, 8, 9] : [22, -2, 34, 4, 26, -6, 27].map((v) => v * k),
        dl = (T.lock1 - T.lock0) / 7,
        pts = chPts(1);
      this.eq = L.stack ? 7 : 12 * k;
      this.gaps.forEach((g, j) => {
        g.e = E0[j];
        g.t0 = T.lock0 + j * dl;
        g.t1 = g.t0 + dl;
        g.bar = el('div', 'bar', this.layer);
        const p = pts[j];
        p.ts = p.tv = g.t1;
        p.src = (t) => this.geom(t).bars[j];
      });
      const DY = [-14, 9, -5, 16, -9, 12, -16, 6],
        RO = [-2.5, 1.8, -1.2, 3, -2, 1.4, -3.2, 2.2];
      this.let.forEach((it, i) => {
        it.el = glyph(set, it.ch, this.layer, s);
        it.dy = DY[i] * k;
        it.ro = RO[i];
        it.cx = (it.g.a * s) / 2;
      });
      this.left = Math.min(...this.let.map((it) => it.x + ext(it.g)[0] * s));
      const G = this.geom(0);
      let x0 = 1e9,
        y0 = 1e9;
      this.let.forEach((it, i) => {
        x0 = Math.min(x0, it.x + G.ox[i] + ext(it.g)[0] * s);
        y0 = Math.min(y0, it.y + G.oy[i] - cap);
      });
      C1.frame(x0, y0, L.xr, L.base);
    },
    geom(t) {
      // gap widths, letter offsets and bar boxes at time t
      const b = sm(seg(t, T.eq0, T.eq1)),
        P = L.pip,
        cap = L.cap,
        G = this.gaps,
        n = this.let.length,
        ox = new Array(n).fill(0),
        oy = new Array(n).fill(0),
        bars = [];
      const gw = G.map((g) => lerp(g.e, this.eq, b) * (1 - sm(seg(t, g.t0, g.t1))));
      G.forEach((g, j) => {
        if (g.v) {
          for (let i = 0; i <= g.i; i++) oy[i] -= gw[j];
        } else {
          for (let i = 0; i <= g.i; i++) if (this.let[i].li === this.let[g.i].li) ox[i] -= gw[j];
        }
      });
      G.forEach((g, j) => {
        const c = seg(t, g.t0, g.t1);
        if (g.v) {
          const w0 = L.xr - this.left,
            w = lerp(w0, P, c),
            h = c <= 0 ? Math.max(0, gw[j] + g.ig) : lerp(this.eq + g.ig, P, c);
          bars.push({ x: L.xr - w + (P + 4) * c * c, y: g.y + oy[g.i], w, h });
        } else {
          const cx = g.mid + ox[g.i + 1] - gw[j] / 2,
            w = c <= 0 ? Math.max(0, gw[j] + g.ig) : lerp(this.eq + g.ig, P, c),
            h = lerp(cap, P, Math.pow(c, 0.75));
          bars.push({ x: cx - w / 2, y: g.y + oy[g.i] - cap - (P + 6) * c * c, w, h });
        }
      });
      return { ox, oy, bars };
    },
    render(t) {
      const on = t < T.ext0;
      setO(this.layer, on ? 1 : 0);
      if (!on) return;
      const z = C1.zoom(t);
      setT(
        this.layer,
        z ? 'translate(' + r2(z.x) + 'px,' + r2(z.y) + 'px) scale(' + r2(z.s * 1e4) / 1e4 + ')' : 'none'
      );
      const a = 1 - sm(seg(t, T.str0, T.str1)),
        G = this.geom(t),
        cap = L.cap;
      this.let.forEach((it, i) =>
        setT(
          it.el,
          'translate(' +
            r2(it.x + G.ox[i] + it.cx) +
            'px,' +
            r2(it.y + G.oy[i] + it.dy * a - cap / 2) +
            'px) rotate(' +
            r2(it.ro * a) +
            'deg) translate(' +
            r2(-it.cx) +
            'px,' +
            r2(cap / 2) +
            'px)'
        )
      );
      this.gaps.forEach((g, j) => {
        const r = G.bars[j],
          vis = t < g.t1 && r.w > 0.05;
        setO(g.bar, vis ? 1 : 0);
        if (vis) box(g.bar, r.x, r.y, r.w, r.h);
      });
    },
  };
  /* 3. BOX. Form: the flat word turns out to be three printed blocks. They tumble to BOX, then to WHY. */
  const C3 = {
    build() {
      const s = L.s,
        cap = L.cap,
        pad = L.stack ? 5 : 25,
        lets = C2.let,
        rects = [];
      if (L.stack) {
        const l = L.m - 2,
          r = L.xr + 4;
        [0, 1, 2].forEach((li) => rects.push({ x: l, y: lineY(li, 3) - cap - pad, w: r - l, h: cap + 2 * pad }));
      } else {
        const l = C2.left - 14,
          r = L.xr + 8,
          w = (r - l) / 3;
        [0, 1, 2].forEach((i) => rects.push({ x: l + i * w, y: L.base - cap - pad, w, h: cap + 2 * pad }));
      }
      this.kx = L.stack ? 0.1 : 0.36;
      this.ky = L.stack ? 0.3 : 0.36;
      this.gap = L.stack ? 7 : 12;
      this.tvB = T.tum1 + 0.28;
      this.flat = rects.map((r) => {
        const f = el('div', 'flatface', null);
        roomIn.insertBefore(f, C2.layer);
        f.style.cssText =
          'left:' + r2(r.x) + 'px;top:' + r2(r.y) + 'px;width:' + r2(r.w) + 'px;height:' + r2(r.h) + 'px';
        return f;
      });
      this.cam = el('div', 'cam', roomIn);
      this.cam.style.transform = 'matrix3d(1,0,0,0,0,1,0,0,' + this.kx + ',' + this.ky + ',1,0,0,0,0,1)';
      this.blk = rects.map((r, i) => {
        const b = el('div', 'blk', this.cam),
          R = r.h / 2;
        const face = (k) => {
          const f = el('div', 'face', b);
          f.style.cssText =
            'left:' +
            r2(-r.w / 2) +
            'px;top:' +
            r2(-R) +
            'px;width:' +
            r2(r.w) +
            'px;height:' +
            r2(r.h) +
            'px;transform:rotateX(' +
            k * 90 +
            'deg) translateZ(' +
            r2(R) +
            'px)';
          return f;
        };
        const f0 = face(0),
          f1 = face(1),
          f2 = face(2);
        face(3);
        const c = el('div', 'cap', b);
        c.style.cssText =
          'left:' +
          r2(-R) +
          'px;top:' +
          r2(-R) +
          'px;width:' +
          r2(r.h) +
          'px;height:' +
          r2(r.h) +
          'px;transform:translateX(' +
          r2(-r.w / 2) +
          'px) rotateY(-90deg)';
        lets.forEach((it) => {
          if (L.stack && it.li !== i) return;
          xy(glyph(it.set, it.ch, f0, s), it.x - r.x - 1.5, it.y - r.y - 1.5);
        });
        const put = (f, ch) => {
          const g = GL.k100[ch],
            gx = (r.w - (ext(g)[0] + ext(g)[1]) * s) / 2,
            gy = R + cap / 2;
          xy(glyph('k100', ch, f, s), gx - 1.5, gy - 1.5);
          return { x: r.x + gx, y: r.y + gy, gx, gy, g };
        };
        const pb = put(f1, 'BOX'[i]),
          pw = put(f2, 'WHY'[i]);
        if (i === 0)
          this.bfill = pb.g.h
            .slice()
            .sort((a, b) => Math.min(...a.filter((_, j) => j % 2)) - Math.min(...b.filter((_, j) => j % 2)))
            .map((h) => {
              const f = shape(f1, pb.g, [h], s, 'var(--or)');
              xy(f, pb.gx - 1.5, pb.gy - 1.5);
              return f;
            });
        return { b, r, R, pb, pw };
      });
      // B's two counters: the fifth point of Typography, and one for Layout
      const B = this.blk[0],
        sh = 2 * this.gap,
        ox = B.pb.x - (L.stack ? 0 : sh),
        oy = B.pb.y - (L.stack ? sh : 0),
        pts = chPts(2);
      B.pb.g.h
        .map((h) => loopPts(h, ox, oy, s))
        .sort((a, b) => bbox(a).y - bbox(b).y)
        .forEach((h, i) => {
          const p = pts[i],
            pl = plug(h);
          p.ts = p.tv = i ? T.b2 : T.b1;
          p.poly = pl.poly;
          p.poly0 = polyCss(pl.poly, SQ, 0);
          p.src = () => pl;
        });
    },
    render(t) {
      const flatOn = (t >= T.rise0 && t < T.ext0) || (t >= T.flat0 + 0.07 && t < T.flat1),
        k = t < T.ext0 ? sm(seg(t, T.rise0, T.rise1)) : 1 - sm(seg(t, T.flat0 + 0.07, T.flat1));
      this.flat.forEach((f) => {
        setO(f, flatOn ? 1 : 0);
        if (flatOn) setT(f, 'scaleY(' + r2(k * 1000) / 1000 + ')');
      });
      const on = t >= T.ext0 && t < T.flat0 + 0.07;
      setO(this.cam, on ? 1 : 0);
      if (!on) return;
      const dz = Math.max(0.004, sm(seg(t, T.ext0, T.ext1)) * (1 - sm(seg(t, T.flat0, T.flat0 + 0.07))));
      this.blk.forEach((B, i) => {
        const a =
            -90 *
            (io(seg(t, T.tum1 + i * 0.045, T.tum1 + i * 0.045 + 0.26)) +
              io(seg(t, T.tum2 + i * 0.045, T.tum2 + i * 0.045 + 0.26))),
          sh = (2 - i) * this.gap * dz,
          r = B.r;
        setT(
          B.b,
          'translate3d(' +
            r2(r.x + r.w / 2 - (L.stack ? 0 : sh)) +
            'px,' +
            r2(r.y + B.R - (L.stack ? sh : 0)) +
            'px,0) scale3d(1,1,' +
            r2(dz * 1000) / 1000 +
            ') translateZ(' +
            r2(-B.R) +
            'px) rotateX(' +
            r2(a) +
            'deg)'
        );
      });
      setO(this.bfill[0], t < T.b1 ? 1 : 0);
      setO(this.bfill[1], t < T.b2 ? 1 : 0);
    },
  };
  /* 4. WHY. Repetition: asked until the questions themselves spell the answer. Then it merges. */
  const C4 = {
    build() {
      const s = L.s,
        cap = L.cap,
        lines = L.stack ? ['H', 'O', 'W'] : ['HOW'],
        n = lines.length;
      this.how = [];
      lines.forEach((ln, li) =>
        setWord(ln, 'k125', s, L.xr, -48).forEach((it) => {
          it.y = lineY(li, n);
          this.how.push(it);
        })
      );
      const H = this.how[0],
        stemL = H.x + ext(H.g)[0] * s,
        stemW = 348 * s,
        left = Math.min(...this.how.map((it) => it.x + ext(it.g)[0] * s)),
        top = lineY(0, n) - cap;
      const m = Math.ceil((L.xr - stemL) / (L.stack ? stemW * 0.985 : 0.21 * cap)),
        cw = (L.xr - stemL) / m,
        k0 = Math.max(0, Math.ceil((stemL - left) / cw - 1e-6)),
        x0 = stemL - k0 * cw,
        cols = m + k0,
        fw = cols * cw;
      const fh = L.base - top,
        rows = Math.round(fh / (cw * (L.stack ? 0.3 : 0.285))),
        rh = fh / rows,
        sc = cw / 4725,
        by = (rh + 1000 * sc) / 2;
      Object.assign(this, { x0, top, fw, fh, cw, rh, cols, rows, sc, by, k0, n0: 4 * k0 + 3, N4: rows * cols * 4 });
      // big flat letters, left behind when the blocks flatten
      this.big = C3.blk.map((B, i) => ({ el: glyph('k100', 'WHY'[i], roomIn, s), x: B.pw.x, y: B.pw.y }));
      this.land = [0, 1462, 2557].map((u) => ({ x: x0 + k0 * cw + u * sc, y: top + by }));
      // the field: every WHY in steel, and again in ink where HOW is
      let uses = '',
        hp = '';
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) uses += '<use href="#wc" x="' + r2(c * cw) + '" y="' + r2(r * rh + by) + '"/>';
      const defs =
        '<defs><g id="wc">' +
        [
          ['W', 0],
          ['H', 1462],
          ['Y', 2557],
          ['?', 3637],
        ]
          .map(
            ([c, x]) =>
              '<path transform="translate(' + r2(x * sc) + ' 0) scale(' + sc + ')" d="' + dOf(GL.cell[c]) + '"/>'
          )
          .join('') +
        '</g></defs>';
      this.how.forEach((it) => {
        for (const l of it.g.o.concat(it.g.h)) {
          for (let i = 0; i < l.length; i += 2)
            hp += (i ? 'L' : 'M') + r2(it.x - x0 + l[i] * s) + ' ' + r2(it.y - top + l[i + 1] * s);
          hp += 'Z';
        }
      });
      const sv = (fill, inner) =>
        '<svg width="' +
        r2(fw) +
        '" height="' +
        r2(fh) +
        '" viewBox="0 0 ' +
        r2(fw) +
        ' ' +
        r2(fh) +
        '" style="position:absolute;left:0;top:0;fill:' +
        fill +
        '">' +
        inner +
        '</svg>';
      this.wrap = el(
        'div',
        '',
        roomIn,
        sv('var(--steel-l)', defs + uses) +
          '<div style="width:' +
          r2(fw) +
          'px;height:' +
          r2(fh) +
          "px;clip-path:path(evenodd,'" +
          hp +
          '\')">' +
          sv('var(--ink)', uses) +
          '</div>'
      );
      this.wrap.style.cssText =
        'left:' + r2(x0) + 'px;top:' + r2(top) + 'px;width:' + r2(fw) + 'px;height:' + r2(fh) + 'px';
      this.caret = el('div', 'bar', roomIn);
      // the answer, solid; it is also what grows in the next chapter
      this.talks = el(
        'div',
        'talks',
        roomIn,
        '<span>Config　Config　Config　Config</span><span>Smashing　Smashing　Smashing</span><span>An Event Apart　An Event Apart</span>'
      );
      this.talks.style.top = (L.base - (L.stack ? 375 : 340)) + 'px';
      this.howG = el('div', '', roomIn);
      this.howG.style.cssText = 'left:' + r2(L.cx) + 'px;top:' + r2(L.cy) + 'px;width:0;height:0;transform-origin:0 0';
      this.how.forEach((it) => xy(glyph('k125', it.ch, this.howG, s), it.x - L.cx, it.y - L.cy));
      this.mline = el('div', 'mline', roomIn);
      this.mline.style.height = r2(fh + 24) + 'px';
      // 23 of the questions pay out as they are typed
      const NC = rows * cols,
        pts = chPts(3);
      pts.forEach((p, k) => {
        const c = Math.round(k0 + 2 + ((k + 0.5) * (NC - k0 - 4)) / 23),
          pp = Math.pow((4 * c + 4 - this.n0) / (this.N4 - this.n0), 1 / 1.7);
        p.ts = p.tv = T.type0 + pp * (T.type1 - T.type0);
        const r = {
          x: x0 + (c % cols) * cw + (3637 + 261) * sc,
          y: top + Math.floor(c / cols) * rh + by - 241 * sc,
          w: 267 * sc,
          h: 241 * sc,
        };
        p.src = () => r;
      });
    },
    render(t) {
      const bigOn = t >= T.flat0 + 0.07 && t < T.shr1,
        q = io(seg(t, T.shr0, T.shr1));
      this.big.forEach((b, i) => {
        setO(b.el, bigOn ? 1 : 0);
        if (bigOn) xy(b.el, lerp(b.x, this.land[i].x, q), lerp(b.y, this.land[i].y, q), lerp(1, this.sc / L.s, q));
      });
      const fOn = t >= T.shr0 && t < T.sw1;
      setO(this.wrap, fOn ? 1 : 0);
      const X = this.fw * io(seg(t, T.sw0, T.sw1)),
        fw = r2(this.fw),
        fh = r2(this.fh);
      let cOn = false;
      if (fOn) {
        const n =
          t < T.shr1
            ? Math.round(4 * this.k0 * seg(t, T.shr0, T.shr1))
            : this.n0 + Math.round((this.N4 - this.n0) * Math.pow(seg(t, T.type0, T.type1), 1.7));
        if (n >= this.N4)
          setC(
            this.wrap,
            'polygon(' + r2(X) + 'px 0,' + fw + 'px 0,' + fw + 'px ' + fh + 'px,' + r2(X) + 'px ' + fh + 'px)'
          );
        else {
          const per = 4 * this.cols,
            rr = Math.floor(n / per),
            mm = n - rr * per,
            xk = r2((Math.floor(mm / 4) + [0, 0.3094, 0.5412, 0.7697][mm % 4]) * this.cw),
            y0 = r2(rr * this.rh),
            y1 = r2((rr + 1) * this.rh);
          setC(
            this.wrap,
            'polygon(0 0,' +
              fw +
              'px 0,' +
              fw +
              'px ' +
              y0 +
              'px,' +
              xk +
              'px ' +
              y0 +
              'px,' +
              xk +
              'px ' +
              y1 +
              'px,0 ' +
              y1 +
              'px)'
          );
          if (t >= T.shr1) {
            cOn = true;
            box(
              this.caret,
              this.x0 + xk + 1.5,
              this.top + rr * this.rh + this.by - 1000 * this.sc,
              Math.max(3, this.cw * 0.09),
              1000 * this.sc
            );
          }
        }
      }
      setO(this.caret, cOn ? 1 : 0);
      const hOn = t >= T.sw0 && t < T.grow1 + 0.03;
      setO(this.howG, hOn ? 1 : 0);
      if (hOn) {
        const l = this.x0 - L.cx - 30,
          tp = this.top - L.cy - 40;
        setC(
          this.howG,
          t < T.sw1
            ? 'polygon(' +
                r2(l) +
                'px ' +
                r2(tp) +
                'px,' +
                r2(this.x0 - L.cx + X) +
                'px ' +
                r2(tp) +
                'px,' +
                r2(this.x0 - L.cx + X) +
                'px 60px,' +
                r2(l) +
                'px 60px)'
            : 'none'
        );
      }
      const mOn = t > T.sw0 && t < T.sw1;
      setO(this.mline, mOn ? 1 : 0);
      if (mOn) xy(this.mline, this.x0 + X - 1, this.top - 12);
    },
  };
  /* 5. HOW. Scale: nine times through the door, and the word outgrows the page. */
  const C5 = {
    build() {
      this.S = (Math.max(L.W, L.H - L.nav) / Math.min(L.pbw, L.pbh)) * 1.05;
      this.r = Math.pow(this.S, 1 / 9);
      const d = (T.grow1 - T.grow0) / 9,
        pts = chPts(4);
      this.at = (t) => {
        t = T.grow0 + cl((t - 5.96) / (T.grow1 - 5.96)) * (T.grow1 - T.grow0);
        let E = 0;
        for (let k = 0; k < 9; k++) E += sm(seg(t, T.grow0 + k * d, T.grow0 + (k + 0.8) * d));
        const f = Math.pow(E / 9, 3);
        return { S: Math.pow(this.r, E), dx: (L.W - L.pox) * f, dy: (L.H - L.poy) * f };
      };
      [0, 2, 4, 6].forEach((k, j) => {
        const p = pts[j];
        p.ts = p.tv = 5.56 + j * 0.065;
        p.src = (tt) => {
          const a = this.at(tt);
          return { x: L.pox + a.dx - L.pbw * a.S + 3, y: L.poy + a.dy - L.pbh * a.S + 3, w: L.pip, h: L.pip };
        };
      });
    },
    render(t) {
      const u = seg(t, 5.4, 6.48);
      C4.talks.style.visibility = u > 0 && u < 1 ? 'visible' : 'hidden';
      setO(C4.talks, sm(seg(t, 5.4, 5.57)) * (1 - sm(seg(t, 6.22, 6.48))));
      [...C4.talks.children].forEach((e, i) =>
        setT(e, 'translateX(' + r2((i === 1 ? -0.51 + u * 0.51 : 0 - u * (0.46 + i * 0.12)) * L.W) + 'px)')
      );
      const a = t < T.cut0 ? this.at(t) : { S: 1, dx: 0, dy: 0 },
        tf = 'translate(' + r2(a.dx) + 'px,' + r2(a.dy) + 'px) scale(' + r2(a.S * 100) / 100 + ')';
      setT(period, tf);
      if (t >= T.sw0 && t < T.grow1 + 0.03) setT(C4.howG, tf);
    },
  };
  /* 6. SYSTEM. Grid: the orange breaks into the grid it always was. One cell stays: the period. 25 stay as points. */
  const C6 = {
    build() {
      const u = L.u,
        F = {
          S: ['111', '100', '111', '001', '111'],
          Y: ['101', '101', '111', '010', '010'],
          T: ['111', '010', '010', '010', '010'],
          E: ['111', '100', '111', '100', '111'],
          M: ['10001', '11011', '10101', '10001', '10001'],
        };
      const lines = L.stack
        ? [
            ['SYS', 2, 6],
            ['TEM', 0, 0],
          ]
        : [['SYSTEM', 0, 0]];
      this.layer = el('div', '', roomIn);
      this.cols = [];
      lines.forEach(([str, c0, up]) => {
        let c = c0;
        const top = L.base - (5 + up) * u,
          add = (x) => {
            const col = { x, y: top - u, up, units: [] };
            this.cols.push(col);
            return col;
          };
        [...str].forEach((ch, li) => {
          const g = F[ch],
            w = g[0].length;
          for (let x = 0; x < w; x++) {
            const col = add(L.m + (c + x) * u);
            for (let y = 0; y < 5; y++)
              if (g[y][x] === '1') {
                const e = el('div', 'unit', this.layer);
                e.style.cssText =
                  'left:' + r2(col.x) + 'px;top:' + r2(top + y * u) + 'px;width:' + r2(u) + 'px;height:' + r2(u) + 'px';
                col.units.push(e);
              }
          }
          c += w;
          if (li < str.length - 1) {
            add(L.m + c * u);
            c += 1;
          }
        });
        if (L.stack && up === 0) add(L.m + c * u);
      });
      const i0 = -Math.ceil(L.m / u),
        i1 = Math.ceil((L.W - L.m) / u),
        j1 = Math.ceil((L.H - L.base) / u),
        j0 = -Math.ceil((L.base - L.nav) / u),
        span = i1 - i0 + (j1 - j0);
      const key = (x, y) => Math.round((x - L.m) / u) + ',' + Math.round((y - L.base) / u),
        keep = new Set(this.cols.map((c) => key(c.x, c.y)));
      keep.add(key(L.px, L.py));
      this.cells = [];
      for (let j = j0; j < j1; j++)
        for (let i = i0; i < i1; i++) {
          if (keep.has(i + ',' + j)) continue;
          const e = el('div', 'cell', cellLayer),
            x = L.m + i * u,
            y = L.base + j * u;
          e.style.cssText =
            'left:' +
            r2(x) +
            'px;top:' +
            r2(y) +
            'px;width:' +
            r2(Math.min(u + 0.6, L.W - x)) +
            'px;height:' +
            r2(Math.min(u + 0.6, L.H - y)) +
            'px;transform-origin:50% 50%';
          this.cells.push({ e, d: (i - i0 + (j - j0)) / span });
        }
      const pts = chPts(5),
        P = L.pip,
        d = (T.bld1 - T.bld0) / 25;
      this.d = d;
      // going under, later: bottom line first, left to right
      const n2 = this.cols.filter((c) => c.up === 0).length,
        sd = L.stack ? 0.16 : 0.12,
        st = (T.sink1 - T.sink0 - sd) / 24;
      this.cols.forEach((c, k) => {
        const p = pts[k],
          D = (Math.round((c.x - L.m) / u) - i0 + (Math.round((c.y - L.base) / u) - j0)) / span;
        c.t = T.bld0 + k * d;
        p.tv = T.cut0;
        p.ts = c.t + d * 0.5;
        const si = L.stack ? (c.up === 0 ? k - (25 - n2) : n2 + k) : k;
        c.s0 = T.sink0 + si * st;
        c.sd = sd;
        c.fall = (5 + c.up) * u + 4;
        p.src = (t) => {
          const k2 = this.sc(t, D, P / u),
            w = (u + 0.6) * k2;
          return { x: c.x + (u - w) / 2, y: c.y + (u - w) / 2, w, h: w };
        };
      });
    },
    sc(t, d, tgt) {
      const w = T.col1 - T.col0 - 0.14;
      return lerp(1 - 0.08 * sm(seg(t, T.cut0, T.cut1)), tgt, ez(seg(t, T.col0 + d * w, T.col0 + d * w + 0.14)));
    },
    sunk(t) {
      let v = 0;
      for (const c of this.cols) v += seg(t, c.s0, c.s0 + c.sd);
      return v / 25;
    },
    render(t) {
      const cOn = t >= T.cut0 && t < T.col1 + 0.02;
      setO(cellLayer, cOn ? 1 : 0);
      if (cOn) for (const c of this.cells) setT(c.e, 'scale(' + r2(this.sc(t, c.d, 0) * 1000) / 1000 + ')');
      const uOn = t >= T.cut0 && t < T.sink1 + 0.02;
      setO(this.layer, uOn ? 1 : 0);
      if (uOn) {
        const tok = sm(seg(t, T.tok0, T.tok1)),
          sink = t > T.sink0;
        for (const c of this.cols) {
          const k = r2((lerp(0.07, 0.84, ez(seg(t, c.t, c.t + this.d * 2.4))) + 0.166 * tok) * 1000) / 1000,
            f = sink ? seg(t, c.s0, c.s0 + c.sd) : 0,
            tf = (f > 0 ? 'translateY(' + r2(c.fall * f * f) + 'px) ' : '') + 'scale(' + k + ')';
          for (const e of c.units) setT(e, tf);
        }
      }
    },
  };
  /* 7. DIVE. Figure-ground: SYSTEM goes under, the ink rises, and four letters jump in after it. Ink above the line, paper below. */
  const C7 = {
    build() {
      const s = L.s,
        lines = L.stack ? ['DI', 'VE'] : ['DIVE'],
        n = lines.length;
      this.half = (n * L.cap + (n - 1) * L.lead) / 2;
      this.let = [];
      lines.forEach((ln, li) =>
        setWord(ln, 'k125', s, L.xr, -50).forEach((it) => {
          it.y = lineY(li, n);
          it.a = glyph('k125', it.ch, diveLayer, s);
          it.b = glyph('k125', it.ch, diveLayer, s, 'wh');
          it.sa = it.a.firstChild;
          it.sb = it.b.firstChild;
          this.let.push(it);
        })
      );
      this.let.forEach((it, i) => {
        it.di = L.stack ? (i + 2) % 4 : i;
      }); // on a phone the bottom line lands first
      const pts = chPts(6),
        P = L.pip;
      pts.forEach((p, k) => {
        p.ts = p.tv = T.pts0 + Math.pow(k / 25, 0.9) * (T.pts1 - T.pts0);
        p.wob = L.stack ? 5 : 9;
        const r = { x: L.px + L.ps / 2 - P / 2 + ((k % 3) - 1) * L.ps * 0.22, y: L.py + 4, w: P, h: P };
        p.src = () => r;
      });
    },
    level(t) {
      return t < T.sink0
        ? lerp(L.H, L.base, sm(seg(t, T.ink0, T.ink1)))
        : t < T.deep0
        ? L.base - this.half * C6.sunk(t)
        : lerp(L.base - this.half, L.nav - 4, io(seg(t, T.deep0, T.deep1)));
    },
    render(t) {
      const lv = this.level(t),
        dOn = t > T.ink0;
      setO(deep, dOn ? 1 : 0);
      if (dOn) ty(deep, lv);
      ROOM.ty = t > T.deep0 ? lv - (L.base - this.half) : 0;
      const on = t >= T.let0;
      setO(diveLayer, on ? 1 : 0);
      if (!on) return;
      const s = L.s;
      this.let.forEach((it, i) => {
        const f = seg(t, T.let0 + it.di * 0.1, T.let0 + it.di * 0.1 + 0.3),
          y = lerp(L.nav - 12, it.y, 1 - Math.pow(1 - f, 2.4)),
          loc = lv - y;
        xy(it.a, it.x, y);
        xy(it.b, it.x, y);
        setC(it.sa, 'inset(0 0 ' + r2(cl(30 * s - loc, 0, 1060 * s)) + 'px 0)');
        setC(it.sb, 'inset(' + r2(cl(loc + 1030 * s, 0, 1060 * s)) + 'px 0 0 0)');
      });
    },
  };
  /* ---------- build, render, scroll ---------- */
  let cur = 0,
    target = 0,
    raf = 0,
    last = 0,
    built = false;
  const span = () => (RM.matches ? 0.45 * L.scH : L.scH); // scroll per timeline unit / per still
  function build() {
    const keep = built ? root.scrollTop / (track.offsetHeight - L.scH || 1) : 0;
    fit();
    layout();
    positionNodes();
    showLane(branch);
    track.style.height = r2((RM.matches ? (STOPS.length - 1) * 0.45 : T.end) * L.scH + L.scH) + 'px';
    measure();
    buildStage();
    C1.build();
    C2.build();
    C3.build();
    C4.build();
    C5.build();
    C6.build();
    C7.build();
    // Transfer each point from the scaled lettering into the tree's coordinates.
    PTS.forEach((p) => {
      const src = p.src;
      p.src = (t) => {
        const q = src(t);
        return { ...q, x: q.x * L.sx, y: q.y * L.sy, h: q.h * L.sy, w: q.w * L.sx };
      };
    });
    built = true;
    if (keep) {
      root.scrollTop = keep * (track.offsetHeight - L.scH);
    }
    cur = target = root.scrollTop;
    draw();
  }
  function render(tv, tl) {
    // one pure function of position: tv drives the type, tl the ledger
    ROOM.ty = 0;
    C1.render(tv);
    C2.render(tv);
    C3.render(tv);
    C4.render(tv);
    C5.render(tv);
    C6.render(tv);
    C7.render(tv);
    ty(roomIn, ROOM.ty);
    renderPoints(tl);
    renderCards(tl);
    renderTiles(tl);
  }
  function draw() {
    if (full) {
      render(0, 10);
      return;
    }
    if (RM.matches) {
      const i = cl(Math.round(cur / span()), 0, STOPS.length - 1);
      render(STOPS[i], LOGIC[i]);
    } else {
      const t = cl(cur / L.scH, 0, T.end);
      render(t, t);
    }
  }
  function tick(ts) {
    // runs only while the scroll is settling
    raf = 0;
    const dt = last ? Math.min(64, ts - last) : 16;
    last = ts;
    cur += (target - cur) * (1 - Math.exp(-dt / 55));
    if (Math.abs(target - cur) < 0.4) {
      cur = target;
      last = 0;
    } else raf = requestAnimationFrame(tick);
    draw();
  }
  root.addEventListener(
    'scroll',
    () => {
      target = root.scrollTop;
      if (full && target > 1) full = false;
      if (playing) return;
      if (RM.matches) {
        cur = target;
        draw();
        return;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    },
    { passive: true }
  );
  function jump(i) {
    pause();
    full = false;
    chosen = preview = null;
    root.scrollTo({
      top: (RM.matches ? i * 0.45 : i === 5 ? 5.93 : STOPS[i]) * L.scH,
      behavior: RM.matches ? 'auto' : 'smooth',
    });
    root.focus({ preventScroll: true });
  }
  // keys reach the scroller even before it has focus
  listen(document, 'keydown', (e) => {
    if (
      (document.activeElement !== document.body && document.activeElement !== host.closest('main')) ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    )
      return;
    const H = L.scH,
      map = {
        ArrowDown: 80,
        ArrowUp: -80,
        PageDown: H * 0.88,
        PageUp: -H * 0.88,
        ' ': e.shiftKey ? -H * 0.88 : H * 0.88,
        Home: -1e7,
        End: 1e7,
      },
      d = map[e.key];
    if (d == null) return;
    e.preventDefault();
    root.focus({ preventScroll: true });
    root.scrollBy({ top: d, behavior: 'auto' });
  });
  // phone menu
  const mb = $('#menuBtn'),
    menu = $('#menu');
  mb.addEventListener('click', () => {
    const o = !menu.classList.contains('open');
    menu.classList.toggle('open', o);
    mb.setAttribute('aria-expanded', o);
    mb.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  });

  buildStory();
  buildCards();
  const branches = [
      [
        [
          'Typography',
          '<path d="M5 7V4h14v3M12 4v16M9 20h6"/>',
          'Type does the structural work, so a screen reads in order before color lands.',
        ],
        [
          'Layout',
          '<path d="M7 3H5a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 5 21h2M17 3h2a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 19 21h-2"/><rect x="8" y="7" width="8" height="4" rx="1"/><rect x="8" y="13" width="8" height="4" rx="1"/>',
          'Grid and spacing held steady, so every page of a product feels built by one hand.',
        ],
        [
          'Interaction',
          '<rect x="3" y="7" width="18" height="10" rx="5"/><circle cx="16" cy="12" r="2.5"/>',
          'Every state drawn, so the interface answers a tap the way people expect.',
        ],
        [
          'Motion',
          '<path d="M3 12h4.5M16.5 12H21"/><path d="M12 7.5l4.5 4.5-4.5 4.5L7.5 12z"/>',
          'Motion that explains what changed, timed as a system rather than per screen.',
        ],
        [
          'Tokens',
          '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="14" width="6.5" height="6.5" rx="1.5"/>',
          'Decisions named as variables, so a change made once lands everywhere.',
        ],
        [
          'Components',
          '<path d="M12 3.5l2.75 2.75L12 9 9.25 6.25z"/><path d="M6.25 9.25 9 12l-2.75 2.75L3.5 12z"/><path d="M17.75 9.25 20.5 12l-2.75 2.75L15 12z"/><path d="M12 15l2.75 2.75L12 20.5l-2.75-2.75z"/>',
          'Parts with contracts, tested across the surfaces that consume them.',
        ],
        [
          'Accessibility',
          '<path d="M3 12s3.5-6.5 9-6.5 9 6.5 9 6.5-3.5 6.5-9 6.5S3 12 3 12z"/><circle cx="12" cy="12" r="2.8"/>',
          'Contrast, focus order, and assistive behavior designed in, not audited after.',
        ],
        [
          'Governance',
          '<path d="M12 3l9 9-9 9-9-9z"/><path d="M9.5 12l1.8 1.8 3.4-3.4"/>',
          'Rules that hold when I am not in the room, including when to break them.',
        ],
        [
          'Research',
          '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.2 15.2L20 20"/>',
          'Raw interviews and data turned into the few findings a team can act on.',
        ],
        [
          'Information architecture',
          '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="5" height="5" rx="1"/><rect x="9.5" y="16" width="5" height="5" rx="1"/><rect x="16" y="16" width="5" height="5" rx="1"/><path d="M12 8v4M5.5 16v-4h13v4M12 12v4"/>',
          'Names and structure that match how people look for things, not the org chart.',
        ],
      ],
      [
        [
          'Figma',
          '<path d="M12 20.5 6.5 11.5 9 4h6l2.5 7.5z M12 20.5v-7 M10.3 11.8a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0z"/>',
          'The tool itself mastered, so a file is a system rather than a drawing.',
        ],
        [
          'Prototyping',
          '<rect x="3" y="3" width="8" height="7" rx="1.5"/><rect x="13" y="14" width="8" height="7" rx="1.5"/><path d="M7 10v6.5a1 1 0 0 0 1 1h5"/>',
          'Prototypes real enough that a stakeholder forgets it is not the product.',
        ],
        [
          'Handoff',
          '<path d="M4.5 9H14.5A1.5 1.5 0 0 1 16 10.5V19.5A1.5 1.5 0 0 1 14.5 21H4.5A1.5 1.5 0 0 1 3 19.5V10.5A1.5 1.5 0 0 1 4.5 9z M3 3.5v3M16 3.5v3M3 5h13 M18.5 9h3M18.5 21h3M20 9v12"/>',
          'Specs, annotation, and every state named, so the build matches without a meeting.',
        ],
        [
          'Storybook',
          '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d="M5.5 8h2M5.5 11.5h2M12 9h6M12 13h4"/>',
          'Components documented where engineers work, every state visible beside the code.',
        ],
        [
          'Documentation',
          '<path d="M19 3H7.5A2.5 2.5 0 0 0 5 5.5v13a2.5 2.5 0 0 1 2.5-2.5H19V3z"/><path d="M5 18.5A2.5 2.5 0 0 0 7.5 21H19v-5"/>',
          'Decisions and constraints recorded, so people and agents both start informed.',
        ],
        [
          'Skills and plugins',
          '<path d="M13 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21H11 M13 3l4 4v4 M13 3v4h4 M8.5 9.5h2.5M8.5 13h4 M17.5 13.5c0 2.2 1.8 4 4 4-2.2 0-4 1.8-4 4 0-2.2-1.8-4-4-4 2.2 0 4-1.8 4-4z"/>',
          'Skills and rules an agent can install, so its output arrives on system.',
        ],
        [
          'CMS',
          '<rect x="3" y="4" width="18" height="6.5" rx="1.5"/><rect x="3" y="13.5" width="18" height="6.5" rx="1.5"/><path d="M6.5 7.25h.01M6.5 16.75h.01"/>',
          'Content systems owned, so authors ship pages without a designer in the loop.',
        ],
        [
          'QA and analytics',
          '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14"/><path d="M14 12.5l1.8 1.8 3.2-3.2"/>',
          'Releases checked and instrumented, so the result can be defended with numbers.',
        ],
        [
          'AI tools',
          '<path d="M12 3.5c0 4.7 3.8 8.5 8.5 8.5-4.7 0-8.5 3.8-8.5 8.5 0-4.7-3.8-8.5-8.5-8.5 4.7 0 8.5-3.8 8.5-8.5z"/>',
          'Agents put to work on the exploring, with the judgment kept human.',
        ],
        [
          'Internal tools',
          '<path d="M20.04 7.21A4.6 4.6 0 1 1 16.79 3.96 M20.04 7.21L16.8 7.2L16.79 3.96 M12.35 11.65L4.5 19.5"/>',
          'The team’s own tools built and kept running, so the repetitive work stops landing on people.',
        ],
      ],
      [
        [
          'HTML',
          '<path d="M10 3L8 21M16 3l-2 18M4 9h17M3 15h17"/>',
          'The design in the browser’s own language, structured before it is styled.',
        ],
        [
          'CSS/SASS',
          '<path d="M12 16H4.5A1.5 1.5 0 0 1 3 14.5v-9A1.5 1.5 0 0 1 4.5 4h13A1.5 1.5 0 0 1 19 5.5v1"/><rect x="15" y="10" width="6" height="11" rx="1.5"/>',
          'Maintainable styles that preserve visual intent across components, states, and screen sizes.',
        ],
        [
          'Git',
          '<circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="7" r="2.2"/><path d="M6 7.2v9.6"/><path d="M18 9.2a9.8 9.8 0 0 1-9.8 9.8"/>',
          'Branches, reviews, and history handled, so contributing is not a favor.',
        ],
        [
          'Automation',
          '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
          'Tooling and scripts that remove a task rather than making it quicker.',
        ],
        [
          'JavaScript',
          '<path d="M8.5 7.5 3.5 12l5 4.5M15.5 7.5 20.5 12l-5 4.5M13.6 4.5l-3.2 15"/>',
          'Behavior written in the language the browser runs, not described in a spec.',
        ],
        [
          'Performance',
          '<path d="M4 17.5a9 9 0 1 1 16 0"/><path d="M12 13 16.5 9"/><circle cx="12" cy="13.5" r="1.3" fill="currentColor"/>',
          'A page held to a budget, from payload and paint to interaction under a frame.',
        ],
        [
          'TypeScript',
          '<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><circle cx="12" cy="12" r="2.2"/>',
          'Types and contracts that catch a wrong shape before an interface renders it.',
        ],
        [
          'React',
          '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9.5" ry="4"/><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(120 12 12)"/>',
          'Components, state, and effects written, so the system becomes an application.',
        ],
        [
          'React Native',
          '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M10.5 9.5l4.5 2.5-4.5 2.5z"/>',
          'One component vocabulary carried to phones, where the platform rules differ.',
        ],
        [
          'Production ownership',
          '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
          'The front end owned in production, where the real work finally becomes visible.',
        ],
      ],
    ],
    board = el('div', '', $('#story'));
  board.id = 'board';
  const names = ['Design', 'Technical', 'Code'],
    nodes = [],
    lanes = [],
    tabs = el('div', '', board);
  tabs.id = 'branches';
  let chosen = null,
    preview = null,
    branch = 0,
    previous = -1,
    clockTime = 0;
  const pos = [
    [72, 78],
    [148, 78],
    [72, 148],
    [148, 148],
    [40, 222],
    [110, 222],
    [180, 222],
    [40, 293],
    [110, 293],
    [180, 293],
  ];
  const parent = [-1, 0, 0, 1, 2, 4, 3, 4, 5, 6];
  const orders = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [6, 7, 0, 1, 2, 3, 4, 5, 8, 9],
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  ];
  function showLane(k) {
    branch = k;
    lanes.forEach((v, i) => {
      v.el.style.left = (PHQ.matches ? 0 : 343.33 * i) + 'px';
      v.el.hidden = PHQ.matches && i !== k;
      tabs.children[i].setAttribute('aria-pressed', i === k);
    });
  }
  branches.forEach((items, i) => {
    const lane = el(
      'div',
      'lane',
      board,
      '<h3>' +
        names[i] +
        '<small></small></h3><svg width="220" height="334" fill="none" stroke-width="2" stroke-linejoin="round"></svg>'
    );
    const tab = el('button', '', tabs, names[i]);
    tab.onclick = () => showLane(i);
    const svg = lane.querySelector('svg');
    lanes.push({ el: lane, count: lane.querySelector('small') });
    orders[i].forEach((ix) => {
      let [name, icon, info] = items[ix];
      if (name === 'CSS/SASS') name = 'CSS';
      const link = document.createElementNS(svg.namespaceURI, 'path');
      svg.appendChild(link);
      const btn = el('button', 'node', lane, '<svg viewBox="0 0 24 24">' + icon + '</svg><b></b>');
      const pts = PTS.filter((p) => p.sk === name),
        n = { name, btn, link, pts, info, i, rank: 0 };
      nodes.push(n);
      btn.onmouseenter = btn.onfocus = () => {
        if (playing) return;
        preview = n;
        updateTree(clockTime);
      };
      btn.onmouseleave = btn.onblur = () => {
        preview = null;
        updateTree(clockTime);
      };
    });
  });
  DATA.mastered.forEach((name, i) => {
    const slot = host.querySelectorAll('#slots .slot')[i];
    slot.innerHTML +=
      nodes.find((n) => n.name === name).btn.querySelector('svg').outerHTML + '<span>' + name + '</span>';
  });
  SENT.forEach((w, i) => {
    const b = w.parentNode;
    b.firstChild.textContent = '0' + (i + 1);
    b.title = DATA.chapters[i].h;
    b.setAttribute('aria-label', 'Jump to ' + b.title);
  });
  function updateTree(t) {
    clockTime = t;
    const ch = DATA.chapters[chapter - 1];
    if (previous !== chapter) {
      chosen = preview = null;
      previous = chapter;
      showLane([0, 0, 0, 0, 2, 0, 1, 2, 0][chapter]);
    }
    const focus = chosen || preview;
    const totals = [0, 0, 0],
      nextChapter = Math.max(0, chapter - 1);
    for (const n of nodes) {
      const rank = n.pts.filter((p) => t >= p.ts + (p.master ? 0 : FD)).length;
      n.rank = rank;
      totals[n.i] += rank;
      const next = n.pts.some((p) => p.ci === nextChapter && t < p.ts);
      const key = rank + ' ' + next + ' ' + (n === focus);
      if (key === n.key) continue;
      n.key = key;
      n.btn.className =
        'node' +
        (rank ? ' earned' : '') +
        (rank === 5 ? ' maxed' : '') +
        (n === focus ? ' chosen' : next ? ' next' : '');
      n.btn.querySelector('b').textContent = rank || '';
      n.btn.querySelector('b').hidden = !rank;
      n.btn.setAttribute('aria-label', n.name + ' ' + rank + ' of 5');
      n.link.setAttribute('stroke', rank ? 'var(--or)' : 'var(--steel-d)');
    }
    lanes.forEach((l, i) => {
      const v = totals[i] + ' pts';
      if (l.count.textContent !== v) l.count.textContent = v;
    });
    hud(t, focus, ch);
  }

  const finished = el('div', '', pin, '<div id="scribble">↑ pick a skill to see the work</div>' + levelType);
  finished.id = 'finish';
  const player = el(
    'section',
    '',
    pin,
    '<img alt="" src="/images/skill-tree-ryan.jpg"><div><h1>My skill tree.</h1><small>Ryan DeBoer · Lv 16</small></div><div id="equipped"><span class="lab">Equipped</span></div><div id="now"><b></b><span></span><button type="button">Full build</button></div>'
  );
  player.id = 'player';
  pin.insertBefore(player, $('#rack'));
  const transcript = el('ol', 'sr', player);
  transcript.setAttribute('aria-label', 'My seven chapters');
  for (const { h, line } of DATA.chapters) el('li', '', transcript).textContent = h + '. ' + line;
  const eq = $('#equipped'),
    now = $('#now'),
    tip = el('aside', '', pin),
    shadow = el('div', '', board);
  shadow.id = 'wordShadow';
  shadow.setAttribute('aria-hidden', 'true');
  board.prepend(shadow);
  tip.id = 'tip';
  tip.hidden = true;
  tip.setAttribute('role', 'dialog');
  tip.setAttribute('aria-label', 'Skill details');
  function chapterTitle(c) {
    const title = document.createElement(c.channel ? 'a' : 'span');
    title.textContent = c.h;
    if (c.channel) {
      title.href = c.channel;
      title.target = '_blank';
      title.rel = 'noopener noreferrer';
      title.setAttribute('aria-label', 'Dive Club on YouTube');
      title.title = 'Dive Club on YouTube';
      title.onfocus = title.onpointerenter = () => {
        if (playing) pause();
      };
    }
    return title;
  }
  const slug = (name) => name.toLowerCase().replaceAll(' ', '-');
  DATA.abilities.forEach((a, i) => {
    const p = RYAN_ABILITY_PROOF[slug(a)],
      mark = nodes[[1, 14, 4, 18][i]].btn.firstChild.innerHTML;
    const link = el(
      'a',
      '',
      eq,
      '<svg viewBox="-4 -4 32 32" fill="none" stroke-linejoin="round" stroke-linecap="round">' +
        [
          ['var(--steel)', 8],
          ['var(--paper)', 7],
          ['var(--or)', 4],
          ['var(--ink)', 1.7],
        ]
          .map(([c, w]) => '<g stroke="' + c + '" stroke-width="' + w + '">' + mark + '</g>')
          .join('') +
        '</svg><span>' +
        a +
        '</span>'
    );
    link.href = p.to;
    link.target = '_blank';
    link.rel = 'noopener';
    link.title = p.label;
    link.setAttribute('aria-label', a + ', ' + p.label);
  });
  function positionNodes() {
    nodes.forEach((n, k) => {
      const j = k % 10,
        [x] = pos[j],
        px = L.phone ? x * 1.58 : (x * 343) / 220,
        py = L.phone
          ? 57 + Math.floor(j < 4 ? j / 2 : j < 7 ? 2 : 3) * 60
          : 78 + (j < 4 ? Math.floor(j / 2) : j < 7 ? 2 : 3) * ((L.bh - 131) / 3);
      n.x = px;
      n.y = py;
      n.btn.style.left = px - 22 + 'px';
      n.btn.style.top = py - 22 + 'px';
      const par = nodes[k - j + Math.max(0, parent[j])],
        mid = (py + par.y) / 2;
      n.link.setAttribute('d', 'M' + par.x + ' ' + par.y + ' V' + mid + ' H' + px + ' V' + py);
    });
  }
  let lastTip = '',
    restore = null,
    playing = false,
    full = true,
    playFrame = 0,
    playFrom = 0,
    playStart = 0;
  function closeTip(focusBack = false) {
    chosen = preview = null;
    tip.hidden = true;
    lastTip = '';
    if (focusBack && restore) {
      restore.focus({ preventScroll: true });
      preview = null;
    }
    updateTree(clockTime);
  }
  function pop(n) {
    if (!n) {
      tip.hidden = true;
      lastTip = '';
      return;
    }
    const key = n.name + n.rank + !!chosen + L.wide + L.scH;
    if (lastTip === key) return;
    lastTip = key;
    const p = RYAN_NODE_PROOF[slug(n.name)]?.[0],
      c = n.pts.length ? DATA.chapters[n.pts[0].ci] : null;
    tip.innerHTML =
      '<button class="close" aria-label="Close details">×</button><small>' +
      names[n.i] +
      ' · ' +
      n.rank +
      ' / 5</small><h3>' +
      n.name +
      '</h3><p>' +
      (c ? '<b>' + c.h + '</b> · ' + c.line : 'No points assigned.') +
      '</p>' +
      (p
        ? '<p>' + p.detail + '</p><a href="' + p.to + '" target="_blank" rel="noopener">' + p.label + ' ↗</a>'
        : '<p>' + n.info + '</p>') +
      (c ? '<div><button class="go">See this chapter →</button></div>' : '');
    if (c?.channel) tip.querySelector('p b').replaceChildren(chapterTitle(c));
    tip.hidden = false;
    tip.style.pointerEvents = chosen ? 'auto' : 'none';
    const r = rel(n.btn),
      w = tip.offsetWidth,
      h = tip.offsetHeight;
    tip.style.left = (L.phone ? L.pad + 45 : r.x + w + 66 < L.wide ? r.x + 57 : r.x - w - 12) + 'px';
    tip.style.top = cl(r.y - h / 2 + 22, 92, L.scH - h - 10) + 'px';
    tip.querySelector('.close').onclick = () => closeTip(true);
    if (c)
      tip.querySelector('.go').onclick = () => {
        closeTip();
        jump(n.pts[0].ci + 1);
      };
  }
  nodes.forEach((n) => {
    const short = {
      'Information architecture': 'IA',
      'QA and analytics': 'QA',
      'Skills and plugins': 'Plugins',
      'Production ownership': 'Ownership',
      Documentation: 'Docs',
    };
    el('em', '', n.btn, short[n.name] || n.name);
    n.btn.setAttribute('aria-haspopup', 'dialog');
    n.btn.onclick = (e) => {
      if (chosen === n) return closeTip();
      pause();
      restore = n.btn;
      chosen = n;
      preview = null;
      updateTree(clockTime);
      if (!e.detail) tip.querySelector('button').focus({ preventScroll: true });
    };
  });
  listen(document, 'pointerdown', (e) => {
    if (!tip.hidden && !tip.contains(e.target) && !e.target.closest('.node')) closeTip();
  });
  listen(document, 'keydown', (e) => {
    if (e.key === 'Escape' && !tip.hidden) closeTip(true);
  });
  [...host.querySelectorAll('.slot')].forEach((s, i) => {
    const n = nodes.find((n) => n.name === DATA.mastered[i]);
    s.tabIndex = 0;
    s.setAttribute('role', 'button');
    s.setAttribute('aria-label', 'Inspect ' + n.name);
    s.onclick = (e) => {
      pause();
      showLane(n.i);
      restore = s;
      chosen = n;
      preview = null;
      updateTree(clockTime);
      if (!e.detail) tip.querySelector('button').focus({ preventScroll: true });
    };
    s.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        s.click();
      }
    };
  });
  $('#slots').removeAttribute('aria-hidden');
  function hud(t, focus, ch) {
    const atEnd = full || chapter === 8;
    pin.classList.toggle('complete', atEnd);
    eq.hidden = !atEnd;
    now.hidden = atEnd;
    if (!atEnd) {
      const c = ch || DATA.chapters[0];
      if (now.firstChild.textContent !== c.h) {
        now.classList.toggle('is-dive', !!c.channel);
        if (c.channel) now.firstChild.replaceChildren(chapterTitle(c));
        else now.firstChild.textContent = c.h;
        now.children[1].textContent = c.line;
      }
    }
    const caption = atEnd
      ? '▶  Watch me level up'
      : playing
      ? 'Ⅱ  Pause'
      : RM.matches
      ? ch?.channel
        ? 'Back to Level 16'
        : 'Next chapter →'
      : '▶  Resume';
    if (advance.textContent !== caption) advance.textContent = caption;
    const word = atEnd ? 'LEVEL 16' : (ch || DATA.chapters[0]).word.toUpperCase();
    if (shadow.dataset.word !== word) {
      shadow.dataset.word = word;
      shadow.textContent = (word + '  ').repeat(4);
    }
    setT(shadow, 'translateX(' + (-40 - (atEnd ? 0 : t * 100)) + 'px)');
    pop(focus);
  }
  function pause() {
    cancelAnimationFrame(playFrame);
    playing = false;
    if (built) updateTree(clockTime);
  }
  function finish() {
    pause();
    full = true;
    chosen = preview = null;
    cur = target = root.scrollTop = 0;
    draw();
  }
  now.lastChild.onclick = finish;
  function step(ts) {
    if (!playing) return;
    const v = Math.min(10, playFrom + (ts - playStart) / 3500);
    cur = target = v * L.scH;
    root.scrollTop = cur;
    draw();
    if (v >= 10) finish();
    else playFrame = requestAnimationFrame(step);
  }
  advance.onclick = () => {
    if (playing) return pause();
    chosen = preview = null;

    if (full) {
      full = false;
      cur = target = root.scrollTop = 0;
    }
    if (RM.matches) {
      if (chapter === 7 && cur > 0) return finish();
      jump(Math.min(8, Math.round(cur / span()) + 1));
      return;
    }
    playFrom = cur / L.scH;
    playing = true;
    playStart = performance.now();
    draw();
    playFrame = requestAnimationFrame(step);
  };
  const interrupt = () => {
    if (playing) pause();
  };
  for (const ev of ['wheel', 'touchstart']) root.addEventListener(ev, interrupt, { passive: true });
  listen(document, 'keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) interrupt();
  });
  build();

  let rz = 0;
  listen(window, 'resize', () => {
    clearTimeout(rz);
    rz = setTimeout(build, 120);
  });
  RM.addEventListener && listen(RM, 'change', build);
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(() => {
      if (!controller.signal.aborted) {
        measure();
        draw();
      }
    });
  // Save the tree and text in the prerender, omit the offscreen animation geometry.
  for (const child of stage.children) child.setAttribute('data-runtime-only', '');
  return () => {
    controller.abort();
    clearTimeout(rz);
    cancelAnimationFrame(raf);
    cancelAnimationFrame(playFrame);
    host.replaceChildren();
  };
}
