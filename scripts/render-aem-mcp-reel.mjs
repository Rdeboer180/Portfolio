/** Record the AEM Design System 2026 reel (scripts/aem-mcp-reel/reel.html) to
 *  public/assets/portfolio-safe/aem-component-system/mcp-reel.mp4, frame by frame through
 *  seek(t), with its poster and captions. The poster is the opening frame at
 *  2.8s: the title set on the canvas colour. The homepage card has just slotted in
 *  showing its art, so the reel opens on type rather than repeating it. The captions come from the page's own cue list
 *  (window.CUES), so they cannot drift from what is on screen.
 *
 *  STILLS=/some/dir STILL_AT=2.8,22.6,57,72 writes review stills and skips the video.
 *  VTT_ONLY=1 rewrites the captions alone.
 *  STILL_SET=1 writes the study's figures (scripts/aem-mcp-reel/stills.json) to
 *  public/images/work/aem-design-system/ and stops; the real-file versions are
 *  shot at the same moments by render-aem-real-reel.mjs. */
import path from 'node:path'; import fs from 'node:fs'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'scripts/aem-mcp-reel/reel.html');
const out = path.join(root, process.env.OUT || 'public/assets/portfolio-safe/aem-component-system/mcp-reel.mp4');
const FPS = 30, POSTER_AT = Number(process.env.POSTER_AT || 2.8), CRF = process.env.CRF || '23';
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.addInitScript(() => { window.__record = true; });
await page.goto('file://' + src, { waitUntil: 'networkidle' });
await page.evaluate(() => window.__ready);
const T = await page.evaluate(() => window.T_END);

if (process.env.STILL_SET) {
  const dir = path.join(root, 'public/images/work/aem-design-system');
  for (const { k, at } of JSON.parse(fs.readFileSync(path.join(root, 'scripts/aem-mcp-reel/stills.json'), 'utf8'))) {
    await page.evaluate(t => window.seek(t), at); await page.screenshot({ type: 'jpeg', quality: 85, path: path.join(dir, `${k}.jpg`) }); }
  await browser.close(); process.exit(0);
}
if (process.env.STILLS) {
  fs.mkdirSync(process.env.STILLS, { recursive: true });
  for (const at of (process.env.STILL_AT || '2.8').split(',').map(Number)) {
    await page.evaluate(t => window.seek(t), at);
    const file = path.join(process.env.STILLS, `reel-${at.toFixed(1).padStart(4, '0')}s.png`);
    await page.screenshot({ type: 'png', path: file }); console.log(file);
  }
  await browser.close(); process.exit(0);
}

// captions: one cue per message, in the order they appear
const { LOG, CAPS, T: marks } = await page.evaluate(() => window.CUES);
const ts = (s) => { const ms = Math.round(s * 1000), p = (n, l = 2) => String(n).padStart(l, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}.${p(ms % 1000, 3)}`; };
const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/\s*\n\s*/g, ' ');
const cues = [[0.3, marks.artOut, 'AEM Design System. Systematized in Figma over MCP, in 3 weeks. It started as a CSS branch and a handful of author frames.']];
// a beat's heading rides on the first message of that beat, so no cue flashes by
const events = LOG.map((b) => ({ at: b.at, text: b.k === 'p' ? `Ryan, ${b.when}: “${plain(b.text)}”` : `Claude: “${plain(b.text)}”` }));
CAPS.forEach(([at, k, h]) => { const e = events.find((ev) => ev.at >= at); e.at = at; e.text = `${k.replace(/^\d+ · /, '')}. ${h}\n${e.text}`; });
events.forEach((e, i) => cues.push([e.at, Math.min(i + 1 < events.length ? events[i + 1].at : marks.board, e.at + 7), e.text]));
cues.push([marks.board + .3, marks.fly + .2, 'The camera pulls back from Code Connect to the whole library on one board: every template at four breakpoints, the Teaser pages, Code Connect and the cover.']);
cues.push([marks.fly + .2, marks.end + 1.4, 'The cover lifts off the board and fills the frame. 3 weeks, 17 November to 8 December 2026. Four months by hand in 2021.']);
cues.push([marks.end + 1.4, marks.stop, '44 component sets. 129 variables tied to CSS names. A spec on 30 of 30 pages, facts first, then rules. 23 sets linked to code through Code Connect. Code is the source of truth: measure the CSS before drawing. Built with Claude Code over the Figma MCP connection. Ryan made the calls.']);
fs.writeFileSync(out.replace(/\.mp4$/, '.vtt'), 'WEBVTT\n\n' + cues.map(([a, b, text], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${text}\n`).join('\n'));
if (process.env.VTT_ONLY) { await browser.close(); console.log(`wrote ${cues.length} cues`); process.exit(0); }

const ff = spawn('/opt/homebrew/bin/ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
const frames = Math.round(FPS * T);
for (let i = 0; i < frames; i++) {
  await page.evaluate(t => window.seek(t), i / FPS);
  const png = await page.screenshot({ type: 'png' });
  if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
}
ff.stdin.end();
await new Promise((res, rej) => ff.on('exit', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
await page.evaluate(t => window.seek(t), POSTER_AT);
await page.screenshot({ type: 'jpeg', quality: 88, path: out.replace(/\.mp4$/, '-poster.jpg') });

await browser.close();
console.log(`wrote ${frames} frames (${T.toFixed(2)}s @ ${FPS}fps) + poster @ ${POSTER_AT}s + ${cues.length} cues -> ${path.relative(root, out)}`);
