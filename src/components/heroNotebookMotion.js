import {
  cl,
  smooth,
  lerp,
  TAU,
  flipEase,
  softClose,
  DUR,
  TILT,
  shape,
  at,
  mid,
  dark,
  makeLight,
  edgeTable,
  edgeG,
} from './notebookGeometry';

export function mountHeroNotebook(root, reduce, listen, setOpen) {
  const q = (s) => root.querySelector(s),
    all = (s) => [...root.querySelectorAll(s)];
  const sheet = q('.sheet'),
    play = q('#heroSketch'),
    leaves = all('.leaf'),
    corner = q('#corner'),
    lines = all('.story p'),
    selected = [0, 0, 0],
    stories = [
      lines[4].innerHTML,
      'What happens when a dealer changes the finish and the wheels no longer come in that size? I marked both changes in the picker. <strong>Try bronze.</strong>',
      'If every PlayDraft icon shines, a win looks like any other tap. I saved the foil sweep for the highest tier. <strong>Try tier V.</strong>',
    ];
  let current = 0,
    frame = 0;
  const descriptions = [
    [
      '<b>225 millimeters</b>The width from sidewall to sidewall.',
      '<b>65 percent</b>The sidewall is 65% as tall as the tire is wide.',
      '<b>Radial tire · 17-inch wheel</b>R tells you how the tire is built.',
    ],
    [
      '<b>Satin Black</b>Front offset +25 mm · Rear 20 × 10.5',
      '<b>Matte Bronze changes both</b><span class=changeLine>Front offset <span class=delta>+15 mm</span> · Rear <span class=delta>20 × 10</span></span>',
      '<b>Gloss Silver fits the original sizes</b>Front offset +25 mm · Rear 20 × 10.5',
    ],
    [
      '<b>Common</b>A simple outline for everyday actions.',
      '<b>Uncommon</b>A shield frames the cards.',
      '<b>Rare</b>The rim catches a little color.',
      '<b>Epic</b>Chrome on a dark face.',
      '<b>Legendary</b>Gold and foil for a draft win.',
    ],
  ];
  let ink = 0,
    opening = 0;
  function drawInk(p) {
    ink = p;
    sheet.style.setProperty('--distance', 1 - p);
    sheet.style.setProperty('--travel', p);
    sheet.style.setProperty('--inkIn', smooth((p - 0.55) / 0.44));
    sheet.style.setProperty('--inkOut', 1 - smooth(p / 0.58));
    const path = leaves[0].querySelector('textPath');
    path.setAttribute('startOffset', 40 - p * 17 + '%');
  }
  let travel = 0;
  const foilHost = q('.newPack');
  function placePair(p) {
    travel = p;
    const compact = window.innerWidth <= 1050;
    const apart = smooth(p / 0.44),
      lift = smooth((p - 0.32) / 0.68);
    const move = smooth(p / 0.59);
    const x = compact ? 34 * apart - 34 * lift : 81 * apart - 80 * lift;
    const y = compact ? -6 * apart + 6 * lift : -6 * apart + 39 * lift;
    const angle = 8 - 6 * apart - 2 * lift;
    foilHost.style.translate = (compact ? -24 : -48) * move + 'px 0px';
    sheet.style.zIndex = p < 0.4 ? '1' : '7';
    sheet.style.translate = x + 'px ' + y + 'px';
    sheet.style.rotate = angle + 'deg';
    sheet.style.transform =
      'perspective(980px) rotateX(' +
      5 * (1 - lift) +
      'deg) rotateY(' +
      -5 * (1 - lift) +
      'deg) scale(' +
      (1 + 0.38 * lift) +
      ')';
    drawInk(smooth((p - 0.28) / 0.68));
  }
  function settleInk() {
    const on = root.classList.contains('writing'),
      from = travel,
      to = +on,
      start = performance.now();
    cancelAnimationFrame(opening);
    if (!on) stop();
    const other = !on && current !== 0;
    sheet.classList.toggle('returning', other);
    const duration = 560 * Math.abs(to - from);
    function step(now) {
      const f = reduce.matches || duration === 0 ? 1 : cl((now - start) / duration);
      placePair(lerp(from, to, f));
      if (f < 1) opening = requestAnimationFrame(step);
      else if (other) {
        sheet.classList.remove('returning');
        page(0);
        choose(0, 0);
      }
    }
    step(start);
  }
  function accent(page, i) {
    if (reduce.matches) return;
    const leaf = leaves[page],
      out = leaf.querySelector('output');
    out.getAnimations().forEach((a) => a.cancel());
    out.animate(
      [
        { opacity: 0.48, transform: 'translateY(3px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 260, easing: 'cubic-bezier(.2,.8,0,1)' },
    );
    if (page === 2 && i === 4) {
      const foil = leaf.querySelector('.sw');
      foil.getAnimations().forEach((a) => a.cancel());
      foil.animate([{ transform: 'translateX(-45px)' }, { transform: 'translateX(75px)' }], {
        delay: 125,
        duration: 640,
        easing: 'cubic-bezier(.3,.1,.25,1)',
      });
    }
  }
  function tell(n, p = 1) {
    const line = lines[4];
    if (line.innerHTML !== stories[n]) line.innerHTML = stories[n];
    const fade = reduce.matches ? 1 : smooth(Math.abs(p - 0.43) / 0.165);
    line.style.opacity = 0.5 + 0.5 * fade;
    line.style.transform = 'translateY(' + (p < 0.43 ? -1 : 1) * (1 - fade) * 3 + 'px)';
  }
  function markTire(i) {
    const arc = leaves[0].querySelector('.pencilArc');
    const first = [35, 72, 92][i],
      width = [25, 16, 24][i];
    arc.style.strokeDasharray = width + ' 300';
    arc.style.strokeDashoffset = -first;
  }
  function choose(page, i) {
    const changed = selected[page] !== i;
    if (page === 0) markTire(i);
    selected[page] = i;
    let leaf = leaves[page];
    leaf.querySelectorAll('[data-pick]').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    if (page === 1) {
      q('#finish').style.color = [
        'var(--rd-slate)',
        'color-mix(in srgb,var(--rd-orange-muted) 49%,var(--rd-slate))',
        'var(--l)',
      ][i];
      q('#spokes').style.transform = 'rotate(' + i * 123 + 'deg)';
    }
    if (page === 0) leaf.querySelectorAll('tspan').forEach((t, k) => t.classList.toggle('hot', i === k));
    if (page === 2)
      leaf.querySelectorAll('.badge svg').forEach((el, k) => el.classList.toggle('chosen', k === i));
    const out = leaf.querySelector('output');
    if (out.innerHTML !== descriptions[page][i]) out.innerHTML = descriptions[page][i];
    if (changed && current === page) accent(page, i);
  }
  function page(n) {
    releaseSheet();
    current = n;
    play.classList.remove('turning');
    leaves.forEach((l, i) => {
      l.hidden = l.inert = i !== n;
      l.style.cssText = '';
    });
    q('#counter').textContent = '0' + (n + 1) + ' / 03';
    q('#heroPrev').style.visibility = n ? 'visible' : 'hidden';
    corner.setAttribute(
      'aria-label',
      ['Turn to wheel fitment', 'Turn to PlayDraft icon tiers', 'Return to the first page'][n],
    );
    corner.querySelector('span').textContent = n === 2 ? 'Again' : 'Next';
    tell(n);
  }

  const ringsEl = q('.binding'),
    roll = q('.roll');
  // Clip the real pages at the fold. Only curved strips need a second rendering.
  function bend(t, gIn) {
    const g = cl(gIn);
    t.g = g;
    const M = t.M;
    const N = M.N;
    const { segs, info, dist } = shape(g, M);
    const pts = [];
    const head = [];
    for (let i = 0; i <= N; i++) pts.push(at(segs, i * M.sw));
    for (let i = 0; i < N; i++) head.push(Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]));
    const feed = smooth((g - 0.39) / 0.27) * (1 - smooth((g - 0.8) / 0.2));
    const offsets = pts.map(([x], i) => {
      const s = i * M.sw;
      const threading = smooth((s - info.wrap + 22) / 86);
      return feed * threading * (M.w < 460 ? 14 : 20) * (1 - 0.85 * smooth(x / (M.w * 0.62)));
    });
    const align = smooth((g - 0.94) / 0.06);
    // Leave the real stationary drawing and paper in place up to the first curved strip.
    const flat = Math.max(0, Math.min(N, Math.floor((info.fold + 0.001) / M.sw)));
    const seam = flat * M.sw;
    t.moving.style.clipPath = 'inset(0 0 ' + (M.w - seam) + 'px 0)';
    t.under.style.clipPath = 'inset(' + seam + 'px 0 0 0)';
    play.style.setProperty('--edge', seam + 'px');
    play.style.setProperty('--tip', smooth((g - 0.81) / 0.19));
    for (let i = 0; i < N; i++) {
      const st = t.strips[i];
      if (st.hidden !== (i < flat)) st.hidden = i < flat;
      if (i < flat) continue;
      const p = pts[i];
      const q = pts[i + 1];
      const a = head[i];
      // WebKit can flatten the SVG over the entire roll. Order each strip
      // by its midpoint relative to the wire axis, including on reverse drags.
      st.classList.toggle('overWire', (p[1] + q[1]) / 2 > M.R2 - M.d);
      st.classList.toggle('ridge', Math.abs(Math.cos(a)) < 0.36);
      st.classList.toggle('beneath', p[1] < -1 && q[1] < -1);
      const back = Math.cos(a) < 0;
      if (back !== st._b) {
        st._b = back;
        st.classList.toggle('back', back);
      }
      // Keep the whole sheet in the depth buffer as it slips below the stack.
      const s = i * M.sw;
      const shear = TILT * smooth((s - info.fold) / 140) * smooth((info.wrap - s) / 140);
      const nx = TILT * smooth((s + M.sw - info.fold) / 140) * smooth((info.wrap - s - M.sw) / 140);
      const y0 = offsets[i] + shear * p[0];
      const y1 = offsets[i + 1] + nx * q[0];
      // Keep the fed sheet visible only along the binding and the exposed edge of the stack.
      const under = p[1] < -1 && q[1] < -1;
      const exposed = Math.max(0, Math.min(248, y0 - 0.65));
      st.style.clipPath = under && p[0] >= 0 ? 'inset(0 0 0 ' + (248 - exposed) + 'px)' : 'none';
      st.style.transform = `matrix3d(${[1, -shear, 0, 0, (y1 - y0) / M.sw, (q[0] - p[0]) / M.sw, (q[1] - p[1]) / M.sw, 0, 0, 0, 1, 0, y0, p[0] - align * M.c2x, p[1] + 0.4, 1].join(',')})`;
      const k = `${dark(i ? mid(head[i - 1], a) : a)}),rgb(var(--shade)/${dark(i < N - 1 ? mid(a, head[i + 1]) : a)}`;
      if (k !== st._k) {
        st._k = k;
        t.shades[i].style.background = `linear-gradient(180deg,rgb(var(--shade)/${k}))`;
      }
    }
    // Page contact, the free edge's penumbra and the pad lifting off the desk.
    t.light(pts, head, offsets, smooth(dist / 60) * (1 - smooth(info.end)));
    const height = smooth(g / 0.56) * (1 - smooth((g - 0.68) / 0.32));
    sheet.style.setProperty('--height', height);
    ringsEl.style.setProperty('--glint', `${28 + 22 * height}%`);
  }
  let T = null,
    drag = null,
    suppress = false;
  function releaseSheet() {
    if (!T) return;
    T.moving.querySelector('.liftedTip')?.remove();
    sheet.insertBefore(ringsEl, q('#lift'));
    roll.replaceChildren();
    T = null;
    play.style.removeProperty('--edge');
    play.style.removeProperty('--tip');
    sheet.style.removeProperty('--height');
    sheet.style.removeProperty('transform-origin');
    sheet.style.removeProperty('rotate');
    sheet.style.removeProperty('translate');
  }
  // Clone only local artwork and give each strip unique SVG paint references.
  function makeTurn(from, to) {
    const back = to === from - 1,
      moving = leaves[back ? to : from],
      under = leaves[back ? from : to];
    const w = 373,
      N = 40,
      R2 = 15,
      Rm = w * 0.07,
      M = { w, N, sw: w / N, R2, Rm, R0: Rm * 1.9, d: 8, c2x: -5, L2: 30, L3: TAU * R2 * 0.7, ox: w * 0.42 };
    const copy = moving.cloneNode(true);
    copy.hidden = false;
    copy.inert = true;
    copy.classList.add('copy');
    copy.removeAttribute('style');
    const head = play.querySelector('header').cloneNode(true);
    copy.append(head);
    copy.querySelectorAll('[id]').forEach((el) => {
      el.classList.add('copy-' + el.id);
      el.id = 'stripID-' + el.id;
    });
    copy.querySelectorAll('button,a').forEach((el) => (el.tabIndex = -1));
    if (moving === leaves[2]) copy.querySelectorAll('.badge svg:not(.chosen)').forEach((el) => el.remove());
    const curl = corner.querySelector('svg').cloneNode(true);
    curl.querySelector('defs').remove();
    curl.setAttribute('class', 'carriedFold');
    const edge = document.createElement('div');
    edge.className = 'liftedTip';
    edge.append(corner.querySelector('span').cloneNode(true), curl);
    copy.append(edge);
    moving.append(edge.cloneNode(true));
    let art = copy.outerHTML.replace(/(url\(|href=")#(?!fold)/g, '$1#stripID-'),
      html = '<canvas aria-hidden="true"></canvas>';
    for (let i = 0; i < N; i++)
      html +=
        '<div class="st ' +
        (i === N - 1 ? 'last' : '') +
        '" style="--sy:' +
        -i * M.sw +
        'px;height:' +
        (M.sw + (i === N - 1 ? 0 : 1.1)) +
        'px">' +
        art.replaceAll('stripID-', 'strip' + i + '-') +
        '<i class="sh"></i></div>';
    roll.innerHTML = html;
    roll.inert = true;
    const t = {
      from,
      to,
      back,
      moving,
      under,
      M,
      g: 0,
      rows: [],
      light: makeLight(roll.firstChild, w, 248),
      strips: Array.from(roll.querySelectorAll('.st')),
      shades: Array.from(roll.querySelectorAll('.sh')),
    };
    edgeTable(t);
    return t;
  }
  function fold(from, to, p) {
    if (reduce.matches || p >= 1) {
      page(to);
      return;
    }
    if (!T || T.from !== from || T.to !== to) {
      releaseSheet();
      T = makeTurn(from, to);
    }
    const t = T;
    // Move the wire only once the roll is visible. Keep the canvas first.
    if (ringsEl.parentNode !== roll) roll.append(ringsEl);
    play.classList.add('turning');
    leaves.forEach((l) => {
      l.hidden = l !== t.moving && l !== t.under;
      l.inert = true;
    });
    const g = t.back ? 1 - p : p;
    bend(t, g);
    const h = +sheet.style.getPropertyValue('--height');
    sheet.style.rotate = h * 0.95 + 'deg';
    sheet.style.translate =
      (window.innerWidth <= 1050 ? 0 : 1) +
      h * 2 +
      'px ' +
      ((window.innerWidth <= 1050 ? 0 : 33) - h * 5) +
      'px';
    const n = p >= 0.43 ? to : from;
    tell(n, p);
    q('#counter').textContent = '0' + (n + 1) + ' / 03';
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    drag = null;
    page(current);
  }
  function run(n, start, end, duration, easing) {
    cancelAnimationFrame(frame);
    const from = current;
    let time;
    function tick(now) {
      if (time === undefined) time = now;
      const f = cl((now - time) / duration);
      if (reduce.matches || f >= 1) {
        frame = 0;
        page(end ? n : from);
        if (
          (document.activeElement === document.body ||
            (document.activeElement === q('#heroPrev') && !current)) &&
          root.classList.contains('writing')
        )
          leaves[current].querySelector('[aria-pressed=true]').focus({ preventScroll: true });
        return;
      }
      fold(from, n, lerp(start, end, easing(f)));
      frame = requestAnimationFrame(tick);
    }
    if (reduce.matches) tick(performance.now());
    else {
      if (!T) T = makeTurn(from, n);
      frame = requestAnimationFrame(tick);
    }
  }
  function turn(n) {
    if (!frame && !drag && n !== current && ink > 0.97) run(n, 0, 1, DUR, flipEase);
  }
  listen(corner, 'click', (e) => {
    if (suppress && e.detail) {
      suppress = false;
      return;
    }
    turn((current + 1) % 3);
  });
  listen(q('#heroPrev'), 'click', () => turn(Math.max(0, current - 1)));
  listen(corner, 'pointerdown', (e) => {
    suppress = false;
    if (frame || drag || reduce.matches || ink < 0.98 || e.button || !e.isPrimary) return;
    drag = {
      id: e.pointerId,
      y: e.clientY,
      last: e.clientY,
      time: performance.now(),
      v: 0,
      to: (current + 1) % 3,
    };
    corner.setPointerCapture(e.pointerId);
  });
  listen(corner, 'pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const y = drag.y - e.clientY;
    if (!suppress && y < 5) return;
    suppress = true;
    const now = performance.now();
    drag.v = (drag.last - e.clientY) / Math.max(1, now - drag.time);
    drag.last = e.clientY;
    drag.time = now;
    if (!T) fold(current, drag.to, 0);
    if (!T) return;
    fold(current, drag.to, Math.min(0.86, edgeG(T, 373 - (y * 373) / sheet.getBoundingClientRect().height)));
  });
  function drop(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const held = drag;
    drag = null;
    if (!suppress || !T) return;
    const commit =
      e.type !== 'pointercancel' && (T.g > 0.26 || (held.v > 0.5 && performance.now() - held.time < 120));
    run(held.to, T.g, +commit, Math.max(200, DUR * 0.85 * Math.abs(+commit - T.g)), softClose);
  }
  listen(corner, 'pointerup', drop);
  listen(corner, 'pointercancel', drop);
  listen(corner, 'lostpointercapture', drop);
  leaves.forEach((leaf, n) => {
    choose(n, 0);
    leaf.querySelectorAll('[data-pick]').forEach((b, i) => listen(b, 'click', () => choose(n, i)));
  });
  listen(q('#lift'), 'click', () => {
    sheet.classList.remove('returning');
    stop();
    if (current) page(0);
    selected.forEach((_, i) => choose(i, 0));
    setOpen(true);
  });
  listen(q('#back'), 'click', () => {
    setOpen(false);
  });
  listen(play, 'keydown', (e) => {
    if (e.key === 'PageDown' || e.key === 'PageUp') {
      e.preventDefault();
      turn((current + (e.key === 'PageDown' ? 1 : 2)) % 3);
      return;
    }
    if (!e.target.hasAttribute('data-pick') || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    let btns = leaves[current].querySelectorAll('[data-pick]'),
      i = (Number(e.target.dataset.pick) + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
    choose(current, i);
    btns[i].focus({ preventScroll: true });
  });

  listen(document, 'keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('writing')) setOpen(false);
  });
  play.querySelectorAll('button,a').forEach((el) => el.removeAttribute('tabindex'));
  page(0);
  drawInk(0);
  return {
    settleInk,
    resize() {
      if (!frame && !drag) placePair(travel);
    },
    destroy() {
      cancelAnimationFrame(opening);
      cancelAnimationFrame(frame);
      releaseSheet();
    },
  };
}
