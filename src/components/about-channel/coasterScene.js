/* The Gremlins coaster, on the desk below the football. Fired clay is hard and
   heavy, so it neither slides like paper nor rolls: it drops, lands on one edge
   and rattles, quicker and flatter each time round, until it lies still.

   Three layers. The print turns with the coaster. The light on the rounded edge
   stays put. The window reflected in the glaze slides as the coaster tilts. */
const DROP = 1180, FALL = 170, RATTLE = 860; // the ball is past by the time it lands
const TILT = 13, REST = -9;                  // degrees
const TAU = Math.PI * 2;
export const IMPACT = DROP + FALL;
export const COASTER_END = IMPACT + RATTLE;

export function mountCoaster(room, { motion, onReplay }) {
  const phone = window.matchMedia('(max-width: 900px)').matches;
  const [x, y, r] = phone ? [87, 75, 10.5] : [95.5, 75, 12];
  const art = (name) => `<img class="coaster__${name}" src="/images/about-channel/coaster-${name}.webp" alt="" draggable="false">`;
  room.insertAdjacentHTML('beforeend', `<div class="coasterShade" aria-hidden="true"><i></i><i></i></div><button type="button" class="coaster" aria-label="Drop the Grandville Gremlins coaster again"><span>${art('disc')}${art('shade')}${art('window')}</span></button>`);
  const button = room.querySelector('.coaster'), body = button.firstElementChild;
  const [disc, , pane] = body.children, [cast, contact] = room.querySelector('.coasterShade').children;
  room.style.setProperty('--coaster', r * 2 + 'cqw');
  let frame = 0;

  function at(ms) {
    const fall = Math.min(1, Math.max(0, (ms - DROP) / FALL)), high = 1 - fall * fall;
    const u = Math.min(1, Math.max(0, (ms - IMPACT) / RATTLE)), left = 1 - u;
    const tilt = fall < 1 ? TILT * fall : TILT * Math.pow(left, .8);
    const lean = TAU * (.12 + 2.6 * u + 2.9 * u * u * u); // each lap is quicker than the last
    const slip = Math.pow(left, 3), cx = x + 3.4 * slip + high * 9, cy = y + 1.2 * slip + high * 6;
    const ax = Math.cos(lean), ay = Math.sin(lean), k = tilt / TILT;
    const seen = ms <= DROP ? 0 : Math.min(1, fall * 2.5);
    button.style.opacity = seen;
    button.style.visibility = seen ? '' : 'hidden';
    button.style.transform = `translate(${cx.toFixed(3)}cqw,${cy.toFixed(3)}cqw) translate(-50%,-50%) scale(${(1 + high * .42).toFixed(4)})`;
    body.style.transform = `perspective(70cqw) rotate3d(${ax.toFixed(4)},${ay.toFixed(4)},0,${tilt.toFixed(3)}deg)`;
    disc.style.transform = `rotate(${(REST - 74 * Math.pow(left, 2.2) - 30 * high).toFixed(2)}deg)`;
    pane.style.transform = `translate(${(ay * k * 13).toFixed(2)}%,${(-ax * k * 13).toFixed(2)}%)`;
    const lift = high * 9 + k * .55;
    cast.style.transform = `translate(${(cx + .5 + lift).toFixed(3)}cqw,${(cy + .8 + lift * 1.3).toFixed(3)}cqw) translate(-50%,-50%) scale(${(1 + high * .5).toFixed(3)})`;
    contact.style.transform = `translate(${(cx + .2 + ay * k * .5).toFixed(3)}cqw,${(cy + .3 - ax * k * .5).toFixed(3)}cqw) translate(-50%,-50%)`;
    cast.style.opacity = seen * (1 - high * .55);
    contact.style.opacity = seen * (1 - Math.min(1, high * 3)) * (1 - k * .35);
  }

  function stop() { cancelAnimationFrame(frame); frame = 0; }
  button.onclick = () => {
    stop();
    if (!motion) return;
    const began = performance.now() - DROP - FALL * .35; // picked up a little, then let go
    const tick = (now) => {
      const ms = now - began;
      at(ms);
      onReplay(ms);
      frame = ms < COASTER_END ? requestAnimationFrame(tick) : 0;
    };
    frame = requestAnimationFrame(tick);
  };
  return { at, stop };
}
