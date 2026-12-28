// "Compare motion" at the Dive chapter: the same mastery, drawn twice. The first
// pass sent the card across the screen; the edit keeps the light on the skill.
// It is a design study, so neither one awards a point.
const COPY = [
  [
    'My eye followed the card.',
    'When I mastered a skill, the card flew across the screen. I missed which skill lit up.',
  ],
  [
    'I kept the glow.',
    'I kept the light on the skill and gave the card one shimmer. Now I can see where the points went.',
  ],
];
const LENGTH = 1360;

export function mountCompare({ $, $$, stage, skill, card, icon, place, seg, frame, cancel, motion }) {
  stage.insertAdjacentHTML(
    'beforeend',
    '<div id="cutPreview" aria-hidden="true"><i>' +
      icon +
      '</i><i>' +
      icon +
      '</i></div>' +
      '<div id="trail" hidden aria-hidden="true"><i class="local"></i><i class="sheen"></i>' +
      ('<div class="flying">' + icon + 'Prototyping.</div>').repeat(3) +
      '</div>'
  );
  const trail = $('#trail'),
    panel = $('#cut'),
    controls = $('#edits'),
    button = $('#compare'),
    previews = $$('#cutPreview i');
  let open = false,
    run = 0;

  function draw(which, u, still) {
    const phone = stage.classList.contains('phone');
    const a = place(phone ? previews[0] : skill),
      b = place(phone ? previews[1] : card);
    const spread = seg(u, 0.01, 0.62),
      sweep = seg(u, 0.22, 0.93);
    $('.local', trail).style.cssText =
      `left:${a.x - 23}px;top:${a.y - 23}px;opacity:${which ? Math.sin(Math.PI * spread) : 0};transform:scale(${1 + spread * 0.87})`;
    $('.sheen', trail).style.cssText =
      `left:${b.x - b.w / 2}px;top:${b.y - b.h / 2}px;width:${b.w}px;height:${b.h}px;opacity:${which ? Math.sin(Math.PI * sweep) : 0};background-position:${100 - 100 * sweep}% 0`;
    $$('.flying', trail).forEach((el, j) => {
      // Without motion the first pass is one picture: the card at three points of its flight.
      const q = still ? 0.2 + 0.3 * j : seg(u, 0.068 * j, 0.85 + 0.068 * j);
      const t = q * q * (3 - 2 * q),
        arc = Math.sin(t * Math.PI);
      el.style.opacity = which ? 0 : still ? 0.55 + 0.2 * j : Math.min(1, q * 8, (1 - q) * 8) * (1 - j * 0.28);
      el.style.transform =
        `translate(${a.x - 42 + (b.x - a.x) * t}px,${a.y - 50 + (b.y - a.y) * t - (phone ? 80 : 128) * arc}px) ` +
        `rotate(${(j * 14 - 18) * arc}deg) scale(${0.78 + 0.22 * t + 0.35 * arc})`;
    });
  }

  function show(which) {
    cancel(run);
    open = true;
    panel.hidden = controls.hidden = trail.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    stage.classList.add('editing');
    $('h2', panel).textContent = COPY[which][0];
    $('p', panel).textContent = COPY[which][1];
    $$('[data-cut]', controls).forEach((b, i) => b.setAttribute('aria-pressed', which === i));
    if (motion.matches) return draw(which, 0.45, true);
    const start = performance.now();
    const tick = (n) => {
      const u = seg(n, start, start + LENGTH);
      draw(which, u);
      if (u < 1) run = frame(tick);
    };
    tick(start);
  }

  function close(refocus) {
    if (!open) return;
    cancel(run);
    open = false;
    panel.hidden = controls.hidden = trail.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    stage.classList.remove('editing');
    if (refocus) button.focus({ preventScroll: true });
  }

  $$('[data-cut]', controls).forEach((b, i) => (b.onclick = () => show(i)));
  $('#closeEdit').onclick = () => close(true);
  return {
    get open() {
      return open;
    },
    show(which) {
      show(which);
      $$('[data-cut]', controls)[which].focus({ preventScroll: true });
    },
    close,
  };
}
