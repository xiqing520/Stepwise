import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';

const chrome = path.resolve('.browsers/chromium-1248/chrome-win64/chrome.exe');
const profile = path.resolve('.tmp/chrome-explore');
fs.mkdirSync(path.resolve('.tmp'), { recursive: true });
try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
process.env.TEMP = path.resolve('.tmp');
process.env.TMP = path.resolve('.tmp');

const context = await chromium.launchPersistentContext(profile, {
  executablePath: chrome,
  headless: true,
  viewport: { width: 1440, height: 1000 },
  locale: 'zh-CN',
  timezoneId: 'Asia/Shanghai',
  args: ['--no-sandbox'],
});
const page = context.pages()[0] || (await context.newPage());
const errors = [];
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`);
});

await page.goto('http://127.0.0.1:4317/#/dashboard', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
if (await page.locator('#onboarding-form').count()) {
  await page.fill('input[name="name"]', '林知远');
  await page.locator('#onboarding-form button[type="submit"]').click();
  await page.waitForTimeout(500);
}

await page.click('[data-nav="explore"]');
await page.waitForTimeout(500);
const listening = await page.evaluate(() => ({
  tabs: [...document.querySelectorAll('.explore-tab strong')].map((node) => node.innerText),
  title: document.querySelector('.explore-intro h1')?.innerText,
  setCount: document.querySelectorAll('.listen-set').length,
  questions: document.querySelectorAll('.listen-q').length,
  hasVideoCopy: document.body.innerText.includes('B站') || document.body.innerText.includes('视频实操'),
}));
await page.screenshot({ path: 'artifacts/explore-listening.png' });

await page.click('#listen-play');
await page.waitForTimeout(600);
const ttsStatus = await page.locator('#listen-status').innerText();
await page.locator('.listen-q[data-q="0"] .listen-option').first().click();
await page.locator('.listen-q[data-q="1"] .listen-option').first().click();
await page.click('#listen-check');
const score = await page.locator('#listen-score').innerText();
await page.screenshot({ path: 'artifacts/explore-listening-result.png' });

await page.click('[data-explore-tab="writing"]');
await page.waitForTimeout(350);
const writing = await page.evaluate(() => ({
  cards: document.querySelectorAll('.material-card').length,
  filters: document.querySelectorAll('.material-filter').length,
  sources: document.querySelectorAll('.source-card-lg').length,
}));
await page.screenshot({ path: 'artifacts/explore-writing.png' });

await page.click('[data-explore-tab="science"]');
await page.waitForTimeout(350);
const science = await page.evaluate(() => ({
  cards: document.querySelectorAll('.experiment-card').length,
  hasBili: document.body.innerText.includes('B站') || document.body.innerText.includes('看视频'),
  linkTexts: [...document.querySelectorAll('.resource-link')].slice(0, 2).map((node) => node.innerText),
}));
await page.screenshot({ path: 'artifacts/explore-science.png' });

console.log(JSON.stringify({ listening, ttsStatus, score, writing, science, errors }, null, 2));
await context.close();
if (errors.length) process.exitCode = 1;
