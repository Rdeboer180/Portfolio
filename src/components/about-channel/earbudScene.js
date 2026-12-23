// The hinge sits at the back of the tray, y=20. Project the lip around it
// and reveal the recessed liner once the rim passes behind the hinge.
const white = 'var(--rd-paper)', dark = 'var(--rd-ink)';
const gradient = (id, stops, radial = false) => {
  const tag = radial ? 'radialGradient' : 'linearGradient';
  const axis = radial ? 'cx=".32" cy=".22" r=".82"' : 'x2=".12" y2="1"';
  return `<${tag} id="ear-${id}" ${axis}>${stops.map(([offset,amount]) =>
    `<stop offset="${offset}" stop-color="color-mix(in srgb,${dark} ${amount}%,${white})"/>`
  ).join('')}</${tag}>`;
};
const pair = shape => shape + `<g transform="translate(200 0) scale(-1 1)">${shape}</g>`;
const art = `<svg viewBox="0 0 200 154" aria-hidden="true" focusable="false">
 <defs>
  ${gradient('ceramic',[[0,2],[.12,0],[.62,6],[.9,13],[1,25]])}
  ${gradient('edge',[[0,28],[.08,6],[.25,0],[.74,0],[.92,8],[1,35]]).replace('x2=".12" y2="1"','x2="1" y2="0"')}
  ${gradient('liner',[[0,18],[.17,5],[.62,9],[1,32]])}
  ${gradient('socket',[[0,54],[.3,29],[.9,12],[1,6]])}
  ${gradient('bud',[[0,0],[.45,2],[.76,10],[.95,24],[1,32]],true)}
  ${gradient('tip',[[0,4],[.6,12],[1,28]],true)}
  <clipPath id="ear-reveal"><rect x="0" width="200" height="190" y="56"/></clipPath>
  <path id="ear-body" d="M3 56H197V96Q197 151 143 151H57Q3 151 3 96Z"/>
  <pattern id="ear-mesh" width="2" height="2" patternUnits="userSpaceOnUse">
    <rect width="2" height="2" fill="${dark}"/><circle cx="1" cy="1" r=".42" fill="${white}" opacity=".45"/>
  </pattern>
 </defs>
 <g data-lid>
  <rect x="3" y="-76" width="194" height="101" rx="44" fill="url(#ear-ceramic)" stroke="rgb(0 0 0 / .18)"/>
  <rect x="7" y="-71" width="186" height="92" rx="40" fill="url(#ear-liner)" stroke="${white}" stroke-width="2"/>
  ${pair('<path d="M20 -26C20 -52 53 -60 75 -49C92 -41 98 -5 78 2C56 10 20 0 20 -26Z" fill="url(#ear-socket)" stroke="white" stroke-width="1.6"/>')}
  <path d="M64 -64Q100 -67 136 -64" stroke="${white}" stroke-width="3" fill="none" stroke-linecap="round"/>
 </g>
 <g clip-path="url(#ear-reveal)">
  <path d="M3 58Q5 20 49 17H151Q195 20 197 58Z" fill="url(#ear-liner)" stroke="rgb(0 0 0 / .18)"/>
  <rect x="62" y="14" width="76" height="8" rx="3" fill="url(#ear-socket)"/>
  ${pair(`<ellipse cx="55" cy="48" rx="40" ry="15" fill="${dark}" opacity=".28"/>
   <ellipse cx="58" cy="50" rx="32" ry="12" fill="url(#ear-socket)"/>
   <g transform="rotate(-12 60 34)">
    <rect x="57" y="18" width="23" height="57" rx="11" fill="url(#ear-edge)"/>
    <path d="M31 9C45 -12 79 -8 84 18Q89 46 61 48Q26 47 31 9Z" fill="url(#ear-bud)" stroke="rgb(0 0 0 / .09)"/>
    <path d="M46 5Q62 -2 73 10" stroke="${white}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="54" y="10" width="19" height="6" rx="3" transform="rotate(13 63 13)" fill="url(#ear-mesh)"/>
    <circle cx="75" cy="28" r="2.5" fill="${dark}"/>
    <path d="M39 12Q49 23 39 36L24 39Q8 31 16 16Q23 7 39 12Z" fill="url(#ear-tip)" stroke="rgb(0 0 0 / .09)"/>
    <ellipse cx="22" cy="26" rx="7" ry="12" fill="url(#ear-socket)" stroke="${white}" stroke-width="1.6"/>
    <ellipse cx="22" cy="26" rx="4" ry="7" fill="url(#ear-mesh)"/>
   </g>`)}
 </g>
 <use href="#ear-body" fill="url(#ear-ceramic)" stroke="rgb(0 0 0 / .22)"/>
 <use href="#ear-body" fill="url(#ear-edge)" style="mix-blend-mode:multiply" opacity=".68"/>
 <path d="M6 58H194M23 67V98Q23 123 33 130" fill="none" stroke="${white}" stroke-width="2" opacity=".86"/>
 <path d="M4 56H196" stroke="${dark}" stroke-width="2" opacity=".42"/>
 <circle cx="100" cy="77" r="3.45" fill="url(#ear-socket)"/>
 <circle data-case-light cx="100" cy="77" r="2.55" fill="var(--case-led)"/>
 <g data-cap>
  <path d="M3 55Q3 2 54 2H146Q197 2 197 55Z" fill="url(#ear-ceramic)" stroke="rgb(0 0 0 / .15)"/>
  <path d="M16 25Q25 8 57 7H137" stroke="${white}" stroke-width="3" stroke-linecap="round" fill="none"/>
 </g>
</svg>`;

export function mountCase(host, motion) {
  host.innerHTML = art;
  const get = selector => host.querySelector(selector);
  const cap = get('[data-cap]'), lid = get('[data-lid]'), led = get('[data-case-light]');
  const reveal = get('#ear-reveal rect');
  let frame, amount = 0, open = false;
  function pose(value) {
    amount = value;
    const angle = value * 1.70;
    const lip = 20 + 36 * Math.cos(angle) - 79 * Math.sin(angle);
    reveal.setAttribute('y', lip);
    const face = Math.max(0, Math.min(1, (lip + 38) / 94));
    cap.setAttribute('transform', `translate(0 ${lip-1}) scale(1 ${face}) translate(0 -55)`);
    cap.style.display = face > 0 ? '' : 'none';
    lid.setAttribute('transform', `translate(0 20) scale(1 ${Math.max(0,(20-lip)/96)}) translate(0 -20)`);
    led.style.opacity = Math.min(1,Math.max(0,(value-.45)*3));
  }
  function stop() { cancelAnimationFrame(frame); }
  function set(next, animate, delay = 0) {
    stop();
    open = next;
    host.setAttribute('aria-expanded', String(next));
    if (!motion || !animate) { pose(+next); return; }
    const from = amount, start = performance.now() + delay;
    const tick = now => {
      const t = Math.max(0,Math.min(1,(now-start)/(next?490:275)));
      const k = next ? 1 - (1-t)**3 * Math.cos(5*t) : t*t*(3-2*t);
      pose(from + (+next-from)*k);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  host.onclick = () => set(!open, true);
  return { stop, show(animate) { pose(0); set(true, animate, 285); } };
}
