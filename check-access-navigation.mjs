import { chromium } from '/Users/richardjuan10/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { startIsolatedServer, owner, storage } from './tests/isolated-server.mjs';

const app = await startIsolatedServer();
let browser;
try {
  browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
  await context.route('https://fixture.supabase.co/**', async route => {
    if (new URL(route.request().url()).searchParams.has('download')) {
      return route.fulfill({ status: 200, contentType: 'application/octet-stream', headers: { 'content-disposition': 'attachment; filename="Test-photo.jpg"' }, body: 'test download' });
    }
    if (route.request().url().endsWith('.mp4')) return route.fulfill({ status: 200, contentType: 'video/mp4', body: '' });
    return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="#405454"/></svg>' });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const settle = () => page.waitForTimeout(1400);
  const clean = route => assert.equal(new URL(page.url()).pathname + new URL(page.url()).hash, route);
  const mediaEvents = locator => locator.evaluate(el => Object.fromEntries(['contextmenu', 'dragstart', 'copy'].map(type => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    el.dispatchEvent(event);
    return [type, event.defaultPrevented];
  })));
  await page.goto(app.url);
  await page.locator('#work .portfolio-tile').first().waitFor();
  await settle();
  for (const [label, route] of [['Services', '/services'], ['Work', '/work'], ['About', '/about'], ['Process', '/process'], ['Contact', '/contact']]) {
    await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: label, exact: true }).click();
    await settle(); clean(route);
    const top = await page.locator('#' + route.slice(1)).evaluate(el => el.getBoundingClientRect().top);
    assert.ok(top >= 70 && top < 1000, `${route}: section below fixed navbar (${top})`);
  }
  await page.goBack(); await settle(); clean('/process');
  await page.goForward(); await settle(); clean('/contact');
  for (const route of ['/services', '/work', '/about', '/process', '/contact', '/selected']) {
    const res = await page.goto(app.url + route);
    assert.equal(res.status(), 200); await settle(); clean(route);
    assert.ok(await page.locator('#' + route.slice(1)).evaluate(el => el.getBoundingClientRect().top < innerHeight));
  }
  await page.goto(app.url + '/?hero=parallax#work'); await settle(); clean('/work');
  assert.deepEqual(await page.locator('a[href^="#"], a[href^="/#"]').allTextContents(), []);
  assert.deepEqual(await mediaEvents(page.locator('#work .portfolio-tile img').first()), { contextmenu: true, dragstart: true, copy: true });
  assert.equal((await mediaEvents(page.locator('#hero-heading'))).copy, false);
  await page.getByRole('button', { name: 'Open Test photo', exact: true }).last().click();
  const dialog = page.getByRole('dialog'); await dialog.waitFor();
  assert.equal((await mediaEvents(dialog.locator('img').first())).contextmenu, true);
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await page.getByRole('button', { name: 'Zoom out' }).waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Open Test video', exact: true }).last().click();
  const video = dialog.locator('video'); await video.waitFor();
  assert.match(await video.getAttribute('controlslist'), /nodownload/);
  assert.ok(await video.evaluate(el => el.controls && el.disablePictureInPicture && el.disableRemotePlayback));
  assert.equal((await mediaEvents(video)).contextmenu, true);
  await page.keyboard.press('Escape');
  await page.goto(app.url + '/work/2');
  await page.locator('video').waitFor();
  assert.match(await page.locator('video').getAttribute('controlslist'), /nodownload/);
  await page.getByRole('link', { name: 'Back to portfolio' }).click(); await settle(); clean('/work');
  console.log('PASS desktop clean routes, direct loads, legacy links, history, public media restrictions, gallery zoom and detail video');
  for (const width of [375, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(app.url); await settle();
    await page.getByRole('button', { name: 'Open menu', exact: true }).click();
    await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Work', exact: true }).click();
    await settle(); clean('/work');
    assert.equal(await page.getByRole('dialog', { name: 'Navigation' }).count(), 0);
    assert.ok(await page.locator('#work').evaluate(el => Math.abs(el.getBoundingClientRect().top - 96) < 5));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(app.url + '/services'); await settle(); clean('/services');
  assert.ok(await page.locator('#services').evaluate(el => Math.abs(el.getBoundingClientRect().top - 96) < 5));
  console.log('PASS mobile navigation, overflow and reduced-motion navigation');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => sessionStorage.setItem('portfolio_admin_ok', 'true'));
  await page.goto(app.url + '/admin/photos');
  await page.getByPlaceholder('Email address').waitFor();
  assert.equal(await page.getByRole('button', { name: 'Copy link: Test photo', exact: true }).count(), 0);
  await page.getByPlaceholder('Email address').fill(owner.email);
  await page.getByPlaceholder('Password', { exact: true }).fill(owner.password);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await page.waitForURL(app.url + '/admin');
  await page.getByRole('link', { name: 'Photos', exact: true }).first().click();
  await page.getByRole('button', { name: 'Copy link: Test photo', exact: true }).waitFor();
  const ownerImage = page.locator('img[alt="Test photo"]').first();
  assert.deepEqual(await mediaEvents(ownerImage), { contextmenu: false, dragstart: false, copy: false });
  await page.getByRole('button', { name: 'Copy link: Test photo', exact: true }).click();
  await page.getByText('Media link copied', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), storage + 'photo.jpg');
  await page.getByLabel('Choose file: Test photo').selectOption('gallery:0');
  const accessResponse = page.waitForResponse(res => res.url().includes('/api/admin/media/1/access?asset=gallery'));
  await page.getByRole('button', { name: 'Copy link: Test photo', exact: true }).click();
  await accessResponse;
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), storage + 'gallery.jpg');
  await page.getByLabel('Choose file: Test photo').selectOption('original');
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download: Test photo', exact: true }).click();
  const download = await downloadEvent;
  assert.equal(download.suggestedFilename(), 'Test-photo.jpg');
  assert.equal(await download.failure(), null);
  await page.screenshot({ path: '/tmp/portfolio-ui-review/review/owner-media-actions.png' });
  await page.getByRole('button', { name: 'Sign Out', exact: true }).click();
  await page.waitForURL(app.url + '/');
  const denied = await context.request.get(app.url + '/api/admin/media/1/access');
  assert.equal(denied.status(), 401);
  await page.goto(app.url + '/work'); await settle();
  assert.equal((await mediaEvents(page.locator('#work img').first())).contextmenu, true);
  assert.deepEqual(errors, []);
  console.log('PASS owner UI login, clipboard original/gallery, download attachment, admin exceptions, logout; no runtime errors');
} finally { await browser?.close(); await app.close(); }
