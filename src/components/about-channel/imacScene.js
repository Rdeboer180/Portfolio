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
<i class="g3Cast" aria-hidden="true"></i>
<div class="g3Feed" aria-hidden="true"><i class="g3Under"></i><div class="g3Disc"><i></i><img src="/images/about-channel/disc.webp" alt=""><b></b></div><i class="g3Lip"></i></div>
<svg class="g3Cord" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path class="g3Lead" d="M79 14C84 6 92 3 91 17"/></svg>
<div class="g3Keys" aria-hidden="true"><div>${keys(ROWS)}</div><div>${keys(PAD)}</div></div>
<div class="g3Puck" aria-hidden="true"><i></i></div>`;

/* The disc is a flat plate at the height of the slot, seen from a little above, and
   the slot line is where the feed is cut off. So the edge that goes in is hidden by
   the Mac and the rest stays in front of it. Off the desk, level at the slot, a push
   to halfway, then the motor has it. The light, the tube and the splash follow. */
export function playImac(room, play, T) {
  const $ = (q) => room.querySelector(q);
  const HOUSE = 'cubic-bezier(.2,.8,0,1)';
  const span = T.wake - T.disc, SOFT = 'cubic-bezier(.3,.7,.2,1)', PULL = 'cubic-bezier(.45,0,.35,1)';
  // The eye is 44cqw above the slot. Perspective sits in the transform itself: Safari
  // ignores it when it is set on the feed.
  const at = (y, z, tilt = 90) => `perspective(130cqw) translate3d(0,${44 + y}cqw,${z}cqw) rotateX(${tilt}deg) translateY(-44cqw)`;
  const LEVEL = 0.46, HALF = 0.7, GRAB = 0.77;
  play($('.g3Feed'), [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1 }], span, T.disc, 'linear');
  play($('.g3Disc'), [
    { transform: at(27, 14, 34), easing: SOFT },
    { transform: at(0, 16.5), offset: LEVEL, easing: PULL },
    { transform: at(0, 1.5), offset: HALF, easing: 'linear' },
    { transform: at(0, 1), offset: GRAB, easing: PULL },
    { transform: at(0, -14.2) },
  ], span, T.disc, 'linear');
  play($('.g3Disc img'), [{ transform: 'rotate(-150deg)' }, { transform: 'none' }], span * LEVEL, T.disc, SOFT);
  // its shadow gathers on the keys as it levels, then goes under the Mac with it
  play($('.g3Cast'), [
    { opacity: 0, transform: 'translateY(9cqw) scale(1.25)', easing: SOFT },
    { opacity: 0.5, transform: 'none', offset: LEVEL, easing: PULL },
    { opacity: 0.36, transform: 'translateY(-3.4cqw) scale(.97,.7)', offset: GRAB, easing: PULL },
    { opacity: 0, transform: 'translateY(-6cqw) scale(.94,.3)' },
  ], span, T.disc, 'linear');
  for (const q of ['.g3Under', '.g3Lip']) play($(q), [{ opacity: 0 }, { opacity: 0, offset: LEVEL }, { opacity: 1, offset: 0.58 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], span, T.disc, 'linear');
  // the motor catches: the smallest give in the Mac, once
  for (const q of ['.g3', '.g3Feed']) play($(q), [{ translate: '0 0' }, { translate: '0 -.22cqw', offset: 0.35 }, { translate: '0 0' }], 200, T.disc + span * HALF, HOUSE);
  play($('.g3Light'), [{ background: '#5c6a55', boxShadow: '0 0 0 rgb(168 230 60 / 0)' }, { background: '#c8f56a', boxShadow: '0 0 1.4cqw rgb(168 230 60 / .9)' }], 160, T.wake - 40);
  play($('.g3Warm'), [
    { opacity: 1, clipPath: 'inset(0)', background: '#0b0c0e' },
    { opacity: 1, clipPath: 'inset(0)', background: '#0b0c0e', offset: 0.93 },
    { opacity: 0, clipPath: 'inset(0)', background: '#dfe8ea' },
  ], T.wake + 120, 0, 'linear');
  play($('.g3Tube .screen8'), [{ transform: 'scale(.7,.004)', filter: 'brightness(4)' }, { transform: 'scale(1,.012)', filter: 'brightness(4)', offset: 0.35 }, { transform: 'scale(1)', filter: 'brightness(1)' }], 170, T.wake, HOUSE);
}
