import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';

const chrome = path.resolve('.browsers/chromium-1248/chrome-win64/chrome.exe');
const profile = path.resolve('.chrome-standalone');
try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
fs.mkdirSync(path.resolve('.tmp'), { recursive: true });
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

const fileUrl = `file:///${path.resolve('stepwise-standalone.html').replace(/\\/g, '/')}`;
await page.goto(fileUrl, { waitUntil: 'load' });
await page.waitForTimeout(700);
await page.screenshot({ path: 'artifacts/standalone-start.png' });
await page.click('[data-start-enter]');
await page.waitForTimeout(500);

if (await page.locator('#onboarding-form').count()) {
  await page.fill('input[name="name"]', '林知远');
  await page.locator('#onboarding-form button[type="submit"]').click();
  await page.waitForTimeout(600);
}
await page.screenshot({ path: 'artifacts/standalone-dashboard.png' });

const dashboard = await page.evaluate(() => ({
  title: document.title,
  h1: document.querySelector('.page-intro h1')?.innerText,
  tasks: document.querySelectorAll('.task').length,
  chip: document.querySelector('.mode-chip')?.innerText,
  standalone: window.__STEPWISE_STANDALONE__ === true,
}));

await page.click('[data-nav="tutor"]');
await page.waitForTimeout(300);
const modeBar = await page.locator('#chat-mode-bar').innerText();
await page.fill('#chat-input', '解释一下导数');
await page.click('#chat-send');
await page.waitForFunction(() => {
  const node = document.querySelector('.message.assistant .md');
  return node && node.innerText.includes('瞬时变化率');
}, null, { timeout: 10000 }).catch(() => {});
const answer = await page.locator('.message.assistant .md').last().innerText().catch(() => '');
await page.screenshot({ path: 'artifacts/standalone-tutor.png' });

await page.click('[data-nav="library"]');
await page.waitForTimeout(300);
await page.fill('#library-query', 'RAG 召回率');
await page.locator('#library-search button[type="submit"]').click();
await page.waitForTimeout(700);
const search = await page.evaluate(() => ({
  results: document.querySelectorAll('.search-result').length,
  provider: document.querySelector('.search-provider')?.innerText,
  warn: document.querySelector('.search-warn')?.innerText,
}));

await page.click('[data-nav="settings"]');
await page.waitForTimeout(300);
const settings = await page.evaluate(() => ({
  banner: Boolean(document.querySelector('.standalone-banner')),
  modelSection: Boolean(document.querySelector('input[name="baseUrl"]')),
  searchSection: Boolean(document.querySelector('select[name="searchProvider"]')),
}));
await page.screenshot({ path: 'artifacts/standalone-settings.png' });

console.log(JSON.stringify({
  fileUrl,
  dashboard,
  modeBar,
  answer: answer.slice(0, 160),
  search,
  settings,
  errors,
}, null, 2));
await context.close();
if (errors.length) process.exitCode = 1;
