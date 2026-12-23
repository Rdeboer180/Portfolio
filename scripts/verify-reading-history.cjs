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

  // Notes are pages: a row opens its note at the top, Back and "All notes" return to that row.
  await page.goto(`${origin}/notes/`, { waitUntil: 'domcontentloaded' });
  const row = page.locator('a[href="/notes/how-this-site-works/"]').first();
  await row.scrollIntoViewIfNeeded();
  const place = await scrollY();
  assert(place > 0);
  for (const back of [() => page.goBack(), () => page.locator('.sunday-back').click()]) {
    await row.click();
    await page.locator('.sunday-note').waitFor();
    await page.waitForTimeout(400);
    assert.equal(await page.locator('dialog[open]').count(), 0);
    assert.equal(await scrollY(), 0);
    await back();
    await row.waitFor();
    await page.waitForTimeout(400);
    assert.equal(path(), '/notes');
    assert(Math.abs(await scrollY() - place) < 5);
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '/notes/how-this-site-works/');
  }

  // Opened by its address, "All notes" still leads to the index.
  await page.goto(`${origin}/notes/exploring-my-portfolio-in-paper/`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.locator('.sunday-back').click();
  await page.locator('.sunday-lead').waitFor();
  assert.equal(path(), '/notes');

  // A case study linked from a note opens over it, and closes back onto the reader's place.
  const drawer = page.locator('dialog[open]');
  const scroller = drawer.locator('.project-panel__article');
  await page.goto(`${origin}/notes/playdraft-pick-on-the-clock/`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.locator('.notes__body a[href="/work/playdraft/"]').first().click();
  await drawer.waitFor();
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H1');
  await drawer.getByRole('button', { name: 'Close case study' }).click();
  await drawer.waitFor({ state: 'detached' });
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
      for (const width of [390, 1440]) {
        await verify(browser, width);
        console.log(`${engine.name()} ${width}: notes keep their place and focus, studies open over a note, direct exit and refresh positions passed`);
      }
    } finally {
      await browser.close();
    }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
