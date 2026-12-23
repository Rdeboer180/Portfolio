/* A football seen from straight above, painted on the GPU. The skin is one flat
   texture wrapped round the ball, so a roll shows the panels, laces and mark that
   are really there, while the light stays put. The mark is unwrapped from the
   aerial artwork (football.svg): [along the ball x1000, degrees round it x10]. */
const MARK = [[232,41,142,44,139,3,205,2,201,-78,-32,-74,-29,8,35,6,38,47,-127,53,-211,-71,-361,-69,-357,17,-296,15,-293,58,-495,64,-489,151,-446,149,-427,332,-470,334,-460,419,-255,406,-248,448,-310,452,-297,535,-71,521,-85,438,-148,442,-155,400,9,389,108,506,200,496,180,376,270,370,340,304,317,98],[231,278,215,293,168,296,148,124,196,122,215,135],[45,129,65,303,-67,134],[-328,326,-348,145,-287,142,-266,322],[-167,317,-187,138,-56,311]];
export const GIRTH = 0.567;       // radius at the middle, as a share of half the length
const TW = 1024, TH = 2048, NAVY = [-25, 65], TAU = Math.PI * 2;

const VERT = `#version 300 es
in vec2 p; out vec2 q; uniform vec2 box; void main(){ q = p * box; gl_Position = vec4(p.x, -p.y, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
in vec2 q; out vec4 ink;
uniform sampler2D skin, relief; uniform float roll, smear, px; uniform vec3 sun;
const float G = ${GIRTH}, TAU = 6.2831853;
vec2 wrap(float u, float a){ return vec2(u * .5 + .5, a / TAU); }
void main(){
  float u = clamp(q.x, -.9995, .9995), e = 1. - u * u, r = G * pow(e, .7);
  float slope = G * .7 * pow(e, -.3) * -2. * u;
  float edge = (r - abs(q.y)) / sqrt(1. + slope * slope);
  float cover = smoothstep(-px * .75, px * .75, edge) * (1. - smoothstep(.985 - px, .985 + px, abs(q.x)));
  if (cover <= 0.) { ink = vec4(0.); return; }
  float s = clamp(q.y / max(r, .001), -.9995, .9995), a = asin(s), c = cos(a);
  vec2 at = wrap(u, a - roll), dx = dFdx(at), dy = dFdy(at);
  vec3 base = vec3(0.);
  for (int i = 0; i < 9; i++) base += pow(textureGrad(skin, at + vec2(0., (float(i) - 4.) / 8. * smear / TAU), dx, dy).rgb, vec3(2.2));
  base /= 9.;
  float crisp = 1. - smoothstep(.02, .3, abs(smear));
  vec2 t = vec2(1.5 / 1024., 1.5 / 2048.);
  float hu = textureGrad(relief, at + vec2(t.x, 0.), dx, dy).r - textureGrad(relief, at - vec2(t.x, 0.), dx, dy).r;
  float ha = textureGrad(relief, at + vec2(0., t.y), dx, dy).r - textureGrad(relief, at - vec2(0., t.y), dx, dy).r;
  vec3 n = normalize(vec3(-slope, s, c));
  vec3 along = normalize(vec3(1., slope * s, slope * c)), round_ = vec3(0., c, -s);
  n = normalize(n - (along * hu + round_ * ha) * 1.5 * mix(.35, 1., crisp));
  float lit = max(dot(n, sun), 0.), wrapLit = max((dot(n, sun) + .35) / 1.35, 0.);
  vec3 h = normalize(sun + vec3(0., 0., 1.));
  float gloss = pow(max(dot(n, h), 0.), 26.) * .2 + pow(max(dot(n, h), 0.), 7.) * .07;
  float bounce = pow(1. - c * .98, 2.) * max(-dot(n, vec3(sun.xy, 0.)), 0.) * .16;
  vec3 col = base * (.2 + .34 * wrapLit + .86 * lit) + vec3(1., .97, .9) * gloss + base * bounce;
  col *= mix(.62, 1., smoothstep(0., .13, edge));
  ink = vec4(pow(col, vec3(1. / 2.2)), 1.) * cover;
}`;

const sheet = () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; return [c, c.getContext('2d')]; };
const X = (u) => (u + 1) / 2 * TW;
const Y = (deg) => ((deg % 360 + 360) % 360) / 360 * TH;
// draw once at an angle and again a full turn away, so nothing is cut at the join
function around(ctx, deg, draw) {
  for (const turn of [-TH, 0, TH]) { ctx.save(); ctx.translate(0, Y(deg) + turn); draw(); ctx.restore(); }
}
const band = (ctx, deg, tall, fill) => around(ctx, deg, () => { ctx.fillStyle = fill; ctx.fillRect(0, -tall / 2, TW, tall); });

function paintSkin() {
  const [c, x] = sheet(), [r, h] = sheet(), deg = TH / 360;
  h.fillStyle = '#808080'; h.fillRect(0, 0, TW, TH);
  // pebbled leather
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0, y = 0; y < TH; j++, y += 9.5) for (let i = -1; i < TW / 11; i++) {
    const px = i * 11 + (j % 2) * 5.5 + rnd() * 3, py = y + rnd() * 3, k = 3.6 + rnd() * 1.3;
    h.fillStyle = 'rgba(178,178,178,.55)'; h.beginPath(); h.arc(px, py, k, 0, TAU); h.fill();
    h.fillStyle = 'rgba(214,214,214,.5)'; h.beginPath(); h.arc(px, py, k * 0.5, 0, TAU); h.fill();
  }
  // four panels, gold and navy in turn
  x.fillStyle = '#c9a865'; x.fillRect(0, 0, TW, TH);
  for (const start of [NAVY[0], NAVY[0] + 180]) around(x, start, () => { x.fillStyle = '#23456a'; x.fillRect(0, 0, TW, 90 * deg); });
  // the mark, on both navy panels
  const mark = new Path2D();
  MARK.forEach((s) => { for (let i = 0; i < s.length; i += 2) mark[i ? 'lineTo' : 'moveTo'](X(s[i] / 1000), s[i + 1] / 10 * deg); mark.closePath(); });
  for (const turn of [0, 180]) {
    around(x, turn, () => { x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = '#b9953f'; x.stroke(mark); x.fillStyle = '#fff4d9'; x.fill(mark); });
    around(h, turn, () => { h.globalAlpha = 0.35; h.lineJoin = 'round'; h.lineWidth = 9; h.strokeStyle = '#c8c8c8'; h.stroke(mark); h.fillStyle = '#b8b8b8'; h.fill(mark); });
  }
  // seams sit low
  for (const s of [-25, 65, 155, 245]) {
    band(x, s, 7, 'rgba(8,20,34,.85)'); band(x, s + 1.1, 2, 'rgba(240,214,150,.4)');
    band(h, s, 16, 'rgba(70,70,70,.5)'); band(h, s, 8, '#303030');
  }
  // the laces: a spine and nine bars, raised
  around(x, NAVY[0], () => {
    x.fillStyle = 'rgba(4,14,26,.5)'; x.fillRect(X(-0.45), -9, X(0.45) - X(-0.45), 18);
    for (let i = 0; i < 9; i++) {
      const at = X(-0.42 + i * 0.105);
      x.fillStyle = 'rgba(4,14,26,.6)'; x.beginPath(); x.roundRect(at - 9, -57, 21, 118, 9); x.fill();
      x.fillStyle = '#f6efdf'; x.beginPath(); x.roundRect(at - 8, -58, 16, 114, 8); x.fill();
    }
  });
  around(h, NAVY[0], () => {
    for (let i = 0; i < 9; i++) {
      const at = X(-0.42 + i * 0.105);
      for (const [w, v] of [[18, 170], [13, 215], [7, 250]]) { h.fillStyle = `rgb(${v},${v},${v})`; h.beginPath(); h.roundRect(at - w / 2, -58, w, 114, w / 2); h.fill(); }
    }
  });
  return [c, r];
}

/** Returns draw(roll, smear, yaw) in radians, or null when the browser has no WebGL2. */
export function mountFootball(canvas, half) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('football: ' + gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(program, s);
  }
  gl.linkProgram(program); gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const uni = Object.fromEntries(['skin', 'relief', 'roll', 'smear', 'px', 'sun', 'box'].map((k) => [k, gl.getUniformLocation(program, k)]));
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  paintSkin().forEach((img, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  });
  gl.uniform1i(uni.skin, 0); gl.uniform1i(uni.relief, 1); gl.uniform2f(uni.box, half[0], half[1]);
  return (roll, smear, yaw) => {
    const w = Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1)), h = Math.round(w * half[1] / half[0]);
    if (!w) return;
    if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    // the lamp is fixed over the desk, so turn it back by however far the ball is turned
    const lx = -0.5, ly = -0.55, c = Math.cos(yaw), s = Math.sin(yaw), n = Math.hypot(lx, ly, 0.82);
    gl.uniform3f(uni.sun, (lx * c + ly * s) / n, (-lx * s + ly * c) / n, 0.82 / n);
    gl.uniform1f(uni.roll, roll); gl.uniform1f(uni.smear, smear); gl.uniform1f(uni.px, 2 * half[0] / w);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}
