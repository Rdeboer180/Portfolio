// Prerender the built SPA into static HTML per route.
//
// Serves build/ with an SPA fallback, then drives a modern headless Chromium
// (Playwright) to crawl internal links from "/" and serialize each route's fully
// rendered DOM — including the per-route <head> set by usePageMeta — back into
// build/<route>/index.html. Runs at build time; the client bundle hydrates.
import { chromium } from 'playwright';
import http from 'node:http';
import { createReadStream, existsSync, statSync, mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { join, extname, dirname, sep } from 'node:path';

const BUILD_DIR = join(process.cwd(), 'build');
const PORT = 45678;
const ORIGIN = `http://localhost:${PORT}`;
const REVIEW_BASE = '/dive';
const INFLIGHT_TAG = '<script src="https://inflight.co/widget.js" data-org="igtg4b1c" data-path="/dive" async></script>';
const isReviewRoute = route => route === REVIEW_BASE || route.startsWith(`${REVIEW_BASE}/`);

function reviewHead(html) {
  // Written into the published source after rendering, never mounted by React.
  // Normalize robots so review pages have one noindex tag and one exact loader.
  return html.replace(/<meta\b[^>]*name=["']robots["'][^>]*>/gi, '')
    .replace('</head>', `<meta name="robots" content="noindex">${INFLIGHT_TAG}</head>`);
}

// Unlinked routes the crawler won't reach on its own but we still want covered.
// (homepage_template is intentionally excluded — it stays out of the index.)
// Hidden case studies live here too: `hidden: true` keeps them out of Selected
// Work and prev/next, which also keeps the crawler from ever finding them, so
// without an explicit entry a direct link would 404 on the host.
// Derived, not hand-listed: `photography-workflow-agent` was hidden but absent
// from this array, so it had no prerendered file and a direct link 404'd on any
// host without an SPA fallback — the exact failure the comment above warns of.
const HIDDEN_WORK_ROUTES = [...readFileSync(new URL('../src/data/projects.ts', import.meta.url), 'utf8')
  .matchAll(/slug: '([^']+)'[\s\S]{0,4000}?hidden: true/g)]
  .map((m) => `/work/${m[1]}`);
// /talent-tree/build was retired on 8 November 2026; public/talent-tree/build/
// is a static redirect to the skill tree, so it is not rendered or listed here.
const EXTRA_ROUTES = ['/about', '/design-system', '/sitemap', '/demo/tire-fitment', '/prototypingPlayground', '/talent-tree', ...new Set(HIDDEN_WORK_ROUTES)];

// Rendered so a direct link resolves, but kept out of the sitemap and marked
// noindex. Rendering a route and publishing it are two decisions, and hidden
// case studies need the first without the second: a real file on the host for
// anyone holding the link, and no invitation to index it.
//
// Sitemap exclusion on its own would not hold. The Overscroll Tactics note
// links to /work/bolus-binder/ from a public, indexed page, so a crawler
// reaches it regardless of what the sitemap lists — the meta tag is what
// actually carries the instruction.
//
// Derived from the same list that renders them, deliberately. When EXTRA_ROUTES
// learned to derive hidden studies but this set stayed hand-listed, the two
// drifted within one commit: `photography-workflow-agent` gained a prerendered
// file and went straight into the sitemap with no robots tag, because nobody
// added it here. A hidden study is now rendered and noindexed by the same
// derivation, so the pair cannot fall out of step again.
// The site's own "page not found", for the host to serve at any wrong address
// (nginx: error_page 404 /404.html;). Written to build/404.html, never a folder.
const NOT_FOUND = '/404';

const NOINDEX_ROUTES = new Set([NOT_FOUND, '/design-system', '/demo/tire-fitment', '/prototypingPlayground', ...HIDDEN_WORK_ROUTES]);

// Content routes seeded deterministically from the data files so the sitemap
// never depends on link-discovery timing. The /notes children were occasionally
// missed by the crawler, truncating the sitemap between deploys; seeding them
// guarantees a complete, stable sitemap for search engines every build.
function contentRoutes() {
  try {
    const notesSrc = readFileSync(join(process.cwd(), 'src/data/notes.tsx'), 'utf8');
    const slugs = [...notesSrc.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]);
    if (slugs.length) return ['/notes', ...slugs.map((s) => `/notes/${s}`)];
  } catch {
    // Fall back to link discovery if the data file can't be read.
  }
  return [];
}

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.mp4': 'video/mp4',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml',
  '.map': 'application/json',
};

// Every page public/ ships, as a route, read from the build before anything is
// rendered into it. The dive/ copies made in main() count too.
const STATIC_PAGES = new Set();
const findStaticPages = () => {
  for (const file of readdirSync(BUILD_DIR, { recursive: true })) {
    const path = `/${file.split(sep).join('/')}`;
    if (path !== '/index.html' && path.endsWith('/index.html')) STATIC_PAGES.add(path.slice(0, -'/index.html'.length));
  }
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(req.url.split('?')[0]);
      const filePath = join(BUILD_DIR, urlPath);
      if (urlPath !== '/' && existsSync(filePath) && statSync(filePath).isFile()) {
        res.setHeader('Content-Type', MIME[extname(filePath)] || 'application/octet-stream');
        createReadStream(filePath).pipe(res);
        return;
      }
      // SPA fallback → index.html (use the ORIGINAL shell, not a prerendered one)
      res.setHeader('Content-Type', 'text/html');
      createReadStream(join(BUILD_DIR, '__shell.html')).pipe(res);
    });
    server.listen(PORT, () => resolve(server));
  });
}

function isInternalRoute(href) {
  if (!href || !href.startsWith('/') || href.startsWith('//')) return false;
  const path = href.split('#')[0].split('?')[0];
  if (!path || path === '/') return false;
  if (/\.[a-z0-9]+$/i.test(path)) return false; // skip files
  if (path.startsWith('/homepage_template')) return false;
  // Standalone static pages under public/ ship their own index.html, and
  // rendering one writes the portfolio's "page not found" over it. The résumé's
  // link to /lab/fitment-confidence/ did that to the Tire Fitment Prototype,
  // and the homepage desk framed the 404. Asked of the files, not hand-listed.
  if (STATIC_PAGES.has(path.replace(/\/+$/, ''))) return false;
  return true;
}

async function main() {
  // Preserve the un-prerendered shell so the SPA fallback always serves a clean root.
  const fs = await import('node:fs');
  // A newly generated review may never replace a separately maintained route.
  if (existsSync(join(BUILD_DIR, 'dive'))) throw new Error('Refusing to overwrite an existing /dive route in build/');
  fs.copyFileSync(join(BUILD_DIR, 'index.html'), join(BUILD_DIR, '__shell.html'));

  // The portfolio links to a real standalone demo and an HTML writing artifact.
  // Reuse their original HTML and shared assets, under the review prefix too.
  for (const file of ['loopstack-demo/index.html', 'loopstack-desktop-demo/index.html', 'artifacts/eight-wrong-first-drafts.html']) {
    const source = join(BUILD_DIR, file);
    if (!existsSync(source)) continue;
    const target = join(BUILD_DIR, 'dive', file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, reviewHead(readFileSync(source, 'utf8')));
  }

  findStaticPages();
  const server = await startServer();
  const browser = await chromium.launch();
  // Reduced motion makes Hero.tsx jump its intro straight to `done`, so the
  // serialized HTML captures the settled hero instead of freezing at
  // data-intro-stage="sketch" — which is what a JS-disabled visitor, and every
  // crawler, was being served.
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  // Third-party feedback must not be recorded or serialized into a build.
  await context.route(/^https:\/\/(?:[^/]+\.)?inflight\.co\//, request => request.abort());
  // Prerender protected case studies as "dismissed" so the static HTML shows the
  // clean content (protected images stay as locked overlays, never revealed) with
  // no password modal on top. Real first-time visitors still get the modal after
  // hydration; initial render state matches, so hydration stays clean.
  await context.addInitScript(() => {
    window.__PORTFOLIO_PRERENDER__ = true;
    const orig = localStorage.getItem.bind(localStorage);
    localStorage.getItem = (key) => (key.startsWith('project-dismissed-') ? 'true' : orig(key));
  });
  const page = await context.newPage();

  const seen = new Set();
  const queue = ['/', ...EXTRA_ROUTES, ...contentRoutes(), REVIEW_BASE, NOT_FOUND];

  while (queue.length) {
    const route = queue.shift();
    if (seen.has(route) || STATIC_PAGES.has(route)) continue;
    seen.add(route);

    await page.goto(ORIGIN + route, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(500); // let usePageMeta / reveal effects settle

    const links = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
    for (const href of links) {
      if (!isInternalRoute(href)) continue;
      // Normalize trailing slashes so /work/x and /work/x/ are one route (some
      // links use the slash form, some don't) — otherwise every page dupes.
      const clean = (href.split('#')[0].split('?')[0].replace(/\/+$/, '')) || '/';
      if (!seen.has(clean) && !queue.includes(clean)) queue.push(clean);
    }

    let html = '<!doctype html>\n' + (await page.evaluate(() => {
      // The client's FIRST render omits the unlock bar (UnlockContext gates it
      // behind a `ready` flag set in an effect). Serializing it produced a
      // structural mismatch at the root of #root: on a matched route React
      // threw the prerender away, and on a fallback route it appended a whole
      // second copy of the page — leaving a dead, half-animated hero on top of
      // the live one. Stripping it here makes the static HTML match what the
      // client renders first.
      const clone = document.documentElement.cloneNode(true);
      clone.classList.remove('has-unlock-bar');
      // Keep direct arrivals in their final drawer shell; hydration promotes it to a modal.
      clone.querySelectorAll('dialog.project-panel').forEach(el => { el.setAttribute('open', ''); el.setAttribute('data-phase', 'open'); });
      clone.classList.remove('reading-panel-open');
      if (clone.querySelector('dialog.project-panel')) {
        clone.querySelector('body').style.removeProperty('overflow');
        clone.querySelectorAll('.project-panel [role="status"]').forEach(el => { el.textContent = ''; });
        clone.querySelectorAll('.project-panel h1').forEach(el => el.removeAttribute('tabindex'));
      }
      clone.querySelectorAll('.tool-bucket .case-playground__coin').forEach(el => el.remove());
      clone.querySelector('.hero--contract')?.setAttribute('data-ink-started', 'false');
      clone.querySelectorAll('.ink-ground').forEach(el => el.removeAttribute('data-ink-settled'));
      // Reduced-motion prerendering settles these reveals immediately. Restore
      // their initial React state so hydration can trigger the in-view motion.
      //
      // Every useReveal on the homepage has to be listed, because React 19
      // does not patch attributes during hydration: a class the static file
      // holds stays on the element, and a reveal serialized as settled never
      // plays. The last three sections were missing. While the homepage threw
      // #418 on every load, the client-side redraw started each reveal from
      // scratch and hid that; once hydration held, the work-section arrows,
      // Systems in Practice, and the capability rows arrived already
      // revealed. They are scoped by section, not by class: DesignSystem
      // renders `.sip__stage.is-visible` as a fixed demo, and /notes has
      // ScrollReveals of its own whose static state it keeps.
      clone.querySelectorAll('.about__signature, .career-timeline__step, .hero-intro__headline, #systems .sip__intro, #systems .sip__stage, #systems .sip__loop')
        .forEach((el) => el.classList.remove('is-visible'));
      clone.querySelector('#projects.case-playground')?.classList.remove('case-playground--revealed');
      // `.case-playground__unlock` is the same thing wearing its current
      // clothes: the standing unlock offer moved out of the site chrome and
      // into the work section, but it is still gated on `lockedReady`, still
      // absent from the client's first render, and so still has to be absent
      // from the static file.
      //
      // The per-card lock line (`.case-playground__lock`) is the exception,
      // and stays. It is content rather than an offer, so the static file
      // keeps it and CaseStudyPlayground renders it until mount to match.
      // Stripping it would hide "Password protected" until hydration.
      //
      // The work navigator (`.side-panel--work`) renders only after mount, so
      // it is never here; stripping it anyway keeps that true if a gate moves.
      clone.querySelectorAll('.unlock-bar, .password-modal, .password-modal__overlay, .case-playground__unlock, .side-panel--work')
        .forEach((el) => el.remove());
      // The homepage binder (CaseStudyBinder) mounts its host and loads its
      // script after hydration, so neither belongs in the static file: the host
      // inside the slot React renders empty threw #418 and redrew the whole
      // page on every load, and the captured script tag held up the page head
      // with 58 KB before any content showed, then loaded a second time.
      clone.querySelectorAll('.case-binder__host, script[src*="/binder-home/"], a[data-from-binder]').forEach((el) => el.remove());
      // Anything a component adds to the page only at runtime (the binder's
      // margin-note font) stays out of the static file.
      clone.querySelectorAll('[data-runtime-only]').forEach((el) => el.remove());

      // The inline-highlight sweep (Hero, About, HomepageTargeted) adds its
      // modifier classes straight to the DOM after the copy resolves — React
      // never renders them, so leaving them in the static file hands hydration
      // a className the client's first render doesn't have. Same category as
      // the unlock chrome above: post-load state, not content. Stripped, the
      // spans serialize in their base state, which is exactly what React
      // renders and what a JS-disabled visitor should see before the sweep.
      clone.querySelectorAll('.animated-bold, .about__highlight').forEach((el) => {
        el.classList.remove(
          'animated-bold--active', 'animated-bold--bold', 'animated-bold--settled',
          'about__highlight--active', 'about__highlight--bold', 'about__highlight--settled',
        );
      });

      // The reduced-motion capture expands all eight personal lists in the
      // hero. Keep them once, after the career stories, in static reading order.
      const archive = clone.querySelector('[data-channel-lists]');
      if (archive) {
        const lists = clone.querySelector('#opening > .channel-reading');
        if (!lists || lists.querySelectorAll('ol > li').length !== 80) {
          throw new Error('Incomplete About list transcript');
        }
        archive.append(lists);
      }

      const root = clone.querySelector('#root');
      if (root) {
        // ── Put back what DOM serialization loses ──────────────────────────
        //
        // This prerender is not renderToString: it walks a *live* DOM that
        // React built in a real browser and prints it. That is almost the same
        // thing, and the two places it isn't were costing us the entire
        // architecture — React error #418 on every route, on every load, which
        // means the prerendered tree was thrown away and redrawn client-side
        // every single time.
        //
        // React's own server output carries two markers that exist purely so
        // hydration can find its place again. innerHTML has no idea about
        // either of them, so we re-insert them by hand.

        // 1. Text separators. React renders `{a}{' '}{b}` as three separate
        //    text nodes; serialize and re-parse that and the HTML parser
        //    rightly merges them into one. Hydration then compares its first
        //    text child (" ") against a node holding the whole run and calls
        //    it a mismatch. React's SSR emits <!-- --> between adjacent text
        //    for exactly this reason. (Live case: the proficiency dock's
        //    intro paragraph.)
        const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'TITLE', 'NOSCRIPT']);
        const separateText = (node) => {
          let child = node.firstChild;
          while (child) {
            const next = child.nextSibling;
            if (child.nodeType === 3 && next && next.nodeType === 3) {
              node.insertBefore(document.createComment(''), next);
            }
            if (child.nodeType === 1 && !SKIP.has(child.tagName)) separateText(child);
            child = next;
          }
        };
        separateText(root);

        // 2. Suspense boundary markers. React 19 will not hydrate a <Suspense>
        //    it cannot find in the DOM: it looks for the <!--$--> / <!--/$-->
        //    pair its own renderer emits, finds a plain element instead, and
        //    throws the whole tree out. PageShell puts the site's one and only
        //    boundary directly inside <main id="main-content">, wrapping all of
        //    it, so its children are the boundary's children. If that ever
        //    stops being true the failure mode is the mismatch we started with,
        //    not something worse — but keep the two in step.
        root.querySelectorAll('#main-content, .project-panel__article').forEach(boundary => {
          boundary.insertBefore(document.createComment('$'), boundary.firstChild);
          boundary.appendChild(document.createComment('/$'));
        });
      }

      return clone.outerHTML;
    }));
    if (NOINDEX_ROUTES.has(route)) {
      html = html.replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>');
    }
    if (isReviewRoute(route)) html = reviewHead(html);
    const outPath = route === '/' ? join(BUILD_DIR, 'index.html') : route === NOT_FOUND ? join(BUILD_DIR, '404.html') : join(BUILD_DIR, route, 'index.html');
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, html);
    const title = await page.title();
    console.log(`prerendered ${route.padEnd(28)} → ${title}`);
  }

  await browser.close();
  server.close();
  fs.rmSync(join(BUILD_DIR, '__shell.html'));
  console.log(`\n✓ prerendered ${seen.size} routes`);

  // Emit sitemap.xml from the routes we actually rendered, minus the noindex
  // set. Keeps the sitemap in lockstep with the pages we want found.
  const ORIGIN_URL = 'https://www.rdeboerdesigns.com';
  const today = new Date().toISOString().slice(0, 10);
  const urls = [...seen]
    .filter((r) => !NOINDEX_ROUTES.has(r) && !isReviewRoute(r))
    .sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)))
    .map((r) => {
      // Trailing slash = the URL nginx serves directly over https (slashless
      // paths 301 to the slash form and downgrade to http).
      const loc = r === '/' ? `${ORIGIN_URL}/` : `${ORIGIN_URL}${r}/`;
      const priority = r === '/' ? '1.0' : r.startsWith('/work/') ? '0.8' : '0.7';
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join('\n');
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  writeFileSync(join(BUILD_DIR, 'sitemap.xml'), sitemap);
  console.log(`✓ wrote sitemap.xml (${[...seen].filter((r) => !NOINDEX_ROUTES.has(r) && !isReviewRoute(r)).length} urls)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
