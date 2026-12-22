// The hero and Press notebooks share a roller model and drag projection.
type Edge = { M: Metrics; rows: number[][]; tot: number };
type Seg = {
  arc?: 1;
  cx?: number;
  cz?: number;
  r?: number;
  a0?: number;
  x?: number;
  z?: number;
  a?: number;
  len: number;
};
type Metrics = {
  w: number;
  N: number;
  sw: number;
  R2: number;
  Rm: number;
  R0: number;
  d: number;
  c2x: number;
  L2: number;
  L3: number;
  ox: number;
};
const cl = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const x = cl(v);
  return x * x * (3 - 2 * x);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const PI = Math.PI;
const TAU = PI * 2;
const HALF = PI / 2;
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const f = ((ax * t + bx) * t + cx) * t - x;
      const d = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(d) < 1e-6) break;
      t -= f / d;
    }
    return ((ay * t + by) * t + cy) * t;
  };
}
// One turn: slow lift, quick carry, soft landing. Releases use the house soft close.
const flipEase = bezier(0.38, 0.03, 0.41, 1);
const softClose = bezier(0.2, 0.8, 0, 1);
const DUR = 1040;
const LX = -0.34;
const LZ = 0.94;
const PERSP = 1500;
const TILT = -0.024;
// It leaves the binding flat, rolls up and back over the fold, crosses to the spine, wraps the wire and runs under the pad.
function shape(g: number, M: Metrics) {
  const { w, R2, d, Rm, R0, c2x, L2, L3 } = M;
  const c2z = R2 - d;
  const segs: Seg[] = [];
  const dist = g * (w + L2 + L3);
  let info: { cx: number; R1: number; end: number; fold: number; wrap: number };
  if (dist < w + L2) {
    const xc = Math.max(0, w - dist);
    const m = smooth((dist - w) / L2);
    let R1 = lerp(R0, Rm, smooth((w - xc) / (w * 0.3)));
    R1 = lerp(R2, R1, smooth(xc / (w * 0.16)));
    const c1x = m ? c2x * m : xc;
    const c1z = m ? R2 - d * m : R1;
    if (xc > 0) segs.push({ x: 0, z: 0, a: 0, len: xc });
    const vx = c2x - c1x;
    const vz = c2z - c1z;
    const L = Math.hypot(vx, vz);
    if (L < 0.5) segs.push({ arc: 1, cx: c2x, cz: c2z, r: R2, a0: -HALF, len: R2 * TAU });
    else {
      const ux = vx / L;
      const uz = vz / L;
      const k = Math.max(-0.98, Math.min(0.98, (R1 - R2) / L));
      let px = uz;
      let pz = -ux;
      if (pz < 0) {
        px = -px;
        pz = -pz;
      }
      const s = Math.sqrt(1 - k * k);
      const nx = k * ux + s * px;
      const nz = k * uz + s * pz;
      let phi = Math.atan2(nz, nx);
      if (phi < -HALF) phi += TAU;
      segs.push({ arc: 1, cx: c1x, cz: c1z, r: R1, a0: -HALF, len: R1 * (phi + HALF) });
      const t1x = c1x + R1 * nx;
      const t1z = c1z + R1 * nz;
      segs.push({ x: t1x, z: t1z, a: phi + HALF, len: Math.hypot(c2x + R2 * nx - t1x, c2z + R2 * nz - t1z) });
      segs.push({ arc: 1, cx: c2x, cz: c2z, r: R2, a0: phi, len: R2 * (1.5 * PI - phi) });
    }
    info = {
      cx: c1x,
      R1,
      end: 0,
      fold: xc,
      wrap: segs.length > 1 ? segs.slice(0, -1).reduce((n, q) => n + q.len, 0) : 0,
    };
  } else {
    const e = cl((dist - w - L2) / L3);
    const b = -HALF + TAU * e;
    segs.push({ arc: 1, cx: c2x, cz: c2z, r: R2, a0: b, len: R2 * (1.5 * PI - b) });
    info = { cx: c2x, R1: R2, end: e, fold: 0, wrap: 0 };
  }
  segs.push({ x: c2x, z: c2z - R2, a: 0, len: 1e6 });
  return { segs, info, dist };
}
function at(segs: Seg[], s: number): number[] {
  for (const q of segs) {
    if (s <= q.len) {
      if (q.arc) {
        const a = q.a0! + s / q.r!;
        return [q.cx! + q.r! * Math.cos(a), q.cz! + q.r! * Math.sin(a)];
      }
      return [q.x! + s * Math.cos(q.a!), q.z! + s * Math.sin(q.a!)];
    }
    s -= q.len;
  }
  return [0, 0];
}
const mid = (a: number, b: number) => a + (((((b - a + PI) % TAU) + TAU) % TAU) - PI) / 2;
function dark(a: number) {
  let nx = -Math.sin(a);
  let nz = Math.cos(a);
  if (nz < 0) {
    nx = -nx;
    nz = -nz;
  }
  return ((1 - cl((nx * LX + nz * LZ) / LZ)) * 0.36).toFixed(3);
}

// A soft footprint for each section of the curved sheet. Higher areas cast wider, lighter shadows farther from the contact line.
function makeLight(canvas: HTMLCanvasElement, w: number, h: number) {
  const c = canvas.getContext('2d');
  const scale = 0.8;
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const dot = document.createElement('canvas');
  dot.width = 64;
  dot.height = 64;
  const d = dot.getContext('2d');
  if (!c || !d) return () => {};
  const falloff = d.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (let i = 0; i <= 16; i++)
    falloff.addColorStop(i / 16, `rgba(23,28,36,${Math.exp(-5.5 * (i / 16) ** 2)})`);
  d.fillStyle = falloff;
  d.fillRect(0, 0, 64, 64);
  c.scale(scale, scale);
  const soft = (x: number, y: number, rx: number, ry: number, a: number) => {
    c.globalAlpha = cl(a);
    c.drawImage(dot, x - rx, y - ry, 2 * rx, 2 * ry);
  };
  return (pts: number[][], head: number[], offsets: number[], force: number) => {
    c.clearRect(0, 0, w + 1, h + 1);
    for (let i = 0; i < head.length; i++) {
      const p = pts[i];
      const q = pts[i + 1];
      const z = (p[1] + q[1]) * 0.5;
      if (z < 0.9) continue;
      const x = (p[0] + q[0]) * 0.5;
      const dy = (offsets[i] + offsets[i + 1]) * 0.5;
      const softness = 14 + z * 0.87;
      const weight = (force * (0.022 + 0.004 * Math.abs(Math.sin(head[i])))) / (1 + z / 33);
      const az = x + z * 0.34;
      const ay = dy + z * 0.11;
      for (let j = 0; j <= 18; j++) {
        const f = j / 18;
        const width = softness * (0.62 + f * 0.67);
        soft(
          az + z * 0.08 * f,
          ay + h * f,
          width,
          Math.max(h * 0.105, width),
          weight * (0.25 + 0.75 * Math.sin(Math.PI * f)),
        );
      }
      soft(az, h + ay * 0.78, softness * 1.25, 7 + z * 0.41, weight * 0.15);
    }
    // Feather the projected shadow before the sheet ends.
    c.globalCompositeOperation = 'destination-in';
    c.globalAlpha = 1;
    const fade = c.createLinearGradient(0, 0, 0, h);
    for (const [stop, alpha] of [
      [0, 0],
      [0.09, 0.7],
      [0.22, 1],
      [0.76, 1],
      [0.95, 0.55],
      [1, 0],
    ])
      fade.addColorStop(stop, `rgba(0,0,0,${alpha})`);
    c.fillStyle = fade;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
  };
}
// Where the loose edge sits for each step of the turn, so a drag can keep it under the pointer.
function edgeTable(t: Edge) {
  const M = t.M;
  const rows: number[][] = [];
  t.tot = M.w + M.L2 + M.L3;
  for (let i = 0; i <= 120; i++) {
    const g = i / 120;
    const { segs, info, dist } = shape(g, M);
    if (i && (info.end > 0 || info.wrap <= M.w)) break;
    const fe = at(segs, M.w);
    rows.push([g, Math.min(M.ox + ((fe[0] - M.ox) * PERSP) / (PERSP - fe[1]), M.w - 0.35 * dist)]);
  }
  t.rows = rows;
}
function edgeX(t: Edge, g: number) {
  const r = t.rows;
  const last = r[r.length - 1];
  if (g >= last[0]) return last[1] - 2 * (g - last[0]) * t.tot;
  const f = g * 120;
  const i = Math.min(r.length - 2, Math.floor(f));
  return lerp(r[i][1], r[i + 1][1], f - i);
}
function edgeG(t: Edge, x: number) {
  const r = t.rows;
  const last = r[r.length - 1];
  if (x <= last[1]) return last[0] + (last[1] - x) / (2 * t.tot);
  if (x >= r[0][1]) return 0;
  let lo = 0;
  let hi = r.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (r[m][1] > x) lo = m;
    else hi = m;
  }
  return lerp(r[lo][0], r[hi][0], (r[lo][1] - x) / (r[lo][1] - r[hi][1] || 1));
}

export type { Metrics };
export {
  cl,
  smooth,
  lerp,
  TAU,
  flipEase,
  softClose,
  DUR,
  TILT,
  shape,
  at,
  mid,
  dark,
  makeLight,
  edgeTable,
  edgeG,
  edgeX,
};
