import outfits from '../../../images/press/level-16/outfits.webp';

// Ryan waiting (27 December 2026). Leave the opening alone for five seconds
// and he gets bored: his eyelids drop, he looks down and taps the pencil on the play
// button, which gives under each tap. A press, a key or a scroll starts the wait
// again. He does it three times at most, so nothing on the page moves for good.
// With reduced motion he waits still.
//
// The drawing is the Level 1 cell of the outfit sheet, 384 by 512. It is cut at
// the jaw so the head can tilt, with new eyes and a new mouth over the smile. The
// hands are cut out once more and laid over the pencil, so he holds it.
const WAIT = 5000;
const AGAIN = 7000;
const TIMES = 3;
const LENGTH = 4.5;
// When the pencil comes down on the button, in seconds.
const TAPS = [1.15, 1.55, 2.75];
// How far his hands drop with each tap.
const LEAN = 4;
const HEAD = 'M130 0H255V104H231Q228 113 222 121Q214 129 205 133Q192 138 179 133Q170 129 162.5 121Q156 113 153 104H130Z';
const HANDS = 'M171 229L195 221L212 230L217 238L219 247L215.5 250L209.5 255L205 258L200 261.5L194 262.8L186 261L180 258L176.5 255L174 250L171 245Z';
const EYE = 'M168 80Q171 75.4 176.5 75.4Q182 75.6 185 80.6Q181 85.8 176 85.8Q171 85.6 168 80Z';
const sheet = `<image href="${outfits}" width="1536" height="1024"/>`;
const eye = (dx) =>
  `<g transform="translate(${dx} 0)"><g clip-path="url(#fd-eye)"><rect x="165" y="72" width="24" height="18" fill="white"/>` +
  '<g class="gaze"><circle cx="176" cy="81" r="5.4" fill="#2f6d9f"/><circle cx="176" cy="80.6" r="2.7" fill="#10141f"/><circle cx="174" cy="78.8" r="1.2" fill="white"/></g>' +
  '<g class="lid"><rect x="165" y="64" width="24" height="11" fill="#eaa978"/><path d="M165 75H189" stroke="#22130d" stroke-width="2"/></g></g></g>';
const BORED =
  '<svg id="bored" viewBox="0 0 384 512" aria-hidden="true"><defs>' +
  `<clipPath id="fd-head"><path d="${HEAD}"/></clipPath><clipPath id="fd-body"><path clip-rule="evenodd" d="M0 0H384V512H0Z${HEAD}"/></clipPath>` +
  `<clipPath id="fd-eye"><path d="${EYE}"/></clipPath><filter id="fd-soft"><feGaussianBlur stdDeviation="1.1"/></filter></defs>` +
  `<g clip-path="url(#fd-body)">${sheet}</g>` +
  '<path d="M175 114H210V139H175Z" fill="#e19d77"/><path d="M174.5 122V139M210.5 122V139" stroke="#120b08" stroke-width="3.4"/>' +
  `<g class="head"><g clip-path="url(#fd-head)">${sheet}</g>${eye(0)}${eye(32)}` +
  '<g class="mouth"><path filter="url(#fd-soft)" d="M168 103Q192 105 216 103L214 113Q204 118 192 118Q180 118 170 113Z" fill="#fcbf91"/>' +
  '<path d="M181 111.5Q190 107.6 203 109.4" fill="none" stroke="#2a150c" stroke-width="2.3" stroke-linecap="round"/></g></g></svg>' +
  `<svg id="grip" viewBox="0 0 384 512" aria-hidden="true"><clipPath id="fd-hands"><path d="${HANDS}"/></clipPath><g clip-path="url(#fd-hands)">${sheet}</g></svg>`;

export function mountFidget({ $, $$, stage, watch, seg, ease, frame, cancel, motion, listen }) {
  const hero = $('#hero');
  let timer = 0, run = 0, count = 0, over = false, acting = false, drop = 6;

  // How far the tip comes down to land on the button, in the pencil's own units.
  function gap() {
    const pencil = $('.held', hero), box = pencil.getBoundingClientRect(), units = box.height / pencil.offsetHeight || 1;
    return Math.max(6, Math.min(30, (watch.getBoundingClientRect().top + 8 - box.top - box.height * 0.97) / units));
  }

  // One round, as a function of its own clock.
  function pose(t) {
    const body = $('#bored'), grip = $('#grip'), pencil = $('.held', hero);
    const bump = (a, b) => Math.sin(Math.PI * seg(t, a, b));
    const on = ease(seg(t, 0, 0.55)) * (1 - ease(seg(t, 3.85, LENGTH)));
    // Up, down, up, down; then across to the middle of the button and once more.
    const lift = bump(0.75, 1.15) + bump(1.15, 1.55) + 1.2 * bump(2.3, 2.75);
    const reach = ease(seg(t, 1.75, 2.35)) * (1 - ease(seg(t, 3.2, 3.8)));
    const press = Math.max(...TAPS.map((at) => 1 - Math.min(1, Math.abs(t - at - 0.03) / 0.11)));
    // He watches the pencil, then looks up to see if you saw.
    const up = ease(seg(t, 2.95, 3.2)) * (1 - ease(seg(t, 3.85, 4.1)));
    const blink = Math.max(0, ...[0.62, 3.1, 4].map((at) => 1 - Math.abs(t - at) / 0.12));
    const lid = Math.max(on * (5.4 - 1.6 * up), blink * 11);
    $('.head', body).style.transform = `rotate(${(-4 + 6.5 * reach * (1 - up)) * on}deg)`;
    $$('.lid', body).forEach((e) => (e.style.transform = `translateY(${lid}px)`));
    $$('.gaze', body).forEach((e) => (e.style.transform = `translate(${-1.8 * reach * (1 - up)}px,${3 * (1 - up) * on}px)`));
    $('.mouth', body).style.opacity = on > 0.35 ? 1 : 0;
    // He leans into the tap. The eraser stays in his grip, so the reach comes from the pencil.
    body.style.transform = grip.style.transform = `rotate(${0.7 * on}deg) scaleY(${1 - 0.008 * on - 0.012 * press})`;
    grip.style.opacity = Math.min(1, on * 4);
    pencil.style.transform = `translateX(-50%) translateY(${LEAN * press - 15 * lift}px) rotate(${1.5 * on + 9 * reach}deg) scaleY(${1 + ((drop - LEAN) * press) / pencil.offsetHeight})`;
    watch.style.translate = `0 ${3 * press}px`;
  }
  function finish() {
    acting = false;
    $('#bored')?.remove();
    $('#grip')?.remove();
    hero.classList.remove('bored');
    watch.style.translate = '';
    const pencil = $('.held', hero);
    if (pencil) pencil.style.transform = '';
  }

  function act() {
    if (over || acting) return;
    // Already on the button: there is nowhere to lead.
    if (document.hidden || motion.matches || watch.matches(':hover,:focus-visible') || !hero.querySelector('img.loaded')) return wait(WAIT);
    count += 1;
    acting = true;
    drop = gap();
    hero.insertAdjacentHTML('beforeend', BORED);
    hero.classList.add('bored');
    const start = performance.now();
    const tick = (n) => {
      const t = (n - start) / 1000;
      if (t < LENGTH) {
        pose(t);
        run = frame(tick);
      } else {
        finish();
        wait(AGAIN);
      }
    };
    tick(start);
  }
  function wait(ms) {
    clearTimeout(timer);
    if (!over && count < TIMES) timer = setTimeout(act, ms);
  }
  // Someone is here: he straightens up, and the wait starts again.
  function engaged() {
    if (over) return;
    if (acting) {
      cancel(run);
      finish();
    }
    wait(WAIT);
  }
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((type) => listen(window, type, engaged, { capture: true, passive: true }));
  wait(WAIT);

  return {
    /** The story has started. */
    stop() {
      if (over) return;
      over = true;
      clearTimeout(timer);
      cancel(run);
      finish();
    },
  };
}
