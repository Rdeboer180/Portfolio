// Each slot stays in the hand while its printed face rises. Project the
// pointer into that face so a rotated card reflects in the right direction.
type Point = { x: number; y: number };

export function cardPoint(origin: Point, right: Point, bottom: Point, cursor: Point) {
  const ax = right.x - origin.x, ay = right.y - origin.y;
  const bx = bottom.x - origin.x, by = bottom.y - origin.y;
  const dx = cursor.x - origin.x, dy = cursor.y - origin.y;
  const det = ax * by - ay * bx;
  if (!det) return null;
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  return { x: clamp((dx * by - dy * bx) / det), y: clamp((dy * ax - dx * ay) / det) };
}

// A few flecks fixed in the print. Only the flecks crossing the specular
// band catch light. Their position and brightness never depend on a timer.
const flecks = [
  [.13, .31, 4], [.32, .16, 6], [.69, .21, 3], [.86, .39, 5],
  [.46, .43, 4], [.22, .58, 3], [.64, .69, 5], [.09, .79, 6],
  [.83, .87, 4], [.38, .93, 3],
];

function prepare(light: HTMLElement) {
  const corners = ['origin', 'right', 'bottom'].map((name) => {
    const point = document.createElement('i');
    point.className = 'card-light__' + name;
    return point;
  });
  // Paper, not foil: no flecks, and it turns half as far.
  const matte = light.matches('.card-light--matte, .card-light--pressed');
  const stars = matte ? [] : flecks.map(([x, y, size]) => {
    const star = document.createElement('i');
    star.className = 'card-light__star';
    star.style.cssText = `left:${100 * x}%;top:${100 * y}%;width:${size}%`;
    return star;
  });
  if (!matte) light.style.setProperty('--print-grain', 'url(/binder-home/textures/glint.webp)');
  light.replaceChildren(...corners, ...stars);
  return { corners, stars, tilt: matte ? 4.5 : 9 };
}

type LightOptions = { selector: string; hand?: boolean };

export function attachCardLight(root: HTMLElement, { selector, hand }: LightOptions) {
  const media = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const surfaces = new WeakMap<HTMLElement, ReturnType<typeof prepare>>();
  let active: HTMLElement | null = null;
  let cursor: Point | null = null;
  let frame = 0;
  let last = '';

  function paint() {
    frame = 0;
    if (!active || !active.isConnected) return;
    const light = active.querySelector<HTMLElement>(':scope > .card-light');
    if (!light) return;
    let surface = surfaces.get(light);
    if (!surface) {
      surface = prepare(light);
      surfaces.set(light, surface);
    }
    const [o, a, b] = surface.corners;
    const point = cursor
      ? cardPoint(o.getBoundingClientRect(), a.getBoundingClientRect(), b.getBoundingClientRect(), cursor)
      : { x: .36, y: .28 };
    if (!point) return;
    // Quantize to a quarter percent. Repeated input in the same area
    // leaves the card and its composited reflection untouched.
    const u = Math.round(point.x * 400), v = Math.round(point.y * 400);
    const key = u + '/' + v;
    if (key === last) return;
    last = key;
    const x = u / 400, y = v / 400;
    light.style.setProperty('--light-x', u / 4 - 50 + '%');
    light.style.setProperty('--light-y', v / 4 - 50 + '%');
    if (hand) {
      const rx = .5 - y, ry = x - .5;
      active.style.rotate = `${rx} ${ry} 0 ${Math.hypot(rx, ry) * surface.tilt}deg`;
    }
    surface.stars.forEach((star, i) => {
      const dx = flecks[i][0] - x, dy = flecks[i][1] - y;
      const peak = 1 - Math.abs(dx + 1.38 * dy) / .235;
      const power = Math.max(0, peak) * Math.max(0, 1 - Math.hypot(dx, dy) * 1.52);
      const opacity = Math.min(1, power * 2.1).toFixed(2);
      if (Number(star.style.opacity) !== Number(opacity)) {
        star.style.opacity = opacity;
        star.style.transform = `scale(${.35 + power})`;
      }
    });
    if (!active.hasAttribute('data-lit')) active.setAttribute('data-lit', '');
  }

  function release() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!active) return;
    active.removeAttribute('data-lit');
    if (hand) active.style.removeProperty('rotate');
    active = null;
    last = '';
  }

  function track(event: PointerEvent | FocusEvent) {
    if (media.matches || !(event.target instanceof Element)) return;
    const pointer = 'pointerType' in event;
    if (pointer ? event.pointerType === 'touch' : !event.target.matches(':focus-visible')) return;
    const slot = event.target.closest('[data-card-slot]');
    const card = slot?.querySelector<HTMLElement>(selector) ?? event.target.closest<HTMLElement>(selector);
    if (card !== active) release();
    if (!card) return;
    active = card;
    cursor = pointer ? { x: event.clientX, y: event.clientY } : null;
    if (!frame) frame = requestAnimationFrame(paint);
  }

  // One delegated listener per event. No window pointer loop or idle ticker.
  function settled(e: TransitionEvent) {
    // A stationary pointer may be over a different part of the raised card.
    if (active && cursor && !frame && e.propertyName === 'transform' &&
        e.target instanceof Element && e.target.contains(active)) frame = requestAnimationFrame(paint);
  }
  const positions = ['pointerover', 'pointermove', 'focusin'] as const;
  const exits = ['focusout', 'pointerleave', 'pointercancel', 'click'] as const;
  positions.forEach(type => root.addEventListener(type, track));
  exits.forEach(type => root.addEventListener(type, release));
  root.addEventListener('transitionend', settled);
  window.addEventListener('blur', release);
  window.addEventListener('scroll', release, { passive: true });
  media.addEventListener('change', release);
  return () => {
    positions.forEach(type => root.removeEventListener(type, track));
    exits.forEach(type => root.removeEventListener(type, release));
    root.removeEventListener('transitionend', settled);
    window.removeEventListener('blur', release);
    window.removeEventListener('scroll', release);
    media.removeEventListener('change', release);
    release();
  };
}
