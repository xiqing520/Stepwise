import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';

const executablePath = path.resolve('.browsers/chromium-1248/chrome-win64/chrome.exe');
const base = process.env.BASE_URL || 'http://127.0.0.1:4317';
const profile = path.resolve('.chrome-run');
try {
  fs.rmSync(profile, { recursive: true, force: true });
} catch {
  // A previous browser may still hold a file; a fresh timestamped profile is used below.
}
const errors = [];

const context = await chromium.launchPersistentContext(profile, {
  executablePath,
  headless: true,
  viewport: { width: 1440, height: 1000 },
  locale: 'zh-CN',
  timezoneId: 'Asia/Shanghai',
  args: ['--no-sandbox', '--disable-application-cache'],
});
const page = context.pages()[0] || (await context.newPage());
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`);
});
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('requestfailed', (request) => {
  if (!request.url().includes('favicon')) errors.push(`requestfailed: ${request.url()} ${request.failure()?.errorText || ''}`);
});

fs.mkdirSync('artifacts', { recursive: true });
await page.goto(`${base}/#/dashboard`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.screenshot({ path: 'artifacts/01-onboarding.png' });

const onboarding = page.locator('#onboarding-form');
if (await onboarding.count()) {
  await page.fill('input[name="name"]', '林知远');
  await page.check('input[name="focus"][value="both"]');
  await page.selectOption('select[name="grade"]', 'g1');
  await page.selectOption('select[name="dailyMinutes"]', '60');
  await onboarding.locator('button[type="submit"]').click();
  await page.waitForTimeout(700);
}
await page.screenshot({ path: 'artifacts/02-dashboard.png' });
await page.screenshot({ path: 'artifacts/02-dashboard-full.png', fullPage: true });

const dashboard = await page.evaluate(() => ({
  title: document.title,
  h1: document.querySelector('.page-intro h1')?.textContent?.trim(),
  taskCount: document.querySelectorAll('.task').length,
  completeButton: document.querySelector('.quest-foot .btn')?.textContent?.trim(),
  timer: document.querySelector('#timer-value')?.textContent,
  overflow: document.body.scrollWidth > window.innerWidth,
  width: document.body.scrollWidth,
  viewport: window.innerWidth,
}));

await page.click('[data-nav="map"]');
await page.waitForTimeout(500);
await page.screenshot({ path: 'artifacts/03-map-code.png' });

await page.click('[data-track="highschool"]');
await page.waitForTimeout(400);
await page.screenshot({ path: 'artifacts/04-map-highschool.png' });

await page.locator('.subject-module .btn').first().click();
await page.waitForTimeout(400);
await page.screenshot({ path: 'artifacts/05-module-drawer.png' });
await page.keyboard.press('Escape');

await page.click('[data-nav="tutor"]');
await page.waitForTimeout(350);
await page.screenshot({ path: 'artifacts/06-tutor-empty.png' });
await page.click('#web-toggle');
await page.fill('#chat-input', '用类比解释 ReAct 循环，并给一个会失败的例子。');
await page.click('#chat-send');
await page.waitForTimeout(1800);
await page.screenshot({ path: 'artifacts/07-tutor-answer.png' });

await page.click('[data-nav="practice"]');
await page.waitForTimeout(350);
await page.screenshot({ path: 'artifacts/08-practice.png' });
await page.click('#start-quiz');
await page.waitForTimeout(300);
await page.locator('[data-option]').first().click();
await page.click('#submit-answer');
await page.waitForTimeout(300);
await page.screenshot({ path: 'artifacts/09-question.png' });

await page.click('[data-nav="library"]');
await page.waitForTimeout(350);
await page.screenshot({ path: 'artifacts/10-library.png' });

await page.click('[data-nav="settings"]');
await page.waitForTimeout(350);
await page.screenshot({ path: 'artifacts/11-settings.png' });

const summary = await page.evaluate(() => ({
  title: document.title,
  route: location.hash,
  bodyText: document.body.innerText.length,
  cssSheets: [...document.styleSheets].map((sheet) => ({ href: sheet.href, rules: sheet.cssRules?.length || 0 })),
}));
console.log(JSON.stringify({ dashboard, summary, errors }, null, 2));
await context.close();
if (errors.length) process.exitCode = 1;
