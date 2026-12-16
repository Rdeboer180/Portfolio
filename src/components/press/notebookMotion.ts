import { reviewHref } from "../../utils/reviewRoutes";
/* The notebook's page turn, ported from the press-proof frame. The sheet is a
   belt over two rollers: the fold travelling across the page, and the wire at
   the spine. A turning page is cut into thin strips placed in 3D along that
   belt, shaded by the angle each strip faces, with a canvas for the soft
   shadow it throws on the page below. You can hover the edge to lift it, drag
   it (it stays under your hand), or flick it; letting go finishes the turn or
   lays the page back. Reduced motion skips the turn and swaps the page. */
import type { Note } from '../../data/notes';

type Labels = Record<string, string>;
type Seg = { arc?: 1; cx?: number; cz?: number; r?: number; a0?: number; x?: number; z?: number; a?: number; len: number };
type Metrics = { w: number; N: number; sw: number; R2: number; Rm: number; R0: number; d: number; c2x: number; L2: number; L3: number; ox: number };
type Strip = HTMLElement & { _b?: boolean; _k?: string };
type Turn = {
  el: HTMLElement; M: Metrics; light: (pts: number[][], head: number[], off: number[], force: number) => void;
  back: boolean; g: number; strips: Strip[]; shades: HTMLElement[]; set: (g: number) => void;
  dir: number; target: number; origin: number; grab: boolean; held?: boolean; peek?: boolean; rows: number[][]; tot: number;
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cl = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const x = cl(v); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const PI = Math.PI; const TAU = PI * 2; const HALF = PI / 2;
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1; const bx = 3 * (x2 - x1) - cx; const ax = 1 - cx - bx;
  const cy = 3 * y1; const by = 3 * (y2 - y1) - cy; const ay = 1 - cy - by;
  return (x: number) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) { const f = ((ax * t + bx) * t + cx) * t - x; const d = (3 * ax * t + 2 * bx) * t + cx; if (Math.abs(d) < 1e-6) break; t -= f / d; }
    return ((ay * t + by) * t + cy) * t;
  };
}
// One turn: slow lift, quick carry, soft landing. Releases use the house soft close.
const flipEase = bezier(0.38, 0.03, 0.41, 1); const softClose = bezier(0.2, 0.8, 0, 1);
const DUR = 1040; const LX = -0.34; const LZ = 0.94; const PERSP = 1500; const TILT = -0.024;
const fmt = (n: number) => String(n).padStart(2, '0');

export function mountNotebook(root: HTMLElement, notes: Note[], labels: Labels): () => void {
  const ac = new AbortController();
  const on = <K extends keyof HTMLElementEventMap>(el: EventTarget, type: K | string, fn: (e: any) => void, opts?: AddEventListenerOptions) =>
    el.addEventListener(type, fn, { ...opts, signal: ac.signal });
  const $ = <E extends Element = HTMLElement>(s: string) => root.querySelector(s) as E;
  const select = $<HTMLSelectElement>('select'); const next = $<HTMLButtonElement>('#next'); const prev = $<HTMLButtonElement>('#prev');
  const leaf = $('#page'); const book = $('.book'); const stage = $('.stage'); const ringsEl = $('.rings');
  const tuck = $('.tuck'); const out = $('output'); const hand = $('.pageTools .hand');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const historyPos: Record<string, number> = {};
  let list = notes; let pos = 0;
  let frame = 0; let T: Turn | null = null;
  let drag: { dir: number; x0: number; g0: number; left: number; off: number; moved: boolean; lx: number; lt: number; v: number } | null = null;
  let pending: { x: number; y: number } | null = null; let suppress = false;

  const article = (n: Note) => `<article><a href="${reviewHref(`/notes/${n.slug}/`)}"><small>${esc(labels[n.kind] || n.kind)} &nbsp; / &nbsp; ${esc(n.date)} · ${esc(n.read)}</small><h2>${esc(n.title)}</h2><p>${esc(n.dek)}</p><span class="read">Read the note →</span></a></article>`;
  const sheet = (n: Note) => article(n).replace('</article>', `<span class="folio" aria-hidden="true">${fmt(notes.indexOf(n) + 1)}</span></article>`);
  function controls() {
    prev.disabled = pos === 0; next.disabled = pos === list.length - 1;
    stage.classList.toggle('first', prev.disabled); stage.classList.toggle('last', next.disabled);
    out.textContent = `${fmt(pos + 1)} / ${fmt(list.length)}`;
    hand.textContent = next.disabled ? 'Flip back ↜' : 'Turn the page ↝';
  }
  // The page on the pad is drawn here, not by React, so the prerender leaves it out of the static file.
  function renderPage() {
    leaf.innerHTML = sheet(list[pos]).replace('<article>', '<article data-runtime-only="notebook-page">') + (pos < list.length - 1 ? '<i class="peek" data-runtime-only="notebook-page"></i>' : '');
    controls();
  }

  function metrics(): Metrics {
    const w = leaf.clientWidth; const small = window.innerWidth <= 760; const left = book.getBoundingClientRect().left;
    const gap = Math.max(0, left - $('.intro').getBoundingClientRect().right);
    const room = small ? Math.min(21, left - 6) : Math.max(12, gap - 19); const ro = small ? 10 : 16;
    const R2 = Math.max(8, Math.min(28, room - ro * 0.5 - 31)); const Rm = Math.max(R2, Math.min(48, w * 0.07));
    const N = Math.max(24, Math.min(64, Math.round(w / 11)));
    return { w, N, sw: w / N, R2, Rm, R0: Rm * 1.9, d: 8, c2x: -ro * 0.5, L2: 30, L3: TAU * R2 * 0.7, ox: w * 0.42 };
  }
  // It leaves the binding flat, rolls up and back over the fold, crosses to the spine, wraps the wire and runs under the pad.
  function shape(g: number, M: Metrics) {
    const { w, R2, d, Rm, R0, c2x, L2, L3 } = M; const c2z = R2 - d; const segs: Seg[] = []; const dist = g * (w + L2 + L3);
    let info: { cx: number; R1: number; end: number; fold: number; wrap: number };
    if (dist < w + L2) {
      const xc = Math.max(0, w - dist); const m = smooth((dist - w) / L2);
      let R1 = lerp(R0, Rm, smooth((w - xc) / (w * 0.3))); R1 = lerp(R2, R1, smooth(xc / (w * 0.16)));
      const c1x = m ? c2x * m : xc; const c1z = m ? R2 - d * m : R1;
      if (xc > 0) segs.push({ x: 0, z: 0, a: 0, len: xc });
      const vx = c2x - c1x; const vz = c2z - c1z; const L = Math.hypot(vx, vz);
      if (L < 0.5) segs.push({ arc: 1, cx: c2x, cz: c2z, r: R2, a0: -HALF, len: R2 * TAU });
      else {
        const ux = vx / L; const uz = vz / L; const k = Math.max(-0.98, Math.min(0.98, (R1 - R2) / L));
        let px = uz; let pz = -ux; if (pz < 0) { px = -px; pz = -pz; }
        const s = Math.sqrt(1 - k * k); const nx = k * ux + s * px; const nz = k * uz + s * pz;
        let phi = Math.atan2(nz, nx); if (phi < -HALF) phi += TAU;
        segs.push({ arc: 1, cx: c1x, cz: c1z, r: R1, a0: -HALF, len: R1 * (phi + HALF) });
        const t1x = c1x + R1 * nx; const t1z = c1z + R1 * nz;
        segs.push({ x: t1x, z: t1z, a: phi + HALF, len: Math.hypot(c2x + R2 * nx - t1x, c2z + R2 * nz - t1z) });
        segs.push({ arc: 1, cx: c2x, cz: c2z, r: R2, a0: phi, len: R2 * (1.5 * PI - phi) });
      }
      info = { cx: c1x, R1, end: 0, fold: xc, wrap: segs.length > 1 ? segs.slice(0, -1).reduce((n, q) => n + q.len, 0) : 0 };
    } else {
      const e = cl((dist - w - L2) / L3); const b = -HALF + TAU * e;
      segs.push({ arc: 1, cx: c2x, cz: c2z, r: R2, a0: b, len: R2 * (1.5 * PI - b) });
      info = { cx: c2x, R1: R2, end: e, fold: 0, wrap: 0 };
    }
    segs.push({ x: c2x, z: c2z - R2, a: 0, len: 1e6 });
    return { segs, info, dist };
  }
  function at(segs: Seg[], s: number): number[] {
    for (const q of segs) {
      if (s <= q.len) {
        if (q.arc) { const a = q.a0! + s / q.r!; return [q.cx! + q.r! * Math.cos(a), q.cz! + q.r! * Math.sin(a)]; }
        return [q.x! + s * Math.cos(q.a!), q.z! + s * Math.sin(q.a!)];
      }
      s -= q.len;
    }
    return [0, 0];
  }
  const mid = (a: number, b: number) => a + ((((b - a + PI) % TAU) + TAU) % TAU - PI) / 2;
  function dark(a: number) { let nx = -Math.sin(a); let nz = Math.cos(a); if (nz < 0) { nx = -nx; nz = -nz; } return ((1 - cl((nx * LX + nz * LZ) / LZ)) * 0.36).toFixed(3); }

  // A soft footprint for each section of the curved sheet. Higher areas cast wider, lighter shadows farther from the contact line.
  function makeLight(canvas: HTMLCanvasElement, w: number, h: number) {
    const c = canvas.getContext('2d'); const scale = 0.8;
    canvas.width = Math.ceil(w * scale); canvas.height = Math.ceil(h * scale);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    const dot = document.createElement('canvas'); dot.width = 64; dot.height = 64;
    const d = dot.getContext('2d');
    if (!c || !d) return () => {};
    const falloff = d.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (let i = 0; i <= 16; i++) falloff.addColorStop(i / 16, `rgba(23,28,36,${Math.exp(-5.5 * (i / 16) ** 2)})`);
    d.fillStyle = falloff; d.fillRect(0, 0, 64, 64);
    c.scale(scale, scale);
    const soft = (x: number, y: number, rx: number, ry: number, a: number) => { c.globalAlpha = cl(a); c.drawImage(dot, x - rx, y - ry, 2 * rx, 2 * ry); };
    return (pts: number[][], head: number[], offsets: number[], force: number) => {
      c.clearRect(0, 0, w + 1, h + 1);
      for (let i = 0; i < head.length; i++) {
        const p = pts[i]; const q = pts[i + 1]; const z = (p[1] + q[1]) * 0.5;
        if (z < 0.9) continue;
        const x = (p[0] + q[0]) * 0.5; const dy = (offsets[i] + offsets[i + 1]) * 0.5;
        const softness = 14 + z * 0.87; const weight = (force * (0.022 + 0.004 * Math.abs(Math.sin(head[i])))) / (1 + z / 33);
        const az = x + z * 0.34; const ay = dy + z * 0.11;
        for (let j = 0; j <= 18; j++) {
          const f = j / 18; const width = softness * (0.62 + f * 0.67);
          soft(az + z * 0.08 * f, ay + h * f, width, Math.max(h * 0.105, width), weight * (0.25 + 0.75 * Math.sin(Math.PI * f)));
        }
        soft(az, h + ay * 0.78, softness * 1.25, 7 + z * 0.41, weight * 0.15);
      }
      // Feather the projected shadow before the sheet ends.
      c.globalCompositeOperation = 'destination-in'; c.globalAlpha = 1;
      const fade = c.createLinearGradient(0, 0, 0, h);
      for (const [stop, alpha] of [[0, 0], [0.09, 0.7], [0.22, 1], [0.76, 1], [0.95, 0.55], [1, 0]]) fade.addColorStop(stop, `rgba(0,0,0,${alpha})`);
      c.fillStyle = fade; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
    };
  }
  function paint(t: Turn, gIn: number) {
    const g = cl(gIn); t.g = g;
    const M = t.M; const N = M.N; const { segs, info, dist } = shape(g, M); const pts: number[][] = []; const head: number[] = [];
    for (let i = 0; i <= N; i++) pts.push(at(segs, i * M.sw));
    for (let i = 0; i < N; i++) head.push(Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]));
    const feed = smooth((g - 0.39) / 0.27) * (1 - smooth((g - 0.8) / 0.2));
    const offsets = pts.map(([x], i) => {
      const s = i * M.sw; const threading = smooth((s - info.wrap + 22) / 86);
      return feed * threading * (M.w < 460 ? 14 : 20) * (1 - 0.85 * smooth(x / (M.w * 0.62)));
    });
    const align = smooth((g - 0.94) / 0.06);
    for (let i = 0; i < N; i++) {
      const st = t.strips[i]; const p = pts[i]; const q = pts[i + 1]; const a = head[i];
      st.classList.toggle('ridge', Math.abs(Math.cos(a)) < 0.36); st.classList.toggle('beneath', p[1] < -1 && q[1] < -1);
      const back = Math.cos(a) < 0; if (back !== st._b) { st._b = back; st.classList.toggle('back', back); }
      // Keep the whole sheet in the depth buffer as it slips below the stack.
      const s = i * M.sw;
      const shear = TILT * smooth((s - info.fold) / 140) * smooth((info.wrap - s) / 140);
      const nx = TILT * smooth((s + M.sw - info.fold) / 140) * smooth((info.wrap - s - M.sw) / 140);
      const y0 = offsets[i] + shear * p[0]; const y1 = offsets[i + 1] + nx * q[0];
      st.style.transform = `matrix3d(${[(q[0] - p[0]) / M.sw, (y1 - y0) / M.sw, (q[1] - p[1]) / M.sw, 0, -shear, 1, 0, 0, 0, 0, 1, 0, p[0] - align * M.c2x, y0, p[1] + 0.4, 1].join(',')})`;
      const k = `${dark(i ? mid(head[i - 1], a) : a)}),rgb(var(--shade)/${dark(i < N - 1 ? mid(a, head[i + 1]) : a)}`;
      if (k !== st._k) { st._k = k; t.shades[i].style.background = `linear-gradient(90deg,rgb(var(--shade)/${k}))`; }
    }
    // Page contact, the free edge's penumbra and the pad lifting off the desk.
    t.light(pts, head, offsets, smooth(dist / 60) * (1 - smooth(info.end)));
    const height = smooth(g / 0.56) * (1 - smooth((g - 0.68) / 0.32)); const mobile = M.w < 460;
    const tilt = height * (mobile ? 0.62 : 1);
    const prop = (n: string, value: number, unit = '') => book.style.setProperty(n, value.toFixed(3) + unit);
    prop('--roll', -1 + tilt * 1.8, 'deg'); prop('--bank', tilt * 6.6, 'deg'); prop('--pitch', -tilt * 3.8, 'deg'); prop('--rise', -tilt * 8, 'px');
    prop('--reach', 16 + 9 * tilt, 'px'); prop('--drop', -2 - 14 * tilt, 'px'); prop('--soften', 22 + 10 * tilt, 'px'); prop('--density', 0.12 + 0.045 * tilt);
    ringsEl.style.setProperty('--glint', `${28 + 22 * height}%`);
  }
  // Where the loose edge sits for each step of the turn, so a drag can keep it under the pointer.
  function edgeTable(t: Turn) {
    const M = t.M; const rows: number[][] = []; t.tot = M.w + M.L2 + M.L3;
    for (let i = 0; i <= 120; i++) {
      const g = i / 120; const { segs, info, dist } = shape(g, M);
      if (i && (info.end > 0 || info.wrap <= M.w)) break;
      const fe = at(segs, M.w); rows.push([g, Math.min(M.ox + ((fe[0] - M.ox) * PERSP) / (PERSP - fe[1]), M.w - 0.35 * dist)]);
    }
    t.rows = rows;
  }
  function edgeX(t: Turn, g: number) {
    const r = t.rows; const last = r[r.length - 1]; if (g >= last[0]) return last[1] - 2 * (g - last[0]) * t.tot;
    const f = g * 120; const i = Math.min(r.length - 2, Math.floor(f)); return lerp(r[i][1], r[i + 1][1], f - i);
  }
  function edgeG(t: Turn, x: number) {
    const r = t.rows; const last = r[r.length - 1]; if (x <= last[1]) return last[0] + (last[1] - x) / (2 * t.tot); if (x >= r[0][1]) return 0;
    let lo = 0; let hi = r.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r[m][1] > x) lo = m; else hi = m; }
    return lerp(r[lo][0], r[hi][0], (r[lo][1] - x) / (r[lo][1] - r[hi][1] || 1));
  }
  function makeTurn(from: Note, to: Note, back: boolean): Turn {
    const moving = back ? to : from; const under = back ? from : to; const M = metrics(); const art = article(moving);
    leaf.innerHTML = sheet(under);
    const el = document.createElement('div'); el.className = 'turning'; el.inert = true; el.style.setProperty('--w', `${M.w}px`);
    let html = '<canvas class="light" aria-hidden="true"></canvas>';
    for (let i = 0; i < M.N; i++) {
      const last = i === M.N - 1;
      html += `<div class="st${last ? ' last' : ''}" style="--sx:${(-i * M.sw).toFixed(2)}px;width:${(M.sw + (last ? 0 : 1.5)).toFixed(2)}px"><div class="f">${art}</div><div class="b">${art}</div><i class="sh"></i>${last ? `<span class="folio">${fmt(notes.indexOf(moving) + 1)}</span>` : ''}</div>`;
    }
    el.innerHTML = html; stage.append(el);
    const t = {
      el, M, light: makeLight(el.firstChild as HTMLCanvasElement, M.w, leaf.clientHeight), back, g: 0,
      strips: Array.from(el.querySelectorAll<Strip>('.st')), shades: Array.from(el.querySelectorAll<HTMLElement>('.sh')),
      set(g: number) { paint(t, g); }, dir: 1, target: 0, origin: 0, grab: false, rows: [], tot: 0,
    } as Turn;
    edgeTable(t); return t;
  }
  function finish() {
    cancelAnimationFrame(frame); if (T) { T.el.remove(); T = null; }
    drag = null; pending = null; stage.classList.remove('dragging'); tuck.style.opacity = '0';
    ringsEl.style.removeProperty('--glint');
    ['--roll', '--bank', '--pitch', '--rise', '--reach', '--drop', '--soften', '--density'].forEach((n) => book.style.removeProperty(n));
  }
  function play(from: Note, to: Note, back: boolean, origin?: number) {
    const t = makeTurn(from, to, back); T = t; t.dir = back ? -1 : 1; t.target = pos; t.origin = origin ?? pos; t.grab = origin != null;
    const g = (p: number) => (back ? 1 - flipEase(p) : flipEase(p));
    t.set(g(0));
    const t0 = performance.now();
    const run = (now: number) => { const f = cl((now - t0) / DUR); if (f < 1) { t.set(g(f)); frame = requestAnimationFrame(run); } else { finish(); renderPage(); } };
    frame = requestAnimationFrame(run);
  }
  function update(iIn: number, animate = true) {
    const old = list[pos]; const back = iIn < pos; const i = Math.max(0, Math.min(list.length - 1, iIn)); if (i === pos && animate) return;
    const was = pos; finish(); pos = i; historyPos[select.value] = i; renderPage();
    if (animate && !reduce && old !== list[i]) play(old, list[i], back, was);
  }
  function choose(k: string, animate = true) {
    const old = list[pos]; finish(); select.value = k; list = notes.filter((n) => k === 'all' || n.kind === k);
    root.querySelectorAll<HTMLElement>('.topics button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === k)));
    pos = historyPos[k] || 0; renderPage();
    if (animate && !reduce && old !== list[pos]) play(old, list[pos], notes.indexOf(old) > notes.indexOf(list[pos]));
  }
  function fit() {
    finish(); renderPage();
    leaf.style.height = ''; leaf.style.minHeight = '';
    const probe = document.createElement('div'); probe.style.cssText = 'position:absolute;inset:0 0 auto;visibility:hidden;pointer-events:none';
    probe.innerHTML = notes.map(sheet).join(''); leaf.append(probe);
    const height = Math.max(...Array.from(probe.children, (n) => (n as HTMLElement).offsetHeight)); probe.remove();
    leaf.style.height = `${height}px`; leaf.style.minHeight = `${height}px`;
  }

  // Holding the page: hover lifts the edge, a drag carries it, letting go finishes or lays it back.
  function hold(dir: number) {
    const i = pos + dir; if (reduce || i < 0 || i >= list.length) return false;
    if (T) { finish(); renderPage(); }
    const t = makeTurn(list[pos], list[i], dir < 0); T = t; t.dir = dir; t.target = i; t.origin = pos; t.grab = true; t.held = true; t.set(dir < 0 ? 1 : 0);
    return true;
  }
  function glide(to: number, ms: number, ease: (n: number) => number, done?: () => void) {
    cancelAnimationFrame(frame); const t = T; if (!t) return; const g0 = t.g; const t0 = performance.now();
    const run = (now: number) => { if (T !== t) return; const f = cl((now - t0) / ms); t.set(lerp(g0, to, ease(f))); if (f < 1) frame = requestAnimationFrame(run); else if (done) done(); };
    frame = requestAnimationFrame(run);
  }
  function settle(commit: boolean) {
    const t = T; if (!t || !t.held) return; t.held = false; drag = null; stage.classList.remove('dragging');
    const end = (t.dir > 0) === commit ? 1 : 0;
    pos = commit ? t.target : t.origin; historyPos[select.value] = pos; controls();
    glide(end, Math.max(200, DUR * 0.85 * Math.abs(end - t.g)), softClose, () => { finish(); renderPage(); });
  }
  function startDrag(e: PointerEvent, dir: number, el: Element) {
    // A page already in the air can be caught and carried on from where it is.
    if (T && !T.held && T.grab) T.held = true;
    else if (!(T && T.held && T.dir === dir) && !hold(dir)) return false;
    const t = T!; cancelAnimationFrame(frame); t.peek = false;
    const left = leaf.getBoundingClientRect().left;
    drag = { dir: t.dir, x0: e.clientX, g0: t.g, left, off: edgeX(t, t.g) - (e.clientX - left), moved: false, lx: e.clientX, lt: e.timeStamp, v: 0 };
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* capture is a nicety */ }
    stage.classList.add('dragging'); return true;
  }
  root.querySelectorAll<HTMLElement>('.grab').forEach((z) => {
    const dir = z.classList.contains('next') ? 1 : -1;
    on(z, 'pointerenter', (e: PointerEvent) => { if (dir < 0 || e.pointerType !== 'mouse' || drag || T || !hold(dir)) return; T!.peek = true; glide(dir > 0 ? 0.05 : 0.955, 260, softClose); });
    on(z, 'pointerleave', () => { if (T && T.peek && !drag) { const t = T; glide(t.dir > 0 ? 0 : 1, 240, softClose, () => { finish(); renderPage(); }); } });
    on(z, 'click', (e: PointerEvent) => { if (reduce || (dir < 0 && (e.detail === 0 || e.pointerType !== 'mouse'))) update(pos + dir); });
  });
  on(stage, 'pointerdown', (e: PointerEvent) => {
    if (reduce || drag || e.button) return;
    if (e.pointerType === 'mouse') { const z = (e.target as Element).closest('.grab'); if (z) { e.preventDefault(); startDrag(e, z.classList.contains('next') ? 1 : -1, z); } }
    else pending = { x: e.clientX, y: e.clientY };
  });
  on(stage, 'pointermove', (e: PointerEvent) => {
    if (pending && !drag) {
      const dx = e.clientX - pending.x; const dy = e.clientY - pending.y;
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { pending = null; startDrag(e, dx < 0 ? 1 : -1, stage); }
      return;
    }
    if (!drag || !T) return;
    const dx = e.clientX - drag.x0; const dt = Math.max(1, e.timeStamp - drag.lt);
    if (Math.abs(dx) > 4) drag.moved = true;
    drag.v = lerp(drag.v, (e.clientX - drag.lx) / dt, 0.5); drag.lx = e.clientX; drag.lt = e.timeStamp;
    const px = e.clientX - drag.left;
    // Forward: the loose edge stays under the pointer. Back: paper comes out of the pad as far as you pull, and its edge never passes your hand.
    T.set(drag.dir > 0 ? edgeG(T, px + drag.off) : Math.max(drag.g0 - dx / T.tot, edgeG(T, px)));
  });
  const drop = (e: PointerEvent) => {
    pending = null; if (!drag || !T) return;
    const { dir, moved, v } = drag; const g = T.g;
    if (moved) { suppress = true; window.setTimeout(() => { suppress = false; }, 60); }
    settle(!moved ? e.type === 'pointerup' : dir > 0 ? (g > 0.3 || v < -0.4) && v < 0.3 : (g < 0.7 || v > 0.4) && v > -0.3);
  };
  on(stage, 'pointerup', drop); on(stage, 'pointercancel', drop);
  // On the window, so a drag that ends over a note's link never reaches the site's link handler.
  on(window, 'click', (e: MouseEvent) => { if (suppress && stage.contains(e.target as Node)) { e.preventDefault(); e.stopPropagation(); suppress = false; } }, { capture: true });

  let fitT = 0;
  on(window, 'resize', () => { window.clearTimeout(fitT); fitT = window.setTimeout(fit, 80); });
  if (document.fonts) document.fonts.ready.then(() => { if (!ac.signal.aborted) fit(); });
  root.querySelectorAll<HTMLButtonElement>('.topics button').forEach((b) => on(b, 'click', () => choose(b.dataset.key || 'all')));
  on(select, 'change', () => choose(select.value));
  on(next, 'click', () => update(pos + 1)); on(prev, 'click', () => update(pos - 1));
  on(root, 'keydown', (e: KeyboardEvent) => {
    if ((e.target as Element).matches('select,input') || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); update(pos + (e.key === 'ArrowRight' ? 1 : -1)); }
  });
  choose('all', false); fit();

  return () => {
    ac.abort(); window.clearTimeout(fitT); finish();
    leaf.innerHTML = ''; leaf.style.height = ''; leaf.style.minHeight = '';
  };
}
