import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';

const executablePath = path.resolve('.browsers/chromium-1248/chrome-win64/chrome.exe');
const profile = path.resolve('.chrome-layout');
try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}

const context = await chromium.launchPersistentContext(profile, {
  executablePath,
  headless: true,
  viewport: { width: 1440, height: 1000 },
  args: ['--no-sandbox'],
});
const page = context.pages()[0] || (await context.newPage());
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto('http://127.0.0.1:4317/#/dashboard', { waitUntil: 'networkidle' });
await page.waitForTimeout(300);
await page.keyboard.press('Escape');
const results = [];
for (const width of [1440, 1180, 1024, 900, 820, 768, 600, 390]) {
  await page.setViewportSize({ width, height: 900 });
  await page.waitForTimeout(180);
  results.push(await page.evaluate(() => ({
    width: innerWidth,
    scrollWidth: document.body.scrollWidth,
    overflow: document.body.scrollWidth > innerWidth + 1,
    sidebar: getComputedStyle(document.querySelector('.sidebar')).display,
    nav: getComputedStyle(document.querySelector('.mobile-nav')).display,
    heroCols: getComputedStyle(document.querySelector('.hero-grid')).gridTemplateColumns,
  })));
  if (width === 1024 || width === 820 || width === 390) {
    await page.screenshot({ path: `artifacts/layout-${width}.png`, fullPage: false });
  }
}
console.log(JSON.stringify({ results, errors }, null, 2));
await context.close();
