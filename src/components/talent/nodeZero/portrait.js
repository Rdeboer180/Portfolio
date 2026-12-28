import { DrawRyan } from './illustration';
import { choices, names } from './tools';

// The large portrait and the playable character share a pose sampler and a clock.
export function mountPortrait({
  $,
  stage,
  veil,
  frame,
  cancel,
  listen,
  seg,
  motion,
  Valley,
  S,
  hold,
  dismiss,
  stopPlayback,
  returnFocus,
  isPaused,
  isPlaying,
}) {
  let avatarRig, lastOutfit;
  function equip(i) {
    const hero = $('#hero'),
      id = choices[i];
    hero.innerHTML = DrawRyan.render(i, id);
    avatarRig = DrawRyan.rig(hero.firstElementChild, i, id);
    avatarRig.pose(0, { still: motion.matches });
    lastOutfit = i;
    hero.setAttribute('aria-label', 'See Ryan up close, level ' + S[i].lv + ' with ' + names[id]);
  }
  const hero = $('#hero');
  const moves = [
    ['breath', 'Breathe', 'M9 13V4m-3 3 3-3 3 3M15 11v9m-3-3 3 3 3-3M4 12q-2 4 0 7m16-7q2-4 0-7'],
    ['blink', 'Blink', 'M3 10q9 9 18 0M6 13l-2 3m6-1-1 3m5-3 1 3m3-5 2 3'],
    ['glance', 'Glance', 'M2 12Q12-2 22 12Q12 26 2 12ZM18 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z'],
    ['brow', 'Brow lift', 'M3 11q4-3 8 0m3-3q3-4 7-2M4 15q3-3 6 0m5 0q3-3 6 0M7 15v1m11-1v1'],
    ['smile', 'Half smile', 'M4 14q10 9 16-2M7 7v2m10-2v2'],
    ['nod', 'Nod', 'M14 19a8 8 0 1 1 5-8m-4-3 4 4 3-5M7 10v1m5-1v1m-5 3q2 2 5 0'],
    ['grip', 'Grip', 'M8 11V6q0-3 3-1v5-6q2-2 3 0v6-4q3-2 3 1v4-2q3-2 3 1v4l-3 7H9l-6-9q-1-3 2-2l3 3z'],
    ['cape', 'Cape lift', 'M3 8h10a3 3 0 1 0-3-3M4 12h15a2 2 0 1 0-2-2M2 16h11a3 3 0 1 1-3 3'],
    ['spark', 'Pen glint', 'M10 3Q11 11 18 12Q11 13 10 21Q9 13 2 12Q9 11 10 3ZM19 2V8M16 5H22M20 16V20M18 18H22'],
  ];
  const icon = (d) =>
    `<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="${d}"/></svg>`;
  const levelMarkup = S.map(
    (s, i) =>
      `<button type="button" data-chapter="${i}" aria-label="Level ${s.lv}, ${S[i].title}">${s.lv}</button>`
  ).join('');
  const moveMarkup = moves
    .map(
      ([key, label, d]) =>
        `<button type="button" data-move="${key}" aria-pressed="false">${icon(d)}<span>${label}</span></button>`
    )
    .join('');
  const markup = `<article id="portraitStudy">
   <div class="drawing">
    <div id="portraitArt" role="img"></div>
    <div class="lens" role="group" aria-label="View"><button data-crop="face">Face</button><button data-crop="body">Full outfit</button></div>
   </div>
   <div class="tuning">
    <div aria-live="polite" aria-atomic="true"><p class="lvline"></p><h2 id="ct"></h2></div>
    <h3 id="ageLabel">Pick a level</h3><div class="selectors" role="group" aria-labelledby="ageLabel">${levelMarkup}</div>
    <h3 id="tryMotion">Try a movement</h3><div class="actions" role="group" aria-labelledby="tryMotion">${moveMarkup}</div>

    <p class="reduced">Motion is off. You can still compare levels.</p>
   </div>
   <button id="closePortrait" type="button" aria-label="Close portrait">${icon('M6 6l12 12M6 18 18 6')}</button>
 </article>`;
  let study = null,
    portrait = null,
    lens = '',
    anim = 0,
    until = 0,
    start = 0,
    breeze = -10000,
    chosen = '',
    began = 0,
    hovering = false;
  let eye = [0, 0],
    aim = [0, 0],
    wind = 0,
    holdTime = 0;

  const calm = () => {
    hovering = false;
    aim = [0, 0];
  };
  function selectMotion(active) {
    if (!study || chosen === active) return;
    chosen = active;
    study
      .querySelectorAll('[data-move]')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.move === active));
  }
  function setLens(view) {
    if (view === lens) return;
    lens = view;
    const svg = study.querySelector('#portraitArt>svg');
    svg.setAttribute('viewBox', view === 'face' ? '94 -18 196 226' : '0 -4 384 516');
    svg.setAttribute('preserveAspectRatio', view === 'face' ? 'xMidYMin meet' : 'xMidYMid meet');
    study.querySelectorAll('[data-crop]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.crop === view));
  }
  function inspect(i, view) {
    if (!portrait || i !== portrait.k) {
      const el = study.querySelector('#portraitArt'),
        id = choices[i];
      el.innerHTML = DrawRyan.render(i, id).replaceAll('id="', 'id="detail-').replaceAll('url(#', 'url(#detail-');
      portrait = DrawRyan.rig(el.firstElementChild, i, id);
      portrait.pose(0, { still: motion.matches });
      el.setAttribute('aria-label', 'Ryan at level ' + S[i].lv + ' with ' + names[id]);
      study.style.setProperty('--tool', `var(--tool-tier-${i + 1})`);
      study.querySelector('.lvline').textContent = 'LV ' + S[i].lv + ' / ' + names[id];
      study.querySelector('#ct').innerHTML = S[i].title + '<b>.</b>';
      study
        .querySelectorAll('[data-chapter]')
        .forEach((b) => b.setAttribute('aria-pressed', +b.dataset.chapter === i));
      study.querySelector('[data-move="grip"] span').textContent = i === 6 ? 'Lower hand' : 'Grip';
      const cape = study.querySelector('[data-move="cape"]');
      cape.disabled = i < 5;
      cape.querySelector('span').textContent = i < 5 ? 'Cape · LV 12' : 'Cape lift';
      study.querySelector('[data-move="spark"] span').textContent = id === 14 ? 'AI sparkles' : 'Tool shine';
      lens = '';
      selectMotion('');
    }
    setLens(view);
  }
  function startRelease() {
    if (!portrait || portrait.k !== 6 || motion.matches) return;
    breeze = performance.now();
    portrait.pose(holdTime, { release: 0, look: eye, wind });
  }
  function open(i) {
    if (!study) {
      stopPlayback();
      if (!veil.hidden) dismiss();
      returnFocus(hero);
      veil.innerHTML = markup;
      veil.hidden = false;
      veil.scrollTop = 0;
      hold(true);
      study = veil.querySelector('#portraitStudy');
      inspect(i, 'face');
      calm();
      study.onclick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        const d = b.dataset;
        if (b.id === 'closePortrait') return dismiss();
        if (d.move) {
          setLens(['grip', 'cape', 'spark'].includes(d.move) ? 'body' : 'face');
          selectMotion(d.move);
          began = performance.now();
          if (d.move === 'grip') startRelease();
        } else {
          selectMotion('');
          if (d.crop) {
            setLens(d.crop);
            if (d.crop === 'body') startRelease();
          }
          if (d.chapter !== undefined) {
            inspect(+d.chapter, lens);
            breeze = performance.now();
            if (lens === 'body') startRelease();
          }
        }
        wake();
      };
      holdTime = 0;
      study.querySelector('[aria-pressed=true][data-chapter]').focus({ preventScroll: true });
      wake();
    }
  }
  function close() {
    if (!study) return;
    study.remove();
    portrait = study = null;
    chosen = lens = '';
    calm();
    eye = [0, 0];
    wind = 0;
    breeze = -10000;
  }
  function stopIdle() {
    cancel(anim);
    anim = 0;
    start = 0;
  }
  function updatePose(n) {
    anim = 0;
    if (motion.matches || document.hidden || (!study && (isPaused() || !veil.hidden)) || n > until) {
      start = 0;
      return;
    }
    if (!start) start = n - holdTime * 1000;
    const seconds = (holdTime = (n - start) / 1000);
    wind += (Number(hovering) - wind) * 0.068;
    eye = eye.map((v, i) => v + 0.125 * (aim[i] - v));
    if (n - began > (chosen === 'grip' && portrait?.k === 6 ? 3620 : 1720)) selectMotion('');
    const options = {
      look: eye,
      wind,
      gust: Math.sin(Math.PI * seg(n, breeze, breeze + 950)),
      focus: chosen,
      elapsed: (n - began) / 1e3,
      release: (n - breeze) / 1e3,
    };
    if (portrait) portrait.pose(seconds, options);
    else if (!isPlaying()) {
      avatarRig.pose(seconds, options);
      Valley.pose(seconds);
    }
    if (!isPlaying()) anim = frame(updatePose);
    else start = 0;
  }
  function wake() {
    if (motion.matches || document.hidden || isPlaying()) return;

    until = performance.now() + 10500;
    if (!anim) anim = frame(updatePose);
  }
  function pulse(i) {
    breeze = i >= 5 ? performance.now() : -10000;
    if (i === 6) avatarRig.pose(holdTime, { release: 0 });
    wake();
  }
  function sample(t, gust = 0, release = 6) {
    const still = motion.matches;
    holdTime = t;
    avatarRig.pose(t, { gust: still ? 0 : gust, still, release });
    Valley.pose(still ? 0 : t);
  }
  listen(hero, 'click', () => open(lastOutfit));
  listen(stage, 'pointermove', (e) => {
    if (!e.isTrusted || e.pointerType === 'touch') return;
    const el = e.target.closest('#hero,#portraitArt');
    if (el) {
      const r = el.getBoundingClientRect();
      hovering = true;
      aim = [(2 * (e.clientX - r.left)) / r.width - 1, (2 * (e.clientY - r.top)) / r.height - 1];
    } else calm();
    wake();
  });
  listen(stage, 'pointerleave', () => {
    if (hovering) {
      calm();
      wake();
    }
  });
  listen(stage, 'pointerdown', wake);
  listen(stage, 'keydown', wake, true);
  listen(document, 'visibilitychange', () => {
    if (document.hidden) stopIdle();
  });
  listen(motion, 'change', () => {
    stopIdle();
    sample(0);
    selectMotion('');
    portrait?.pose(0, { still: motion.matches });
  });

  return {
    equip,
    seek: sample,
    pulse,
    close,
    showRelease(trigger) {
      open(6);
      returnFocus(trigger);
      setLens('body');
      if (!motion.matches) {
        selectMotion('grip');
        began = performance.now();
        startRelease();
        wake();
      }
      study
        .querySelector(motion.matches ? '[data-crop="body"]' : '[data-move="grip"]')
        .focus({ preventScroll: true });
    },
  };
}
