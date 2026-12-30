const sceneHeight = () => Math.min(window.innerHeight, 1120);

// The 1440 × 900 drawing starts above the portfolio navigation. Reserve its
// actual height and scale the rest of the scene into the remaining viewport.
export function createTimeline({ $, $$, clamp, ease, host, header, listen, motion, narrow, o }) {
  const N = 6,
    move = narrow ? 2.65 : 1.35,
    hold = narrow ? 1.2 : 0.9,
    stage = $('#stage');
  let p = 0,
    clock = 0,
    cur = -1,
    from = 0,
    to = 0,
    scene = false,
    picked = null;
  // Leave the chapter bar at the end of the tree as the project scrolls in.
  function dockChapters() {
    const docked = stage.classList.contains('phone') && host.getBoundingClientRect().bottom <= window.innerHeight + 1;
    host.classList.toggle('pastFold', docked);
  }
  listen(window, 'scroll', dockChapters);
  function fit() {
    const w = window.innerWidth,
      h = sceneHeight();
    const phone = isCompact();
    stage.classList.toggle('phone', phone);
    const bar = header?.offsetHeight || 0,
      available = Math.max(1, h - bar);
    const z = phone ? 1 : Math.min(w / 1440, available / 824);
    const width = w / z,
      height = available / z + 76,
      span = phone ? 1 : width / 1440;
    const extra = Math.max(0, height - 900);
    Object.assign(stage.style, {
      width: width + 'px',
      height: phone ? '' : height + 'px',
      transform: phone ? 'none' : 'scale(' + z + ')',
      transformOrigin: '0 0',
      marginTop: -(phone ? 64 : 76) * z + 'px',
    });
    host.style.height = phone ? 'auto' : available + 'px';
    const field = clamp(h * 0.372, 230, w >= 700 ? 590 : 405);
    // Extra height opens the space around the tree. Keep the figure and ring
    // in the same coordinate system instead of stretching the figure to the floor.
    for (const [name, value] of Object.entries({
      span,
      ring: Math.min(span, 1.17),
      panelSize: Math.min(1.13, span),
      offset: extra * 0.4 + 'px',
      field: field + 'px',
      fieldN: field / 320,
      wordScale: Math.min(0.54, (w - 115) / 795),
      fit: Math.min(1, z),
    }))
      stage.style.setProperty('--' + name, value);
    $$('.nd,.th').forEach((el) => {
      el.dataset.initial ??= parseFloat(el.style.left);
      el.style.left = el.dataset.initial * span + 'px';
    });

    o.fonts();
    dockChapters();
  }
  fit();
  listen(window, 'resize', () => {
    fit();
    o.resize();
  });
  const state = () => {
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
      still: motion.matches,
      scene,
    };
  };
  function draw(s = state()) {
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
    $$('[data-skill]').forEach((e) => e.toggleAttribute('data-picked', e.dataset.skill === picked));
  }
  function pick(id) {
    if (id === picked) return;
    picked = id;
    $$('[data-skill]').forEach((e) => e.toggleAttribute('data-picked', e.dataset.skill === id));
    o.pick && o.pick(id, state());
  }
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
    if (k && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('[data-skill]'))) pick(null);
  });

  const clicks = Array.from({ length: N }, (_, i) => 1.3 + i * (hold + move));
  function seek(t) {
    scene = true;
    clock = t;
    const k = clicks.filter((point) => point <= t).length;
    p = k ? k - 1 + (motion.matches ? 1 : clamp((t - clicks[k - 1]) / move)) : 0;
    pick(null);
    draw();
  }
  function jump(k) {
    scene = false;
    p = k;
    draw();
    marks();
  }
  return {
    move,
    clicks,
    seek,
    pick,
    jump,
    fit,
    get p() {
      return p;
    },
  };
}
export function isCompact() {
  const w = window.innerWidth,
    h = sceneHeight();
  return w < 800 || (w < 1100 && w / h < 1.12) || (w < 1050 && h < 525);
}
