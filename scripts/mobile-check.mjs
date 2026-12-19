import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';

const executablePath = path.resolve('.browsers/chromium-1248/chrome-win64/chrome.exe');
const base = 'http://127.0.0.1:4317';
const profile = path.resolve('.chrome-mobile');
try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}

const context = await chromium.launchPersistentContext(profile, {
  executablePath,
  headless: true,
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: 'zh-CN',
  timezoneId: 'Asia/Shanghai',
  args: ['--no-sandbox'],
});
const page = context.pages()[0] || (await context.newPage());
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(e.message));

await page.goto(`${base}/#/dashboard`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.screenshot({ path: 'artifacts/m01-onboarding.png' });
const onboarding = page.locator('#onboarding-form');
if (await onboarding.count()) {
  await page.fill('input[name="name"]', '林知远');
  await onboarding.locator('button[type="submit"]').click();
  await page.waitForTimeout(600);
}
await page.screenshot({ path: 'artifacts/m02-dashboard.png', fullPage: true });
const dash = await page.evaluate(() => ({
  overflow: document.body.scrollWidth > innerWidth,
  width: document.body.scrollWidth,
  viewport: innerWidth,
  mobileNav: getComputedStyle(document.querySelector('.mobile-nav')).display,
  sidebar: getComputedStyle(document.querySelector('.sidebar')).display,
}));

await page.click('.mobile-nav [data-nav="map"]');
await page.waitForTimeout(400);
await page.screenshot({ path: 'artifacts/m03-map.png', fullPage: true });

await page.click('.mobile-nav [data-nav="tutor"]');
await page.waitForTimeout(400);
await page.screenshot({ path: 'artifacts/m04-tutor.png' });

await page.click('.mobile-nav [data-nav="practice"]');
await page.waitForTimeout(400);
await page.screenshot({ path: 'artifacts/m05-practice.png', fullPage: true });

await page.click('.mobile-nav [data-nav="settings"]');
await page.waitForTimeout(400);
await page.screenshot({ path: 'artifacts/m06-settings.png', fullPage: true });

console.log(JSON.stringify({ dash, errors }, null, 2));
await context.close();
