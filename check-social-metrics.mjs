import { chromium } from '/Users/richardjuan10/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { startIsolatedServer, owner } from './tests/isolated-server.mjs';

const app = await startIsolatedServer();
let browser;
try {
  browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('https://fixture.supabase.co/**', route => route.fulfill({
    contentType: route.request().url().endsWith('.mp4') ? 'video/mp4' : 'image/svg+xml',
    body: route.request().url().endsWith('.mp4') ? '' : '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640"><rect width="360" height="640" fill="#315c55"/></svg>',
  }));
  await page.goto(app.url + '/admin/videos');
  await page.getByPlaceholder('Email address').fill(owner.email);
  await page.getByPlaceholder('Password', { exact: true }).fill(owner.password);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await page.waitForURL(app.url + '/admin');
  await page.goto(app.url + '/admin/videos');
  await page.getByRole('button', { name: 'Edit Test video', exact: true }).click();
  const dialog = page.getByRole('dialog');
  const toggle = () => dialog.getByRole('switch', { name: 'Social media performance', exact: true });
  await toggle().click();
  await dialog.getByLabel('Views', { exact: true }).fill('-1');
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await dialog.getByRole('alert').waitFor();
  assert.equal((await (await fetch(app.url + '/api/media')).json()).find(item => item.id === 2).socialMetrics, null);
  await dialog.getByLabel('Views', { exact: true }).fill('12500');
  await dialog.getByLabel('Likes', { exact: true }).fill('820');
  await dialog.getByLabel('Comments', { exact: true }).fill('0');
  await mkdir(new URL('./review/', import.meta.url), { recursive: true });
  await dialog.screenshot({ path: new URL('./review/social-metrics-admin.png', import.meta.url).pathname });
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  await page.reload();
  await page.getByRole('button', { name: 'Edit Test video', exact: true }).click();
  assert.equal(await dialog.getByLabel('Views', { exact: true }).inputValue(), '12500');
  assert.equal(await dialog.getByLabel('Comments', { exact: true }).inputValue(), '0');
  assert.equal(await dialog.getByLabel('Saves', { exact: true }).inputValue(), '');
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  console.log('PASS admin edit, invalid counts rejected, persistence after reload, blank versus zero');

  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(app.url + '/work/2');
    const summary = page.getByRole('region', { name: 'Social media performance' });
    await summary.waitFor();
    assert.equal(await summary.locator('dd').count(), 3);
    assert.ok((await summary.textContent()).includes('12.5K'));
    assert.equal(await summary.getByText('Saves', { exact: true }).count(), 0);
    assert.equal(await summary.getByText('0', { exact: true }).count(), 1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.goto(app.url + '/work');
    await page.getByRole('button', { name: 'Open Test video', exact: true }).last().waitFor();
    await page.waitForTimeout(1200);
    await page.getByRole('button', { name: 'Open Test video', exact: true }).last().click();
    await dialog.getByRole('region', { name: 'Social media performance' }).waitFor();
    await dialog.screenshot({ path: new URL('./review/social-metrics-public-' + width + '.png', import.meta.url).pathname });
    assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.keyboard.press('Escape');
  }
  await page.goto(app.url + '/work/1');
  await page.getByRole('heading', { name: 'Test photo', exact: true }).waitFor();
  assert.equal(await page.getByRole('region', { name: 'Social media performance' }).count(), 0);
  console.log('PASS public details and gallery at 375/1440px, zero displayed, missing counts hidden, photo unaffected');

  await page.goto(app.url + '/admin/videos');
  await page.getByRole('button', { name: 'Edit Test video', exact: true }).click();
  await toggle().click();
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.equal((await (await fetch(app.url + '/api/media')).json()).find(item => item.id === 2).socialMetrics, null);

  await page.getByRole('button', { name: 'Add Video', exact: true }).click();
  assert.equal(await toggle().getAttribute('aria-checked'), 'false');
  await dialog.getByRole('button', { name: 'Paste URL' }).click();
  await dialog.getByPlaceholder('e.g., Brand Campaign 2024').fill('Social URL fixture');
  await dialog.getByPlaceholder('https://youtube.com/watch?v=...').fill('https://example.test/social.mp4');
  await toggle().click();
  await dialog.getByLabel('Saves', { exact: true }).fill('65');
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual((await (await fetch(app.url + '/api/media')).json()).find(item => item.title === 'Social URL fixture').socialMetrics, { saves: 65 });

  // Mock storage upload only; the save uses the real isolated API.
  await page.route('**/api/upload', route => route.fulfill({ status: 201, json: { url: 'https://fixture.supabase.co/upload.mp4' } }));
  await page.getByRole('button', { name: 'Add Video', exact: true }).click();
  await dialog.locator('input[type="file"]').first().setInputFiles({ name: 'social.mp4', mimeType: 'video/mp4', buffer: Buffer.from('local upload fixture') });
  await dialog.getByPlaceholder('Give it a title...').fill('Social upload fixture');
  await toggle().click();
  await dialog.getByLabel('Views', { exact: true }).fill('42');
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual((await (await fetch(app.url + '/api/media')).json()).find(item => item.title === 'Social upload fixture').socialMetrics, { views: 42 });
  await page.goto(app.url + '/admin/photos');
  await page.getByRole('button', { name: 'Add Photo', exact: true }).click();
  assert.equal(await toggle().count(), 0);
  assert.deepEqual(errors, []);
  console.log('PASS clearing metrics, create via URL and upload form, no metrics controls on photos, no page errors');
} finally {
  await browser?.close();
  await app.close();
}
