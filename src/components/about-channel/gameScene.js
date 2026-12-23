/* The purple Game Boy Color from the About desk, all the way round. It arrives on
   its face, so the cartridge goes in label up through the back, the way it does in
   your hand. It snaps, the console turns over, and the screen comes on. */
import K from './channelKit';

// ms: the cartridge hovers, goes in, a beat to feel the click, then the turn
const T = { push: 300, home: 600, turn: 640, face: 1250, lit: 1100 };
const LIFT = 74; // how far out the cartridge waits, in % of its own height
const pushEase = K.bez(.42, 0, .4, 1), turnEase = K.bez(.34, 0, .35, 1);
const BODY = 'M14 0H234A14 14 0 0 1 248 14V398A26 26 0 0 1 222 424H26A26 26 0 0 1 0 398V14A14 14 0 0 1 14 0Z';
// the same shell with the cartridge bay cut out of its top edge
const BACK = 'M14 0H30V44A10 10 0 0 0 40 54H208A10 10 0 0 0 218 44V0H234A14 14 0 0 1 248 14V398A26 26 0 0 1 222 424H26A26 26 0 0 1 0 398V14A14 14 0 0 1 14 0Z';
const each = (list, fn) => list.map(fn).join('');
const svg = (body) => `<svg viewBox="0 0 248 424" aria-hidden="true" focusable="false">${body}</svg>`;

// What shows through the plastic: the board, the slot's pins and two AAs.
const insides = svg(`<g id="cgb-board"><defs><linearGradient id="cgb-cell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f8b9c"/><stop offset=".3" stop-color="#f4f2f8"/><stop offset="1" stop-color="#6d6880"/></linearGradient></defs>
<path d="${BODY}" fill="#c3b3e4"/><path d="M12 60H236V292H12Z" fill="#9f8cca" opacity=".5"/>
<rect x="24" y="66" width="200" height="214" rx="8" fill="#4c7358" opacity=".62"/>
<path d="M36 224h52v24h40M212 216h-40v36h-28M40 262h64M150 268h56" fill="none" stroke="#a5cf9f" stroke-width="1.4" opacity=".6"/>
<rect x="44" y="206" width="160" height="12" rx="2" fill="#26242c" opacity=".7"/>${each(Array.from({ length: 24 }), (_, i) => `<rect x="${50 + i * 6.3}" y="208" width="2.6" height="8" fill="#e0b45c"/>`)}
<rect x="96" y="232" width="46" height="34" rx="3" fill="#25232b" opacity=".7"/>
${each([318, 354], (y) => `<rect x="52" y="${y}" width="138" height="29" rx="5" fill="url(#cgb-cell)"/><rect x="52" y="${y}" width="34" height="29" rx="5" fill="#c9893f"/><rect x="190" y="${y + 9}" width="6" height="11" rx="2" fill="#dcd9e4"/>`)}</g>`);

const shell = svg(`<g id="cgb-cover"><defs><linearGradient id="cgb-shell" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4dbf4"/><stop offset=".5" stop-color="#c3b2e6"/><stop offset="1" stop-color="#a48fd6"/></linearGradient>
<linearGradient id="cgb-bevel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#6a4ca8" stop-opacity="0"/><stop offset="1" stop-color="#5a3d98" stop-opacity=".7"/></linearGradient>
<clipPath id="cgb-clip"><path d="${BACK}"/></clipPath></defs>
<path d="${BACK}" fill="url(#cgb-shell)" opacity=".62"/>
<g clip-path="url(#cgb-clip)"><path d="${BACK}" fill="none" stroke="#8d72c8" stroke-width="9" opacity=".55"/><path d="${BACK}" fill="none" stroke="url(#cgb-bevel)" stroke-width="4"/>
<path d="M-20 250L190 -20H236L-20 312Z" fill="#fff" opacity=".12"/></g>
<g transform="rotate(-2 124 249)">
  <defs>
    <linearGradient id="cgb-stock" x2=".2" y2="1">
      <stop stop-color="var(--cgb-aged)"/><stop offset=".21" stop-color="var(--cgb-stock)"/>
      <stop offset=".78" stop-color="var(--cgb-stock)"/><stop offset="1" stop-color="var(--cgb-aged)"/>
    </linearGradient>
    <path id="cgb-label" d="M54 218H188Q195 218 195 224V245L193 248L195 249V270L184 281H79L75 280L72 281H56Q52 281 52 277V228L54 226L52 225Q51 219 54 218"/>
  </defs>
  <use href="#cgb-label" fill="var(--rd-ink)" opacity=".38" transform="translate(1 2)"/>
  <use href="#cgb-label" fill="url(#cgb-stock)"/>
  <path d="M57 224H190V268L182 276H57ZM62 267H183" stroke="var(--rd-deep)" fill="none" opacity=".53"/>
  <path d="M53 246L86 279M149 219L192 255M152 220L170 235" stroke="var(--rd-paper)" opacity=".64"/>
  <path d="M181 281L183 269L195 270" fill="var(--cgb-aged)"/>
  <path d="M184 280L185 271L195 270" fill="var(--rd-paper)" opacity=".8"/>
  <text x="124" y="237" text-anchor="middle" font-family="var(--rd-mono)" font-weight="700" font-size="10" letter-spacing="1.6" fill="var(--rd-deep)">PROPERTY OF</text>
  <text x="123" y="263" text-anchor="middle" style="font-family:var(--rd-hand)" font-weight="700" font-size="23" textLength="110" lengthAdjust="spacingAndGlyphs" fill="var(--rd-ink)" transform="rotate(-2 124 255)">Ryan DeBoer</text>
  ${each(Array.from({length:42}),(_,i)=>`<circle cx="${56+(i*47)%134}" cy="${221+(i*17)%55}" r="${.25+i%4*.2}" fill="var(--rd-ink)" opacity=".12"/>`)}
</g>
<rect x="38" y="298" width="172" height="100" rx="10" fill="#fff" opacity=".1"/><rect x="38" y="298" width="172" height="100" rx="10" fill="none" stroke="#6f58a8" stroke-opacity=".7" stroke-width="1.6"/><rect x="39.6" y="299.6" width="168.8" height="96.8" rx="8.5" fill="none" stroke="#fff" stroke-opacity=".5"/>
<path d="M104 298v10a5 5 0 0 0 5 5h30a5 5 0 0 0 5-5v-10" fill="#b9a7e0" stroke="#6f58a8" stroke-opacity=".7" stroke-width="1.4"/><path d="M114 303h20M114 307h20" stroke="#6f58a8" stroke-width="1.3" opacity=".7"/>
${each([[18, 72], [230, 72], [20, 288], [228, 288], [30, 408], [218, 408]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#8b74c4"/><circle cx="${x}" cy="${y}" r="3.6" fill="#4b3a6e"/><path d="M${x - 2} ${y}h4M${x} ${y - 2}v4" stroke="#b9a7e0" stroke-width=".9"/>`)}</g>`);


// The front artwork is 248 units across. The main case is 66 units deep,
// with an additional 21 at the battery door. Only the power side faces
// the viewer during the 180° to 360° rotation.
const side = `<svg class="cgbSide" viewBox="0 0 66 424" aria-hidden="true">
  <defs>
    <linearGradient id="cgb-rim">
      <stop stop-color="var(--cgb-dark)"/><stop offset=".065" stop-color="var(--cgb-light)"/>
      <stop offset=".16" stop-color="var(--cgb-body)"/><stop offset=".46" stop-color="var(--cgb-mid)"/>
      <stop offset=".54" stop-color="var(--cgb-dark)"/><stop offset=".59" stop-color="var(--cgb-light)"/>
      <stop offset=".86" stop-color="var(--cgb-mid)"/><stop offset="1" stop-color="var(--cgb-dark)"/>
    </linearGradient>
    <linearGradient id="cgb-ends" x2="0" y2="1">
      <stop stop-color="var(--rd-ink)" stop-opacity=".52"/><stop offset=".03" stop-color="var(--rd-paper)" stop-opacity=".32"/>
      <stop offset=".08" stop-color="var(--rd-paper)" stop-opacity="0"/>
      <stop offset=".89" stop-color="var(--rd-ink)" stop-opacity="0"/>
      <stop offset="1" stop-color="var(--rd-ink)" stop-opacity=".5"/>
    </linearGradient>
  </defs>
  <rect width="66" height="424" fill="url(#cgb-rim)"/>
  <path d="M35 0V424" stroke="var(--rd-ink)" opacity=".6" stroke-width="2"/>
  <path d="M5 14V398M38 13V397M62 18V396" stroke="var(--rd-paper)" opacity=".5"/>
  <g fill="var(--rd-ink)" opacity=".19">
    ${each([24,130,221,285,386],y=>`<rect x="10" y="${y}" width="18" height="6" rx="2"/>`)}
    <path d="M47 36h9v239h-9zM12 150h12v62H12z"/>
  </g>
  <rect x="16" y="54" width="36" height="64" rx="7" fill="var(--cgb-dark)" stroke="var(--cgb-light)" stroke-width="2"/>
  <rect x="21" y="59" width="26" height="55" rx="4" fill="var(--rd-ink)"/>
  <rect x="22" y="62" width="24" height="34" rx="3" fill="url(#cgb-front-key)"/>
  ${each([66,72,78,84,90],y=>`<path d="M24 ${y}h20" stroke="var(--rd-paper)" opacity=".5"/><path d="M24 ${y+2}h20" stroke="var(--rd-ink)" stroke-width="2"/>`)}
  <path d="M29 46l5 -7 5 7z" fill="var(--cgb-dark)"/>
  <rect width="66" height="424" fill="url(#cgb-ends)"/>
</svg>`;

// Chords around the radiused corners meet both faces instead of ending
// the side wall at the start of the curve.
const corners = each([14,26], r => each([0,1,2,3,4], i => {
  const step = Math.PI / 10, a = (i + .5) * step;
  const x = 124 - r + r * Math.cos(a), y = r * (1 - Math.sin(a));
  const h = 2 * r * Math.sin(step/2) + .9;
  const top = r === 14;
  return `<i class="cgbCorner" style="height:${h/4.24}%;top:${((top?y:424-y)-h/2)/4.24}%;transform:translateX(${x/2.48}cqw) rotateZ(${top?-a:a}rad) rotateY(90deg);filter:brightness(${top?1.06:.95-i*.06})"></i>`;
}));

const grip = `<div class="cgbGrip" aria-hidden="true">
  <svg viewBox="0 0 248 424"><use href="#cgb-board"/><use href="#cgb-cover"/>
  <path d="M19 294H229" stroke="var(--rd-paper)" opacity=".6"/>
  <path d="M54 391H194" stroke="var(--cgb-dark)" opacity=".45"/>
  </svg></div><i class="cgbGripSide"></i>`;

// Reuse the same silhouettes for the rubber key walls and their top surface.
const keyEdges = each([[64,253,74],[160,280,33],[201,254,33],[98,361,19],[140,361,19]],
  ([x,y,height]) => `<i class="cgbKeyEdge" style="left:${x/2.48}%;top:${y/4.24}%;height:${height/4.24}%"></i>`);
const controls = each([1,2,3,4,5,6], depth =>
  `<div class="cgbButtons" aria-hidden="true" style="transform:translateZ(${(33+depth)/2.48}cqw)">
    ${svg('<use href="#cgb-front-controls"/>')}
  </div>`
);

const key = (name, label, x, y, w, h) => `<button type="button" class="cgbKey" data-key="${name}" aria-label="${label}" style="left:${x / 2.48}%;top:${y / 4.24}%;width:${w / 2.48}%;height:${h / 4.24}%"></button>`;

export function mountGameBoy(host, { motion, onStep, onHome }) {
  host.innerHTML = `<div class="cgbShadow"></div><div class="cgbTurn">
<div class="cgbFace cgbBack" aria-hidden="true">${insides}<img class="cgbCart" src="/images/about-channel/cart.webp" alt="" draggable="false">${shell}</div>
${side}${corners}${grip}${keyEdges}${controls}
<div class="cgbFace cgbFront">${K.gbcSvg('cgb-front')}${key('prev', 'Previous: photos', 27, 253, 37, 74)}${key('next', 'Next top 10', 64, 253, 37, 74)}${key('home', 'Back to photos', 142, 276, 38, 38)}${key('again', 'Put the cartridge in again', 183, 251, 38, 38)}${key('next', 'Next top 10', 80, 352, 38, 36)}${key('again', 'Put the cartridge in again', 121, 352, 38, 36)}</div></div>
<span class="sel" aria-hidden="true"><span class="sel__chip">layer / Game Boy Color</span></span>`;
  const $ = (q) => host.querySelector(q);
  const turn = $('.cgbTurn'), front = $('.cgbFront'), back = $('.cgbBack'), cart = $('.cgbCart'), shadow = $('.cgbShadow');
  let list = null, replay = () => {};

  function pose(ms) {
    // one push that slows against the pins, then the last of it snaps in
    const p = K.clamp((ms - T.push) / (T.home - T.push));
    const left = p < .86 ? 1 - .92 * pushEase(p / .86) : .08 * (1 - Math.pow((p - .86) / .14, 2));
    const bob = ms < T.push ? Math.sin(ms / 170) * .8 * (1 - ms / T.push) : 0;
    cart.style.transform = p < 1 ? `translateY(${(-LIFT * left + bob).toFixed(2)}%) rotate(${(-5 * K.clamp((left - .72) / .28)).toFixed(2)}deg)` : '';
    // the shell gives under the click
    const k = ms - T.home, dip = k > 0 && k < 190 ? Math.sin(Math.PI * k / 190) * 2.2 : 0;
    // then it lifts off the page, turns over and sets down
    const u = turnEase(K.clamp((ms - T.turn) / (T.face - T.turn))), up = Math.sin(Math.PI * u);
    turn.style.transform = u < 1 ? `translateY(${(dip - up * 5).toFixed(2)}cqw) scale(${(1 + up * .045).toFixed(4)}) rotateY(${(180 + 180 * u).toFixed(2)}deg)` : 'none';
    shadow.style.transform = `translate(${(3 + up * 3).toFixed(2)}cqw,${(4 + up * 5).toFixed(2)}cqw) scaleX(${Math.abs(Math.cos(Math.PI * u)) + .32 * up.toFixed(3)})`;
    shadow.style.opacity = (.34 - up * .12).toFixed(3);
    turn.classList.toggle('turning', u > 0 && u < 1);
    turn.style.setProperty('--cgb-glint', (up * .22).toFixed(3));
    back.style.visibility = u < 1 ? '' : 'hidden';
    front.inert = u < 1;
    host.classList.toggle('is-selected', ms >= T.face + 260);
    K.boot(host, ms >= T.lit ? (ms - T.lit) * 2.3 : -1);
    if (list) K.rowsAt(list, ms - 785);
  }
  function finish() { pose(1e6); if (list) K.rowsAt(list, Infinity); }

  host.addEventListener('click', (e) => {
    const k = e.target.closest('.cgbKey');
    if (k) ({ prev: () => onStep(-1), next: () => onStep(1), home: onHome, again: () => replay() })[k.dataset.key]();
  });
  host.addEventListener('keydown', (e) => {
    const go = { ArrowLeft: () => onStep(-1), ArrowRight: () => onStep(1), a: () => replay(), b: onHome }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (go) { e.preventDefault(); go(); }
  });

  return {
    cart,
    play(board, animate, rate = 1) {
      this.flightMs = T.push / rate;
      list = board;
      replay = () => K.play('board', (T.lit + K.BOOT_MS / 2.3) / rate, ms => pose(ms * rate), finish);
      if (animate && motion) { pose(0); replay(); } else finish();
    },
    stop() { K.boot(host, -1); host.classList.remove('is-selected'); },
  };
}
