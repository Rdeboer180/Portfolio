// What the two motion skills on the Motion card look like, shown on the skill
// tree's own Motion mark. Expressive motion: the frames ahead are predicted, then
// the mark leaps through them and lands with weight. Light and atmosphere: one
// lamp crosses, and the highlight, shadow, reflection and haze all answer to it.
// Each ends on a still that says the same thing, which is all reduced motion sees.
const FLOOR = 96,
  FROM = 46,
  TO = 306,
  LEAP = 58,
  FRAMES = 11,
  SECONDS = { expressive: 1.7, light: 2.6 };

const mark = (cls) => `<rect class="${cls}" x="-13" y="-13" width="26" height="26" rx="4" transform="rotate(45)"/>`;

export function studyMarkup(skills) {
  return `<div class="study"><svg viewBox="0 0 360 132" aria-hidden="true">
<defs>
<radialGradient id="ms-glow"><stop stop-color="rgb(255 226 178)" stop-opacity=".95"/><stop offset=".22" stop-color="rgb(255 178 92)" stop-opacity=".5"/><stop offset="1" stop-color="rgb(255 140 60)" stop-opacity="0"/></radialGradient>
<radialGradient id="ms-haze"><stop stop-color="rgb(205 216 235)" stop-opacity=".26"/><stop offset="1" stop-color="rgb(205 216 235)" stop-opacity="0"/></radialGradient>
<linearGradient id="ms-beam" x1="0" y1="0" x2="0" y2="1"><stop stop-color="rgb(255 206 140)" stop-opacity=".34"/><stop offset="1" stop-color="rgb(255 206 140)" stop-opacity=".03"/></linearGradient>
<radialGradient id="ms-face" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="34"><stop stop-color="rgb(255 214 170)"/><stop offset=".42" stop-color="rgb(255 107 40)"/><stop offset="1" stop-color="rgb(140 32 0)"/></radialGradient>
<linearGradient id="ms-fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="white" stop-opacity=".5"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
<mask id="ms-under"><rect y="${FLOOR}" width="360" height="36" fill="url(#ms-fade)"/></mask>
</defs>
<g class="lit"><polygon class="beam" fill="url(#ms-beam)"/><circle class="lamp" r="46" fill="url(#ms-glow)"/></g>
<path class="floor" d="M18 ${FLOOR}H342"/>
<g class="frames">${mark('').repeat(FRAMES)}</g>
<ellipse class="shade" cy="${FLOOR + 1}"/>
<g mask="url(#ms-under)"><g class="under">${mark('')}</g></g>
<g class="over">${mark('')}</g>
<g class="lit haze"><ellipse rx="120" ry="30" fill="url(#ms-haze)"/><ellipse rx="150" ry="24" fill="url(#ms-haze)"/></g>
</svg></div><div class="studies">${skills
    .map(
      (s, k) =>
        `<button data-study="${s.id}" aria-pressed="${!k}"><em>+1</em><span><strong>${s.name}</strong>${s.line}</span></button>`
    )
    .join('')}</div>`;
}

/** `frame` and `ease` are the page's own, so a study stops with the page and lands like the rest of it. */
export function runStudy(card, { frame, ease, still }) {
  const $ = (s) => card.querySelector('.study ' + s),
    frames = [...card.querySelectorAll('.study .frames rect')],
    hazes = [...card.querySelectorAll('.study .haze ellipse')],
    buttons = [...card.querySelectorAll('[data-study]')],
    seg = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  let run = 0;

  /* where the mark is, how far off the floor, and how it is squeezed */
  function pose(x, lift, sx, sy, lean) {
    const y = FLOOR - 18.4 * sy - lift;
    $('.over').setAttribute('transform', `translate(${x} ${y}) rotate(${lean}) scale(${sx} ${sy})`);
    $('.under').setAttribute('transform', `translate(${x} ${2 * FLOOR - y}) rotate(${-lean}) scale(${sx} ${-sy})`);
  }
  const at = (p) => [FROM + (TO - FROM) * p, LEAP * Math.sin(Math.PI * p)];

  function expressive(t) {
    const go = seg(t, 0.3, 0.8),
      p = ease(go),
      land = seg(t, 0.46, 1),
      crouch = Math.sin(Math.PI * seg(t, 0.2, 0.36)) * 0.16,
      rush = Math.sin(Math.PI * Math.min(1, go * 2.2)) * 0.22,
      give = Math.sin(Math.PI * seg(land, 0.1, 0.9)) * 0.12 * (p > 0.96 ? 1 : 0),
      [x, lift] = at(p),
      flat = crouch + give;
    frames.forEach((f, k) => {
      const q = ease(k / (FRAMES - 1)),
        [fx, fl] = at(q);
      f.setAttribute('transform', `translate(${fx} ${FLOOR - 18.4 - fl}) rotate(45)`);
      f.style.opacity = seg(t, 0.02 * k, 0.02 * k + 0.06) * (p > q ? 0.3 : 0.75);
    });
    pose(x, lift, 1 + flat + rush, 1 - flat - rush * 0.5, rush * -60 * (p < 0.5 ? 1 : -1));
    shade(x, 17 + lift * 0.22, 0.6 - lift * 0.007);
    $('.under').style.opacity = 0.35;
  }

  function shade(x, rx, alpha) {
    const s = $('.shade');
    s.setAttribute('cx', x);
    s.setAttribute('rx', rx);
    s.setAttribute('ry', 3.4);
    s.style.opacity = alpha;
  }

  function light(t) {
    const p = ease(seg(t, 0.06, 0.92)),
      on = seg(t, 0, 0.16),
      x = 180,
      lift = 14,
      lx = 62 + 208 * p,
      ly = 34 - 14 * Math.sin(Math.PI * p),
      dx = (x - lx) / 118;
    pose(x, lift, 1, 1, 0);
    /* highlight on the side facing the lamp, in the mark's own turned space */
    const hx = (lx - x) * 0.13,
      hy = (ly - (FLOOR - 32)) * 0.26,
      c = Math.SQRT1_2;
    const face = $('#ms-face');
    face.setAttribute('cx', (hx + hy) * c);
    face.setAttribute('cy', (hy - hx) * c);
    $('.lamp').setAttribute('cx', lx);
    $('.lamp').setAttribute('cy', ly);
    $('.beam').setAttribute('points', `${lx - 4},${ly} ${lx + 4},${ly} ${x + 74 + dx * 20},${FLOOR} ${x - 74 + dx * 20},${FLOOR}`);
    shade(x + dx * 34, 20 + Math.abs(dx) * 17, 0.72 - Math.abs(dx) * 0.2);
    $('.under').style.opacity = 0.95;
    hazes.forEach((h, k) => {
      h.setAttribute('cx', k ? 236 - 44 * p : 96 + 54 * p);
      h.setAttribute('cy', k ? 88 : 72);
    });
    card.querySelectorAll('.study .lit').forEach((g) => (g.style.opacity = on));
  }

  function show(id) {
    const draw = id === 'light' ? light : expressive,
      mine = ++run,
      box = card.querySelector('.study');
    box.dataset.show = id;
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.study === id));
    if (still) return draw(1);
    const start = performance.now();
    draw(0);
    frame(function tick(now) {
      if (mine !== run || !box.isConnected) return;
      const t = Math.min(1, (now - start) / 1000 / SECONDS[id]);
      draw(t);
      if (t < 1) frame(tick);
    });
  }
  buttons.forEach((b) => (b.onclick = () => show(b.dataset.study)));
  show(buttons[0].dataset.study);
}
