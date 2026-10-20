// Integration check for the binder spike (Opus pass, experiment 2).
//
// Drives the real, prerendered site through Ryan's model (19 October): hover,
// or keyboard focus, raises a card 15% out of its sleeve; a click on that
// raised strip turns it over, and it stays turned in its sleeve until the
// strip is clicked again; a click anywhere else on the card opens the study
// in the reading panel (or the password prompt for a locked study). The run
// covers the track's experiment 4 (filter, page, open a study, Back, again
// after resizes, under reduced motion, under /dive, in Author mode), part of
// experiment 3 (touch on a real phone size) and criterion 6 (pointer, touch
// and keyboard). Prints each check and saves stills to opus-captures/
// (ignored by git; it regenerates).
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

async function session({ viewport = { width: 1440, height: 900 }, reducedMotion = 'no-preference', route = '/', touch = false } = {}) {
  const context = await browser.newContext({
    viewport, reducedMotion, deviceScaleFactor: touch ? 3 : 2, ...(touch ? { isMobile: true, hasTouch: true } : {}),
  });
  await context.route((url) => !url.href.startsWith(ORIGIN), (request) => request.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message.split('\n')[0]));
  await page.goto(ORIGIN + route, { waitUntil: 'networkidle' });
  await page.locator('.binder[data-measured]').waitFor({ timeout: 15000 });
  await page.locator('#projects').scrollIntoViewIfNeeded();
  return { context, page, errors };
}

const TITLES = {
  wheelrack: ['WheelRack', 'Design system to full product'],
  playdraft: ['PlayDraft', 'A social drafting game'],
  loopstack: ['LoopStack', 'Patterns worth reviewing'],
  'bolus-binder': ['Bolus Binder', 'Cooking comes first'],
};
const linkName = (slug) => `See the work: ${TITLES[slug].join(': ')}`;
/** The card's study link: everything but the raised strip. */
const card = (page, slug) => page.getByRole('link', { name: linkName(slug) });
/** The raised strip, the top 15% of the card. */
const strip = (page, slug) => page.getByRole('button', { name: `Turn over: ${TITLES[slug][0]}` });
const onSlugs = (page) => page.$$eval('.binder__pocket[data-on="true"]', (els) => els.map((el) => el.dataset.slug ?? 'empty'));
const count = (page) => page.locator('.binder-pager__count').textContent();
/** The focused control by its name, or the element itself when it is not a control (never the page's whole text). */
const focused = (page) => page.evaluate(() => {
  const el = document.activeElement;
  if (!el || el === document.body) return 'body';
  const name = el.getAttribute('aria-label') || (el.matches('button, a') ? el.textContent.trim() : '');
  return name || `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}`;
});
/** How far a card is out of its sleeve, whether it leans on the strip, and whether it is turned over. */
const pose = (page, slug) => page.evaluate((s) => {
  const pocket = document.querySelector(`.binder__pocket[data-slug="${s}"]`);
  const cardEl = pocket.querySelector('.binder-card');
  const outer = new DOMMatrix(getComputedStyle(cardEl).transform);
  const body = new DOMMatrix(getComputedStyle(pocket.querySelector('.binder-card__body')).transform);
  const height = cardEl.offsetHeight;
  return {
    out: outer.m42 < -1,
    share: Math.round((-outer.m42 / height) * 1000) / 10,
    leans: outer.m11 < 0.995,
    over: body.m11 < -0.9,
    pressed: pocket.querySelector('.binder-card__turn').getAttribute('aria-pressed'),
    backHidden: pocket.querySelector('.binder-face--back').getAttribute('aria-hidden') === 'true',
  };
}, slug);
/** Every visible title whole: no ellipsis on a one-line title, no third line on a two-line one. */
const titlesWhole = (page) => page.$$eval('.binder__pocket[data-on="true"] .cf-title h3', (titles) => titles.filter((h) => {
  const range = document.createRange();
  range.selectNodeContents(h);
  if (getComputedStyle(h).whiteSpace === 'nowrap') return range.getBoundingClientRect().width > h.clientWidth + 0.5;
  return range.getClientRects().length > 0 && h.scrollHeight > h.clientHeight + 2;
}).map((h) => h.textContent));
const shot = (page, name) => page.screenshot({ path: join(OUT, `${name}.jpg`), quality: 82 });
// The whole binder, even where a spread is taller than the window.
const still = (page, name) => page.locator('.binder-collection').screenshot({ path: join(OUT, `${name}.jpg`), quality: 82 });
const away = (page) => page.mouse.move(2, 2);
/** Point at a card's body, or at its raised strip. */
const pointAt = async (page, slug, where = 'body') => {
  const box = await page.locator(`.binder__pocket[data-slug="${slug}"] .binder-card`).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * (where === 'strip' ? 0.07 : 0.6));
};
/**
 * A still of one moment. The whole spread is brought into view first, so
 * nothing scrolls under the pointer while the still is taken; the clip keeps
 * room above for a first-row card's lift.
 */
const spreadStill = async (page, name) => {
  const box = await page.locator('.binder').boundingBox();
  const top = Math.max(0, box.y - 120);
  await page.screenshot({ path: join(OUT, `${name}.jpg`), quality: 82, clip: { x: box.x, y: top, width: box.width, height: box.y + box.height - top } });
};
const SETTLE = 80 + 260 + 160; // hover intent, the lift, and a margin
const TURN = 560 + 160; // the turn, and a margin

// ── Desktop, motion allowed: lift, lean, turn, click, Back, the prompt, resizes
{
  const { context, page, errors } = await session();
  check('desktop opens on the 3 × 2 spread', (await onSlugs(page)).length === 6 && (await count(page)) === 'Page 1 of 2');
  const size = await page.evaluate(() => {
    const pocket = document.querySelector('.binder__pocket').getBoundingClientRect();
    const binder = document.querySelector('.binder').getBoundingClientRect();
    return `pocket ${Math.round(pocket.width)} × ${Math.round(pocket.height)}px, spread ${Math.round(binder.height)}px tall in a ${innerHeight}px window`;
  });
  console.log(`      ${size}`);
  check('every title on the spread is whole beside its year', !(await titlesWhole(page)).length, (await titlesWhole(page)).join(', '));
  await still(page, 'desktop-page-1');

  await page.getByRole('group', { name: 'Browse by discipline' }).getByRole('button', { name: 'AEM' }).click();
  const aem = await onSlugs(page);
  check('a filter keeps a whole spread: four cards and two empty sleeves', aem.filter((s) => s === 'empty').length === 2 && aem.length === 6, aem.join(', '));
  await page.getByRole('group', { name: 'Browse by discipline' }).getByRole('button', { name: 'All' }).click();

  // A second-row card: at 1440 × 900 the spread is taller than the window,
  // and a first-row card's strip can sit under the site's sticky header.
  await page.locator('.binder').evaluate((el) => el.scrollIntoView({ block: 'end' }));
  await pointAt(page, 'loopstack');
  await page.waitForTimeout(SETTLE);
  const raised = await pose(page, 'loopstack');
  check('hover raises the card 15% out of its sleeve, face up', raised.out && !raised.over && !raised.leans && Math.abs(raised.share - 15) < 1, `${raised.share}% out`);
  check('hover goes nowhere', new URL(page.url()).pathname === '/');
  const beside = await pose(page, 'tire-categories');
  const above = await pose(page, 'playdraft');
  check('the neighbours stay seated, beside and above', !beside.out && !above.out && !beside.over && !above.over);

  await pointAt(page, 'loopstack', 'strip');
  await page.waitForTimeout(SETTLE);
  const leaning = await pose(page, 'loopstack');
  check('on the raised strip the card leans, the hint that it turns', leaning.out && leaning.leans && !leaning.over);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(TURN);
  const turned = await pose(page, 'loopstack');
  check('a click on the strip turns it over, in place', turned.over && turned.out && turned.pressed === 'true' && !turned.backHidden);
  check('turning goes nowhere', new URL(page.url()).pathname === '/');
  await away(page);
  await page.waitForTimeout(SETTLE + 200);
  const resting = await pose(page, 'loopstack');
  check('leaving drops it back into its sleeve, still turned', !resting.out && resting.over);
  await strip(page, 'loopstack').click();
  await page.waitForTimeout(TURN);
  const back = await pose(page, 'loopstack');
  check('the strip turns it face up again', !back.over && back.pressed === 'false' && back.backHidden);
  await away(page);

  await card(page, 'playdraft').click();
  await page.locator('dialog.project-panel[open]').waitFor();
  check('a click on the rest of the card opens the study in the reading panel', new URL(page.url()).pathname === '/work/playdraft/');
  await page.waitForTimeout(500);
  await page.goBack();
  await page.locator('dialog.project-panel').waitFor({ state: 'detached' }).catch(() => {});
  await page.waitForTimeout(600);
  check('Back returns to the binder, focus on the card it came from', new URL(page.url()).pathname === '/' && (await focused(page)) === linkName('playdraft'), await focused(page));

  await page.getByRole('button', { name: 'Next page' }).click();
  check('next page is cards 7 to 12', (await count(page)) === 'Page 2 of 2' && (await onSlugs(page))[0] === 'figma-template-governance');
  check('every title on the second spread is whole', !(await titlesWhole(page)).length, (await titlesWhole(page)).join(', '));
  await strip(page, 'bolus-binder').click();
  await page.waitForTimeout(TURN);
  await card(page, 'bolus-binder').click();
  await page.locator('dialog.project-panel[open]').waitFor();
  check('a turned card opens its study too', new URL(page.url()).pathname === '/work/bolus-binder/');
  await page.waitForTimeout(500);
  await page.goBack();
  await page.locator('dialog.project-panel').waitFor({ state: 'detached' }).catch(() => {});
  await page.waitForTimeout(600);
  check('Back keeps the page the reader was on, and the card turned', (await count(page)) === 'Page 2 of 2' && (await pose(page, 'bolus-binder')).over && (await focused(page)) === linkName('bolus-binder'), await focused(page));

  await page.getByRole('button', { name: 'Previous page' }).click();
  await card(page, 'wheelrack').click();
  await page.locator('.password-modal').waitFor();
  check('a locked study raises the existing prompt and goes nowhere yet', new URL(page.url()).pathname === '/');
  await shot(page, 'desktop-locked-prompt');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  check('cancel returns focus to the card', !(await page.locator('.password-modal').count()) && (await focused(page)) === linkName('wheelrack'), await focused(page));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  check('a phone stacks three', (await onSlugs(page)).length === 3 && (await count(page)) === 'Page 1 of 4');
  check('every title is whole on a phone', !(await titlesWhole(page)).length, (await titlesWhole(page)).join(', '));
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next page' }).click();
  const last = await onSlugs(page);
  check('every card is reachable on a phone', (await count(page)) === 'Page 4 of 4' && last.join() === 'bolus-binder,overscroll-tactics,heatherwood', last.join(', '));
  await still(page, 'phone-page-4');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);
  check('widening keeps those cards on screen', (await count(page)) === 'Page 2 of 2' && (await onSlugs(page)).includes('heatherwood'));
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.waitForTimeout(300);
  const tablet = await onSlugs(page);
  check('a tablet pages by four', tablet.length === 4 && (await count(page)) === 'Page 3 of 3', tablet.join(', '));
  check('every title is whole on a tablet', !(await titlesWhole(page)).length, (await titlesWhole(page)).join(', '));
  await still(page, 'tablet-page-3');
  check('no page errors on the desktop run', errors.length === 0, errors.join(' | '));
  await context.close();
}

// ── Keyboard only: focus raises the card; the strip turns it; Enter opens ─────
{
  const { context, page, errors } = await session();
  await page.getByRole('group', { name: 'Browse by discipline' }).getByRole('button', { name: 'Product Design' }).focus();
  await page.keyboard.press('Tab');
  check('keyboard: Tab from the last filter lands on the first card', (await focused(page)) === linkName('wheelrack'), await focused(page));
  await page.waitForTimeout(SETTLE);
  const raised = await pose(page, 'wheelrack');
  check('keyboard: focus raises the card, face up', raised.out && !raised.over);
  await page.keyboard.press('Tab');
  check('keyboard: the next stop is the card\'s strip', (await focused(page)) === 'Turn over: WheelRack', await focused(page));
  await page.waitForTimeout(SETTLE);
  check('keyboard: on the strip the card stays raised and leans', (await pose(page, 'wheelrack')).out && (await pose(page, 'wheelrack')).leans);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(TURN);
  check('keyboard: Enter on the strip turns it over', (await pose(page, 'wheelrack')).over && (await pose(page, 'wheelrack')).pressed === 'true');
  await still(page, 'keyboard-turned-wheelrack');
  await page.keyboard.press('Space');
  await page.waitForTimeout(TURN);
  check('keyboard: Space turns it back', !(await pose(page, 'wheelrack')).over);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(SETTLE);
  check('keyboard: moving on seats it and raises the next', !(await pose(page, 'wheelrack')).out && (await pose(page, 'playdraft')).out);
  await page.keyboard.press('Enter');
  await page.locator('dialog.project-panel[open]').waitFor();
  check('keyboard: Enter on a card opens the study', new URL(page.url()).pathname === '/work/playdraft/');
  check('no page errors on the keyboard run', errors.length === 0, errors.join(' | '));
  await context.close();
}

// ── Touch, a real phone size: a tap opens; a tap on the strip turns (exp. 3) ──
{
  const { context, page, errors } = await session({ viewport: { width: 390, height: 844 }, touch: true });
  await still(page, 'phone-page-1');
  await strip(page, 'playdraft').tap();
  await page.waitForTimeout(TURN);
  check('touch: a tap on the strip turns the card where it sits', (await pose(page, 'playdraft')).over && new URL(page.url()).pathname === '/');
  await strip(page, 'playdraft').tap();
  await page.waitForTimeout(TURN);
  check('touch: and a second tap turns it back', !(await pose(page, 'playdraft')).over);
  await card(page, 'playdraft').tap();
  await page.locator('dialog.project-panel[open]').waitFor();
  check('touch: a tap on the card opens the study in the reading panel', new URL(page.url()).pathname === '/work/playdraft/');
  await page.goBack();
  await page.locator('dialog.project-panel').waitFor({ state: 'detached' }).catch(() => {});
  await page.waitForTimeout(400);
  check('touch: Back returns to the stack', new URL(page.url()).pathname === '/' && (await count(page)) === 'Page 1 of 4');
  check('no page errors on the touch run', errors.length === 0, errors.join(' | '));
  await context.close();
}

// ── Reduced motion: every state, nothing travels ─────────────────────────────
{
  const { context, page, errors } = await session({ reducedMotion: 'reduce' });
  await page.locator('.binder').evaluate((el) => el.scrollIntoView({ block: 'end' }));
  await pointAt(page, 'wheelrack');
  await page.waitForTimeout(60);
  check('reduced motion: hover raises the card at once', (await pose(page, 'wheelrack')).out);
  await strip(page, 'wheelrack').click();
  await page.waitForTimeout(60);
  check('reduced motion: the strip turns it at once', (await pose(page, 'wheelrack')).over);
  check('no page errors under reduced motion', errors.length === 0, errors.join(' | '));
  await context.close();
}

// ── 320px reflow (WCAG 1.4.10): no sideways scroll ───────────────────────────
{
  const { context, page, errors } = await session({ viewport: { width: 320, height: 640 } });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check('320px: no horizontal scroll', overflow <= 0, `${overflow}px over`);
  check('320px: every title is whole', !(await titlesWhole(page)).length, (await titlesWhole(page)).join(', '));
  await still(page, 'reflow-320-page-1');
  check('no page errors at 320px', errors.length === 0, errors.join(' | '));
  await context.close();
}

// ── Back captures load on hover, where a study has one ───────────────────────
{
  const { context, page } = await session();
  await page.getByRole('button', { name: 'Next page' }).click();
  await page.locator('.binder').evaluate((el) => el.scrollIntoView({ block: 'end' }));
  await pointAt(page, 'bolus-binder');
  await page.waitForFunction(() => document.querySelector('[data-slug="bolus-binder"] .cb-shot img')?.complete);
  const loaded = await page.evaluate(() => document.querySelector('[data-slug="bolus-binder"] .cb-shot img').naturalWidth);
  check('a self-built back loads its study capture on hover, before the turn', loaded > 0, `${loaded}px wide`);
  check('a professional back has no capture', !(await page.locator('[data-slug="wheelrack"] .cb-shot').count()));
  await context.close();
}

// ── Stills of each moment, in a window tall enough that nothing scrolls ─────
{
  const { context, page } = await session({ viewport: { width: 1440, height: 1250 } });
  await page.locator('.binder').evaluate((el) => el.scrollIntoView({ block: 'end' }));
  await pointAt(page, 'loopstack');
  await page.waitForTimeout(SETTLE);
  await spreadStill(page, 'desktop-1-raised-loopstack');
  await pointAt(page, 'loopstack', 'strip');
  await page.waitForTimeout(SETTLE);
  await spreadStill(page, 'desktop-2-leaning-loopstack');
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(TURN);
  await spreadStill(page, 'desktop-3-turned-loopstack');
  await away(page);
  await page.waitForTimeout(SETTLE + 200);
  await spreadStill(page, 'desktop-4-turned-in-sleeve-loopstack');
  await context.close();
}

// ── /dive: the review basename keeps every link inside it ───────────────────
{
  const { context, page, errors } = await session({ route: '/dive/' });
  await strip(page, 'playdraft').click();
  await page.waitForTimeout(TURN);
  check('/dive: the strip turns a card and goes nowhere', new URL(page.url()).pathname === '/dive/' && (await pose(page, 'playdraft')).over);
  await card(page, 'playdraft').click();
  await page.waitForURL(/\/dive\/work\/playdraft\/?$/);
  check('/dive: a card opens its study under /dive, as a full page', !(await page.locator('dialog.project-panel[open]').count()));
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
