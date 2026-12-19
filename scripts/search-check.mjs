import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';

const executablePath = path.resolve('.browsers/chromium-1248/chrome-win64/chrome.exe');
const context = await chromium.launchPersistentContext(path.resolve('.chrome-search'), {
  executablePath,
  headless: true,
  viewport: { width: 1440, height: 1000 },
  args: ['--no-sandbox'],
});
const page = context.pages()[0] || (await context.newPage());
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });

await page.goto('http://127.0.0.1:4317/#/dashboard', { waitUntil: 'networkidle' });
await page.waitForTimeout(300);
if (await page.locator('#onboarding-form').count()) {
  await page.locator('#onboarding-form button[type="submit"]').click();
  await page.waitForTimeout(400);
}
await page.evaluate(() => {
  const data = JSON.parse(localStorage.getItem('stepwise.v1'));
  data.settings.search = { provider: 'auto' };
  localStorage.setItem('stepwise.v1', JSON.stringify(data));
});
await page.reload({ waitUntil: 'networkidle' });
await page.click('[data-nav="library"]');
await page.waitForTimeout(300);
await page.fill('#library-query', 'Python 异步编程');
await page.locator('#library-search button[type="submit"]').click();
await page.waitForTimeout(6500);
const search = await page.evaluate(() => ({
  results: document.querySelectorAll('.search-result').length,
  provider: document.querySelector('.search-provider')?.innerText,
  warn: document.querySelector('.search-warn')?.innerText,
  loading: Boolean(document.querySelector('.search-loading')),
}));
const downloadPromise = page.waitForEvent('download', { timeout: 5000 }).catch(() => null);
await page.click('[data-nav="settings"]');
await page.waitForTimeout(300);
await page.click('#export-data');
const download = await downloadPromise;
console.log(JSON.stringify({
  search,
  download: download ? download.suggestedFilename() : null,
  errors,
}, null, 2));
await page.screenshot({ path: 'artifacts/13-search-fallback.png' });
await context.close();
