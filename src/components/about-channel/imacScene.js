/* The computer: a lime iMac DV from late 1999, the year the tray went and the
   disc started going in through a slot under the screen. Placed from a straight-on
   photo of one: speakers either side, two headphone jacks, the slot, the light.
   It came with the black-keyed USB keyboard and the round mouse nobody could aim. */
const ROWS = ['esc,F1,F2,F3,F4,F5,F6,F7,F8,F9,F10,F11,F12', '~,1,2,3,4,5,6,7,8,9,0,-,=,delete:1.6', 'tab:1.6,Q,W,E,R,T,Y,U,I,O,P,[,],\\', 'caps:1.9,A,S,D,F,G,H,J,K,L,;,’,return:1.9', 'shift:2.4,Z,X,C,V,B,N,M,comma,.,/,shift:2.4', 'control:1.5,option:1.2,⌘:1.5,:6.4,⌘:1.2,enter:1.2,◀,▲,▼,▶'];
const PAD = ['help,home,⏏', 'clear,=,/,*', '7,8,9,-', '4,5,6,+', '1,2,3,⌤', '0:2,.,⌤'];
const keys = (rows) => rows.map((r) => `<div>${r.split(',').map((k) => { const [t, w] = k.split(':'); return `<span style="flex:${w || 1}">${t === 'comma' ? ',' : t}</span>`; }).join('')}</div>`).join('');

export const imac = (screen) => `<div class="g3"><div class="g3Shade" aria-hidden="true"></div>
<div class="g3Shell" aria-hidden="true"></div><div class="g3Feet" aria-hidden="true"></div>
<div class="g3Face"><i class="g3Mic"></i><div class="g3Tube"><div class="screen8">${screen}</div><div class="g3Warm" aria-hidden="true"></div></div><b class="g3Name" aria-hidden="true">rdMac</b>
<div class="g3Chin" aria-hidden="true"><i class="g3Speaker"></i><i class="g3Jacks"></i><i class="g3Slot"></i><i class="g3Light"></i><i class="g3Speaker"></i></div></div>
</div>
<div class="g3Feed"><img class="g3Disc" src="/images/about-channel/disc.webp" alt="Illustrator CS disc"></div>
<svg class="g3Cord" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path class="g3Lead" d="M79 14C84 6 92 3 91 17"/></svg>
<div class="g3Keys" aria-hidden="true"><div>${keys(ROWS)}</div><div>${keys(PAD)}</div></div>
<div class="g3Puck" aria-hidden="true"><i></i></div>`;

/* The disc comes off the desk, levels out and the slot takes it. Then the light,
   the picture tube warming up from a line, and the splash. */
export function playImac(room, play, T) {
  const $ = (q) => room.querySelector(q);
  const HOUSE = 'cubic-bezier(.2,.8,0,1)';
  play($('.g3Disc'), [
    { transform: 'translateY(46%) rotateX(38deg) rotateZ(-70deg) scale(1.16)', opacity: 0 },
    { transform: 'translateY(34%) rotateX(46deg) rotateZ(-46deg) scale(1.12)', opacity: 1, offset: 0.18 },
    { transform: 'translateY(-12%) rotateX(76deg) rotateZ(0deg) scale(1)', opacity: 1, offset: 0.62, easing: 'cubic-bezier(.5,0,.5,1)' },
    { transform: 'translateY(-66%) rotateX(80deg) rotateZ(0deg) scale(.98)', opacity: 1 },
  ], T.wake - T.disc, T.disc, 'cubic-bezier(.4,0,.3,1)');
  play($('.g3Light'), [{ background: '#5c6a55', boxShadow: '0 0 0 rgb(168 230 60 / 0)' }, { background: '#c8f56a', boxShadow: '0 0 1.4cqw rgb(168 230 60 / .9)' }], 160, T.wake - 40);
  play($('.g3Warm'), [
    { opacity: 1, clipPath: 'inset(0)', background: '#0b0c0e' },
    { opacity: 1, clipPath: 'inset(0)', background: '#0b0c0e', offset: 0.93 },
    { opacity: 0, clipPath: 'inset(0)', background: '#dfe8ea' },
  ], T.wake + 120, 0, 'linear');
  play($('.g3Tube .screen8'), [{ transform: 'scale(.7,.004)', filter: 'brightness(4)' }, { transform: 'scale(1,.012)', filter: 'brightness(4)', offset: 0.35 }, { transform: 'scale(1)', filter: 'brightness(1)' }], 170, T.wake, HOUSE);
}
