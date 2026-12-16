// The foil pack's motion, ported from the press-proof frame's own script so the
// tear, the peel and the deal stay exactly as pitched. One clock, `live.o`,
// runs the whole open: below 0 the pack is sealed and follows the pointer;
// 0 → 2.17 it tears (or peels, every other open) and the three cards rise;
// past 2.17 the cards are dealt and one sits in front. A drag scrubs the same
// clock, so pulling the pack down is the open, slowed to your hand.
import { PACK_STUDIES } from './pressData';

const cl = (x: number) => Math.max(0, Math.min(1, x));
const curve = (t: number, a: number, b: number) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const OPEN = 2.17;
const END = 2.52;

/** Mounts the pack inside `root` (the .newPack wrapper). Returns the teardown. */
export function mountPack(root: HTMLElement): () => void {
  const q = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const pack = q('#pack');
  const room = q('#room');
  const holo = q('#holo');
  const glare = q('#glare');
  const spark = q('#spark');
  const label = q('#openLabel');
  const stage = q('#stage');
  const deck = q('#cards');
  const caption = q('.caption');
  const captionText = caption.querySelector('em')!;
  const studyRow = q('#cardStudies');
  const opener = q<HTMLButtonElement>('#openBtn');
  const leftFold = q('#leftFold');
  const rightFold = q('#rightFold');
  const lip = q('#lip');
  const ripLight = q('.ripLight');
  const cards = Array.from(root.querySelectorAll<HTMLElement>('.dcard'));
  const scans = Array.from(root.querySelectorAll<HTMLElement>('.scan'));
  // The bench (tablets and phones): the frame's label, its reseal, the card tabs, the study row.
  const bench = root.querySelector<HTMLElement>('#packBench');
  const benchDim = root.querySelector<HTMLElement>('#benchDim');
  const reseal = root.querySelector<HTMLButtonElement>('#resealBtn');
  const benchStudies = root.querySelector<HTMLElement>('#benchStudies');
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('.benchTabs [role=tab]'));
  const narrow = window.matchMedia('(max-width: 1000px)');
  /** Which card a fresh open puts in front: the middle one on the desk, the first tab on the bench. */
  const firstCard = () => (narrow.matches ? 0 : 1);
  let active = firstCard();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const off = new AbortController();
  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | Window, type: K, fn: (e: HTMLElementEventMap[K]) => void) =>
    el.addEventListener(type, fn as EventListener, { signal: off.signal });

  const live = { o: -1, g: 0.14, rx: 0, ry: 0 };
  let raf = 0;
  let peel = false;
  let busy = false;
  let drag: { id: number; y: number; start: number; active: boolean } | null = null;
  let suppress = false;
  let suppressTimer = 0;
  let refocus: HTMLElement | null = null;

  // The press marks printed on the foil: registration squares, the colour bar,
  // the "16 years" box. Drawn from the tokens, so the pack prints in the system's inks.
  const ink = getComputedStyle(pack);
  const [paper, inkC, steel, grey, orange, deep, mist] = ['paper', 'ink', 'steel', 'steel-light', 'signal-orange', 'orange-deep', 'mist']
    .map((n) => ink.getPropertyValue('--rd-' + n).trim());
  const marks = `<svg xmlns="http://www.w3.org/2000/svg" width="442" height="663" viewBox="0 0 442 663">
<defs><linearGradient id="foil" x2=".14" y2="1"><stop stop-color="${mist}"/><stop offset=".54" stop-color="${mist}"/><stop offset="1" stop-color="${mist}"/></linearGradient></defs>
<g transform="translate(75 71) rotate(2)"><rect x="-1" y="-1" width="31" height="10" fill="${mist}"/>${[inkC, steel, orange].map((c, i) => `<rect width="7" height="7" x="${i * 10}" fill="${c}"/>`).join('')}</g>
<g transform="translate(205 176) rotate(2.1)">${[grey, steel, inkC, deep, orange].map((c, i) => `<rect width="35.4" height="9.5" x="${i * 35}" fill="${c}"/>`).join('')}</g>
<g transform="translate(98 223) rotate(2)" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900">
<rect x="-29" y="-38" width="58" height="76" fill="${paper}"/>
<path d="M-28 -25v-12h12m32 0h12v12m0 50v12h-12m-32 0h-12v-12" fill="none" stroke="${inkC}" stroke-width="2"/>
<text x="-2" y="6" font-size="47" letter-spacing="-3" stroke="${orange}" stroke-width="2" fill="${orange}">16</text>
<g font-size="10.6" fill="${inkC}" stroke="${inkC}" stroke-width=".3"><text y="19">YEARS IN</text><text y="31">DESIGN</text></g></g>
<g transform="translate(279 563) rotate(2.25)"><rect width="88" height="18" fill="url(#foil)"/><path d="M6 9H83" stroke="${steel}" stroke-width="1" stroke-dasharray="1 3"/></g></svg>`;
  pack.style.setProperty('--press-marks', `url("data:image/svg+xml,${encodeURIComponent(marks)}")`);

  // The tear strip: 24 ribs of the pack's own art along the seal, each its own slice.
  const ribs: HTMLElement[] = [];
  for (let i = 0; i < 24; i += 1) {
    const x = 51 + 15.12 * i;
    const y = 52 + (17 * i) / 24;
    const el = document.createElement('i');
    el.className = 'rib';
    el.dataset.runtimeOnly = 'pack-rib'; // made here, not by React: the prerender leaves it out
    el.style.left = `${x}px`;
    el.style.backgroundPosition = `${-x}px -20px`;
    el.style.clipPath = `polygon(${i ? `0 ${15 + (20 * i) / 24}px` : '4px 15px'},100% ${15 + (20 * (i + 1)) / 24}px,100% ${y + 1.6}px,0 ${y + 0.8}px)`;
    pack.append(el);
    ribs.push(el);
  }

  // Under the front card, the two studies it leads to.
  const captionHome = studyRow.parentElement!;
  function showStudies(open: boolean, index: number) {
    studyRow.hidden = !open;
    if (!open) return;
    // On the bench the links sit in their own row under the tabs, not on the card.
    const home = narrow.matches && benchStudies ? benchStudies : cards[index].querySelector('.studySlot')!;
    if (studyRow.parentElement !== home) home.append(studyRow);
    if (studyRow.dataset.index === String(index)) return;
    studyRow.dataset.index = String(index);
    studyRow.replaceChildren(...PACK_STUDIES[index].map(([name, slug]) => {
      const a = document.createElement('a');
      const arrow = document.createElement('span');
      a.href = `/work/${slug}/`;
      a.textContent = name;
      arrow.textContent = '↗';
      arrow.setAttribute('aria-hidden', 'true');
      a.append(arrow);
      a.setAttribute('aria-label', `${name} case study`);
      return a;
    }));
  }

  function draw(o: number, g: number, rx: number, ry: number) {
    const t = reduce ? (o < 0 ? 0 : 3) : Math.max(0, o);
    const moving = t > 0 && t < OPEN;
    const open = t >= OPEN;
    const slip = curve(t, peel ? 0.87 : 0.54, 1.76);
    const tension = Math.sin(Math.PI * curve(t, 0, 0.68));
    const wiggle = curve(t, 0.52, 0.62) * (1 - curve(t, 0.62, 0.89));
    const lift = curve(t, peel ? 0.82 : 0.59, 1.45);
    const settle = curve(t, 1.45, 2.12);
    const dip = 12 * tension - 4 * wiggle;
    const fall = peel ? slip * slip * 813 : slip * (0.38 + 0.62 * slip) * 800;
    const lean = (peel ? -1 : 1) * (1.9 * tension - 1.45 * wiggle + slip * 6);
    const atRest = t === 0;
    pack.classList.toggle('holographic', peel);
    ripLight.style.opacity = String(peel ? Math.sin(Math.PI * curve(t, 0.24, 1.18)) * 0.96 : 0);
    stage.classList.toggle('moving', moving);
    stage.classList.toggle('unwrapped', open);
    pack.classList.toggle('peeling', peel && t > 0);
    pack.classList.toggle('tearing', !peel && t > 0);
    const tilt = reduce ? 0 : 1 - curve(t, 0, 0.2);
    pack.style.transform = `translate3d(${(peel ? -1 : 1) * (fall * 0.045 + 5 * tension)}px,${dip + fall}px,0) rotateX(${rx * tilt}deg) rotateY(${ry * tilt}deg) rotate(${lean}deg)`;
    pack.style.visibility = t >= 1.76 ? 'hidden' : 'visible';
    pack.style.display = t >= 1.76 ? 'none' : 'block';
    pack.style.pointerEvents = atRest || drag ? 'auto' : 'none';
    pack.tabIndex = atRest ? 0 : -1;
    if (peel) {
      const left = curve(t, 0.09, 0.84);
      const right = curve(t, 0.2, 0.97);
      leftFold.style.transform = `rotate3d(-164,-388,0,${left * 133 + wiggle * 4}deg)`;
      rightFold.style.transform = `rotate3d(196,-368,0,${-right * 142 - 3 * wiggle}deg)`;
      pack.style.setProperty('--bend', String(0.82 * left));
    } else {
      const tear = curve(t, 0.09, 0.64);
      const away = cl((t - 0.63) / 0.48);
      let x = 0;
      let y = 0;
      for (let i = 23; i >= 0; i -= 1) {
        const bend = cl((tear - i / 24) * 3.6);
        const angle = (0.15 + 0.17 * Math.sin((i / 23) * Math.PI + tear * 1.9)) * bend - away * 0.42;
        x += 15.12 * (1 - Math.cos(angle));
        y -= 15.12 * Math.sin(angle);
        ribs[i].style.display = away === 1 ? 'none' : '';
        ribs[i].style.transform = `translate(${x + away * 56}px,${y - away * 184 - fall * away}px) rotate(${angle}rad)`;
        ribs[i].style.setProperty('--sheen', String(0.7 * bend * (1 - away)));
      }
      lip.style.transform = `scaleX(${tear})`;
      lip.style.transformOrigin = 'left';
    }
    const sheen = reduce ? 0.14 : g + (0.94 - g) * curve(t, 0.05, 0.82);
    glare.style.backgroundPosition = `${120 - sheen * 140}% 50%`;
    holo.style.backgroundPosition = `${20 + sheen * 60}% ${30 + sheen * 40}%`;
    spark.style.setProperty('--sx', `${18 + sheen * 66}%`);
    spark.style.setProperty('--sy', `${12 + sheen * 56}%`);
    room.style.opacity = String(0.12 * settle);
    caption.style.opacity = String(1 - curve(t, 0, 0.18) + curve(t, OPEN, 2.42));
    deck.classList.toggle('ready', open);
    deck.inert = !open;
    cards.forEach((c, i) => {
      const k = ((i - active + 4) % 3) - 1;
      const spread = curve(t, 1.45 + (k === 1 ? 0.075 : 0), 2.1 + (k === 1 ? 0.07 : 0));
      const shift = curve(t, 1.45, 2.12);
      const scan = cl((t - 1.66 - i * 0.075) / 0.72);
      // The desk fans the deal wide; the bench stacks it, the two behind peeking out either side.
      const fan = narrow.matches;
      const x = 3 * (1 - lift) + 12 * settle + k * 16 * Math.sin(Math.PI * lift) + (fan ? (k === -1 ? -96 : k === 1 ? 72 : -12) : (k === -1 ? -133 : k === 1 ? 119 : -6)) * spread;
      const y = 32 + dip - 103 * lift + 70 * settle - 10 * Math.sin(Math.PI * lift) * i + (fan ? (k ? 52 : 32) : (k === -1 ? 14 : k === 1 ? 43 : 32)) * spread;
      c.dataset.side = String(k);
      c.tabIndex = open ? 0 : -1;
      c.setAttribute('role', k ? 'button' : 'group');
      c.style.zIndex = k === 0 ? '3' : '2';
      c.setAttribute('aria-label', `${c.querySelector('strong')!.textContent} · ${c.querySelector('p')!.textContent}${k === 0 ? ' · Related case studies' : ' · Bring to front'}`);
      c.style.opacity = '1';
      const turn = fan ? (k === -1 ? -7 : k === 1 ? 7 : [-1, 0.8, -0.6][i]) : (k === -1 ? -9 : k === 1 ? 11.5 : [-2.4, 1.6, -1.3][i]);
      c.style.transform = `translate(${x}px,${y}px) rotate(${2.9 * (1 - lift) - 1.85 * (lift - shift) + turn * spread}deg)${fan ? ` scale(${k ? 1 - 0.1 * spread : 1})` : ''}`;
      scans[i].style.opacity = String(reduce ? 0 : Math.sin(scan * Math.PI) * 0.68);
      scans[i].style.backgroundPosition = `0 ${100 - scan * 100}%`;
    });
    // The pack's own control, beside it, names what a click does next.
    if (opener.getAttribute('aria-expanded') !== String(open)) {
      label.textContent = open ? 'Reseal the pack' : 'Open the pack';
      opener.setAttribute('aria-expanded', String(open));
    }
    showStudies(open, active);
    // The bench: the row under the frame swaps the opener for the tabs, the label names the card.
    if (bench) {
      bench.classList.toggle('isOpen', open);
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === active));
        tab.tabIndex = i === active ? 0 : -1;
      });
      if (benchDim) benchDim.textContent = open ? `card 0${active + 1} of 3 ·` : 'pack · 3 cards inside';
      if (reseal) reseal.hidden = !open;
    }
    captionText.textContent = open ? 'Bring a card forward' : 'Three sides of my work';
  }
  const render = () => draw(live.o, live.g, live.rx, live.ry);

  function play(back = false, resume = false) {
    cancelAnimationFrame(raf);
    busy = true;
    const start = performance.now();
    const initial = resume ? Math.max(0, live.o) : back ? END : 0;
    const step = (now: number) => {
      live.o = back ? initial - (now - start) / 610 : initial + (now - start) / 1000;
      if (back ? live.o <= 0 : live.o >= END) {
        if (back && initial > 2) peel = !peel;
        live.o = back ? -1 : 3;
        live.rx = 0;
        live.ry = 0;
        busy = false;
        render();
        settleFocus();
        return;
      }
      render();
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  // A control that hides itself (the opener once open, the reseal once sealed) hands focus on.
  function settleFocus() {
    if (!refocus) return;
    const to = live.o >= OPEN ? tabs[active] : opener;
    refocus = null;
    if (to && to.offsetParent) to.focus({ preventScroll: true });
  }
  function toggle() {
    if (busy || drag) return;
    deck.classList.remove('switching');
    const back = live.o >= OPEN;
    if (!back) active = firstCard();
    if (document.activeElement === pack) opener.focus({ preventScroll: true });
    refocus = narrow.matches && (document.activeElement === opener || document.activeElement === reseal) ? opener : null;
    if (reduce) {
      if (back) peel = !peel;
      live.o = back ? -1 : 3;
      render();
      settleFocus();
    } else play(back);
  }
  function focusCard(i: number) {
    if (live.o < OPEN || busy || i === active) return;
    deck.classList.add('switching');
    active = i;
    render();
  }

  cards.forEach((el, i) => {
    on(el, 'click', (e) => { if (!(e.target as Element).closest('a')) focusCard(i); });
    on(el, 'keydown', (e) => {
      if ((e.target as Element).closest('a')) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); focusCard(i); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const j = (active + (e.key === 'ArrowRight' ? 1 : 2)) % 3;
        focusCard(j);
        cards[j].focus({ preventScroll: true });
      }
    });
  });
  on(pack, 'pointerdown', (e) => {
    if (reduce || busy || e.button !== 0 || live.o >= 0) return;
    pack.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, y: e.clientY, start: performance.now(), active: false };
  });
  on(pack, 'pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dy = ((e.clientY - drag.y) * 720) / stage.getBoundingClientRect().height;
    if (!drag.active && dy < 6) return;
    if (!drag.active) { active = firstCard(); deck.classList.remove('switching'); }
    drag.active = true;
    live.o = cl(dy / 290) * 1.68;
    render();
  });
  const release = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    const used = drag.active;
    const elapsed = performance.now() - drag.start;
    drag = null;
    if (!used) return;
    suppress = true;
    window.clearTimeout(suppressTimer);
    suppressTimer = window.setTimeout(() => { suppress = false; }, 280);
    // a short flick, or a cancel, lays the pack back down
    play(e.type === 'pointercancel' || (live.o < 0.32 && elapsed > 220), true);
  };
  on(pack, 'pointerup', release);
  on(pack, 'pointercancel', release);
  on(pack, 'lostpointercapture', release);
  on(opener, 'click', toggle);
  if (reseal) on(reseal, 'click', () => { if (live.o >= OPEN) toggle(); });
  tabs.forEach((tab, i) => {
    on(tab, 'click', () => focusCard(i));
    on(tab, 'keydown', (e) => {
      const j = e.key === 'ArrowRight' ? (active + 1) % 3 : e.key === 'ArrowLeft' ? (active + 2) % 3
        : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : -1;
      if (j < 0) return;
      e.preventDefault();
      focusCard(j);
      tabs[active].focus({ preventScroll: true });
    });
  });
  // Crossing 1000px moves the study links between the card and the bench, and re-deals the stack.
  narrow.addEventListener('change', () => render(), { signal: off.signal });
  on(pack, 'click', () => { if (!suppress) toggle(); });
  on(pack, 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  on(stage, 'pointermove', (e) => {
    if (drag) return;
    const box = stage.getBoundingClientRect();
    if (live.o >= 0) {
      if (!reduce) deck.style.setProperty('--shine', `${100 * (1 - (e.clientX - box.left) / box.width)}%`);
      return;
    }
    const r = pack.getBoundingClientRect();
    const x = cl((e.clientX - r.left) / r.width);
    const y = cl((e.clientY - r.top) / r.height);
    live.g = x * 0.7 + y * 0.3;
    live.ry = (x - 0.5) * 14;
    live.rx = (0.5 - y) * 10;
    render();
  });
  on(stage, 'pointerleave', () => {
    if (live.o >= 0) return;
    live.g = 0.14;
    live.rx = 0;
    live.ry = 0;
    render();
  });

  render();

  return () => {
    off.abort();
    cancelAnimationFrame(raf);
    window.clearTimeout(suppressTimer);
    ribs.forEach((r) => r.remove());
    studyRow.hidden = true;
    delete studyRow.dataset.index;
    studyRow.replaceChildren();
    captionHome.append(studyRow);
    opener.setAttribute('aria-expanded', 'false');
    label.textContent = 'Open the pack';
    bench?.classList.remove('isOpen');
    if (benchDim) benchDim.textContent = 'pack · 3 cards inside';
    if (reseal) reseal.hidden = true;
    tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', String(i === 0)); tab.tabIndex = i === 0 ? 0 : -1; });
  };
}
