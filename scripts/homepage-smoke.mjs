import assert from 'node:assert/strict';
import puppeteer from 'puppeteer';
import { browserOptions } from './browser-options.mjs';

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:4173';
const browser = await puppeteer.launch(browserOptions());
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewport({ width, height: 900 });
    await page.goto(base, { waitUntil: 'networkidle0' });
    const layout = await page.evaluate(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      const endOfName = box('#stage-title span');
      const actionsEl = document.querySelector('.stage-actions');
      const actions = box('.stage-actions');
      const photos = [...document.querySelectorAll('#work img')];
      return {
        portraitPresent: document.querySelector('.about-portrait img') !== null,
        overflow: document.documentElement.scrollWidth > innerWidth,
        readableTitle: endOfName.width > 0 && endOfName.left >= 0 && endOfName.right <= innerWidth,
        actionsVisible: actions.bottom <= innerHeight - 70,
        photos: new Set(photos.map(img => img.src)).size,
        photosLoaded: photos.every(img => img.naturalWidth / img.naturalHeight === 16 / 9),
        projectCount: Number(document.querySelector('[data-count="projects"]').textContent),
        projectCards: document.querySelectorAll('article.projects .project-item').length,
        wrapped: [...actionsEl.children].some(el => Math.abs(el.getBoundingClientRect().top - actions.top) > 6),
        canvas: document.querySelector('#particle-background') !== null,
      };
    });
    assert.equal(layout.portraitPresent, true, `${width}px: missing About portrait`);
    assert.equal(layout.overflow, false, `${width}px: horizontal overflow`);
    assert.equal(layout.readableTitle, true, `${width}px: clipped title`);
    assert.equal(layout.actionsVisible, true, `${width}px: actions are below the fold`);
    assert.equal(layout.photos, 3, `${width}px: missing unique covers`);
    assert.equal(layout.photosLoaded, true, `${width}px: incorrect cover ratio`);
    assert.equal(layout.projectCount, layout.projectCards, `${width}px: incorrect project count`);
    assert.equal(layout.wrapped, false, `${width}px: wrapped social actions`);
    assert.equal(layout.canvas, false, `${width}px: decorative canvas should be removed`);
    if (width === 320 || width === 390) {
      await page.click('.stage-btn--primary');
      await page.waitForFunction(() => location.hash === '#work' && document.querySelector('#work-title').getBoundingClientRect().top < 175);
      await page.click('.menu-toggle');
      await page.click('.more-links summary');
      await page.click('.more-links [href="/stack"]');
      await page.waitForSelector('.stack-item');
      await page.click('[data-chip="Frontend"]');
      await page.waitForSelector('.stack-item[data-category="Frontend"]');
      assert.ok(await page.$$eval('.stack-name', names => names.some(name => name.textContent === 'Angular')),
        'Category results should include technologies outside the initial selection');
    }
  }
  await page.click('#work [data-open-project="Paperazzi"]');
  await page.waitForSelector('.project-modal.active', { visible: true });
  assert.equal(await page.$eval('.project-modal.active h2', el => el.textContent.trim()), 'Paperazzi');
  await page.keyboard.press('Escape');
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.click('.stage-actions [data-resume-preview]');
  await page.waitForSelector('.resume-preview-modal.active', { visible: true });
  await page.keyboard.press('Escape');
  for (const width of [390, 1440]) {
    await page.setViewport({ width, height: 844 });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.click('.stage-nav-cta');
    for (const entry of ['link', 'reload']) {
      if (entry === 'reload') await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.contact-flow-card', { visible: true });
      await page.evaluate(() => document.fonts.ready);
      const visible = await page.$eval('.footer-mail', link => {
        const { top, bottom } = link.getBoundingClientRect();
        return top >= 64 && bottom < innerHeight - 64;
      });
      assert.ok(visible, `${width}px: contact email offscreen after ${entry}`);
    }
  }
  await page.setJavaScriptEnabled(false);
  await page.goto(base, { waitUntil: 'networkidle0' });
  assert.equal(await page.$eval('#stage-title', el => el.getBoundingClientRect().height > 0), true);
  assert.deepEqual(errors, []);
  console.log('Homepage checks passed: five widths, mobile navigation and filtering, photo gallery, About portrait, project count, dialogs and no-JavaScript introduction.');
} finally {
  await browser.close();
}
