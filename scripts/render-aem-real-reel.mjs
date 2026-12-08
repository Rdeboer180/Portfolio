/** Record the AEM Component System password-only reel and seal it.
 *
 *  The reel shows real components from the AEM Components Figma file, so its page
 *  and stills live in assets-raw/aem-real-reel/ (gitignored) and nothing readable
 *  ships. The page is the locked reel's session replayed on the real file
 *  (scripts/aem-real-reel/prep-session.py, then build-session.py), so it keeps
 *  the locked reel's timing and its captions. This script records
 *  assets-raw/aem-real-reel/session/reel.html to an mp4,
 *  poster and captions under assets-raw/aem-real-reel/out/, then encrypts the three
 *  into one file, public/assets/portfolio-safe/aem-component-system/real-reel.bin.
 *  The site decrypts it in the browser after the password (src/utils/sealedMedia.ts).
 *
 *  Sealing: AES-256-GCM. Keys come from PBKDF2-SHA256 over the password's core
 *  (250,000 rounds, the /lab/ derivation), so "#showWork" and "showwork" open it
 *  alike. The passwords are read from REEL_PASSWORDS, never written down here.
 *
 *  STILLS=/dir STILL_AT=5,20,40 writes review stills and stops.
 *  SEAL_ONLY=1 re-seals the last recording.
 *  STILL_SET=1 shoots the study's figures on the real file instead (the frames in
 *  scripts/aem-mcp-reel/stills.json, the same moments as the public stills) and
 *  seals them to real-stills.bin, one asset per figure, for the unlocked study. */
import path from 'node:path'; import fs from 'node:fs'; import crypto from 'node:crypto';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'assets-raw/aem-real-reel/session/reel.html');
const outDir = path.join(root, 'assets-raw/aem-real-reel/out');
const sealed = path.join(root, 'public/assets/portfolio-safe/aem-component-system/real-reel.bin');
const FPS = 30, POSTER_AT = Number(process.env.POSTER_AT || 2.2), CRF = process.env.CRF || '22';
fs.mkdirSync(outDir, { recursive: true });
const STILL_SET = JSON.parse(fs.readFileSync(path.join(root, 'scripts/aem-mcp-reel/stills.json'), 'utf8'));
const stillDir = path.join(outDir, 'stills'), sealedStills = sealed.replace('real-reel.bin', 'real-stills.bin');
const mp4 = path.join(outDir, 'real-reel.mp4'), poster = path.join(outDir, 'real-reel-poster.jpg'), vtt = path.join(outDir, 'real-reel.vtt');

if (!process.env.SEAL_ONLY) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(() => { window.__record = true; });
  await page.goto('file://' + src, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.__ready);
  const T = await page.evaluate(() => window.T_END);
  if (process.env.STILLS) {
    fs.mkdirSync(process.env.STILLS, { recursive: true });
    for (const at of (process.env.STILL_AT || '2').split(',').map(Number)) {
      await page.evaluate((t) => window.seek(t), at);
      const f = path.join(process.env.STILLS, `real-${at.toFixed(1).padStart(4, '0')}s.png`);
      await page.screenshot({ type: 'png', path: f }); console.log(f);
    }
    await browser.close(); process.exit(0);
  }
  if (process.env.STILL_SET) {
    fs.mkdirSync(stillDir, { recursive: true });
    for (const { k, at } of STILL_SET) { await page.evaluate((t) => window.seek(t), at); await page.screenshot({ type: 'jpeg', quality: 84, path: path.join(stillDir, `${k}.jpg`) }); }
    await browser.close(); console.log(`shot ${STILL_SET.length} stills on the real file`);
  } else {
  // same session, same timing: the locked reel's captions fit this one exactly
  fs.copyFileSync(path.join(root, 'public/assets/portfolio-safe/aem-component-system/mcp-reel.vtt'), vtt);
  const ff = spawn('/opt/homebrew/bin/ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
  const frames = Math.round(FPS * T);
  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => window.seek(t), i / FPS);
    const png = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('exit', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
  await page.evaluate((t) => window.seek(t), POSTER_AT);
  await page.screenshot({ type: 'jpeg', quality: 86, path: poster });
  await browser.close();
  console.log(`recorded ${frames} frames (${T}s) + poster + captions`);
  }
}

// seal: one random content key for the payload, wrapped once per accepted password
// with a key derived from that password's core and the site's sealing salt
// (SEAL_SALT in src/utils/sealedMedia.ts). File: "RDS2" · n · n × (iv 12 · wrapped
// key 48) · iv 12 · ciphertext of (manifest length u32 · manifest JSON · bytes).
const SEAL_SALT = 'pKTPA4rG8+4fOM4ZoLM9hg==';
const pws = (process.env.REEL_PASSWORDS || '').split('\n').map((s) => s.trim()).filter(Boolean);
if (!pws.length) { console.error('set REEL_PASSWORDS: the accepted passwords, one per line'); process.exit(1); }
const core = (v) => v.normalize('NFKC').trim()
  .replace(/^[\s"'`“”‘’([{<]+|[\s"'`“”‘’)\]}>.,;:!?]+$/g, '')
  .replace(/^pass(?:word)?\s*[:=-]?\s*/i, '')
  .replace(/^[\s"'`“”‘’]*#+/, '').toLowerCase();
const gcm = (key, iv, data) => { const c = crypto.createCipheriv('aes-256-gcm', key, iv); return Buffer.concat([c.update(data), c.final(), c.getAuthTag()]); };
const parts = (process.env.STILL_SET ? STILL_SET.map(({ k }) => [k, 'image/jpeg', path.join(stillDir, `${k}.jpg`)]) : [['video', 'video/mp4', mp4], ['poster', 'image/jpeg', poster], ['captions', 'text/vtt', vtt]])
  .map(([k, type, f]) => ({ k, type, buf: fs.readFileSync(f) }));
const target = process.env.STILL_SET ? sealedStills : sealed;
let off = 0; const manifest = { v: 1, assets: parts.map((p) => { const a = { k: p.k, type: p.type, off, len: p.buf.length }; off += p.buf.length; return a; }) };
const man = Buffer.from(JSON.stringify(manifest)); const len = Buffer.alloc(4); len.writeUInt32BE(man.length);
const plain = Buffer.concat([len, man, ...parts.map((p) => p.buf)]);
const ck = crypto.randomBytes(32);
const wraps = [...new Set(pws.map(core))].map((c) => { const iv = crypto.randomBytes(12); return Buffer.concat([iv, gcm(crypto.pbkdf2Sync(c, Buffer.from(SEAL_SALT, 'base64'), 250000, 32, 'sha256'), iv, ck)]); });
const iv = crypto.randomBytes(12);
fs.writeFileSync(target, Buffer.concat([Buffer.from('RDS2'), Buffer.from([wraps.length]), ...wraps, iv, gcm(ck, iv, plain)]));
console.log(`sealed ${(plain.length / 1e6).toFixed(2)} MB for ${wraps.length} passwords -> ${path.relative(root, target)}`);
