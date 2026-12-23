/* GOAT athletes, seen from straight overhead. The football rolls in from the top
   of the page, over the clipboard, and parks beside it. The names appear in its
   wake. It stops like a car: it runs a touch past the spot, then eases back.

   The path is measured back from where the ball rests. A football rolls square to
   its long axis, so as the axis turns, the path bends with it. Units are cqw. */
import { GIRTH, mountFootball } from './footballPaint';
import { IMPACT, mountCoaster } from './coasterScene';

// yaw: the ball's angle in degrees with s still to roll
const CURL = { half: 27, rest: [89, 46], run: 122, yaw: (s) => -56 * Math.exp(-Math.pow(Math.max(s, 0) / 56, 2)) };
const START = 220;                 // the clipboard is nearly in place
const PULL = 5.1, DAMP = 0.76, KICK = 0.6; // spring rate, how firmly it brakes, how fast it arrives
const END = START + 2300, STEP = 0.5, BOX = [1.03, GIRTH * 1.06];

export function mountFootballScene(room, { motion, replay }) {
  // a phone has no gutter to park in, so the ball is a size down and closer
  const take = window.matchMedia('(max-width: 900px)').matches ? { ...CURL, half: 23, rest: [83, 46] } : CURL;
  const board = room.querySelector('.roster'), rows = [...room.querySelectorAll('.roster li')];
  room.querySelector('.irish').outerHTML = `<div class="pigShade" aria-hidden="true"><i></i><i></i></div><button type="button" class="pigskin" aria-label="Roll the football again"><canvas></canvas><img src="/images/about-channel/football.svg" alt="" hidden></button>`;
  const ball = room.querySelector('.pigskin'), shade = room.querySelector('.pigShade'), canvas = ball.querySelector('canvas');
  const { half } = take, radius = half * GIRTH;
  room.style.setProperty('--half', half + 'cqw');
  const coaster = mountCoaster(room, { motion, onReplay: ms => drawBall(END, ms) });
  let paint, frame = 0, began = 0, anims = [];

  // the path, walked back from rest
  const path = [[take.rest[0], take.rest[1]]];
  for (let s = 0; s < take.run + 4; s += STEP) {
    const [x, y] = path[path.length - 1], a = take.yaw(s + STEP / 2) * Math.PI / 180;
    path.push([x + Math.sin(a) * STEP, y - Math.cos(a) * STEP]);
  }
  const place = (s) => {
    const a = take.yaw(s) * Math.PI / 180;
    if (s <= 0) return [take.rest[0] + Math.sin(a) * s, take.rest[1] - Math.cos(a) * s, a];
    const i = Math.min(path.length - 2, Math.floor(s / STEP)), f = s / STEP - i;
    return [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f, a];
  };
  // what is left to roll: a spring, so the stop is one long soft overshoot and return
  const left = (ms) => {
    const t = (ms - START) / 1000;
    if (t <= 0) return take.run;
    if (ms >= END) return 0;
    const w = PULL * Math.sqrt(1 - DAMP * DAMP), k = PULL * DAMP;
    return take.run * Math.exp(-k * t) * (Math.cos(w * t) + (k - KICK) / w * Math.sin(w * t)) * Math.min(1, (END - ms) / 300);
  };

  // the leather takes a moment to paint, so do it while the page is idle, not on the press
  function ready() {
    if (paint !== undefined || !canvas.isConnected) return;
    paint = mountFootball(canvas, BOX);
    if (!paint) { canvas.hidden = true; ball.querySelector('img').hidden = false; }
  }
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 600));
  idle(ready, { timeout: 2500 });

  // A tap through the desk rolls the ball back a few pixels along its own axis.
  function nudge(ms) {
    const t = ms - IMPACT;
    if (t <= 0 || t >= 560) return 0;
    return .64 * Math.sin(t / 57) * Math.exp(-t / 154) * (1 - t / 560);
  }

  function drawBall(ms, coasterMs) {
    ready();
    const s = left(ms) + nudge(coasterMs), [x, y, a] = place(s), deg = a * 180 / Math.PI;
    const moved = (left(ms - 7) + nudge(coasterMs - 7) - s) / radius;
    ball.style.transform = `translate(${x.toFixed(3)}cqw,${y.toFixed(3)}cqw) rotate(${deg.toFixed(3)}deg)`;
    shade.style.transform = `translate(${(x + 1.5).toFixed(3)}cqw,${(y + 2).toFixed(3)}cqw) rotate(${deg.toFixed(3)}deg)`;
    if (paint) paint(-s / radius, moved, a);
  }

  function stage(ms) {
    drawBall(ms, ms);
    coaster.at(ms);
  }

  function stop() { coaster.stop(); cancelAnimationFrame(frame); began = 0; anims.forEach((a) => a.cancel()); anims = []; }
  function finish() { cancelAnimationFrame(frame); began = 0; anims.forEach((a) => a.finish()); stage(END); }

  // when the ball's middle first passes a height on the board
  const passes = (y) => { let ms = START; while (ms < END && place(left(ms))[1] < y) ms += 8; return ms; };

  function run(animate = true) {
    stop();
    if (!motion || !animate) { stage(END); return; }
    const unit = room.clientWidth / 100;
    let last = 0;
    rows.forEach((li, i) => {
      // each name lands as the ball clears it; the ones below its resting place follow on
      const cleared = passes((board.offsetTop + li.offsetTop + li.offsetHeight / 2) / unit) - 40;
      const at = Math.min(cleared, i ? last + 70 : 820);
      last = at;
      anims.push(li.animate([{ opacity: 0, translate: '0 -1.1cqw' }, { opacity: 1, translate: '0 0' }], { duration: 320, delay: at, easing: 'cubic-bezier(.2,.8,0,1)', fill: 'backwards' }));
    });
    began = performance.now();
    const tick = (now) => { const ms = now - began; stage(ms); if (ms < END) frame = requestAnimationFrame(tick); else began = 0; };
    stage(0); frame = requestAnimationFrame(tick);
  }

  room.addEventListener('pointerdown', () => { if (began) { finish(); room.skipped = true; } }, true);
  room.addEventListener('click', (e) => { if (room.skipped) { room.skipped = false; e.stopPropagation(); e.preventDefault(); } }, true);
  ball.onclick = replay;

  return { play: run, stop, finish, stage, seek(ms) { cancelAnimationFrame(frame); anims.forEach((a) => { a.pause(); a.currentTime = ms; }); stage(ms); } };
}
