import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer';
import { browserOptions } from './browser-options.mjs';

const root = process.cwd();
const dist = path.join(root, 'dist');

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
    child.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`${command} failed (${code})`)));
  });
}

function serve() {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://localhost');
    const caseMatch = url.pathname.match(/^\/case-studies\/([^/]+)$/);
    const file = caseMatch ? path.join(dist, 'case-studies', caseMatch[1], 'index.html') : (!path.extname(url.pathname) ? path.join(dist, 'index.html') : path.join(dist, decodeURIComponent(url.pathname)));
    if (!file.startsWith(dist) || !fs.existsSync(file)) return res.writeHead(404).end('Not found');
    const type = { '.js': 'text/javascript', '.css': 'text/css', '.mp4': 'video/mp4', '.pdf': 'application/pdf', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' }[path.extname(file)] || 'text/html';
    res.writeHead(200, { 'content-type': type }); fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port })));
}

if (process.env.TEST_SKIP_BUILD !== '1') await run('npm', ['run', 'build']);
const { server, port } = await serve();
// CI uses a virtual desktop so Chrome exposes a real fine-pointer device.
const browser = await puppeteer.launch({ ...browserOptions(), headless: process.env.TEST_HEADED !== '1' });
try {
  const cursorPage = await browser.newPage();
  await cursorPage.setViewport({ width: 1440, height: 1000, isMobile: false, hasTouch: false });
  await cursorPage.goto(`http://127.0.0.1:${port}/?audit=1`, { waitUntil: 'networkidle0' });
  await cursorPage.mouse.move(200, 200);
  const cursor = await cursorPage.evaluate(() => ({
    native: getComputedStyle(document.body).cursor,
    active: document.documentElement.classList.contains('custom-cursor-active'),
    nodes: document.querySelectorAll('.custom-cursor, .custom-cursor-dot').length,
  }));
  if (cursor.native === 'none' || cursor.active || cursor.nodes) throw new Error('The academic layout should retain the native cursor');
  await cursorPage.setViewport({ width: 1024, height: 635 });
  const resumeLink = '.more-links [data-resume-preview]';
  if (await cursorPage.$eval(resumeLink, el => el.getClientRects().length)) {
    throw new Error('Closed More menu should not expose a Résumé hit area');
  }
  await cursorPage.click('.more-links summary');
  await cursorPage.click(resumeLink);
  await cursorPage.waitForSelector('.resume-preview-modal.active', { visible: true });
  await cursorPage.close();

  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/projects?role=ai&audit=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.role-path-brief');
  // Resume is a global action and must work before About has ever loaded.
  await page.waitForSelector('[data-mobile-action="resume"]');
  await page.$eval('a[data-resume-preview]', (link) => link.click());
  await page.waitForSelector('.resume-preview-modal.active');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.resume-preview-modal:not(.active)');
  // PDF viewers maintain nested history. Start the navigation checks with a
  // fresh top-level document so they test portfolio history specifically.
  await page.goto(`http://127.0.0.1:${port}/projects?role=ai&audit=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-project-explorer]');
  await page.select('[data-project-filter="stack"]', 'TypeScript');
  const explorerStatus = await page.$eval('.project-explorer-status', (el) => el.textContent || '');
  if (!/of \d+ projects shown/.test(explorerStatus)) throw new Error('Project explorer filter status did not render');
  await page.select('[data-project-filter="stack"]', 'all');
  const projectTitles = new Set();
  const covers = new Set();
  do {
    const titles = await page.$$eval('.project-explorer-timeline strong', els => els.map(el => el.textContent.trim()));
    titles.forEach(title => projectTitles.add(title));
    const artwork = await page.$$eval('.gallery-open img', images => Promise.all(images.map(async image => {
      image.loading = 'eager';
      await image.decode();
      if (image.naturalWidth / image.naturalHeight !== 16 / 9) throw new Error('Cover must be 16:9');
      return image.src;
    })));
    artwork.forEach(src => covers.add(src));
    const next = await page.$('.project-pages button:last-child:enabled');
    if (!next) break;
    const previousPage = await next.evaluate(button => button.dataset.projectPage);
    await next.click();
    await page.waitForFunction(previous => document.querySelector('.project-pages button:last-child')?.dataset.projectPage !== previous,
      { timeout: 3000 }, previousPage);
  } while (true);
  const archiveCount = await page.$$eval('article.projects .project-item', els => els.length);
  if (covers.size !== archiveCount) throw new Error('Expected a distinct cover for every project');
  if (projectTitles.size !== archiveCount) throw new Error('Some project cards are missing from the comparison timeline');
  await page.click('[data-compare-project]');
  await page.waitForSelector('.project-comparison-grid article');
  await page.click('[data-compare-featured]');
  const compared = await page.$$eval('.project-comparison-grid h5', els => els.map(el => el.textContent.trim()).sort());
  const featured = await page.$$eval('.selected-work-card', els => els.map(el => el.dataset.openProject).sort());
  if (compared.join() !== featured.join()) throw new Error('Featured comparison does not match the project showcase');
  await page.click('.project-comparison-grid [data-open-project="Paperazzi"]');
  await page.waitForSelector('.project-modal.active .project-proof:not([hidden])');
  await page.waitForSelector('.project-result .project-award');
  const links = await page.$$eval('.project-modal-info a', anchors => anchors.map(a => a.href.replace(/\/$/, '')));
  if (new Set(links).size !== links.length) throw new Error('Repeated link in project dialog');
  await page.focus('.project-team summary');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.project-team[open] li', { visible: true });
  const roster = await page.$$eval('.project-team li', rows => rows.map(row => row.textContent));
  if (roster.length !== 5 || !roster.some(member => member.includes('Johna Mae Baligod'))) {
    throw new Error('Paperazzi team credits are incomplete');
  }
  await page.focus('.project-build:not([open]) summary');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.project-build[open] .stack-names', { visible: true });
  await page.keyboard.press('Escape');
  await page.waitForSelector('.project-modal:not(.active)');
  await page.click('.project-comparison-grid [data-open-project="SagapSat Pass Console"]');
  await page.click('.pass-replay summary');
  const readings = await page.$$eval('.pass-chart button', buttons => buttons.map(button => {
    button.click();
    return document.querySelector('.pass-replay output').textContent;
  }));
  if (readings.length !== 7 || readings[2] !== 'Frame lock · 3.46 dB' || readings[4] !== 'Reacquiring · 0.00 dB') {
    throw new Error('SagapSat replay does not match the recorded pass');
  }
  await page.keyboard.press('Escape');
  await page.waitForSelector('.project-modal:not(.active)');
  await page.$$eval('[data-nav-link]', (buttons) => buttons.find((button) => button.textContent.trim() === 'Gear').click());
  await page.waitForSelector('article.gear.active');
  await page.goBack();
  await page.waitForSelector('article.projects.active');
  const backNav = await page.$$eval('[data-nav-link][aria-current="page"]', (buttons) => buttons.map((button) => button.textContent.trim()).join());
  if (backNav !== 'Projects') throw new Error(`Back navigation ARIA state failed: ${backNav}`);
  await page.goForward();
  await page.waitForSelector('article.gear.active');
  const forwardNav = await page.$$eval('[data-nav-link][aria-current="page"]', (buttons) => buttons.map((button) => button.textContent.trim()).join());
  if (forwardNav !== 'Gear') throw new Error(`Forward navigation ARIA state failed: ${forwardNav}`);
  await page.goto(`http://127.0.0.1:${port}/about?audit=1`, { waitUntil: 'domcontentloaded' });
  await new Promise((resolve) => setTimeout(resolve, 350));
  const visualStability = await page.evaluate(() => ({
    bodyCursor: getComputedStyle(document.body).cursor,
    linkCursor: getComputedStyle(document.querySelector('a[href]')).cursor,
    lateHiddenTimelineItems: document.querySelectorAll('.timeline-item.reveal').length,
  }));
  // The dedicated cursor checks above cover native fallback and replacement.
  if (visualStability.lateHiddenTimelineItems) {
    throw new Error('Already-rendered timeline items were hidden by a late reveal class');
  }
  await page.keyboard.press('Tab');
  const skip = await page.$eval('.skip-link', (el) => ({ text: el.textContent, focused: document.activeElement === el }));
  if (!skip.text?.includes('Skip') || !skip.focused) throw new Error('Skip link did not receive keyboard focus');
  await page.keyboard.press('Enter');
  const focused = await page.evaluate(() => document.activeElement?.id);
  if (focused !== 'main-content') throw new Error(`Skip link focus target failed: ${focused}`);
  await page.waitForSelector('#portfolio-changelog');
  const changelog = await page.$eval('#portfolio-changelog', (el) => ({ text: el.textContent || '', open: el.open, separate: Boolean(el.closest('.release-sidebar')) }));
  if (!changelog.text.includes('Project explorer & comparison') || changelog.open || !changelog.separate) throw new Error('Separate sidebar changelog dropdown did not render closed');
  await page.click('#portfolio-changelog summary');
  await page.waitForSelector('#portfolio-changelog[open]');
  await page.waitForSelector('.command-palette-trigger');
  await page.click('.command-palette-trigger');
  await page.waitForSelector('#command-palette.active');
  await page.keyboard.down('Shift');
  await page.keyboard.press('Tab');
  await page.keyboard.up('Shift');
  const trapped = await page.$eval('.command-palette-close', (button) => document.activeElement === button);
  if (!trapped) throw new Error('Command palette did not wrap keyboard focus');
  await page.keyboard.press('Escape');
  const restored = await page.$eval('.command-palette-trigger', (button) => document.activeElement === button);
  if (!restored) throw new Error('Command palette did not restore trigger focus');
  await page.click('.command-palette-trigger');
  await page.waitForSelector('#command-palette.active');
  await page.$eval('#command-palette-input', (input) => {
    input.value = 'compare projects';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.click('[data-command-id="compare-projects"]');
  await page.waitForSelector('.project-comparison-grid article:nth-child(3)');
  await page.goto(`http://127.0.0.1:${port}/destinations`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('article[data-page="destinations"].active');
  await page.waitForSelector('.site-switch', { visible: true });
  for (const site of ['orbit', 'guroup', 'papers', 'spui']) {
    await page.click(`[data-site="${site}"]`);
    const href = await page.$eval('.site-show:not([hidden]) .visit-site', el => el.href);
    if (href !== `https://${site}.adrielmagalona.com/${site === 'orbit' ? '#overview' : ''}`) {
      throw new Error(`Incorrect live link for ${site}`);
    }
  }
  await page.click('#show-spui .site-screen');
  await page.keyboard.press('ArrowRight');
  const preview = () => page.$eval('.viewer-scroll img', async img => {
    await img.decode();
    return img.src;
  });
  const before = await preview();
  await page.click('.viewer-bar [data-device]');
  const after = await preview();
  if (before === after || ![before, after].every(src => src.includes('/spui-1'))) {
    throw new Error('Device switch did not preserve the selected screenshot');
  }
  await page.keyboard.press('Escape');
  await page.waitForSelector('.site-viewer', { hidden: true });
  const caseResponse = await page.goto(`http://127.0.0.1:${port}/case-studies/worksight`);
  if (caseResponse?.status() !== 200) throw new Error('Case-study page route failed');
  console.log('Behavior smoke tests passed: role path, explorer filters/comparison, global resume, navigation history/ARIA, command palette focus, modal, Escape, changelog, skip link, and case-study route.');
} finally { await browser.close(); server.close(); }
