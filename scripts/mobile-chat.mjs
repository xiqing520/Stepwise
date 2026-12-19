import { chromium } from 'playwright';
import path from 'node:path';

const executablePath = path.resolve('.browsers/chromium-1248/chrome-win64/chrome.exe');
const context = await chromium.launchPersistentContext(path.resolve('.chrome-mobile'), {
  executablePath,
  headless: true,
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  args: ['--no-sandbox'],
});
const page = context.pages()[0] || (await context.newPage());
await page.goto('http://127.0.0.1:4317/#/tutor', { waitUntil: 'networkidle' });
await page.waitForTimeout(3600);
const metrics = await page.evaluate(() => {
  const rect = (selector) => {
    const node = document.querySelector(selector);
    if (!node) return null;
    const box = node.getBoundingClientRect();
    return { top: Math.round(box.top), bottom: Math.round(box.bottom), height: Math.round(box.height), display: getComputedStyle(node).display };
  };
  return {
    viewport: innerHeight,
    nav: rect('.mobile-nav'),
    tutor: rect('.tutor-view'),
    shell: rect('.chat-shell'),
    composer: rect('.composer'),
    send: rect('#chat-send'),
    textarea: rect('#chat-input'),
    sendVisible: Boolean(document.querySelector('#chat-send')) && getComputedStyle(document.querySelector('#chat-send')).display !== 'none',
  };
});
await page.screenshot({ path: 'artifacts/m07-tutor-composer.png' });
console.log(JSON.stringify(metrics, null, 2));
await context.close();
