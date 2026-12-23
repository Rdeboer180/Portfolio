/* TV series. The shot opens mid-roll: the four-star ball is already on its way
   to the set and the camera is already backing off. The set is on and showing
   static, with a tape half out of the slot. The ball hits the tape and knocks it
   in, which is what brings up the picture, then comes back off the set toward us
   and rolls out wherever its spin takes it (ballRoll.js). EJECT brings the static
   and the tape back, and then it is yours to push.

   One camera films all of it. The floor, the set and the ball each have a real
   depth, so they shrink at their own rates as the camera leaves. The ball turns
   by the distance it covers over its radius: it never slides. Units are cqw. */
import { ballMarkup } from './ballMarkup';
import { paintStars, rollTurn } from './ballPaint';
import { STEP, rollBall } from './ballRoll';

const LENS = 170;                 // camera to the ball's resting place
const EYE = { x: 50, y: 66 };     // where the camera points at rest
const GROUND = 83, R = 7.5;
const SET_Z = 10;                 // the TV stands a little behind the floor's middle
const START = { x: 13.5, z: -62 };
const OUT = 17;                   // how far the tape sticks out, in cqw
const REACH = 6;                  // the tape sits above the ball's middle, so it meets the curve of it
const TRIP = rollBall({
  R, start: START, speed: 0.084, angle: 22 * Math.PI / 180,
  tapeZ: -14, wallZ: 4.5, drag: 0.00012,             // the tape in the slot takes some of the speed
  bounce: 1.2, hop: 0.034, gravity: 0.00028,         // off the set, with a small climb
  grip: 0.0001, roll: 0.000034,                      // the floor: skidding, then rolling out
});
const CLOSE = 3.4, FAR = LENS / (LENS + START.z);    // the ball's size on screen, on the first frame and at the end
const AIM = { x: START.x - 40.5, y: 7.7 };           // the first frame has the ball low on the left, the set beyond it
const HIT = TRIP.hitAt, END = TRIP.endAt;
const PULL = HIT + 380;                              // the camera is still easing out as the ball comes back at us

const HOUSE = 'cubic-bezier(.2,.8,0,1)';

export function mountTv(room, { K, motion, tune, replay }) {
  const $ = (q) => room.querySelector(q), { clamp } = K;
  const cabinet = $('.cabinet');
  cabinet.remove();
  room.insertAdjacentHTML('beforeend', `<div class="tvFrame"><div class="tvWorld"><div class="tvFloor"><i></i></div><div class="tvSet"></div><div class="ballShade"></div><button type="button" class="summon" aria-label="Roll the ball into the TV again">${ballMarkup}</button></div></div>`);
  const set = $('.tvSet'), floor = $('.tvFloor'), orb = $('.summon'), shade = $('.ballShade'), world = $('.tvFrame');
  const back = cabinet.cloneNode();
  back.classList.add('cabinetBack');
  back.append(...cabinet.querySelectorAll('.caseSide, .caseTop, .feet'));
  set.append(back, cabinet);
  const tv = $('.tube'), glass = $('.glass'), picture = $('.broadcast'), power = $('.powerKey'), eject = $('.ejectKey'), slot = $('.deckSlot');
  $('.deckBay').insertAdjacentHTML('beforeend', '<button type="button" class="tape" aria-label="Push the tape in"><i class="tapeTop"></i><i class="tapeSpine"><b>TV TOP 10</b><small>SP · T-120</small></i></button><span class="tapeHint" aria-hidden="true">Push it in</span>');
  const tape = $('.tape');
  glass.insertAdjacentHTML('beforeend', '<div class="snow"></div><div class="ignition"></div>');
  const snowEl = $('.snow'), glow = ['core', 'halo', 'rim'].map((p) => $('.db__' + p));

  let anims = [], frame = 0, clock = null, loaded = true, knocking = false;

  // between two steps of the roll
  const ballAt = (ms) => {
    const { steps } = TRIP, f = clamp(ms / END) * (steps.length - 1), i = Math.min(steps.length - 2, Math.floor(f)), k = f - i, a = steps[i], b = steps[i + 1];
    const mix = (p) => a[p] + (b[p] - a[p]) * k;
    return { x: mix('x'), y: mix('y'), z: mix('z'), pose: rollTurn(a.pose, a.ux * STEP * k / R, -a.uz * STEP * k / R, 1), going: Math.hypot(b.x - a.x, b.z - a.z) / STEP };
  };

  function stage(ms) {
    const e = 1 - Math.pow(1 - clamp(ms / PULL), 1.7);      // moving on the first frame, no wind-up
    const size = CLOSE * Math.pow(FAR / CLOSE, e);          // an even zoom, not an even dolly
    const cam = LENS + START.z - LENS / size;               // how far the camera is pushed in
    const ox = AIM.x * (1 - e), oy = AIM.y * (1 - e);
    const { x, y, z, pose, going } = ballAt(ms);
    const at = (px, py, pz) => `translate3d(${(px - EYE.x - ox).toFixed(3)}cqw,${(py - EYE.y - oy).toFixed(3)}cqw,${(cam - pz).toFixed(3)}cqw)`;

    orb.style.transform = `${at(x, GROUND - R - y, z)} scale(${R / 30})`;
    shade.style.transform = `${at(x + 1.4, GROUND, z)} rotateX(90deg) scale(${1 + y * 0.06})`;
    shade.style.opacity = 1 - y * 0.16;
    floor.style.transform = `${at(EYE.x, GROUND, 30)} rotateX(90deg)`;

    // the set takes the bump: a heavy box, so it tips a degree and is done in two swings
    const t = ms - HIT, kick = t > 0 && t < 900 ? Math.exp(-t / 150) : 0;
    const tip = kick * Math.sin(t / 46) * 0.85, shove = kick * Math.sin(Math.min(Math.PI, t / 60)) * 0.7;
    set.style.transform = `${at(EYE.x + shove, EYE.y, SET_Z)} scale(${(LENS + SET_Z) / LENS}) rotate(${tip.toFixed(3)}deg)`;

    const speed = ms < END ? going / 0.084 : 0;
    paintStars(orb, pose, { x: speed * 0.5, y: -speed * 1.4 });

    // the tape waits, then rides the front of the ball into the slot
    if (knocking) {
      const reach = (SET_Z - z - REACH) / ((LENS + SET_Z) / LENS);
      tape.style.transform = `translate3d(0,0,${Math.min(OUT, Math.max(0.2, reach)).toFixed(3)}cqw)`;
    }
  }

  const play = (node, frames, duration, delay = 0, easing = 'linear') => {
    const a = node.animate(frames, { duration, delay, easing, fill: 'backwards' });
    anims.push(a);
    a.onfinish = () => { anims = anims.filter((item) => item !== a); };
    return a;
  };

  const has = (yes) => {
    loaded = yes;
    tv.classList.toggle('noTape', !yes);
    picture.inert = !yes || tv.classList.contains('off');
    tape.inert = yes; eject.disabled = slot.disabled = !yes;
    room.querySelectorAll('.keyUp, .keyDown, .dialDim').forEach((b) => { b.disabled = picture.inert; });
  };

  // the ball has the tape at the catch: the motor takes it the rest of the way
  function knock() {
    if (!knocking) return;
    knocking = false;
    tape.style.transform = '';
    has(true);
  }

  // the heads find the picture: a torn frame, a roll, then the list line by line
  function track(at) {
    play(snowEl, [{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0.35, offset: 0.55 }, { opacity: 0.6, offset: 0.7 }, { opacity: 0 }], 245, at);
    play(picture, [
      { opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1, transform: 'translateY(-9cqw) skewX(-7deg)', filter: 'brightness(1.6)', offset: 0.36 },
      { transform: 'translateY(3cqw) skewX(3deg)', filter: 'brightness(1.2)', offset: 0.6 }, { transform: 'translateY(-.6cqw)', offset: 0.8 }, { opacity: 1, transform: 'none', filter: 'brightness(1)' },
    ], 245, at);
    picture.querySelectorAll('button').forEach((b, i) => play(b, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], 150, at + 205 + i * 34, HOUSE));
  }

  // A tape goes in two moves: your push to the catch, then the motor takes it.
  function load(rewind = false) {
    if (loaded && !rewind) return;
    stop();
    tv.classList.remove('off');
    power.setAttribute('aria-label', 'Power off');
    const held = document.activeElement === tape;
    has(true);
    if (held) eject.focus({ preventScroll: true });
    if (!motion) return;
    const z = (n, y = 0) => `translate3d(0,${y}cqw,${n}cqw)`;
    // When the cassette is already inside, show the deck presenting it first.
    const lead = rewind ? 460 : 0;
    const duration = lead + 760;
    const at = (fraction) => (lead + fraction * 760) / duration;
    play(tape, [
      ...(rewind ? [{ visibility: 'visible', transform: z(0.2, 0.7), easing: HOUSE }] : []),
      { visibility: 'visible', transform: z(OUT), offset: at(0), easing: 'cubic-bezier(.3,0,.4,1)' },
      { transform: z(5.5), offset: at(0.36) },
      { transform: z(5.5), offset: at(0.5), easing: 'cubic-bezier(.4,0,.6,1)' },
      { transform: z(0.2), offset: at(0.84) },
      { visibility: 'visible', transform: z(0.2, 0.7) },
    ], duration);
    play(slot, [{ '--flap': 1 }, { '--flap': 1, offset: at(0.84) }, { '--flap': 0 }], duration);
    play(set, [{ translate: '0 0' }, { translate: '0 0', offset: 0.3 }, { translate: '0 -.35cqw', offset: 0.5 }, { translate: '0 0' }], 560, lead);
    track(lead + 640);
  }
  function unload() {
    if (!loaded) return;
    stop();
    has(false);
    tv.classList.add('byHand');
    tape.focus({ preventScroll: true });
    if (!motion) return;
    play(tape, [{ transform: 'translate3d(0,.7cqw,.2cqw)' }, { transform: 'translate3d(0,0,.2cqw)', offset: 0.2, easing: HOUSE }, { transform: `translate3d(0,0,${OUT}cqw)` }], 620);
  }

  // the tube itself: a line, then the whole screen
  function switchOn(at) {
    play(power.querySelector('i'), [{ transform: 'translateY(0)' }, { transform: 'translateY(.35cqw)', offset: 0.3 }, { transform: 'translateY(0)' }], 260, at);
    play(glass.querySelector('.ignition'), [
      { opacity: 0, transform: 'scale(.01,.01)' }, { opacity: 1, transform: 'scale(.05,.03)', offset: 0.1 },
      { opacity: 1, transform: 'scale(.94,.018)', offset: 0.32 }, { opacity: 0.95, transform: 'scale(.98,.026)', offset: 0.6 },
      { opacity: 0.25, transform: 'scale(1,.92)', offset: 0.86 }, { opacity: 0, transform: 'scale(1)' },
    ], 360, at + 50);
    if (loaded) track(at + 200);
  }

  const running = () => !!clock && clock.playState !== 'finished' && clock.playState !== 'idle';

  function stop() {
    cancelAnimationFrame(frame);
    anims.forEach((a) => a.cancel());
    anims = []; clock = null;
    knock();
  }
  function finish() {
    cancelAnimationFrame(frame);
    anims.forEach((a) => a.finish());
    clock = null;
    knock();
    stage(END);
  }

  function run(animate = true) {
    stop();
    tv.classList.remove('off');
    power.setAttribute('aria-label', 'Power off');
    has(!motion || !animate);
    tv.classList.remove('byHand');
    if (loaded) { stage(END); return; }
    knocking = true;
    play(world, [{ opacity: 0 }, { opacity: 1 }], 140, 0, 'ease-out');
    // the ball warms as it closes on the set and hands the light over at the bump
    glow.forEach((el, i) => play(el, [{ opacity: 0 }, { opacity: [0.3, 0.14, 0.4][i], offset: 0.55 }, { opacity: 0 }], 620, HIT - 330, 'ease-in-out'));
    // the knock: the motor swallows the last of the tape, the static jumps, the picture comes
    play(slot, [{ '--flap': 1 }, { '--flap': 0 }], 160, HIT + 200);
    play(tape, [{ visibility: 'visible', transform: 'translate3d(0,0,.8cqw)' }, { visibility: 'visible', transform: 'translate3d(0,0,.2cqw)', offset: 0.6 }, { visibility: 'visible', transform: 'translate3d(0,.7cqw,.2cqw)' }], 320, HIT).effect.updateTiming({ fill: 'none' });
    play(snowEl, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'translateY(2.4cqw)' }, { opacity: 1, transform: 'translateY(-1.2cqw)' }, { opacity: 1, transform: 'none' }], 77, HIT);
    track(HIT + 77);
    clock = play(world, [{ outlineColor: 'transparent' }, { outlineColor: 'transparent' }], END);
    const tick = () => {
      const ms = clock ? clock.currentTime || 0 : END;
      if (ms >= HIT) knock();
      stage(ms);
      if (running()) frame = requestAnimationFrame(tick);
    };
    tick();
  }

  // Finish the opening shot without consuming the first control press.
  room.addEventListener('click', (e) => {
    if (!running()) return;
    const pushing = tape.contains(e.target);
    finish();
    if (pushing) {
      e.stopPropagation();
      load(true);
    }
  }, true);

  slot.onclick = () => load(true);
  orb.onclick = replay;
  tape.onclick = () => load();
  eject.onclick = unload;
  power.onclick = () => {
    if (tv.classList.contains('off')) { tv.classList.remove('off'); power.setAttribute('aria-label', 'Power off'); has(loaded); if (motion) switchOn(0); return; }
    stop(); stage(END); tv.classList.add('off'); has(loaded); power.setAttribute('aria-label', 'Power on');
  };
  has(true); stage(END);

  return {
    play: run, stop, finish, stage,
    snow() { if (running()) finish(); if (loaded) snowEl.animate([{ opacity: 0.85 }, { opacity: 0.6, offset: 0.5 }, { opacity: 0 }], { duration: 230 }); },
    seek(ms) { cancelAnimationFrame(frame); anims.forEach((a) => { a.pause(); a.currentTime = ms; }); if (ms >= HIT) knock(); stage(ms); },
    load, unload,
  };
}
