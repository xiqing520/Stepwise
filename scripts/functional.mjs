import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';

const executablePath = path.resolve('.browsers/chromium-1248/chrome-win64/chrome.exe');
const base = 'http://127.0.0.1:4317';
const profile = path.resolve('.chrome-functional');
try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}

const context = await chromium.launchPersistentContext(profile, {
  executablePath,
  headless: true,
  viewport: { width: 1440, height: 1000 },
  locale: 'zh-CN',
  timezoneId: 'Asia/Shanghai',
  args: ['--no-sandbox'],
});
const page = context.pages()[0] || (await context.newPage());
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(e.message));

await page.goto(`${base}/#/dashboard`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
if (await page.locator('#onboarding-form').count()) {
  await page.fill('input[name="name"]', '林知远');
  await page.locator('#onboarding-form button[type="submit"]').click();
  await page.waitForTimeout(500);
}

// Task completion and mastery.
await page.locator('.task-check').first().click();
await page.waitForTimeout(350);
const taskState = await page.evaluate(() => ({
  done: document.querySelectorAll('.task.done').length,
  progress: document.querySelector('.plan-progress-row')?.innerText,
  xp: JSON.parse(localStorage.getItem('stepwise.v1')).xp,
}));
await page.locator('.quest-foot .btn').click();
await page.waitForTimeout(300);
await page.locator('[data-drawer-learn]').click();
await page.waitForTimeout(400);
const masteryText = await page.locator('.quest-progress strong').innerText();

// Complete a five-question quiz.
await page.click('[data-nav="practice"]');
await page.waitForTimeout(300);
await page.click('#start-quiz');
await page.waitForTimeout(200);
for (let index = 0; index < 5; index++) {
  await page.locator('[data-option]').first().click();
  await page.click('#submit-answer');
  await page.waitForTimeout(120);
  await page.click('#next-question');
  await page.waitForTimeout(150);
}
await page.waitForTimeout(400);
const quizResult = await page.evaluate(() => ({
  isResult: Boolean(document.querySelector('.quiz-result')),
  headline: document.querySelector('.result-copy h1')?.innerText,
  attempts: JSON.parse(localStorage.getItem('stepwise.v1')).quiz.attempts.length,
  wrong: JSON.parse(localStorage.getItem('stepwise.v1')).quiz.wrong.length,
}));

// Tutor with web off.
await page.click('[data-nav="tutor"]');
await page.waitForTimeout(300);
if ((await page.locator('#web-toggle').getAttribute('aria-checked')) === 'true') await page.click('#web-toggle');
await page.fill('#chat-input', '出三道题');
await page.click('#chat-send');
await page.waitForFunction(() => {
  const node = document.querySelector('.message.assistant .md');
  return node && node.innerText.length > 30 && !document.querySelector('.message.assistant .thinking');
}, null, { timeout: 15000 }).catch(() => {});
const tutorAnswer = await page.locator('.message.assistant .md').last().innerText().catch(() => '');

// Settings: reduce daily minutes and force local search.
await page.click('[data-nav="settings"]');
await page.waitForTimeout(300);
await page.selectOption('select[name="searchProvider"]', 'local');
await page.evaluate(() => {
  const range = document.querySelector('input[name="dailyMinutes"]');
  range.value = '45';
  range.dispatchEvent(new Event('input', { bubbles: true }));
});
await page.locator('#settings-form button[type="submit"]').click();
await page.waitForTimeout(600);
const saved = await page.evaluate(() => {
  const data = JSON.parse(localStorage.getItem('stepwise.v1'));
  return { daily: data.profile.dailyMinutes, provider: data.settings.search.provider, tasks: data.plan.tasks.length };
});

// Library search (offline index) and note creation.
await page.click('[data-nav="library"]');
await page.waitForTimeout(300);
await page.fill('#library-query', 'RAG 召回率');
await page.locator('#library-search button[type="submit"]').click();
await page.waitForTimeout(500);
const searchState = await page.evaluate(() => ({
  results: document.querySelectorAll('.search-result').length,
  provider: document.querySelector('.search-provider')?.innerText,
}));
await page.locator('[data-add-note]').first().click();
await page.waitForTimeout(250);
await page.fill('#note-form input[name="title"]', 'RAG 召回失败的三个原因');
await page.fill('#note-form textarea[name="body"]', '1. 切块太大；2. 查询与文档语义不匹配；3. 没有重排。');
await page.locator('#note-form button[type="submit"]').click();
await page.waitForTimeout(500);
const noteCount = await page.locator('.note-card').count();

// Command palette search.
await page.keyboard.press('Control+K');
await page.waitForTimeout(250);
await page.fill('#palette-input', '导数 极值');
await page.keyboard.press('Enter');
await page.waitForTimeout(500);
const paletteResults = await page.locator('.palette-result').count();
await page.keyboard.press('Escape');

// Reload persistence.
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(500);
const persisted = await page.evaluate(() => {
  const data = JSON.parse(localStorage.getItem('stepwise.v1'));
  return {
    onboarded: data.onboarded,
    hasModal: Boolean(document.querySelector('#onboarding-form')),
    notes: data.notes.length,
    attempts: data.quiz.attempts.length,
    daily: data.profile.dailyMinutes,
  };
});

console.log(JSON.stringify({
  taskState,
  masteryText,
  quizResult,
  tutorAnswer: tutorAnswer.slice(0, 220),
  saved,
  searchState,
  noteCount,
  paletteResults,
  persisted,
  errors,
}, null, 2));

await page.screenshot({ path: 'artifacts/functional-final.png' });
await context.close();
if (errors.length) process.exitCode = 1;
