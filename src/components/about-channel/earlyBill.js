export function mountBill(bill, btn) {
  const controller = new AbortController();
  function listen(el, type, fn) {
    el.addEventListener(type, fn, { signal: controller.signal });
  }
  // One real card per row. It is stuck; the line of type squeezes past it.
  // b: the card sits before this letter. z: which letters pass in front of it. at: where it is stuck, as a part of the page width. r: its lean. dy: how high it sits.
  var P = [
    {
      n: 'Baxter Building',
      b: 3,
      z: 1,
      f: '/images/archive/worn/baxter-building.webp',
      at: 0.4,
      r: 5.5,
      dy: -3,
      v: 46,
      what: 'Fantastic Four playset box',
      how: 'Comic panels and a cutaway',
      era: '2013-14',
    },
    {
      n: 'Vitamin Giant',
      b: 10,
      z: 0,
      f: '/images/archive/worn/vitamin-giant.webp',
      at: 0.76,
      r: -4,
      dy: 4,
      v: 54,
      what: 'Supplement storefront',
      how: '12 category tiles',
      era: 'Before 2013',
    },
    {
      n: 'Grand LAN',
      b: 2,
      z: 1,
      f: '/images/archive/worn/grand-lan.webp',
      at: 0.25,
      r: 7,
      dy: -2,
      v: 42,
      what: 'Gaming center identity',
      how: 'A G and L folded into one roof',
      era: 'Before 2013',
    },
    {
      n: 'VeggieTales',
      b: 6,
      z: 1,
      f: '/images/archive/worn/veggietales-toys.webp',
      at: 0.61,
      r: -6,
      dy: 2,
      v: 50,
      what: 'Wooden toy graphics',
      how: 'Art laid straight onto the grain',
      era: '2013-14',
    },
    {
      n: 'Fusion',
      b: 2,
      z: 0,
      f: '/images/archive/worn/fusion.webp',
      at: 0.84,
      r: 3.5,
      dy: -5,
      v: 44,
      what: 'Supplement drink labels',
      how: 'One orbit per flavor color',
      era: 'Before 2013',
    },
    {
      n: 'DC Lawncare',
      b: 7,
      z: 0,
      f: '/images/archive/worn/dc-lawncare.webp',
      at: 0.47,
      r: -7.5,
      dy: 1,
      v: 56,
      what: 'Local service brand',
      how: 'The lawn is the letterform',
      era: 'Before 2013',
    },
    {
      n: 'Gremlins',
      b: 3,
      z: 0,
      f: '/images/archive/worn/grandville-gremlins.webp',
      at: 0.21,
      r: 5,
      dy: -3,
      v: 48,
      what: 'Fantasy league crest',
      how: 'A mascot and logo for every team',
      era: 'A decade on',
    },
  ];
  var N = P.length,
    AR = 1013 / 743,
    $ = function (s, r) {
      return r.querySelector(s);
    };
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var W,
    M,
    H,
    OP,
    HC,
    OW,
    OH,
    small,
    rows = [],
    S;
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function clamp(x, a, b) {
    return x < a ? a : x > b ? b : x;
  }
  function sm(x) {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  }
  // cubic-bezier(.2,.8,0,1)
  function ease(p) {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    var a = 0,
      b = 1,
      t,
      i,
      u;
    for (i = 0; i < 22; i++) {
      t = (a + b) / 2;
      u = 1 - t;
      if (3 * u * u * t * 0.2 + t * t * t < p) a = t;
      else b = t;
    }
    u = 1 - t;
    return 3 * u * u * t * 0.8 + 3 * u * t * t + t * t * t;
  }

  /* build: measure every letter once, then only ever move them */
  var LS = -0.045,
    cx = document.createElement('canvas').getContext('2d');
  function measure(name) {
    var e = document.createElement('span');
    e.className = 'lt';
    e.style.cssText = 'font-size:200px;line-height:200px;letter-spacing:' + LS + 'em;visibility:hidden';
    e.textContent = name;
    var b = document.createElement('i');
    b.style.cssText = 'display:inline-block;width:0;height:0';
    e.appendChild(b);
    bill.appendChild(e);
    var o = e.getBoundingClientRect(),
      out = { bl: (b.getBoundingClientRect().bottom - o.top) / 200, l: [] },
      rg = document.createRange();
    cx.font = '800 200px "Hubot Sans",Inter,sans-serif';
    for (var i = 0; i < name.length; i++) {
      if (name[i] === ' ') {
        out.l.push(null);
        continue;
      }
      rg.setStart(e.firstChild, i);
      rg.setEnd(e.firstChild, i + 1);
      var x = (rg.getBoundingClientRect().left - o.left) / 200,
        m = cx.measureText(name[i]);
      out.l.push({ c: name[i], x: x, a: x - m.actualBoundingBoxLeft / 200, z: x + m.actualBoundingBoxRight / 200 });
    }
    bill.removeChild(e);
    var L = out.l.filter(Boolean);
    out.a = L[0].a;
    out.z = L[L.length - 1].z;
    out.w = out.z - out.a;
    return out;
  }

  function build() {
    var ae = document.activeElement,
      keep = ae && ae.classList.contains('hit') ? ae.dataset.i : null;
    bill.innerHTML = '';
    rows = [];
    W = bill.clientWidth;
    small = W <= 700;
    M = small ? 20 : 40;
    var CH,
      R0 = small ? 0 : clamp(W * 0.082, 78, 118),
      ms = P.map(function (p) {
        return measure(p.n);
      }),
      fs;
    if (small) {
      CH = 112;
      OW = Math.min(300, W - 2 * M);
      OH = OW * AR;
      HC = 46;
      // a playbill: each name set to the full measure, card and all
      fs = ms.map(function (m, i) {
        var r = { p: P[i], m: m, CW: CH / AR, f: (W - 2 * M - 60) / m.w },
          n = 6;
        while (n--) {
          grip(r);
          var w = m.w * r.f + edge(r, m.l[m.l.length - 1]) - edge(r, m.l[0]);
          r.f = Math.min(104, r.f + (W - 2 * M - w) / m.w);
        }
        return r.f;
      });
      OP = Math.round(OH - 26 + 8 + 66 + 54);
      H = HC * (N - 1) + OP;
      var sum = 0;
      fs.forEach(function (f) {
        sum += f * 0.86;
      });
      var pad = (H - sum) / N;
    } else {
      CH = R0 * 1.27;
      OW = clamp(W * 0.278, 260, 400);
      OH = OW * AR;
      H = Math.round(R0 * N);
      OP = Math.round(R0 * 3.66);
      HC = (H - OP) / (N - 1);
      fs = ms.map(function () {
        return R0 * 0.985;
      });
    }
    bill.style.height = H + 'px';
    P.forEach(function (p, i) {
      var m = ms[i],
        f = fs[i],
        R = small ? f * 0.86 + pad : R0,
        li = document.createElement('li');
      li.className = 'row';
      var r = { p: p, m: m, f: f, R: R, li: li, CH: CH, CW: CH / AR, Wn: m.w * f, L: null, ls: [] };
      r.tc = Math.min(1, HC / (f * 1.02));
      r.cc = Math.min(1, (HC * 1.27) / CH); // type and card, in a closed-down row
      grip(r);
      var rule = document.createElement('li');
      rule.className = 'rule';
      rule.setAttribute('role', 'presentation');
      bill.appendChild(rule);
      r.rule = rule;
      li.innerHTML =
        '<div aria-hidden="true"><div class="track back"></div><div class="billCard"><img alt="" draggable="false" src="' +
        p.f +
        '"></div><div class="cast"><div class="track"></div></div><div class="track front"></div><div class="facts"><strong>' +
        p.how +
        '</strong><em>' +
        p.era +
        '</em></div></div><button class="hit" type="button" data-i="' +
        i +
        '" aria-expanded="false">' +
        p.n +
        '. ' +
        p.what +
        '. ' +
        p.how +
        '. ' +
        p.era +
        '.</button>';
      r.back = $('.back', li);
      r.front = $('.front', li);
      r.card = $('.billCard', li);
      r.img = $('img', li);
      r.cast = $('.cast', li);
      r.castT = $('.cast .track', li);
      r.facts = $('.facts', li);
      r.hit = $('.hit', li);
      r.img.style.cssText = 'width:' + OW + 'px;height:' + OH + 'px;left:' + -OW / 2 + 'px;top:' + -OH / 2 + 'px';
      place(r);
      r.gp = gaps(r);
      var copies = Math.max(2, Math.ceil((W / Math.min(r.tc, 1) + 2 * r.g + f * 2.4) / r.per));
      r.n = copies;
      r.L = r.per * copies;
      r.A = r.X / r.tc - r.X + r.g + f * 1.2;
      for (let c = 0; c < copies; c++)
        for (const q of m.l) {
          if (!q) continue;
          var e = document.createElement('span');
          e.className = 'lt';
          e.textContent = q.c;
          e.style.cssText =
            'font-size:' +
            f +
            'px;line-height:' +
            f +
            'px;transform-origin:' +
            ((q.a + q.z) / 2 - q.x) * f +
            'px ' +
            m.bl * f +
            'px';
          var it = {
            e: e,
            c: c,
            n: c * r.per + q.x * f,
            ia: (q.a - q.x) * f,
            iw: (q.z - q.a) * f,
            t: '',
            v: true,
            first: q === m.l[0],
            fr: (r.ls.length + p.z) % 2 === 0,
          };
          (it.fr ? r.front : r.back).appendChild(e);
          if (it.fr) {
            it.s = e.cloneNode(true);
            it.s.style.textShadow =
              '1px 2px 1.500px rgba(20,12,4,.62),' +
              0.035 * f +
              'px ' +
              0.055 * f +
              'px ' +
              0.06 * f +
              'px rgba(20,12,4,.55)';
            it.sv = true;
            r.castT.appendChild(it.s);
          }
          r.ls.push(it);
        }
      // the open row: card to its nearer edge, the name set to fill what is left
      var left = r.X < W / 2;
      r.ox = small ? W / 2 : left ? M + OW / 2 : W - M - OW / 2;
      r.tl = small ? M : left ? M + OW + 40 : M;
      r.av = small ? W - 2 * M : W - 2 * M - OW - 40;
      r.to = Math.min(r.av / r.Wn, small ? 88 / f : (OP - 150) / (0.73 * f));
      r.left = left;
      bill.appendChild(li);
      rows.push(r);
    });
    var end = document.createElement('li');
    end.className = 'rule';
    end.setAttribute('role', 'presentation');
    end.style.transform = 'translateY(' + H + 'px)';
    bill.appendChild(end);
    if (keep != null) rows[keep].hit.focus({ preventScroll: true });
  }
  // how tight the card is held, and which gap in the name it is held in
  function grip(r) {
    var f = r.f,
      l = r.m.l,
      k = r.p.b - 1;
    while (!l[k]) k--;
    r.ov = r.CW * (small ? 0.13 : 0.15);
    r.hg = 0.022 * f;
    r.g = r.CW / 2 - r.ov - r.hg;
    r.keepG = 1 - Math.min(0.3, (0.034 * f) / r.g);
    r.reach = 2.8 * f;
    r.brk = ((l[k].z + l[r.p.b].a) / 2) * f;
    r.off = ((l.slice(0, r.p.b).filter(Boolean).length + r.p.z) % 2 ? -1 : 1) * 0.055 * r.CW;
  }
  // the gaps a card can rest in, along one repeat of the name
  function gaps(r) {
    var L = r.m.l.filter(Boolean),
      f = r.f;
    return L.map(function (q, i) {
      var n = L[i + 1];
      return (n ? (q.z + n.a) / 2 : (q.z + L[0].a + r.per / f) / 2) * f;
    });
  }
  function toGap(r, x) {
    var pos = (((r.X - x.base) % r.per) + r.per) % r.per,
      best = 1e9;
    r.gp.forEach(function (g) {
      [-r.per, 0, r.per].forEach(function (k) {
        var d = pos - g - k;
        if (Math.abs(d) < Math.abs(best)) best = d;
      });
    });
    return best;
  }
  function edge(r, q) {
    var a = q.a * r.f - r.brk,
      z = q.z * r.f - r.brk;
    return field(r, (a + z) / 2, z - a)[0] * r.g;
  }
  // how far a letter is pushed by a card stuck at X. s: its middle, from the card. Returns [push -1..1, nearness 0..1, crossing -1..1]
  function field(r, s, iw) {
    var h = iw / 2 + r.hg,
      a = Math.abs(s),
      sg = s < 0 ? -1 : 1;
    if (a < h) {
      var q = s / h;
      return [Math.sin((Math.PI / 2) * Math.sin((Math.PI / 2) * q)), 1, q];
    }
    var e = 1 - Math.min(1, (a - h) / r.reach);
    e *= e;
    return [sg * (r.keepG + (1 - r.keepG) * e), e, sg];
  }
  // rest: the name sits whole on the page, and the page edge falls between letters, never through one
  function place(r) {
    var f = r.f,
      m = r.m;
    if (small) {
      r.per = m.w * f + Math.max(0.5 * f, 2 * M + 8);
      r.X = M - m.a * f + r.brk - edge(r, m.l[0]);
      r.x0 = r.X - r.brk;
      return;
    }
    var best = 1e9,
      T = 2.5;
    for (var gp = 0.36; gp <= 0.64; gp += 0.01) {
      var per = (m.w + gp) * f;
      for (var X = r.p.at * W - 110; X <= r.p.at * W + 110; X += 2) {
        var x0 = X - r.brk,
          bad = Math.abs(X - r.p.at * W) * 0.3 + Math.abs(gp - 0.46) * 50;
        var a0 = x0 + m.a * f - r.g,
          z0 = x0 + m.z * f + r.g;
        if (a0 < 6) bad += 400 + (6 - a0);
        if (z0 > W - 6) bad += 400 + (z0 - W + 6);
        for (var c = -6; c < 7; c++) {
          var l = x0 + c * per + m.a * f - r.g,
            e = x0 + c * per + m.z * f + r.g;
          if (!((l < 0 && e > 0) || (l < W && e > W))) continue;
          for (var j = 0; j < m.l.length; j++) {
            var q = m.l[j];
            if (!q) continue;
            var a = x0 + c * per + q.a * f,
              z = x0 + c * per + q.z * f,
              d = field(r, (a + z) / 2 - X, z - a)[0] * r.g;
            a += d;
            z += d;
            if (a < -T && z > T) bad += 60 + Math.min(-a, z);
            if (a < W - T && z > W + T) bad += 60 + Math.min(W - a, z - W);
          }
        }
        if (bad < best) {
          best = bad;
          r.X = X;
          r.per = per;
          r.x0 = x0;
        }
      }
    }
    r.bad = best;
  }

  /* state: a few eased values per row, all driven by one clock */
  var K = 6;
  function ch(v) {
    return { v: v, a: v, b: v, s: 0, d: 1 };
  }
  function go(c, b, t, delay, dur) {
    c.a = c.v;
    c.b = b;
    c.s = t + delay;
    c.d = dur;
  }
  function fresh() {
    return {
      t: 0,
      act: -1,
      last: -1,
      r: rows.map(function (r) {
        var k = [];
        for (var i = 0; i <= K; i++) k.push(ch(1));
        return { o: ch(0), c: ch(0), p: ch(1), k: k, base: r.x0, run: 0, vel: 0, d: 0, copy: 0 };
      }),
    };
  }
  function each(x, f) {
    f(x.o);
    f(x.c);
    f(x.p);
    x.k.forEach(f);
  }
  function start(r, x, i) {
    return ((((i * r.per + x.base + r.A) % r.L) + r.L) % r.L) - r.A;
  }
  function pick(r, x) {
    var best = 1e9;
    for (var i = 0; i < r.n; i++) {
      var v = start(r, x, i);
      if (v + r.m.a * r.f + r.Wn + r.f * 0.2 > r.L - r.A) continue;
      var d = Math.abs(v + r.Wn / 2 - (r.tl + r.av / 2));
      if (d < best) {
        best = d;
        x.copy = i;
      }
    }
  }
  function step(st, inp, dt, still) {
    st.t += dt;
    var t = st.t - dt;
    if (inp.act !== st.act) {
      st.r.forEach(function (x, i) {
        var on = i === inp.act;
        if (on && x.o.b !== 1) {
          if (x.o.v < 0.02) pick(rows[i], x);
          go(x.o, 1, t, 0, 0.46);
          go(x.c, 1, t, 0, 0.5);
          go(x.p, 0, t, 0, 0.12);
          x.k.forEach(function (k, d) {
            go(k, 0, t, 0.06 + 0.024 * d, 0.36);
          });
        } else if (!on && x.o.b !== 0) {
          // the letters part first, the card drops in, then they pinch it
          go(x.o, 0, t, 0, 0.46);
          go(x.c, 0, t, 0.03, 0.44);
          x.k.forEach(function (k, d) {
            go(k, 1, t, 0.014 * d, 0.24);
          });
          go(x.p, 1, t, 0.26, 0.28);
        }
      });
      if (inp.act >= 0) st.last = inp.act;
      st.act = inp.act;
    }
    st.r.forEach(function (x, i) {
      each(x, function (c) {
        if (c.v !== c.b) c.v = still ? c.b : lerp(c.a, c.b, ease((st.t - c.s) / c.d));
      });
      x.run += ((inp.play ? 1 : 0) - x.run) * Math.min(1, dt * 5);
      if (!inp.play && x.run < 0.004) x.run = 0;
      if (x.vel) {
        x.vel *= Math.exp(-dt * 4.5);
        if (still || Math.abs(x.vel) < 4) x.vel = 0;
      }
      x.base += (x.vel - rows[i].p.v * (small ? 0.6 : 1) * x.run) * (1 - x.o.v) * dt;
      x.d = 0;
      if (!inp.play && !x.vel && x.run < 0.3 && i !== inp.hold) {
        var d = toGap(rows[i], x);
        if (Math.abs(d) > 0.05) {
          x.d = 1;
          x.base += still ? d : d * (1 - Math.exp(-dt * 7));
        }
      }
    });
  }
  function moving(st) {
    return st.r.some(function (x) {
      if (x.run > 0 || x.vel || x.d) return true;
      var m = false;
      each(x, function (c) {
        if (c.v !== c.b) m = true;
      });
      return m;
    });
  }
  function heights(st) {
    var s = 0,
      h = [];
    st.r.forEach(function (x) {
      s += x.o.v;
    });
    rows.forEach(function (r, i) {
      var o = st.r[i].o.v;
      h.push(r.R + o * (OP - r.R) + (s - o) * (HC - r.R));
    });
    return { h: h, s: s };
  }
  function cardBox(i) {
    var y = small ? -26 : clamp((OP - OH) / 2, -24 - i * HC, H + 24 - i * HC - OH);
    return { x: rows[i].ox, y: y + OH / 2 };
  }
  function kAt(x, d) {
    d = clamp(d, 0, K);
    var i = Math.floor(d);
    return i >= K ? x.k[K].v : lerp(x.k[i].v, x.k[i + 1].v, d - i);
  }
  function f2(n) {
    return n.toFixed(2);
  }

  function draw(st) {
    var hh = heights(st),
      y = 0;
    rows.forEach(function (r, i) {
      var x = st.r[i],
        o = x.o.v,
        q = hh.s - o,
        h = hh.h[i],
        c = x.c.v,
        pn = x.p.v,
        f = r.f;
      var y0 = y;
      r.li.style.transform = 'translate3d(0,' + f2(y) + 'px,0)';
      r.rule.style.transform = 'translateY(' + f2(y) + 'px)';
      y += h;
      r.li.style.zIndex = c > 0.01 || o > 0.01 ? (i === st.last ? 30 : 20) : i + 1;
      var ts = 1 + o * (r.to - 1) + q * (r.tc - 1),
        cs = 1 + q * (r.cc - 1),
        g = ((r.CW * cs) / 2 - r.ov * cs * pn + (1 - pn) * 0.05 * f) / ts - r.hg;
      var bl = lerp(h / 2 + 0.35 * f * ts, OP - (small ? 56 : 46), o),
        vc = start(r, x, x.copy);
      var C = lerp(r.X, r.tl - r.to * (vc + r.m.a * f - r.X), o),
        tf =
          'translate3d(' +
          f2(C + ts * (x.base - r.X)) +
          'px,' +
          f2(bl - r.m.bl * f * ts) +
          'px,0) scale(' +
          ts.toFixed(4) +
          ')';
      r.back.style.transform = r.front.style.transform = r.castT.style.transform = tf;
      var nud = 0,
        shut = c < 0.12,
        pushA = ((r.tl + 30) / r.to) * o,
        pushZ = ((W - r.tl - r.av + 30) / r.to) * o;
      r.ls.forEach(function (it) {
        var w = -Math.floor((it.n + x.base + r.A) / r.L) * r.L,
          v = it.n + w + x.base,
          s = v + it.ia + it.iw / 2 - r.X,
          F = field(r, s, it.iw),
          k = kAt(x, (Math.abs(s) - it.iw / 2) / (0.55 * f));
        if (Math.abs(F[2]) < 1) nud = 1 - F[2] * F[2];
        var lx = it.n + w + F[0] * g * k;
        if (o > 0) {
          if (it.c !== x.copy) lx += v < vc ? -pushA : pushZ;
        }
        var sx = C + ts * (lx + x.base - r.X),
          vis = sx + it.ia * ts < W + 20 && sx + (it.ia + it.iw) * ts > -20;
        if (vis !== it.v) {
          it.v = vis;
          it.e.style.visibility = vis ? '' : 'hidden';
        }
        if (!vis) {
          if (it.s && it.sv) {
            it.sv = false;
            it.s.style.visibility = 'hidden';
          }
          return;
        }
        var rot = F[1] ? (F[0] * 2.6 + r.p.r * 0.3) * F[1] * k : 0,
          t = 'translate(' + f2(lx) + 'px,0)' + (Math.abs(rot) > 0.01 ? ' rotate(' + f2(rot) + 'deg)' : '');
        if (t !== it.t) {
          it.t = t;
          it.e.style.transform = t;
          if (it.s) it.s.style.transform = t;
        }
        if (it.s) {
          var near = shut && Math.abs(sx + (it.ia + it.iw / 2) * ts - r.X) < r.CW * cs + it.iw * ts;
          if (near !== it.sv) {
            it.sv = near;
            it.s.style.visibility = near ? '' : 'hidden';
          }
        }
      });
      // the card: drawn up out of the line, over, and down
      var cb = cardBox(i),
        s0 = (r.CW * cs) / OW,
        sc = s0 * Math.pow(1 / s0, sm(c * 0.55 + c * c * 0.45)),
        a = 4 * c * (1 - c);
      var px = lerp(r.X + (r.off * (1 - nud) - 3 * nud) * cs, cb.x, c),
        py = lerp(bl - 0.365 * f * ts + r.p.dy * cs, cb.y + i * HC - y0, c) - a * (small ? 30 : 74),
        ro = lerp(r.p.r - 1.5 * nud, r.p.r > 0 ? 0.8 : -0.8, c) + a * r.p.r * 0.5;
      var up = c + a * 0.7;
      r.card.style.zIndex = shut ? 2 : 4;
      r.card.style.transform = 'translate3d(' + f2(px) + 'px,' + f2(py) + 'px,0)';
      r.img.style.transform = 'rotate(' + f2(ro) + 'deg) scale(' + sc.toFixed(4) + ')';
      var fl =
        'drop-shadow(1px 1.500px ' +
        f2(1 + up) +
        'px rgba(27,20,12,' +
        f2(0.5 - 0.12 * Math.min(1, up)) +
        ')) drop-shadow(' +
        f2(3 * cs + up * 7) +
        'px ' +
        f2(5 * cs + up * 12) +
        'px ' +
        f2(5 * cs + up * 13) +
        'px rgba(27,20,12,' +
        f2(0.3 - 0.06 * Math.min(1, up)) +
        '))';
      if (fl !== r.fl) {
        r.fl = fl;
        r.card.style.filter = fl;
      }
      // letters in front throw a shadow on the card, and only on the card
      if (shut) {
        var th = (ro * Math.PI) / 180,
          co = Math.cos(th),
          si = Math.sin(th),
          hw = (OW * sc) / 2 - 1.2,
          hv = (OH * sc) / 2 - 1.2,
          pt = [
            [-hw, -hv],
            [hw, -hv],
            [hw, hv],
            [-hw, hv],
          ]
            .map(function (z) {
              return f2(px + z[0] * co - z[1] * si) + 'px ' + f2(py + z[0] * si + z[1] * co) + 'px';
            })
            .join(',');
        if (pt !== r.pt) {
          r.pt = pt;
          r.cast.style.clipPath = 'polygon(' + pt + ')';
        }
      }
      r.cast.style.opacity = shut ? 1 : 0;
      var fo = sm((o - 0.5) * 2);
      if (fo !== r.fo) {
        r.fo = fo;
        r.facts.style.opacity = fo;
        r.facts.style.visibility = fo ? 'visible' : 'hidden';
      }
      if (fo) {
        r.facts.style.width = (small ? r.av : Math.min(420, r.av)) + 'px';
        r.facts.style.transform = 'translate3d(' + f2(r.tl) + 'px,' + f2(small ? OP - 40 : 26) + 'px,0)';
      }
    });
  }
  // the buttons sit where the rows will come to rest
  var hitFor = -2;
  function hits(act) {
    if (hitFor === act) return;
    hitFor = act;
    rows.forEach(function (r, i) {
      var before = 0,
        j;
      for (j = 0; j < i; j++) before += act < 0 ? rows[j].R : j === act ? OP : HC;
      r.top = before;
      r.hit.setAttribute('aria-expanded', i === act ? 'true' : 'false');
    });
  }
  function setHits(st) {
    rows.forEach(function (r, i) {
      var h = st.act < 0 ? r.R : i === st.act ? OP : HC;
      if (r.hh !== h) {
        r.hh = h;
        r.hit.style.height = Math.max(1, h - 1) + 'px';
      }
    });
    hits(st.act);
  }
  function label(on) {
    btn.classList.toggle('on', on);
    $('b', btn).textContent = on ? 'Pause' : 'Play';
    btn.setAttribute('aria-label', on ? 'Pause the drift' : 'Play the drift');
  }

  /* live */
  var V = { play: false, act: -1, hold: -1 },
    raf = 0,
    last = 0,
    since = 0,
    shutRow = -1,
    drag = null,
    dragged = false;
  function kick() {
    if (!raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  }
  function tick(n) {
    var dt = last ? Math.min(0.05, (n - last) / 1000) : 0.016;
    last = n;
    step(S, V, dt, RM.matches);
    draw(S);
    setHits(S);
    raf = V.play || moving(S) ? requestAnimationFrame(tick) : 0;
  }
  function open(i) {
    if (V.act === i) return;
    V.act = i;
    since = performance.now();
    kick();
  }
  function local(e) {
    var b = bill.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top];
  }
  function rowAt(p) {
    var hh = heights(S).h,
      a = 0,
      i,
      ys = [];
    for (i = 0; i < N; i++) {
      ys.push(a);
      a += hh[i];
    }
    if (S.act >= 0 && S.r[S.act].c.v > 0.6) {
      var cb = cardBox(S.act),
        dx = p[0] - cb.x,
        dy = p[1] - ys[S.act] - cb.y;
      if (Math.abs(dx) < OW / 2 && Math.abs(dy) < OH / 2) return S.act;
    }
    for (i = 0; i < N; i++) if (p[1] < ys[i] + hh[i]) return i;
    return N - 1;
  }
  listen(btn, 'click', function () {
    V.play = !V.play && !RM.matches;
    label(V.play);
    kick();
  });
  listen(bill, 'pointermove', function (e) {
    var p = local(e);
    if (e.pointerType !== 'mouse') {
      if (!drag) return;
      var d = p[0] - drag.l,
        n = performance.now();
      if (!dragged && Math.abs(p[0] - drag.x) > 8) dragged = true;
      if (dragged && S.r[drag.i].o.v < 0.02) {
        var x = S.r[drag.i];
        V.hold = drag.i;
        x.base += d;
        x.vel = 0;
        drag.v = lerp(drag.v, (d / Math.max(8, n - drag.t)) * 1000, 0.5);
        kick();
      }
      drag.l = p[0];
      drag.t = n;
      return;
    }
    var i = rowAt(p);
    if (i === shutRow) return;
    shutRow = -1;
    open(i);
  });
  listen(bill, 'pointerdown', function (e) {
    dragged = false;
    if (e.pointerType === 'mouse') return;
    var p = local(e);
    drag = { x: p[0], l: p[0], i: rowAt(p), v: 0, t: performance.now() };
    S.r[drag.i].vel = 0;
  });
  function drop(e) {
    if (drag && dragged && e.type === 'pointerup' && performance.now() - drag.t < 60) {
      S.r[drag.i].vel = clamp(drag.v, -1400, 1400);
    }
    V.hold = -1;
    if (drag) kick();
    drag = null;
  }
  listen(window, 'pointerup', drop);
  listen(window, 'pointercancel', drop);
  listen(bill, 'pointerleave', function (e) {
    if (e.pointerType === 'mouse') {
      shutRow = -1;
      open(-1);
    }
  });
  listen(bill, 'click', function (e) {
    if (dragged) {
      dragged = false;
      return;
    }
    var i;
    if (e.detail) i = rowAt(local(e));
    else {
      var h = e.target.closest('.hit');
      if (!h) return;
      i = +h.dataset.i;
    }
    if (V.act === i) {
      if (e.detail && e.pointerType === 'mouse' && performance.now() - since < 600) return;
      shutRow = i;
      open(-1);
    } else {
      shutRow = -1;
      open(i);
    }
  });
  listen(bill, 'focusin', function (e) {
    if (e.target.matches('.hit:focus-visible')) open(+e.target.dataset.i);
  });
  listen(bill, 'focusout', function (e) {
    if (!bill.contains(e.relatedTarget) && !bill.matches(':hover')) open(-1);
  });

  function init() {
    if (!bill.clientWidth || controller.signal.aborted) return;
    hitFor = -2;
    build();
    S = fresh();
    step(S, V, 0, true);
    draw(S);
    setHits(S);
    label(V.play);
  }
  const observer = new ResizeObserver(() => {
    if (W !== bill.clientWidth) init();
  });
  observer.observe(bill);
  listen(RM, 'change', () => {
    V.play = false;
    init();
  });
  init();
  document.fonts?.ready.then(init);
  return () => {
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(raf);
    bill.replaceChildren();
  };
}
