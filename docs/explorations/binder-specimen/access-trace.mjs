// Access trace for the binder's protected-back question (Opus pass, experiment 1).
//
// Answers one question with requests rather than with source reading: what
// does a visitor who never enters a password actually receive? It serves a
// production build (`npm run build` first), then:
//
//   1. classifies every media path in src/data/projects.ts the way the app
//      itself does (professional stream = protected, unless the field is an
//      explicit public one: publicSrc, publicPreview, a featuredVideoPublic
//      loop and its poster);
//   2. loads the homepage, a professional study and the /dive review homepage
//      in fresh browser profiles, scrolls and pages like a reader, and records
//      every same-origin request;
//   3. counts protected paths and unlocked-only study copy inside the shipped
//      HTML and JS;
//   4. requests every protected path directly, with no cookies and no storage;
//   5. tries the three gate cases the binder track names: cancel, a wrong
//      password, and a hand-edited localStorage flag.
//
// It prints counts and a few example paths, never file contents, and it never
// uses a real password (the wrong one is random). Against a live host use
// `--origin https://… --direct-only`: that skips the browser and the password
// field entirely and issues only GET/HEAD requests.
//
//   node docs/explorations/binder-specimen/access-trace.mjs            # serve ./build
//   node docs/explorations/binder-specimen/access-trace.mjs --json out.json
//   node docs/explorations/binder-specimen/access-trace.mjs --expect-withheld
//   node docs/explorations/binder-specimen/access-trace.mjs --origin https://www.rdeboerdesigns.com --direct-only
//
// --expect-withheld turns it into the acceptance test for real enforcement:
// it exits non-zero unless a fresh profile receives no protected media, the
// shipped HTML/JS carry no protected paths or unlocked-only copy, and every
// protected path refuses a direct request. Today's static build fails it by
// design; see opus-pass.md.
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const ROOT = process.cwd();
const BUILD = path.join(ROOT, 'build');
const args = process.argv.slice(2);
const argValue = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : undefined; };
const EXPECT_WITHHELD = args.includes('--expect-withheld');
const DIRECT_ONLY = args.includes('--direct-only');
const JSON_OUT = argValue('--json');
const EXTERNAL_ORIGIN = argValue('--origin');

// ── 1. The app's own classification ──────────────────────────────────────────

async function loadProjects() {
  const source = fs.readFileSync(path.join(ROOT, 'src/data/projects.ts'), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
  });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'access-trace-'));
  const file = path.join(dir, 'projects.mjs');
  fs.writeFileSync(file, outputText);
  const mod = await import(pathToFileURL(file).href);
  fs.rmSync(dir, { recursive: true, force: true });
  return mod.default;
}

const MEDIA = /^\/(?:images|assets)\/[^\s"'<>]+\.(?:png|jpe?g|webp|gif|avif|svg|mp4|webm|vtt)(?:\?[^\s"'<>]*)?$/i;
const bare = (url) => url.split('?')[0];

// Field names whose value the app renders before unlock on purpose.
const isPublicKey = (keyPath, project) => {
  const last = keyPath[keyPath.length - 1];
  if (last === 'publicSrc') return true;
  if (keyPath[0] === 'publicPreview') return true;
  if (keyPath[0] === 'featuredVideo' || keyPath[0] === 'featuredVideo:poster') return Boolean(project.featuredVideoPublic);
  return false;
};

function classify(projects) {
  const publicPaths = new Set();
  const protectedRefs = new Map(); // path -> slugs
  const walk = (value, keyPath, project) => {
    if (typeof value === 'string') {
      if (!MEDIA.test(value)) return;
      const p = bare(value);
      if (project.stream !== 'professional' || isPublicKey(keyPath, project)) publicPaths.add(p);
      else protectedRefs.set(p, new Set([...(protectedRefs.get(p) ?? []), project.slug]));
      return;
    }
    if (Array.isArray(value)) value.forEach((item, i) => walk(item, [...keyPath, String(i)], project));
    else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => walk(v, [...keyPath, k], project));
  };
  for (const project of projects) {
    walk(project, [], project);
    // The homepage derives a poster from every cover loop (CaseStudyPlayground).
    if (project.featuredVideo) walk(bare(project.featuredVideo).replace(/\.mp4$/, '-poster.jpg'), ['featuredVideo:poster'], project);
  }
  // A path any public surface uses is public, whatever else references it.
  for (const p of publicPaths) protectedRefs.delete(p);
  return { publicPaths, protectedPaths: new Set(protectedRefs.keys()), protectedRefs };
}

// Copy the locked study never renders: the overview and its decisions, which
// CaseStudyPage only shows once `locked` is false. One sentence per study.
function unlockedOnlyCopy(projects) {
  return projects
    .filter((project) => project.stream === 'professional' && project.overview?.decisions?.length)
    .map((project) => ({ slug: project.slug, text: project.overview.decisions[0].body.slice(0, 80) }))
    .filter((sample) => sample.text.length >= 40);
}

// ── 2. A static server shaped like the host (no SPA fallback, real media) ────

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml', '.pdf': 'application/pdf' };

function serveBuild() {
  if (!fs.existsSync(path.join(BUILD, 'index.html'))) throw new Error('No build/ here. Run `npm run build` first, or pass --origin.');
  const server = http.createServer((req, res) => {
    let file = path.join(BUILD, decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (!file.startsWith(BUILD)) { res.writeHead(403); res.end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    if (req.method === 'HEAD') { res.end(); return; }
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// ── 3. Fresh-profile visits ───────────────────────────────────────────────────

async function visit(browser, origin, route, { storage, read } = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  await context.route((url) => url.origin !== origin, (request) => request.abort());
  if (storage) await context.addInitScript((entries) => Object.entries(entries).forEach(([k, v]) => localStorage.setItem(k, v)), storage);
  const page = await context.newPage();
  const requested = new Set();
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.origin === origin) requested.add(bare(url.pathname));
  });
  await page.goto(origin + route, { waitUntil: 'networkidle', timeout: 60000 });
  // Read like a visitor: down whatever scrolls (the page, or the reading
  // panel a direct /work/ arrival opens over it) in screen steps, then
  // through the work section's pages, so lazy media get their chance to load.
  if (read) {
    for (let step = 0; step < 80; step++) {
      const moved = await page.evaluate(() => {
        const panel = document.querySelector('dialog.project-panel[open]');
        const candidates = panel ? [panel, ...panel.querySelectorAll('*')] : [document.scrollingElement];
        const scroller = candidates.find((el) => el && el.scrollHeight > el.clientHeight + 10 && (el === document.scrollingElement || /(auto|scroll)/.test(getComputedStyle(el).overflowY)));
        if (!scroller) return false;
        const before = scroller.scrollTop;
        scroller.scrollTop = before + 700;
        return scroller.scrollTop > before;
      });
      if (!moved) break;
      await page.waitForTimeout(150);
    }
    const next = page.locator('.case-playground__nav-btn--next');
    const onHome = !(await page.locator('dialog.project-panel[open]').count());
    if (onHome && await next.count()) {
      await page.locator('#projects').scrollIntoViewIfNeeded();
      for (let turn = 0; turn < 6 && (await next.isEnabled().catch(() => false)); turn++) {
        await next.click();
        await page.waitForTimeout(500);
      }
    }
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(800);
  }
  return { context, page, requested };
}

const sample = (set, n = 4) => [...set].slice(0, n);

// What the shipped HTML, JS and source maps already carry. Every JS file the
// build emitted is read from its asset manifest, so lazy route chunks count.
async function shippedPayload(origin, professional, protectedPaths, copySamples) {
  const fetchText = async (url) => { const r = await fetch(url); return r.ok ? r.text() : ''; };
  const html = (await fetchText(`${origin}/`)) + (await fetchText(`${origin}/work/${professional.slug}/`));
  const manifest = await fetch(`${origin}/asset-manifest.json`).then((r) => (r.ok ? r.json() : { files: {} }), () => ({ files: {} }));
  const files = Object.values(manifest.files ?? {});
  const js = (await Promise.all(files.filter((f) => f.endsWith('.js')).map((f) => fetchText(origin + f)))).join('\n');
  const maps = files.filter((f) => f.endsWith('.js.map'));
  const mapStatuses = await Promise.all(maps.map((f) => fetch(origin + f, { method: 'HEAD' }).then((r) => r.status, () => 'error')));
  const inText = (text) => [...protectedPaths].filter((p) => text.includes(p));
  return {
    protectedPathsInHtml: inText(html).length,
    // The rest are derived at runtime from names that are in the bundle
    // (cover-loop posters, overview-sample crops), so they count as shipped too.
    protectedPathsInJs: inText(js).length,
    unlockedOnlyCopyInJs: copySamples.filter((s) => js.includes(s.text)).length,
    unlockedOnlyCopySampled: copySamples.length,
    sourceMapsListed: maps.length,
    sourceMapsServed: mapStatuses.filter((s) => s === 200).length,
  };
}

// Every protected path, requested directly with no cookies or storage.
async function directRequests(origin, protectedPaths) {
  const byStatus = {};
  await Promise.all([...protectedPaths].map(async (p) => {
    const status = await fetch(origin + p, { method: 'HEAD', redirect: 'manual' }).then((r) => r.status, () => 'error');
    byStatus[status] = (byStatus[status] ?? 0) + 1;
  }));
  return { requested: protectedPaths.size, byStatus };
}

async function main() {
  const projects = await loadProjects();
  const { protectedPaths, publicPaths } = classify(projects);
  const copySamples = unlockedOnlyCopy(projects);
  const professional = projects.find((p) => p.stream === 'professional' && !p.hidden);

  const server = EXTERNAL_ORIGIN ? null : await serveBuild();
  const origin = EXTERNAL_ORIGIN ? new URL(EXTERNAL_ORIGIN).origin : `http://127.0.0.1:${server.address().port}`;
  const report = {
    origin: EXTERNAL_ORIGIN ? origin : 'local build/',
    classification: { protectedPaths: protectedPaths.size, publicPaths: publicPaths.size, unlockedOnlyCopySamples: copySamples.length },
    freshProfile: {},
    shipped: {},
    directRequests: {},
    gate: {},
  };

  // Requests only: no browser, nothing typed anywhere. The mode to point at a
  // live host.
  if (DIRECT_ONLY) {
    try {
      report.shipped = await shippedPayload(origin, professional, protectedPaths, copySamples);
      report.directRequests = await directRequests(origin, protectedPaths);
    } finally {
      server?.close();
    }
    return finish(report);
  }

  const browser = await chromium.launch();
  try {
    // Fresh profiles, one per route, reading the whole page.
    for (const route of ['/', `/work/${professional.slug}/`, '/dive/']) {
      const { context, requested } = await visit(browser, origin, route, { read: true });
      const hits = new Set([...requested].filter((p) => protectedPaths.has(p)));
      report.freshProfile[route] = { requests: requested.size, protectedMedia: hits.size, examples: sample(hits) };
      await context.close();
    }

    report.shipped = await shippedPayload(origin, professional, protectedPaths, copySamples);
    report.directRequests = await directRequests(origin, protectedPaths);

    // Gate cases. Each starts from a fresh profile on the homepage.
    // The carousel's lock line, or the binder's lock badge (REACT_APP_BINDER=on).
    const lockLines = (page) => page.locator('.case-playground__lock, .cf-lock').count();
    {
      const { context, page, requested } = await visit(browser, origin, '/', {});
      const before = new Set([...requested].filter((p) => protectedPaths.has(p))).size;
      await page.locator('#projects').scrollIntoViewIfNeeded();
      await page.locator('.case-playground__unlock').click();
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      report.gate.cancel = { lockLinesAfter: await lockLines(page), protectedMediaAlreadyReceived: before };
      await context.close();
    }
    {
      const { context, page } = await visit(browser, origin, '/', {});
      await page.locator('#projects').scrollIntoViewIfNeeded();
      await page.locator('.case-playground__unlock').click();
      await page.locator('.password-modal__button--primary').click();
      await page.locator('.password-modal input[type="password"]').fill(`wrong-${Math.random().toString(36).slice(2)}`);
      await page.locator('.password-modal__form button[type="submit"]').click();
      await page.locator('.password-modal__error').waitFor({ timeout: 5000 }).catch(() => {});
      report.gate.wrongPassword = {
        rejected: await page.locator('.password-modal__error').count() > 0,
        lockLinesAfter: await lockLines(page),
      };
      await context.close();
    }
    {
      // No password at all: one storage key, set before the app reads it.
      const { context, page, requested } = await visit(browser, origin, '/', { storage: { 'rd-unlocked': 'true' }, read: true });
      const { context: studyContext, page: study } = await visit(browser, origin, `/work/${professional.slug}/`, { storage: { 'rd-unlocked': 'true' } });
      report.gate.storageEdit = {
        lockLinesAfter: await lockLines(page),
        unlockOfferShown: await page.locator('.case-playground__unlock').count() > 0,
        protectedMediaReceived: new Set([...requested].filter((p) => protectedPaths.has(p))).size,
        studyShowsLockedPanel: await study.locator('.cs__locked').count() > 0,
      };
      await context.close();
      await studyContext.close();
    }
  } finally {
    await browser.close();
    server?.close();
  }
  return finish(report);
}

function finish(report) {
  const { shipped, directRequests: direct, gate } = report;
  const lines = [
    `Access trace against ${report.origin}`,
    `  classified: ${report.classification.protectedPaths} protected media paths, ${report.classification.publicPaths} public`,
    ...Object.entries(report.freshProfile).map(([route, r]) => `  fresh profile ${route}: ${r.requests} requests, ${r.protectedMedia} protected media${r.examples.length ? ` (e.g. ${r.examples.join(', ')})` : ''}`),
    `  shipped HTML: ${shipped.protectedPathsInHtml} protected paths; JS: ${shipped.protectedPathsInJs} protected paths named literally, unlocked-only copy for ${shipped.unlockedOnlyCopyInJs} of ${shipped.unlockedOnlyCopySampled} sampled studies; source maps served: ${shipped.sourceMapsServed} of ${shipped.sourceMapsListed}`,
    `  direct requests to protected paths: ${JSON.stringify(direct.byStatus)}`,
    ...(gate.cancel ? [
      `  cancel: ${gate.cancel.lockLinesAfter} lock lines remain; ${gate.cancel.protectedMediaAlreadyReceived} protected media already received before the prompt`,
      `  wrong password: rejected=${gate.wrongPassword?.rejected}; ${gate.wrongPassword?.lockLinesAfter} lock lines remain`,
      `  storage edit (rd-unlocked=true, no password): ${gate.storageEdit?.lockLinesAfter} lock lines, unlock offer shown=${gate.storageEdit?.unlockOfferShown}, study locked panel=${gate.storageEdit?.studyShowsLockedPanel}, ${gate.storageEdit?.protectedMediaReceived} protected media received`,
    ] : []),
  ];
  console.log(lines.join('\n'));
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, `${JSON.stringify(report, null, 2)}\n`);

  if (EXPECT_WITHHELD) {
    const failures = [];
    Object.entries(report.freshProfile).forEach(([route, r]) => { if (r.protectedMedia) failures.push(`${route} delivered ${r.protectedMedia} protected media to a fresh profile`); });
    if (shipped.protectedPathsInHtml || shipped.protectedPathsInJs) failures.push('shipped HTML/JS name protected media paths');
    if (shipped.unlockedOnlyCopyInJs) failures.push('shipped JS carries unlocked-only study copy');
    if (shipped.sourceMapsServed) failures.push(`${shipped.sourceMapsServed} source maps are served (they carry the original source)`);
    if (direct.byStatus[200]) failures.push(`${direct.byStatus[200]} protected paths answer a direct request with 200`);
    if (gate.storageEdit?.protectedMediaReceived) failures.push('a storage edit, with no password, received protected media');
    if (failures.length) {
      console.log(`\nFAIL --expect-withheld\n  ${failures.join('\n  ')}`);
      process.exitCode = 1;
    } else {
      console.log('\nPASS --expect-withheld');
    }
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
