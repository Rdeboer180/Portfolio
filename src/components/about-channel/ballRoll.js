/* The ball's whole trip, worked out once in 4ms steps. Nothing here says where it
   stops: it rolls in, shoves the tape (which slows it into the set but not along
   it), and comes back off the front of the set with its forward spin still on. The
   spin climbs the set, so it hops. When it lands the floor grips the spin, which
   eats the rebound and bends the path, and then it runs out of roll.

   Floor units are cqw, time is ms. z points into the scene. */
import { BALL_REST, rollTurn } from './ballPaint';

export const STEP = 4;
export function rollBall({ R, start, speed, angle, tapeZ, wallZ, drag, bounce, hop, gravity, grip, roll }) {
  let x = start.x, z = start.z, y = 0, vy = 0, hitAt = 0;
  let vx = speed * Math.sin(angle), vz = speed * Math.cos(angle);
  let ux = vx, uz = vz;                       // how fast the surface turns, as a floor speed
  const steps = [];
  for (let i = 0; i < 2000; i += 1) {
    steps.push({ x, z, y, ux, uz, pose: BALL_REST });
    if (!hitAt) {
      if (z > tapeZ) { vz = Math.max(vz - drag * STEP, speed * 0.3); }
      if (z >= wallZ) { hitAt = i * STEP; vz = -bounce * vz; vy = hop; }
    } else if (y > 0 || vy > 0) {
      vy -= gravity * STEP;
    } else {
      const sx = vx - ux, sz = vz - uz, slip = Math.hypot(sx, sz);
      if (slip > grip * STEP * 3.5) {           // skidding: friction works on the speed and the spin
        vx -= grip * STEP * sx / slip; vz -= grip * STEP * sz / slip;
        ux += 2.5 * grip * STEP * sx / slip; uz += 2.5 * grip * STEP * sz / slip;
      } else {                                 // rolling true, and running out
        const v = Math.hypot(vx, vz);
        if (v <= roll * STEP) break;
        vx -= roll * STEP * vx / v; vz -= roll * STEP * vz / v; ux = vx; uz = vz;
      }
    }
    x += vx * STEP; z += vz * STEP; y += vy * STEP;
    if (y < 0) { y = 0; vy = vy < -0.012 ? -vy * 0.34 : 0; }
  }
  // the four stars face us at rest, so the turns are worked back from there
  for (let i = steps.length - 2; i >= 0; i -= 1) steps[i].pose = rollTurn(steps[i + 1].pose, -steps[i].ux * STEP / R, steps[i].uz * STEP / R, 1);
  return { steps, hitAt, endAt: (steps.length - 1) * STEP };
}
