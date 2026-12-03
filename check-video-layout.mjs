import { chromium } from '/Users/richardjuan10/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { startIsolatedServer } from './tests/isolated-server.mjs';

const app = await startIsolatedServer();
let browser;
try {
  browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(15000);
  console.log('Browser ready');
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(app.url);
  console.log('Fixture app loaded');
  // Real decoded video metadata, generated locally without production files.
  const clips = {};
  for (const [name, width, height] of [['portrait', 360, 640], ['landscape', 640, 360], ['square', 360, 360]]) {
    clips[name] = Buffer.from(await page.evaluate(async ({ width, height }) => {
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d');
      const stream = canvas.captureStream(20);
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      const chunks = [];
      recorder.ondataavailable = event => chunks.push(event.data);
      const done = new Promise(resolve => { recorder.onstop = resolve; });
      recorder.start();
      const draw = setInterval(() => {
        ctx.fillStyle = '#368b80'; ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#f3e9cc'; ctx.fillRect(20, 20, width - 40, height - 40);
      }, 40);
      await new Promise(resolve => setTimeout(resolve, 350));
      recorder.stop(); await done; clearInterval(draw);
      stream.getTracks().forEach(track => track.stop());
      return [...new Uint8Array(await new Blob(chunks).arrayBuffer())];
    }, { width, height }));
    console.log('Generated ' + name + ': ' + clips[name].length + ' bytes');
  }
  let selected = 'portrait';
  await page.route('**/api/media*', route => route.fulfill({ json: [{
    id: 2, title: 'Video layout test', type: 'video', category: 'Videography',
    url: selected === 'shorts' ? 'https://www.youtube.com/shorts/abcdefghijk' : app.url + '/fixture/' + selected + '.webm',
    thumbnailUrl: '', featured: true, galleryUrls: [], description: 'Responsive video preview.',
  }] }));
  await page.route('**/fixture/*.webm', route => route.fulfill({ contentType: 'video/webm', body: clips[selected] }));
  await page.route('https://www.youtube.com/**', route => route.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#368b80">Shorts fixture</body>' }));
  await mkdir(new URL('./review/', import.meta.url), { recursive: true });
  const verify = async (locator, ratio, width) => {
    await locator.waitFor();
    if (await locator.evaluate(el => el.tagName === 'VIDEO')) {
      await locator.evaluate(el => new Promise((resolve, reject) => {
        if (el.readyState >= 1) return resolve();
        setTimeout(() => reject(new Error('Metadata timeout: ' + el.currentSrc + ', state=' + el.networkState)), 10000);
        el.addEventListener('loadedmetadata', resolve, { once: true });
        el.addEventListener('error', () => reject(new Error('Fixture decode failed')), { once: true });
      }));
      assert.match(await locator.getAttribute('controlslist'), /nodownload/);
      const intrinsic = await locator.evaluate(el => el.videoWidth / el.videoHeight);
      assert.ok(Math.abs(intrinsic - ratio) < 0.01);
    }
    const box = await locator.boundingBox();
    assert.ok(Math.abs(box.width / box.height - ratio) < 0.01, JSON.stringify(box));
    assert.ok(box.height <= 900 * 0.65 + 1 || selected === 'landscape');
    assert.ok(box.x >= 0 && box.x + box.width <= width + 1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [name, ratio] of [['portrait', 9 / 16], ['landscape', 16 / 9], ['square', 1], ['shorts', 9 / 16]]) {
      selected = name;
      const selector = name === 'shorts' ? 'iframe' : 'video';
      await page.goto(app.url + '/work/2');
      console.log('Checking ' + width + ' ' + name);
      await verify(page.locator('main ' + selector), ratio, width);
      await page.goto(app.url + '/work');
      await page.waitForTimeout(1200);
      await page.getByRole('button', { name: 'Open Video layout test', exact: true }).last().click();
      await verify(page.getByRole('dialog').locator(selector), ratio, width);
      if (name === 'portrait' && width !== 768) {
        await page.screenshot({ path: new URL('./review/portrait-' + width + '.png', import.meta.url).pathname });
      }
      await page.keyboard.press('Escape');
      console.log('PASS ' + width + 'px ' + name + ': detail + gallery, intrinsic ratio, no overflow');
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await app.close();
}
