// Run against an active preview: READING_TEST_ORIGIN=http://localhost:3011 node scripts/verify-reading-history.cjs
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const origin = process.env.READING_TEST_ORIGIN || 'http://127.0.0.1:3011';

async function verify(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const scrollY = () => page.evaluate(() => window.scrollY);
  const path = () => new URL(page.url()).pathname.replace(/\/$/, '');

  const drawer = page.locator('dialog[open]');
  const scroller = drawer.locator('.project-panel__article');

  // A note opens over the index; every way out returns to the row it came from.
  await page.goto(`${origin}/notes/`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600); // the built page redraws once as its chunk lands
  const row = page.locator('a[href="/notes/how-this-site-works/"]').first();
  await row.scrollIntoViewIfNeeded();
  const place = await scrollY();
  assert(place > 0);
  for (const back of [() => page.goBack(), () => page.keyboard.press('Escape'), () => drawer.getByRole('button', { name: 'Close note' }).click()]) {
    await row.click();
    await drawer.locator('.sunday-note').waitFor();
    await page.waitForTimeout(900);
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H1');
    assert.equal(await scroller.evaluate(element => element.scrollTop), 0);
    assert(Math.abs(await scrollY() - place) < 5);
    await back();
    await drawer.waitFor({ state: 'detached' });
    await page.waitForTimeout(400);
    assert.equal(path(), '/notes');
    assert(Math.abs(await scrollY() - place) < 5);
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '/notes/how-this-site-works/');
  }

  // Another issue from the rail (desktop) stays in the panel, and one close leaves it.
  if (width >= 1024) {
    await row.click();
    await drawer.locator('.sunday-note').waitFor();
    await page.waitForTimeout(900);
    await drawer.locator('.notes-rail details[open] a:not([aria-current])').first().click();
    await page.waitForTimeout(700);
    assert.notEqual(path(), '/notes/how-this-site-works');
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H1');
    await drawer.getByRole('button', { name: 'Close note' }).click();
    await drawer.waitFor({ state: 'detached' });
    assert.equal(path(), '/notes');
  }

  // Opened by its address, "All notes" still leads to the index.
  await page.goto(`${origin}/notes/exploring-my-portfolio-in-paper/`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await drawer.getByRole('button', { name: 'All notes', exact: true }).click();
  await drawer.waitFor({ state: 'detached' });
  await page.locator('.sunday-lead').waitFor();
  assert.equal(path(), '/notes');

  // A case study linked from a note takes the same panel; "Previous note" goes back to it.
  await page.goto(`${origin}/notes/playdraft-pick-on-the-clock/`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.locator('.notes__body a[href="/work/playdraft/"]').first().click();
  await page.waitForURL('**/work/playdraft/');
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H1');
  await drawer.getByRole('button', { name: 'Previous note' }).click();
  await drawer.locator('.sunday-note').waitFor();
  assert.equal(path(), '/notes/playdraft-pick-on-the-clock');

  // A direct refresh restores its own position, never another page's default history key.
  await page.goto(`${origin}/work/playdraft/`, { waitUntil: 'domcontentloaded' });
  await scroller.locator('h1').first().waitFor();
  await page.waitForTimeout(400);
  await scroller.evaluate(element => { element.scrollTop = 900; });
  await page.waitForTimeout(100);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await scroller.locator('h1').first().waitFor();
  await page.waitForTimeout(600);
  assert.equal(await scroller.evaluate(element => element.scrollTop), 900);
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      await Promise.all([390, 1440].map(async width => {
        await verify(browser, width);
        console.log(`${engine.name()} ${width}: notes open over the index and return to their row, a study leads back to its note, direct exit and refresh positions passed`);
      }));
    } finally {
      await browser.close();
    }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
