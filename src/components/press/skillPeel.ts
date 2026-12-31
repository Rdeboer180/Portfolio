// The paper turns over a diagonal crease in the 274 × 512 sticker. Reflect
// the cut corner across that same crease so the front and back stay joined.
function ease(t: number, from: number, to: number) {
  const p = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return p * p * (3 - 2 * p);
}

function spring(t: number, delay: number, decay: number, frequency: number) {
  const x = Math.max(0, t - delay);
  return 1 - Math.exp(-x * decay) * (Math.cos(x * frequency) + decay / frequency * Math.sin(x * frequency));
}

export function stickerPeel(stage: HTMLElement) {
  const paper = stage.querySelector<HTMLElement>('.sketchPaper')!;
  const sticker = stage.querySelector<SVGSVGElement>('.sketchSticker')!;
  const lines = stage.querySelector<SVGSVGElement>('.sketchLines')!;
  const front = sticker.querySelector('polygon')!;
  const back = sticker.querySelector('path[data-fold]')!;
  const paint = sticker.querySelector('linearGradient')!;
  let frame = 0;

  function show(t: number) {
    const lift = ease(t, 0.18, 0.94) - ease(t, 1.48, 2.31);
    const pull = (spring(t, 0.35, 5, 6.65) - spring(t, 1.65, 5.6, 7.15)) * (1 - ease(t, 2.96, 3.24));
    const flap = 41 + 91 * lift;
    const slope = 0.82 + 0.18 * lift;
    const angle = Math.atan(slope) * 180 / Math.PI;
    const x = 329 - flap / slope;
    const y = 512 - flap;
    const depth = flap / (1 + slope * slope);
    front.setAttribute('points', `40,-15 345,-15 345,${y - 16 * slope} ${x - 15 / slope},527 40,527`);
    back.setAttribute('d', `M329 ${y - 0.2}V512H${x - 0.25}Z`);
    back.setAttribute('transform', `translate(329 ${y}) rotate(${-2 * angle}) scale(1 -1) translate(-329 ${-y})`);
    paint.setAttribute('y1', String(y));
    paint.setAttribute('x2', String(329 + depth * slope));
    paint.setAttribute('y2', String(y + depth));
    sticker.style.transform = `translate(${0.34 * pull}cqw, ${-0.27 * pull}cqw) rotate(${-1.46 * pull}deg)`;
    lines.style.transform = `rotate(${-3 - 7 * pull}deg) scale(${0.71 + 0.39 * pull})`;
    paper.style.transform = `rotate(${0.87 * pull}deg) translateY(${0.62 * pull}cqw)`;
  }

  show(0);
  return {
    play() {
      if (frame) return;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.max(0, now - start) / 1000;
        show(t < 3.24 ? t : 0);
        frame = t < 3.24 ? requestAnimationFrame(tick) : 0;
      };
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      show(0);
    },
  };
}
