import { chromium } from '/Users/richardjuan10/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';

const base = 'https://portofoliojr.vercel.app';
for (const path of ['/work', '/services', '/about', '/process', '/contact', '/selected']) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get('content-type'), /text\/html/);
  console.log('PASS direct production route', path);
}
const owner = await fetch(base + '/api/admin/media/1/access');
assert.equal(owner.status, 401);
assert.match(owner.headers.get('cache-control'), /no-store/);
assert.equal((await (await fetch(base + '/api/admin/check')).json()).isAdmin, false);
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base + '/services', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => {
    const rect = document.querySelector('#services')?.getBoundingClientRect();
    return rect && rect.top >= 70 && rect.top < 200;
  });
  assert.equal(new URL(page.url()).hash, '');
  await page.screenshot({ path: '/tmp/portfolio-ui-review/review/live-services.png' });
  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Work', exact: true }).click();
  await page.waitForURL(base + '/work');
  await page.locator('#work .portfolio-tile').first().waitFor();
  const protectedMedia = await page.locator('#work .portfolio-tile').first().evaluate(el => {
    const event = new Event('contextmenu', { cancelable: true, bubbles: true });
    el.dispatchEvent(event);
    return event.defaultPrevented;
  });
  assert.equal(protectedMedia, true);
  await page.locator('#work .portfolio-tile').first().click();
  await page.getByRole('dialog').waitFor();
  const video = page.getByRole('dialog').locator('video');
  if (await video.count()) assert.match(await video.getAttribute('controlslist'), /nodownload/);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(base + '/?hero=parallax#work', { waitUntil: 'domcontentloaded' });
  await page.waitForURL(base + '/work');
  await page.locator('#work .portfolio-tile').first().waitFor();
  await page.waitForTimeout(1500);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.equal(await page.locator('a[href^="#"], a[href^="/#"]').count(), 0);
  await page.screenshot({ path: '/tmp/portfolio-ui-review/review/live-mobile-work.png' });
  assert.deepEqual(errors, []);
  console.log('PASS production anonymous rejection, desktop navigation, legacy hash redirect, gallery restrictions, mobile overflow, no page errors');
} finally { await browser.close(); }
