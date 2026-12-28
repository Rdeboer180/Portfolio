import {
  cl, smooth, lerp, TAU, flipEase, softClose, DUR, TILT, shape, at, mid, dark, makeLight, edgeTable, edgeG, edgeX,
} from '../notebookGeometry';
import type { Metrics } from '../notebookGeometry';
import { reviewHref } from "../../utils/reviewRoutes";
/* The notebook's page turn, ported from the press-proof frame. The sheet is a
   belt over two rollers: the fold travelling across the page, and the wire at
   the spine. A turning page is cut into thin strips placed in 3D along that
   belt, shaded by the angle each strip faces, with a canvas for the soft
   shadow it throws on the page below. You can hover the edge to lift it, drag
   it (it stays under your hand), or flick it; letting go finishes the turn or
   lays the page back. Reduced motion skips the turn and swaps the page. */
import { issueDate, type Note } from '../../data/notes';

type Labels = Record<string, string>;
type Strip = HTMLElement & { _b?: boolean; _k?: string };
type Turn = {
  el: HTMLElement; M: Metrics; light: (pts: number[][], head: number[], off: number[], force: number) => void;
  back: boolean; g: number; strips: Strip[]; shades: HTMLElement[]; set: (g: number) => void;
  dir: number; target: number; origin: number; grab: boolean; held?: boolean; peek?: boolean; rows: number[][]; tot: number;
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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

  const article = (n: Note) => `<article><a href="${reviewHref(`/notes/${n.slug}/`)}"><small>${esc(labels[n.kind] || n.kind)} &nbsp; / &nbsp; ${esc(issueDate(n))} · ${esc(n.read)}</small><h2>${esc(n.title)}</h2><p>${esc(n.dek)}</p><span class="read">Read the note →</span></a></article>`;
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
