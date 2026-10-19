// Integration check for the binder spike (Opus pass, experiment 2).
//
// Drives the real, prerendered site the way the binder-fidelity track's
// experiment 4 asks: filter → inspect → close → next page → open study →
// Back, then again after resizes, under reduced motion, under /dive, in
// Author mode, and from the password prompt. Prints each check and saves
// stills to opus-captures/ (ignored by git; it regenerates).
//
//   REACT_APP_BINDER=on npm run build
//   python3 -m http.server 3200 --bind 127.0.0.1 --directory build   # or the build-static launch entry
//   node docs/explorations/binder-specimen/integration-check.mjs [origin]
import { chromium } from 'playwright';
import { mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.argv[2] ?? 'http://127.0.0.1:3200';
const OUT = join(dirname(fileURLToPath(import.meta.url)), 'opus-captures');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

const browser = await chromium.launch();

async function session({ viewport = { width: 1440, height: 900 }, reducedMotion = 'no-preference', route = '/' } = {}) {
  const context = await browser.newContext({ viewport, reducedMotion, deviceScaleFactor: 2 });
  await context.route((url) => !url.href.startsWith(ORIGIN), (request) => request.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message.split('\n')[0]));
  await page.goto(ORIGIN + route, { waitUntil: 'networkidle' });
  await page.locator('.binder[data-measured]').waitFor({ timeout: 15000 });
  await page.locator('#projects').scrollIntoViewIfNeeded();
  return { context, page, errors };
}

const onSlugs = (page) => page.$$eval('.binder__pocket[data-on="true"]', (els) => els.map((el) => el.dataset.slug ?? 'empty'));
const count = (page) => page.locator('.binder-pager__count').textContent();
/** The focused control by its name, or the element itself when it is not a control (never the page's whole text). */
const focused = (page) => page.evaluate(() => {
  const el = document.activeElement;
  if (!el || el === document.body) return 'body';
  const name = el.getAttribute('aria-label') || (el.matches('button, a') ? el.textContent.trim() : '');
  return name || `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}`;
});
const shot = (page, name) => page.screenshot({ path: join(OUT, `${name}.jpg`), quality: 82 });
// The whole binder, even where a spread is taller than the window.
const still = (page, name) => page.locator('.binder-collection').screenshot({ path: join(OUT, `${name}.jpg`), quality: 82 });
const out = async (page, title) => {
  await page.getByRole('button', { name: `Take out the ${title} card` }).click();
  await page.locator('dialog.binder-inspect[open][data-out="true"]').waitFor();
  await page.waitForTimeout(700);
};
const turn = async (page) => { await page.getByRole('button', { name: 'Turn over' }).click(); await page.waitForTimeout(850); };
/** Back in its sleeve: the dialog gone and the slot settled. */
const seated = async (page, slug) => {
  await page.locator('dialog.binder-inspect').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  await page.locator(`[data-slug="${slug}"][data-phase]`).waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
};

// ── Desktop, motion allowed: the full sequence ───────────────────────────────
{
  const { context, page, errors } = await session();
  check('desktop opens on the 3 × 2 spread', (await onSlugs(page)).length === 6 && (await count(page)) === 'Page 1 of 2');
  const size = await page.evaluate(() => {
    const pocket = document.querySelector('.binder__pocket').getBoundingClientRect();
    const binder = document.querySelector('.binder').getBoundingClientRect();
    return `pocket ${Math.round(pocket.width)} × ${Math.round(pocket.height)}px, spread ${Math.round(binder.height)}px tall in a ${innerHeight}px window`;
  });
  console.log(`      ${size}`);
  await page.locator('.binder').scrollIntoViewIfNeeded();
  await still(page, 'desktop-page-1');

  await page.getByRole('group', { name: 'Browse by discipline' }).getByRole('button', { name: 'AEM' }).click();
  const aem = await onSlugs(page);
  check('a filter keeps a whole spread: four cards and two empty sleeves', aem.filter((s) => s === 'empty').length === 2 && aem.length === 6, aem.join(', '));
  await still(page, 'desktop-filter-aem');
  await page.getByRole('group', { name: 'Browse by discipline' }).getByRole('button', { name: 'All' }).click();

  await out(page, 'PlayDraft');
  check('a pull does not navigate', new URL(page.url()).pathname === '/');
  check('focus moves to Turn over', (await focused(page)) === 'Turn over');
  await shot(page, 'desktop-out-front');
  await turn(page);
  await shot(page, 'desktop-out-back');
  await page.keyboard.press('Escape');
  await seated(page, 'playdraft');
  check('Escape puts it back in its own sleeve', !(await page.locator('dialog.binder-inspect[open]').count()) && !(await page.locator('[data-slug="playdraft"][data-phase]').count()));
  check('focus returns to the card', (await focused(page)) === 'Take out the PlayDraft card', await focused(page));
  await still(page, 'desktop-seated-again');

  await page.getByRole('button', { name: 'Next page' }).click();
  check('next page is cards 7 to 12', (await count(page)) === 'Page 2 of 2' && (await onSlugs(page))[0] === 'figma-template-governance');
  await still(page, 'desktop-page-2');

  await out(page, 'Bolus Binder');
  await turn(page);
  await page.getByRole('link', { name: /Read the full study/ }).click();
  await page.locator('dialog.project-panel[open]').waitFor();
  check('the study link opens the reading panel', new URL(page.url()).pathname === '/work/bolus-binder/' && !(await page.locator('dialog.binder-inspect').count()));
  await page.waitForTimeout(600);
  await page.goBack();
  await page.locator('dialog.project-panel').waitFor({ state: 'detached' }).catch(() => {});
  await page.waitForTimeout(600);
  check('Back returns to the same page of the binder', new URL(page.url()).pathname === '/' && (await count(page)) === 'Page 2 of 2');
  check('and focus to the card the study came from', (await focused(page)) === 'Take out the Bolus Binder card', await focused(page));

  await page.getByRole('button', { name: 'Previous page' }).click();
  await out(page, 'WheelRack');
  await turn(page);
  await page.getByRole('link', { name: /Read the full study/ }).click();
  await page.locator('.password-modal').waitFor();
  check('a locked study raises the existing prompt, with the card already back', !(await page.locator('dialog.binder-inspect').count()) && new URL(page.url()).pathname === '/');
  await shot(page, 'desktop-locked-prompt');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  check('cancel keeps the card seated and focused', !(await page.locator('.password-modal').count()) && (await focused(page)) === 'Take out the WheelRack card', await focused(page));

  // Resizes, with the reader on the last phone page.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  check('a phone stacks three', (await onSlugs(page)).length === 3 && (await count(page)) === 'Page 1 of 4');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next page' }).click();
  const last = await onSlugs(page);
  check('every card is reachable on a phone', (await count(page)) === 'Page 4 of 4' && last.join() === 'bolus-binder,overscroll-tactics,heatherwood', last.join(', '));
  await page.locator('.binder').scrollIntoViewIfNeeded();
  await still(page, 'phone-page-4');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);
  check('widening keeps those cards on screen', (await count(page)) === 'Page 2 of 2' && (await onSlugs(page)).includes('heatherwood'));
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.waitForTimeout(300);
  const tablet = await onSlugs(page);
  check('a tablet pages by four', tablet.length === 4 && (await count(page)) === 'Page 3 of 3', tablet.join(', '));
  await page.locator('.binder').scrollIntoViewIfNeeded();
  await still(page, 'tablet-page-3');

  check('no page errors on the desktop run', errors.length === 0, errors.join(' | '));
  await context.close();
}

// ── Phone, touch-sized: a pull and its back ─────────────────────────────────
{
  const { context, page, errors } = await session({ viewport: { width: 390, height: 844 } });
  await page.locator('.binder').scrollIntoViewIfNeeded();
  await still(page, 'phone-page-1');
  await out(page, 'PlayDraft');
  await shot(page, 'phone-out-front');
  await turn(page);
  await shot(page, 'phone-out-back');
  await page.getByRole('button', { name: 'Back in the sleeve' }).click();
  await seated(page, 'playdraft');
  check('phone: back in the sleeve, focus on the card', !(await page.locator('dialog.binder-inspect').count()) && (await focused(page)) === 'Take out the PlayDraft card', await focused(page));
  check('no page errors on the phone run', errors.length === 0, errors.join(' | '));
  await context.close();
}

// ── Reduced motion: every state, no travel ──────────────────────────────────
{
  const { context, page, errors } = await session({ reducedMotion: 'reduce' });
  const t0 = Date.now();
  await page.getByRole('button', { name: 'Take out the LoopStack card' }).click();
  await page.locator('dialog.binder-inspect[open][data-out="true"]').waitFor();
  check('reduced motion: the card is out at once', Date.now() - t0 < 400, `${Date.now() - t0}ms`);
  await page.keyboard.press('t');
  await page.waitForTimeout(100);
  check('reduced motion: T turns it', await page.locator('.binder-face--back:not([inert])').count() === 1);
  await shot(page, 'reduced-motion-back');
  const t1 = Date.now();
  await page.keyboard.press('Escape');
  await seated(page, 'loopstack');
  check('reduced motion: Escape returns it at once', !(await page.locator('dialog.binder-inspect').count()) && Date.now() - t1 < 400, `${Date.now() - t1}ms`);
  check('no page errors under reduced motion', errors.length === 0, errors.join(' | '));
  await context.close();
}

// ── /dive: the review basename keeps every link inside it ───────────────────
{
  const { context, page, errors } = await session({ route: '/dive/' });
  await out(page, 'PlayDraft');
  await turn(page);
  await page.getByRole('link', { name: /Read the full study/ }).click();
  await page.waitForURL(/\/dive\/work\/playdraft\/?$/);
  check('/dive: the study link stays under /dive', new URL(page.url()).pathname.startsWith('/dive/work/playdraft'));
  check('no page errors under /dive', errors.length === 0, errors.join(' | '));
  await context.close();
}

// ── Author mode: List and Grid exist only here ──────────────────────────────
{
  const { context, page, errors } = await session();
  check('Publisher has no view toggle', !(await page.getByRole('group', { name: 'View' }).count()));
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+Shift+M' : 'Control+Shift+M');
  await page.getByRole('group', { name: 'View' }).waitFor();
  await page.getByRole('group', { name: 'View' }).getByRole('button', { name: 'List' }).click();
  check('Author can switch to List', await page.locator('.case-playground__list').count() === 1);
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+Shift+M' : 'Control+Shift+M');
  await page.locator('.binder').waitFor();
  check('leaving Author returns the binder, not the List', await page.locator('.case-playground__list').count() === 0);
  check('no page errors in Author mode', errors.length === 0, errors.join(' | '));
  await context.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} of ${results.length} checks passed. Stills in ${OUT}`);
process.exitCode = failed.length ? 1 : 0;
