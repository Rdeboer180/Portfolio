/* Four stars and six bubbles inside a glass sphere. A roll is a rotation matrix; the glass bends what is behind it. */
const R = 59.5;
const STARS = [[-0.213, -0.282, 0.44], [0.282, -0.213, 0.48], [-0.282, 0.213, 0.5], [0.213, 0.282, 0.42]];
const BUBBLES = [[0.06, -0.55, 0.28, 1.2], [-0.52, 0.02, 0.18, 0.8], [0.47, 0.36, 0.12, 1], [-0.08, 0.58, 0.3, 0.7], [0.58, -0.14, -0.1, 0.9], [0.1, 0.02, -0.35, 1.3]];
const LENS = 1.35;
const lens = (t) => LENS / (1 + (LENS - 1) * t);
const STAR_IN = STARS.map(([x, y, t]) => ({ p: [x / lens(t), y / lens(t), -t], k: 1.06 / lens(t) }));
const BUBBLE_IN = BUBBLES.map(([x, y, t, r]) => ({ p: [x / lens(t), y / lens(t), -t], r: r / lens(t) }));
const HALF = (() => {
    const l = [-0.45, -0.55, -0.7], n = Math.hypot(l[0], l[1], l[2]);
    const h = [l[0] / n, l[1] / n, l[2] / n - 1], k = Math.hypot(h[0], h[1], h[2]);
    return h.map((v) => v / k);
})();
const n3 = (v) => v.toFixed(3);
export const BALL_REST = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const STILL = { x: 0, y: 0 };
export function rollTurn(m, dx, dy, radius) {
    const d = Math.hypot(dx, dy);
    if (d < 1e-4)
        return m;
    const kx = dy / d, ky = -dx / d, th = d / radius;
    const c = Math.cos(th), s = Math.sin(th), t = 1 - c;
    const r = [t * kx * kx + c, t * kx * ky, s * ky, t * kx * ky, t * ky * ky + c, -s * kx, -s * ky, s * kx, c];
    const out = new Array(9).fill(0);
    for (let i = 0; i < 3; i += 1)
        for (let j = 0; j < 3; j += 1)
            for (let k = 0; k < 3; k += 1)
                out[i * 3 + j] += r[i * 3 + k] * m[k * 3 + j];
    return out;
}
const inGlass = (m, p) => {
    const x = m[0] * p[0] + m[1] * p[1] + m[2] * p[2];
    const y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2];
    const t = -(m[6] * p[0] + m[7] * p[1] + m[8] * p[2]);
    const g = lens(t);
    return { x: 60 + x * g * R, y: 60 + y * g * R, g, t };
};
const starAt = (m, i) => {
    const { p, k } = STAR_IN[i];
    const { x, y, g, t } = inGlass(m, p);
    const s = g * k;
    let nx = -m[2], ny = -m[5], nz = -m[8];
    if (nz > 0) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
    }
    const lit = Math.min(1, Math.max(0, (nx * HALF[0] + ny * HALF[1] + nz * HALF[2] - 0.9) / 0.06));
    return {
        transform: `matrix(${n3(m[0] * s)} ${n3(m[3] * s)} ${n3(m[1] * s)} ${n3(m[4] * s)} ${n3(x)} ${n3(y)})`,
        opacity: n3(Math.min(0.96, Math.max(0.35, 0.55 + 0.8 * t))),
        glint: n3(0.5 * lit * lit),
    };
};
const bubbleAt = (m, i) => {
    const { x, y, g, t } = inGlass(m, BUBBLE_IN[i].p);
    return { cx: n3(x), cy: n3(y), r: n3(BUBBLE_IN[i].r * g), opacity: n3(Math.min(0.9, Math.max(0.25, 0.55 + 0.6 * t))) };
};
const swimAt = (m) => {
    const lx = m[0] * HALF[0] + m[3] * HALF[1] + m[6] * HALF[2];
    const ly = m[1] * HALF[0] + m[4] * HALF[1] + m[7] * HALF[2];
    const lz = m[2] * HALF[0] + m[5] * HALF[1] + m[8] * HALF[2];
    return { x: 1.8 * Math.sin(2.3 * lx + 1.7 * lz + 0.4), y: 1.8 * Math.sin(2.9 * ly - 1.1 * lx + 1.2), k: 1 + 0.07 * Math.sin(3.3 * lz + 2.1 * ly) };
};
const SWIM_REST = swimAt(BALL_REST);
const WIN = { x: 38.5, y: 29 };
const glareAt = (m, drag) => {
    const w = swimAt(m);
    const ox = w.x - SWIM_REST.x + drag.x, oy = w.y - SWIM_REST.y + drag.y;
    const n = Math.hypot(drag.x, drag.y), a = (Math.atan2(drag.y, drag.x) * 180) / Math.PI, k = w.k / SWIM_REST.k;
    return {
        glare: `translate(${n3(WIN.x + ox)} ${n3(WIN.y + oy)}) rotate(${n3(a)}) scale(${n3(k * (1 + 0.036 * n))} ${n3(k * (1 - 0.015 * n))}) rotate(${n3(-a)}) translate(${-WIN.x} ${-WIN.y})`,
        sheen: `translate(${n3(ox * 0.5)} ${n3(oy * 0.5)})`,
    };
};
export function paintStars(root, m, drag = STILL) {
    const part = (name) => root.querySelector(`[data-part="${name}"]`);
    STAR_IN.forEach((_, i) => {
        const a = starAt(m, i);
        part(`star-${i}`)?.setAttribute('transform', a.transform);
        part(`star-${i}`)?.setAttribute('opacity', a.opacity);
        part(`glint-${i}`)?.setAttribute('opacity', a.glint);
    });
    BUBBLE_IN.forEach((_, i) => {
        const b = bubbleAt(m, i), el = part(`bubble-${i}`);
        if (!el)
            return;
        el.setAttribute('cx', b.cx);
        el.setAttribute('cy', b.cy);
        el.setAttribute('r', b.r);
        el.setAttribute('opacity', b.opacity);
    });
    const g = glareAt(m, drag);
    part('glare')?.setAttribute('transform', g.glare);
    part('sheen')?.setAttribute('transform', g.sheen);
}
