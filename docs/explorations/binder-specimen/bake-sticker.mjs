// The skill tree sticker on the sheet under the binder: the level 16 character
// from the talent tree, cut out as vinyl. Baked, because the white die-cut is a
// filter over a clipped sprite, and Safari would redraw that on every hover.
//
//   node docs/explorations/binder-specimen/bake-sticker.mjs   (needs cwebp)
//
// Then build-home.mjs copies stickers/ to the site.
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '../../..');
const uri = (file, type) => `data:${type};base64,${readFileSync(join(repo, file)).toString('base64')}`;
const outfits = uri('src/images/press/level-16/outfits.webp', 'image/webp');
const goggles = uri('src/images/press/level-16/goggles.svg', 'image/svg+xml');
const hubot = uri('public/fonts/hubot-sans-latin.887b9396.woff2', 'font/woff2');

// The figure's layers match _skill-character.scss at data-level="16".
const page = `<style>
@font-face { font-family: Hubot; src: url(${hubot}); font-weight: 200 900; font-stretch: 75% 125%; }
* { margin: 0; box-sizing: border-box; }
body { width: 400px; height: 440px; background: transparent; }
#sticker { position: absolute; inset: 0; filter: url(#die-cut); }
.who { position: absolute; left: 12px; top: 18px; width: 376px; aspect-ratio: 3 / 4; clip-path: inset(-20px 0 33% 0); }
.who > i, .who > i::before, .who > i::after { position: absolute; inset: 0; background: url(${outfits}) 0 0 / 400% 200% no-repeat; }
.who > i { background: none; }
.who > i::before { content: ''; background: url(${goggles}) center / 100% 100%, url(${outfits}) 0 0 / 400% 200%; clip-path: inset(0 25% 75%); }
.who > i::after { content: ''; background-position: 66.66667% 100%; clip-path: inset(24.9% 0 0); }
.who > b { position: absolute; inset: 28% 19% 18%; background: linear-gradient(96deg, #ff9521, #de3603 16%, #982500 22%, #ed4a02 85%, #ff9621); clip-path: polygon(22% 0, 78% 0, 100% 100%, 53% 91%, 0 100%); }
svg { position: absolute; inset: 0; overflow: visible; }
text { font: 900 53px Hubot; font-stretch: 112%; letter-spacing: -1px; fill: #fff; text-anchor: middle; }
</style>
<svg width="0" height="0"><filter id="die-cut" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
  <feMorphology in="SourceAlpha" operator="dilate" radius="11"/><feGaussianBlur stdDeviation="4"/>
  <feComponentTransfer result="edge"><feFuncA type="linear" slope="16" intercept="-7.5"/></feComponentTransfer>
  <feFlood flood-color="#fff"/><feComposite in2="edge" operator="in" result="vinyl"/>
  <feMerge><feMergeNode in="vinyl"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter></svg>
<div id="sticker">
  <div class="who"><b></b><i></i></div>
  <svg viewBox="0 0 400 440">
    <path d="M24 328 Q200 366 376 328 L384 402 Q200 442 16 402Z" fill="#c23001" stroke="#1b1b1b" stroke-width="6" stroke-linejoin="round"/>
    <path id="arc" d="M10 388 Q200 428 390 388" fill="none"/><text><textPath href="#arc" startOffset="50%">SKILL TREE</textPath></text>
  </svg>
</div>`;

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 400, height: 440 }, deviceScaleFactor: 1.5 });
await tab.setContent(page);
await tab.evaluate(() => document.fonts.load('900 53px Hubot').then(() => document.fonts.ready));
mkdirSync(join(here, 'stickers'), { recursive: true });
const png = join(here, 'stickers/skill-tree.png');
await tab.screenshot({ path: png, omitBackground: true });
await browser.close();
const run = spawnSync('cwebp', ['-quiet', '-q', '86', '-alpha_q', '95', png, '-o', png.replace(/png$/, 'webp')], { encoding: 'utf8' });
if (run.status !== 0) throw new Error(`bake-sticker: ${run.error?.message ?? run.stderr}`);
rmSync(png);
console.log('wrote stickers/skill-tree.webp');
