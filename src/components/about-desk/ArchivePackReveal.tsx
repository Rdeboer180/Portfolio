import React, { useLayoutEffect, useRef } from 'react';
import '../../styles/components/_archive-pack-reveal.scss';

const settle = 'cubic-bezier(.19,.78,.24,1)';
const glide = 'cubic-bezier(.42,0,.25,1)';

function pose(x: number, y: number, angle: number, scale: number) {
  return `translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${scale})`;
}

// The flight layer is a sibling of the scrolling drawer. The sleeve buttons stay
// in the drawer throughout, so they can be clicked or focused even during the deal.
export default function ArchivePackReveal({ panel }: { panel: React.RefObject<HTMLElement | null> }) {
  const stage = useRef<HTMLDivElement>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const flights = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const layer = stage.current;
    const pack = wrapper.current;
    const tray = flights.current;
    const sheet = panel.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!layer || !pack || !tray || !sheet || motion.matches || !pack.animate) return;

    const sleeves = Array.from(sheet.querySelectorAll<HTMLButtonElement>('.note__sleeve'));
    const source = document.getElementById('t-envelope');
    const compact = source?.classList.contains('about-desk__compact-pack');
    const print = compact ? source?.querySelector('img') : source;
    const home = print?.getBoundingClientRect();
    const onDesk = home && home.width > 0 && home.bottom > 0 && home.top < window.innerHeight;
    layer.hidden = false;
    pack.hidden = false;
    const angle = print ? new DOMMatrix(getComputedStyle(print).transform) : new DOMMatrix();
    const turn = Math.atan2(angle.b, angle.a);
    const projection = Math.abs(Math.cos(turn)) + (340 / 222) * Math.abs(Math.sin(turn));
    const deskWidth = onDesk ? home.width / projection : 150;
    const revealWidth = compact
      ? Math.min(deskWidth, window.innerHeight * .36)
      : Math.min(Math.max(184, deskWidth * 1.28), window.innerWidth * .48, window.innerHeight * .27);
    pack.style.width = `${revealWidth}px`;
    const box = pack.getBoundingClientRect();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const seamY = box.top + box.height * .105;
    const projectedWidth = box.width * Math.abs(Math.cos(turn)) + box.height * Math.abs(Math.sin(turn));
    const dock = onDesk ? pose(home.x + home.width / 2 - cx, home.y + home.height / 2 - cy, turn * 180 / Math.PI, home.width / projectedWidth) : pose(0, 24, -5, .75);

    // Capture the resting slots before hiding them. A drawer midway through
    // its entrance translates every measured slot by that same distance.
    const shift = new DOMMatrix(getComputedStyle(sheet).transform);
    const slots = sleeves.map(sleeve => {
      const card = sleeve.querySelector<HTMLElement>('.pocket')!;
      return { sleeve, card, rect: card.getBoundingClientRect() };
    });
    const animations: Animation[] = [];
    const play = (el: Element, frames: Keyframe[], duration: number, delay = 0) => {
      const animation = el.animate(frames, { duration, delay, fill: 'both' });
      animations.push(animation);
      return animation;
    };
    const listeners = new AbortController();
    const finish = () => {
      listeners.abort();
      animations.forEach(animation => {
        animation.onfinish = null;
        animation.cancel();
      });
      layer.hidden = true;
      pack.hidden = true;
      tray.replaceChildren();
      source?.removeAttribute('data-pack-away');
      sleeves.forEach(sleeve => sleeve.removeAttribute('data-dealing'));
    };

    const stagger = 72;
    const extractStart = 470;
    const drawDuration = 600;
    const fanHold = 90;
    const dealDuration = 520;
    const lastLanding = extractStart + drawDuration + fanHold + (slots.length - 1) * stagger + dealDuration;
    if (onDesk) source?.setAttribute('data-pack-away', '');

    // Approach just above the notebook. Transfer the last part of the slide
    // to the actual desk print so the notebook naturally occludes its crimp.
    const deskPrint = onDesk && document.getElementById('t-book')
      ? source?.querySelector<HTMLElement>('.loose__body') : null;
    const lead = deskPrint ? ' translate(-3%, -37%)' : '';
    const lip = deskPrint ? ' translate(-1.8%, -25%)' : '';
    const touch = lastLanding + 470;
    const handoff = touch + 145;
    const end = handoff + (deskPrint ? 380 : 0);
    // On phones the drawer covers the footer. Carry the foil fully beyond its
    // right edge before removing the flight layer; the desk print is underneath.
    const exitFrames: Keyframe[] = compact ? [
      { transform: pose(window.innerWidth - box.left + box.width * .2, 12, 7, .92), opacity: 1 },
    ] : [
      { transform: dock + lead, filter: 'brightness(.58)', opacity: 1, offset: touch / end, easing: 'linear' },
      { transform: dock + lip, filter: 'brightness(.52)', opacity: 0, offset: handoff / end },
      { transform: dock, filter: 'brightness(.52)', opacity: 0 },
    ];
    const packFlight = play(pack, [
      { transform: dock, opacity: onDesk ? 1 : 0, easing: settle },
      { transform: 'rotate(-3deg)', opacity: 1, offset: 310 / end, easing: glide },
      { transform: 'rotate(1.5deg)', offset: 440 / end, easing: settle },
      { transform: 'none', offset: 530 / end },
      { transform: 'none', filter: 'brightness(1)', opacity: 1, offset: lastLanding / end, easing: glide },
      ...exitFrames,
    ], end);
    play(pack.querySelector('.pack-reveal__seal')!, [
      { transform: 'none', easing: glide },
      { transform: 'translate(-2%,1%) rotate(-3deg)', offset: .2, easing: settle },
      { transform: 'translate(9%,-10%) rotate(13deg)', opacity: 1, offset: .6, easing: glide },
      { transform: 'translate(19%,-18%) rotate(23deg)', opacity: 0 },
    ], 350, 300);
    if (source && onDesk) play(source, [{ opacity: 0 }, { opacity: 1 }], handoff - touch, touch);
    if (deskPrint) {
      play(deskPrint, [
        { transform: lead.trim(), easing: 'linear' },
        { transform: lip.trim(), offset: (handoff - touch) / (end - touch), easing: 'cubic-bezier(.25,.46,.37,1)' },
        { transform: 'translate(0, 0)' },
      ], end - touch, touch);
    }

    slots.forEach(({ sleeve, card, rect }, i) => {
      // The printed clone is decorative. Keep its own measured card scale,
      // stripping identifiers and references that belong to the real sleeve.
      const face = card.cloneNode(true) as HTMLElement;
      face.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
      face.querySelectorAll('[aria-describedby]').forEach(el => el.removeAttribute('aria-describedby'));
      face.classList.add('pack-deal__face');
      face.style.setProperty('--cw', `${rect.width}px`);
      face.style.left = `${rect.left - shift.m41}px`;
      face.style.top = `${rect.top - shift.m42}px`;
      face.style.width = `${rect.width}px`;
      face.style.height = `${rect.height}px`;
      tray.append(face);
      sleeve.setAttribute('data-dealing', '');

      const dx = cx - (rect.left - shift.m41 + rect.width / 2);
      const dy = seamY - (rect.top - shift.m42 + rect.height / 2);
      // Leave headroom for the tilted cards above the larger mobile pack.
      const mouthScale = box.width * .79 / rect.width;
      const s = compact ? Math.min(mouthScale, (seamY - 24) / (rect.height + rect.width * .28)) : mouthScale;
      const halfHeight = rect.height * s / 2;
      const spread = slots.length > 1 ? (2 * i / (slots.length - 1) - 1) : 0;
      const fanX = spread * Math.min(window.innerWidth * .25, box.width * 1.42);
      const fanY = -halfHeight - 18 + Math.abs(spread) * 22;
      const launch = pose(dx, dy + halfHeight + 5, 0, s);
      const fan = pose(dx + fanX, dy + fanY, spread * 16, s);
      const delay = i * stagger;
      const duration = drawDuration + fanHold + delay + dealDuration;
      const arrival = play(face, [
        { transform: launch, opacity: 0 },
        { transform: launch, opacity: 1, offset: .015, easing: settle },
        // Rise behind the foil until the top edge can be read at the seam.
        { transform: pose(dx + fanX * .09, dy + halfHeight * .04, spread * 2.5, s), offset: 200 / duration, easing: glide },
        { transform: fan, offset: drawDuration / duration },
        { transform: fan, offset: (drawDuration + fanHold + delay) / duration, easing: glide },
        { transform: pose(0, 0, 0, 1), opacity: 1 },
      ], duration, extractStart);
      // The first card off the stack deals first. As it clears the mouth it
      // passes in front of the wrapper on its way to the lower sleeves.
      const depth = slots.length - i;
      play(face, [{ zIndex: depth }, { zIndex: depth + 20 }], 1, extractStart + drawDuration + fanHold + delay);
      arrival.onfinish = () => {
        sleeve.removeAttribute('data-dealing');
        face.remove();
      };
    });
    packFlight.onfinish = finish;
    const options = { signal: listeners.signal };
    window.addEventListener('resize', finish, options);
    sheet.addEventListener('scroll', finish, options);
    motion.addEventListener('change', finish, options);
    return finish;
  }, [panel]);

  return <div className="pack-deal" aria-hidden="true" ref={stage} hidden>
    <div ref={flights} />
    <div className="pack-reveal" ref={wrapper} hidden>
      <div className="pack-reveal__print">
        <img className="pack-reveal__body" src="/images/desk/foil-pack.webp" alt="" />
        <img className="pack-reveal__seal" src="/images/desk/foil-pack.webp" alt="" />
      </div>
    </div>
  </div>;
}
