/* Artists & designers. The iMac slides in, takes the Illustrator disc and boots.
   Then the list is set the way it would be in Illustrator: outlines first, fill
   after, a marquee around the lot. The marquee ends as the selection on pick one,
   and stays live. */
import { INKS } from './illustrator';
import { playImac } from './imacScene';

const HOUSE = 'cubic-bezier(.2,.8,0,1)';
const disc = 380;
const wake = disc + 420 / .75;
const T = { disc, wake, splash: wake + 35, app: wake + 250, head: wake + 260,
  rows: wake + 400, drag: wake + 730, pick: wake + 1310 };

export function mountStudio(room, { motion }) {
  const $ = (q) => room.querySelector(q), $$ = (q) => [...room.querySelectorAll(q)];
  const art = $('.screen8 article');
  $$('.screen8 li').forEach((li, i) => { li.innerHTML = `<button type="button" aria-pressed="${!i}">${li.innerHTML}</button>`; });

  const anims = [];
  let running = false, timer = 0, swap = 0;
  // The engine adds the marquee after this mounts, so look it up when it is needed.
  const box = () => $('.select8');
  const names = $$('.screen8 li button'), swatches = $$('.swatch8 button'), wells = $$('.aiFill'), tools = $$('.aiTools [data-tool]');
  const tool = (name) => tools.forEach((t) => t.classList.toggle('is-on', t.dataset.tool === name));
  // the round mouse is what moves the marquee, so it travels with it
  const puck = $('.g3Puck');
  let pick = 0;

  const play = (node, frames, duration, delay = 0, easing = HOUSE) => {
    const a = node.animate(frames, { duration, delay, easing, fill: 'backwards' });
    anims.push(a);
    return a;
  };
  const pc = (v, whole) => (v / whole * 100).toFixed(2) + '%';
  const rowBox = (i) => {
    const b = names[i], w = art.clientWidth, h = art.clientHeight;
    const top = b.offsetTop, left = b.offsetLeft;
    return { left: pc(left, w), top: pc(top, h), width: pc(b.offsetWidth, w), height: pc(b.offsetHeight, h) };
  };
  const listBox = () => {
    const a = names[0], z = names[names.length - 1], w = art.clientWidth, h = art.clientHeight;
    return { left: pc(a.offsetLeft, w), top: pc(a.offsetTop, h), width: pc(a.offsetWidth, w), height: pc(z.offsetTop + z.offsetHeight - a.offsetTop, h) };
  };
  function select(i, animate = true) {
    const el = box(), from = { left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height };
    pick = i;
    const to = rowBox(i);
    Object.assign(el.style, to);
    names.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    const ink = names[i].dataset.ink || '0';
    swatches.forEach((b, k) => b.setAttribute('aria-pressed', String(k === +ink)));
    wells.forEach((w) => { w.style.background = INKS[ink][1]; });
    puck.style.translate = `${(i % 2) * -1.2}cqw ${(i * .5).toFixed(1)}cqw`;
    if (motion && animate && from.top) el.animate([from, to], { duration: 320, easing: HOUSE });
  }
  names.forEach((b, i) => { b.onclick = () => { if (running) finish(); select(i); }; });
  swatches.forEach((b, k) => { b.onclick = () => { names[pick].dataset.ink = k; names[pick].style.color = INKS[k][1]; select(pick, false); }; });

  function stop() {
    clearTimeout(timer); clearTimeout(swap); running = false; tool('select');
    anims.forEach((a) => a.cancel()); anims.length = 0;
  }
  function finish() {
    clearTimeout(timer); clearTimeout(swap); running = false; tool('select');
    anims.forEach((a) => a.finish());
  }

  function run(animate = true) {
    stop();
    select(0, false);
    if (!motion || !animate) return;
    running = true;
    // the Type tool sets the names, then the Selection tool picks them up
    tool('type'); swap = setTimeout(() => tool('select'), T.drag - 120);
    playImac(room, play, T);
    openFile();
  }

  // black, then lit, then the splash, then the app
  function openFile() {
    play($('.boot8'), [{ opacity: 1, backgroundColor: '#0b0c0e' }, { opacity: 1, backgroundColor: '#0b0c0e', offset: T.wake / (T.app + 160) }, { opacity: 1, backgroundColor: '#8d9297', offset: (T.wake + 190) / (T.app + 160) }, { opacity: 1, backgroundColor: '#8d9297', offset: T.app / (T.app + 160) }, { opacity: 0, backgroundColor: '#8d9297' }], T.app + 160, 0, 'linear');
    play($('.splash8'), [{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'scale(1)' }], 90, T.splash);
    play($('.splash8 em'), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(.35)', offset: 0.3 }, { transform: 'scaleX(.42)', offset: 0.55 }, { transform: 'scaleX(1)' }], 160, T.splash + 55, 'linear');
    // the artboard: outline, fill, then the names set line by line
    play(art, [{ opacity: 0 }, { opacity: 1 }], 160, T.app);
    play(art.querySelector('h3'), [{ color: 'transparent', WebkitTextStrokeColor: '#1b1b1b', clipPath: 'inset(0 100% 0 0)' }, { color: 'transparent', WebkitTextStrokeColor: '#1b1b1b', clipPath: 'inset(0 0% 0 0)', offset: 0.6 }, { color: '#1b1b1b', WebkitTextStrokeColor: 'transparent', clipPath: 'inset(0)' }], 175, T.head, 'linear');
    names.forEach((b, i) => play(b, [{ opacity: 0, translate: '0 .7cqw' }, { opacity: 1, translate: '0 0' }], 175, T.rows + i * 41));
    // the marquee: dragged corner to corner by the pointer, then it closes on pick one
    const all = listBox(), one = rowBox(0), el = box(), span = T.pick + 380 - T.drag, at = (ms) => (ms - T.drag) / span;
    const seed = { left: all.left, top: all.top, width: '0%', height: '0%' };
    play(el, [{ ...seed, opacity: 0 }, { ...seed, opacity: 1, offset: at(T.drag + 20), easing: 'cubic-bezier(.4,0,.2,1)' }, { ...all, opacity: 1, offset: at(T.drag + 520) }, { ...all, opacity: 1, offset: at(T.pick), easing: HOUSE }, { ...one, opacity: 1 }], span, T.drag, 'linear');
    play(puck, [{ transform: 'translate(-5cqw,-3.5cqw)' }, { transform: 'translate(1cqw,2cqw)', offset: at(T.drag + 520) }, { transform: 'translate(1cqw,2cqw)', offset: at(T.pick) }, { transform: 'none' }], span, T.drag, 'cubic-bezier(.4,0,.2,1)');
    timer = setTimeout(() => { running = false; }, T.pick + 400);
  }

  room.addEventListener('pointerdown', (e) => { if (running) { finish(); room.skipped = true; } }, true);
  room.addEventListener('click', (e) => { if (room.skipped) { room.skipped = false; e.stopPropagation(); e.preventDefault(); } }, true);

  return { play: run, stop, finish, seek(ms) { clearTimeout(timer); anims.forEach((a) => { a.pause(); a.currentTime = ms; }); } };
}
