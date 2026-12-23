/* The iPod mini. It was already playing when you got here, and it keeps its place
   while you look at the other lists. There is no audio: this is the screen only.
   Song lengths in seconds, from the album versions. */
const SECONDS = [402, 258, 268, 295, 322, 125, 303, 257, 276, 262];
const ALREADY_IN = 74;

const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

export function mountIpod(pod, songs, { motion, onSong }) {
  const $ = (q) => pod.querySelector(q);
  const title = $('.podTitle'), line = $('.podTitle span'), toggle = $('[data-pod="toggle"]');
  let track = 0, playing = true, at = ALREADY_IN, from = performance.now(), timer = 0;
  const now = () => at + (playing && motion ? (performance.now() - from) / 1000 : 0);

  function paint() {
    let t = now();
    if (t >= SECONDS[track]) {
      let i = track;
      while (t >= SECONDS[i]) { t -= SECONDS[i]; i = (i + 1) % songs.length; }
      load(i, t);
      return;
    }
    $('.podGone').textContent = clock(t);
    $('.podLeft').textContent = '-' + clock(SECONDS[track] - Math.floor(t));
    $('.podBar i').style.scale = (t / SECONDS[track]).toFixed(4) + ' 1';
  }

  // a title too long for the screen scrolls, the way the 2004 one did
  function fit() {
    const over = line.scrollWidth - title.clientWidth;
    title.classList.toggle('is-long', motion && over > 2);
    title.style.setProperty('--over', -Math.max(0, over) + 'px');
  }

  function load(i, t = 0) {
    track = i; at = t; from = performance.now();
    $('.podCount').textContent = (i + 1) + ' of ' + songs.length;
    line.textContent = songs[i].title;
    $('.podArtist').textContent = songs[i].sub;
    onSong(i);
    paint(); fit();
  }

  function setPlaying(on) {
    at = now(); from = performance.now(); playing = on;
    pod.classList.toggle('is-paused', !on);
    toggle.setAttribute('aria-label', on ? 'Pause' : 'Play');
    paint();
  }

  const go = (i) => { load((i + songs.length) % songs.length); if (!playing) setPlaying(true); };
  const shuffle = () => go(track + 1 + Math.floor(Math.random() * (songs.length - 1)));
  $('[data-pod="shuffle"]').onclick = shuffle;
  $('[data-pod="next"]').onclick = () => go(track + 1);
  $('[data-pod="back"]').onclick = () => (now() > 3 ? go(track) : go(track - 1));
  toggle.onclick = () => setPlaying(!playing);
  $('img').onclick = shuffle;

  load(0, ALREADY_IN);
  return {
    song: go,
    show(animate, active) {
      clearInterval(timer);
      paint();
      fit();
      if (!motion) return;
      timer = setInterval(paint, 250);
      if (!animate) return;
      const rest = getComputedStyle(pod).filter;
      const lifted = 'drop-shadow(12px 22px 12px rgb(19 23 30 / .19)) drop-shadow(5px 10px 6px rgb(19 23 30 / .12))';
      active.push(pod.animate([
        { transform: 'translate(-9%, -18%) rotate(-11deg) scale(1.23)', opacity: 0, filter: lifted },
        { offset: .15, transform: 'translate(-7%, -15%) rotate(-9deg) scale(1.21)', opacity: 1, filter: lifted, easing: 'cubic-bezier(.32,.2,.72,.52)' },
        { offset: .62, transform: 'rotate(-1deg)', filter: rest, easing: 'ease-out' },
        { offset: .78, transform: 'translateY(-.7%) rotate(.45deg) scale(1.012)', filter: rest, easing: 'ease-in-out' },
        { transform: 'none', filter: rest }
      ], { duration: 610, delay: 210, fill: 'backwards' }));
    },
    hide() { clearInterval(timer); },
  };
}
