// The hidden fourth card. CSS moves it; this decides when it can be found, and
// which half of the hero takes the keyboard while it is up.
export function mountFourthCard(root, listen) {
  const q = (selector) => root.querySelector(selector);
  const card = q('.fourth'),
    night = q('.night'),
    copy = q('.nightCopy'),
    reset = q('.packReset span'),
    cards = [...root.querySelectorAll('.dcard')];
  let seen = 0,
    turned = false;

  // ?fade=lamp keeps the desk and lowers the lights, in place of the fade to black.
  night.dataset.fade = new URLSearchParams(window.location.search).get('fade') === 'lamp' ? 'lamp' : 'black';

  // The dark opens from the middle of the card and stops at the furthest corner.
  // Moving its centre must not animate, or the edge and its ring drift apart.
  function aim() {
    night.style.transition = 'none';
    const room = night.getBoundingClientRect(),
      stage = q('#stage').getBoundingClientRect(),
      x = stage.x + stage.width / 2 - room.x,
      y = stage.y + stage.height * 0.42 - room.y;
    night.style.setProperty('--x', x + 'px');
    night.style.setProperty('--y', y + 'px');
    night.style.setProperty('--r', Math.hypot(Math.max(x, room.width - x), Math.max(y, room.height - y)) + 'px');
    void getComputedStyle(night).clipPath;
    night.style.transition = '';
  }

  function turn(next) {
    if (turned === next) return;
    if (next) aim();
    turned = next;
    root.classList.toggle('is-turned', next);
    q('.pitch').inert = next;
    copy.inert = !next;
    cards.forEach((el) => { el.inert = next; });
    card.setAttribute('aria-label', next ? 'The fourth card. Turn it back over' : 'A fourth card, face down. Turn it over');
    reset.textContent = next ? 'Back to cards' : 'Reseal';
    (next ? copy.querySelector('h2') : card).focus({ preventScroll: true });
  }

  listen(card, 'click', () => turn(!turned));
  listen(card, 'keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    turn(!turned);
  });
  listen(root, 'keydown', (e) => {
    if (e.key === 'Escape' && turned) turn(false);
  });
  listen(window, 'resize', () => { if (turned) aim(); });

  return {
    // Every card has to have been in front once.
    saw(i) {
      seen |= 1 << i;
      if (seen === 7) card.dataset.found = '';
    },
    // The reset button puts this card away before it reseals the pack.
    putBack() {
      const was = turned;
      turn(false);
      return was;
    },
    destroy() {
      root.classList.remove('is-turned');
    },
  };
}
