import { getModule, getSubject, getTerm, STATS } from '../data/curriculum.js';
import { icon, subjectGlyph } from './icons.js';
import { badge, masteryBar, progressRing, sourceCards } from './components.js';
import { escapeHtml, safeUrl } from './escape.js';

import { isStandalone } from './env.js';
import { videosForModule } from '../data/videos.js';
import { TARGET_TIERS, eliteTopicForModule } from '../data/elite.js';
import { quote } from '../data/quotes.js';
import { searchWeb } from './api.js';
import {
  addMastery,
  currentStreak,
  finishOnboarding,
  regeneratePlan,
  state,
  todayPlan,
} from './store.js';
import {
  currentModule,
  currentTerm,
  daysUntil,
  formatDate,
  gradeLabel,
  masteryOf,
  todayKey,
  weekStats,
  weekdayName,
} from './engine.js';
import dashboard from './views/dashboard.js';
import mapView from './views/map.js';
import tutor from './views/tutor.js';
import practice from './views/practice.js';
import library from './views/library.js';
import notes from './views/notes.js';
import pro from './views/pro.js';
import explore from './views/explore.js';
import videos from './views/videos.js';
import guide from './views/guide.js';
import cycle from './views/cycle.js';
import settings from './views/settings.js';
import start from './views/start.js';
import review from './views/review.js';

const VIEWS = { start, dashboard, map: mapView, tutor, practice, review, library, notes, pro, explore, videos, guide, cycle, settings };
const NAV = [
  { id: 'dashboard', label: '今日', icon: 'dashboard' },
  { id: 'map', label: '学习地图', icon: 'map' },
  { id: 'tutor', label: '导师', icon: 'tutor' },
  { id: 'practice', label: '训练场', icon: 'practice' },
  { id: 'review', label: '复习回顾', short: '复习', icon: 'refresh' },
  { id: 'videos', label: '视频学习', icon: 'video' },
  { id: 'library', label: '资料库', icon: 'library' },
  { id: 'notes', label: '笔记', icon: 'note' },
  { id: 'pro', label: '专业', icon: 'brain' },
  { id: 'explore', label: '拓展', icon: 'compass' },
  { id: 'settings', label: '个人与设置', short: '设置', icon: 'settings' },
];
const TITLES = {
  dashboard: ['今日', quote('topbar').text],
  map: ['学习地图', '从哪来，到哪里去'],
  start: ['开始', '拾级而上'],
  tutor: ['导师', '先诊断，再引导'],
  practice: ['训练场', '用输出校准理解'],
  review: ['复习回顾', '按遗忘曲线，把学过的捡回来'],
  library: ['资料库', '少收藏，多使用'],
  notes: ['笔记', '把看懂变成写得出'],
  pro: ['专业', '从会用到能交付'],
  videos: ['视频学习', '按知识点看讲解'],
  guide: ['怎么学', '学什么、怎么学、去哪学'],
  cycle: ['7 天节奏', '不绑定日期的滚动周期'],
  explore: ['拓展', '听、读、做'],
  settings: ['个人与设置', '个人年级、路线、检索与数据'],
};

const sidebar = document.getElementById('sidebar');
const topbar = document.getElementById('topbar');
const viewEl = document.getElementById('view');
const overlayRoot = document.getElementById('overlay-root');
const toastRoot = document.getElementById('toast-root');

let cleanupFns = [];
let lastRoute = null;
let onboardedThisLoad = false;

function parseRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const params = Object.fromEntries(new URLSearchParams(query));
  const name = VIEWS[path] ? path : 'dashboard';
  return { name, params };
}

export const ctx = {
  state,
  navigate(name, params = {}) {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''),
    ).toString();
    const hash = `#/${name}${query ? `?${query}` : ''}`;
    if (window.location.hash === hash) render();
    else window.location.hash = hash;
  },
  refresh() {
    render({ preserveScroll: true });
  },
  toast,
  openOnboarding,
  openModuleDrawer,
  closeOverlay,
  openModal,
  closeModal,
  goPractice(moduleId) {
    closeOverlay();
    ctx.navigate('practice', moduleId ? { module: moduleId } : {});
  },
  addCleanup(fn) {
    cleanupFns.push(fn);
  },
};

function renderSidebar(route) {
  const level = levelSummary();
  const term = currentTerm(state);
  sidebar.innerHTML = `
    <div class="brand">
      <span class="brand-mark"><img src="assets/logo-stepwise.svg" alt="" /></span>
      <span class="brand-text"><strong>拾阶</strong><em>STEPWISE</em></span>
    </div>
    <p class="brand-line">${quote('brand').text}<cite>—— ${quote('brand').source}</cite></p>
    <nav class="main-nav" aria-label="学习导航">
      <div class="nav-label">学习</div>
      ${NAV.filter((item) => item.id !== 'settings')
        .map(
          (item) => `<button type="button" class="nav-item ${route.name === item.id ? 'active' : ''}" data-nav="${item.id}">
            ${icon(item.icon, 19)}<span>${item.label}</span>${item.id === 'tutor' ? '<i class="nav-dot"></i>' : ''}
          </button>`,
        )
        .join('')}
      <div class="nav-label nav-label-gap">系统</div>
      <button type="button" class="nav-item ${route.name === 'settings' ? 'active' : ''}" data-nav="settings">
        ${icon('settings', 19)}<span>设置</span>
      </button>
    </nav>
    <div class="sidebar-spacer"></div>
    <div class="sidebar-term">
      <span class="mini-label">当前学期</span>
      <strong>${term.short}</strong>
      <span>${state.profile.focus === 'code' ? '编程 × Agent 主线' : state.profile.focus === 'highschool' ? '高中全科主线' : '双线并行'}</span>
    </div>
    <div class="level-box">
      <div class="level-row"><span>Lv.${level.level} · ${level.title}</span><em>${level.xp} XP</em></div>
      <div class="level-track"><span style="width:${level.progress}%"></span></div>
      <div class="level-foot"><span>${level.level >= 9 ? '已登顶' : `再 ${Math.max(0, level.nextAt - level.xp)} XP 升级`}</span><span>${level.progress}%</span></div>
    </div>
    <button type="button" class="profile-card" data-nav="settings">
      <span class="avatar">${(state.profile.name || '学')[0]}</span>
      <span class="profile-meta"><strong>${state.profile.name || '未命名学习者'}</strong><em>${gradeLabel(state)} · ${state.profile.dailyMinutes} 分钟/天</em></span>
      ${icon('chevronRight', 15)}
    </button>
  `;
  const mobileNav = document.getElementById('mobile-nav');
  mobileNav.innerHTML = NAV.map(
    (item) => `<button type="button" class="mobile-nav-item ${route.name === item.id ? 'active' : ''}" data-nav="${item.id}">
      ${icon(item.icon, 20)}<span>${item.short || item.label}</span>
    </button>`,
  ).join('');
}

function levelSummary() {
  const xp = Number(state.xp) || 0;
  const level = Math.min(9, 1 + Math.floor(xp / 220));
  const titles = ['初识', '起步', '筑基', '进阶', '贯通', '自觉', '自如', '深耕', '登顶'];
  const floor = (level - 1) * 220;
  const next = Math.min(level, 8) * 220;
  return {
    level,
    xp,
    title: titles[level - 1],
    nextAt: next,
    progress: level >= 9 ? 100 : Math.round(((xp - floor) / (next - floor)) * 100),
  };
}

function renderTopbar(route) {
  const [title, sub] = TITLES[route.name] || TITLES.dashboard;
  const standalone = isStandalone();
  const level = standalone ? '单文件 · 本地' : '本机 · 本地';
  topbar.innerHTML = `
    <div class="topbar-left">
      <div class="crumb"><span>拾阶</span><i>/</i><strong>${title}</strong></div>
      <span class="topbar-sub">${sub}</span>
    </div>
    <div class="topbar-actions">
      <button type="button" class="search-trigger" data-search-open>
        ${icon('search', 16)}<span>${standalone ? '搜索站内知识' : '搜索知识、资料或题目'}</span><kbd>⌘ K</kbd>
      </button>
      <span class="mode-chip">
        <i></i>${level}
      </span>
      <button type="button" class="icon-btn" data-nav="settings" aria-label="设置">${icon('settings', 18)}</button>
    </div>
  `;
}

function render(options = {}) {
  const route = parseRoute();
  cleanupFns.forEach((fn) => {
    try {
      fn();
    } catch {
      // A view cleanup should never block the next view.
    }
  });
  cleanupFns = [];
  ctx.route = route;

  const changed = lastRoute?.name !== route.name || lastRoute?.hash !== window.location.hash;
  renderSidebar(route);
  renderTopbar(route);
  const view = VIEWS[route.name];
  try {
    viewEl.innerHTML = view.html(ctx);
    view.mount?.(viewEl, ctx);
  } catch (error) {
    viewEl.innerHTML = `<div class="fatal-card"><h2>这一页没有铺好</h2><p>${error.message}</p><button type="button" class="btn primary" data-nav="dashboard">回到今日</button></div>`;
    console.error(error);
  }
  if (changed && !options.preserveScroll) viewEl.scrollTop = 0;
  document.title = `${titleOf(route.name)} · 拾阶`;
  lastRoute = { name: route.name, hash: window.location.hash };
  document.body.dataset.view = route.name;
}

function titleOf(name) {
  return (TITLES[name] || TITLES.dashboard)[0];
}

export function openOverlay(html, { className = '', onMount, labelledBy = '' } = {}) {
  overlayRoot.innerHTML = `<div class="overlay-backdrop ${className}" data-overlay-backdrop>
    <section class="overlay-panel" role="dialog" aria-modal="true" ${labelledBy ? `aria-labelledby="${labelledBy}"` : ''}>${html}</section>
  </div>`;
  document.body.classList.add('overlay-open');
  const backdrop = overlayRoot.firstElementChild;
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) closeOverlay();
  });
  const panel = backdrop.querySelector('.overlay-panel');
  onMount?.(panel);
  requestAnimationFrame(() => {
    const focusable = panel.querySelector('input, textarea, select, button:not([data-close])');
    focusable?.focus({ preventScroll: true });
  });
  return panel;
}

export function closeOverlay() {
  overlayRoot.innerHTML = '';
  document.body.classList.remove('overlay-open');
}

export function openModal(html, options = {}) {
  return openOverlay(html, { ...options, className: `modal-backdrop ${options.className || ''}` });
}

export function closeModal() {
  closeOverlay();
}

export function toast(message, tone = 'default') {
  const node = document.createElement('div');
  node.className = `toast toast-${tone}`;
  node.innerHTML = `${tone === 'error' ? icon('alert', 16) : tone === 'success' ? icon('check', 16) : icon('sparkles', 16)}<span>${escapeHtml(message)}</span>`;
  toastRoot.appendChild(node);
  requestAnimationFrame(() => node.classList.add('show'));
  setTimeout(() => {
    node.classList.remove('show');
    setTimeout(() => node.remove(), 240);
  }, 3200);
}

function openOnboarding() {
  const panel = openModal(
    `<div class="onboarding" id="onboarding-title">
      <button type="button" class="overlay-close" data-close aria-label="关闭">${icon('x', 18)}</button>
      <div class="onboarding-head">
        <span class="brand-mark small"><img src="assets/logo-stepwise.svg" alt="" /></span>
        <div><div class="eyebrow">30 秒校准</div><h2>先定路线，再开始学。</h2></div>
      </div>
      <p class="onboarding-lead">拾阶会把「编程 × Agent」和高中九科放在同一张地图上，按你的时间生成每天的三件事。所有进度只保存在这台电脑。</p>
      <form id="onboarding-form" class="onboarding-form">
        <label class="field">
          <span>怎么称呼你？<em>选填</em></span>
          <input name="name" maxlength="20" placeholder="例如：小林" autocomplete="nickname" />
        </label>
        <div class="field">
          <span>你想先走哪条线？</span>
          <div class="focus-options">
            <label class="focus-option"><input type="radio" name="focus" value="both" checked /><span class="focus-card">${icon('layers', 20)}<strong>双线并行</strong><em>编程 + 高中，交替推进</em></span></label>
            <label class="focus-option"><input type="radio" name="focus" value="code" /><span class="focus-card">${icon('code', 20)}<strong>编程 × Agent</strong><em>从 Python 到联网 Agent</em></span></label>
            <label class="focus-option"><input type="radio" name="focus" value="highschool" /><span class="focus-card">${icon('book', 20)}<strong>高中九科</strong><em>按学期稳步推进</em></span></label>
          </div>
        </div>
        <label class="field"><span>目标强度 <em>决定每天的任务量与冲顶加练</em></span>
          <select name="targetTier">${TARGET_TIERS.map((tier) => `<option value="${tier.id}" ${tier.id === '985' ? 'selected' : ''}>${tier.name} · 参考 ${tier.score}+ · 建议 ${tier.dailyMinutes} 分钟/天</option>`).join('')}</select>
        </label>
        <div class="field-row">
          <label class="field"><span>当前年级</span>
            <select name="grade">
              <option value="g1">高一</option><option value="g2">高二</option><option value="g3">高三</option>
            </select>
          </label>
          <label class="field"><span>学期</span>
            <select name="term"><option value="a">上学期</option><option value="b">下学期</option></select>
          </label>
          <label class="field"><span>每天可学</span>
            <select name="dailyMinutes"><option value="30">30 分钟</option><option value="45">45 分钟</option><option value="60">60 分钟</option><option value="90" selected>90 分钟</option><option value="120">120 分钟</option></select>
          </label>
        </div>
        <div class="onboarding-actions">
          <button type="button" class="btn ghost" data-skip-onboarding>先随便看看</button>
          <button type="submit" class="btn primary">铺开我的学习地图 ${icon('arrowRight', 16)}</button>
        </div>
      </form>
    </div>`,
    { className: 'onboarding-backdrop' },
  );
  panel.querySelector('[data-close]')?.addEventListener('click', closeOverlay);
  panel.querySelector('[name="targetTier"]')?.addEventListener('change', (event) => {
    const tier = TARGET_TIERS.find((item) => item.id === event.target.value);
    const daily = panel.querySelector('[name="dailyMinutes"]');
    if (!tier || !daily) return;
    if (Number(daily.value) < tier.dailyMinutes) daily.value = String(tier.dailyMinutes);
  });
  panel.querySelector('[data-skip-onboarding]')?.addEventListener('click', () => {
    finishOnboarding({});
    closeOverlay();
    onboardedThisLoad = true;
    ctx.refresh();
  });
  panel.querySelector('#onboarding-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    finishOnboarding({
      name: String(form.get('name') || '').trim().slice(0, 20),
      focus: String(form.get('focus') || 'both'),
      grade: String(form.get('grade') || 'g1'),
      term: String(form.get('term') || 'a'),
      targetTier: String(form.get('targetTier') || '985'),
      dailyMinutes: Number(form.get('dailyMinutes')) || 60,
    });
    closeOverlay();
    onboardedThisLoad = true;
    ctx.refresh();
    toast(`路线已校准。${quote('topbar').text}——${quote('topbar').source}`, 'success');
  });
}

function openModuleDrawer(moduleId) {
  const module = getModule(moduleId);
  if (!module) return;
  const subject = module.track === 'highschool' ? getSubject(module.subject) : null;
  const term = module.track === 'highschool' ? getTerm(module.term) : null;
  const mastery = masteryOf(state, module.id);
  const progress = state.progress[module.id] || {};
  const accent = subject?.color || 'var(--accent)';
  const videos = videosForModule(module, 3);
  const eliteTopic = eliteTopicForModule(module, state.profile.targetTier === 'zju');
  const html = `<div class="drawer" style="--drawer-accent:${accent}">
    <div class="drawer-top">
      <span class="drawer-eyebrow">${module.track === 'code' ? 'CODE PATH' : `${subject?.name} · ${term?.short}`}</span>
      <button type="button" class="overlay-close" data-close aria-label="关闭">${icon('x', 18)}</button>
    </div>
    <div class="drawer-heading">
      <h2>${module.title}</h2>
      <p>${module.subtitle}</p>
    </div>
    <div class="drawer-progress">
      ${progressRing(mastery, { size: 76, stroke: 6, color: accent })}
      <div><strong>${mastery >= 70 ? '已掌握' : mastery > 0 ? '正在建立' : '尚未开始'}</strong><span>${module.hours} 小时 · 难度 ${module.difficulty}/5${progress.minutes ? ` · 已投入 ${progress.minutes} 分钟` : ''}</span></div>
    </div>
    <p class="drawer-desc">${module.description}</p>
    <div class="drawer-section">
      <h3>学完能做什么</h3>
      <ul class="outcome-list">${module.outcomes.map((item) => `<li>${icon('check', 15)}<span>${item}</span></li>`).join('')}</ul>
    </div>
    <div class="drawer-section">
      <h3>三步走</h3>
      <ol class="step-list">${module.steps
        .map(
          (step, index) => `<li><span class="step-index">${String(index + 1).padStart(2, '0')}</span><span class="step-body"><strong>${step.title}</strong><em>${step.type} · ${step.minutes} 分钟</em></span></li>`,
        )
        .join('')}</ol>
    </div>
    <div class="drawer-section">
      <h3>核心概念</h3>
      <div class="concept-chips">${module.concepts.map((concept) => `<span>${concept}</span>`).join('')}</div>
    </div>
    ${
      eliteTopic
        ? `<div class="drawer-section">
            <h3>冲顶加练 · 选做</h3>
            <div class="elite-topic-card">
              <div class="elite-topic-top"><span class="level-badge level-${eliteTopic.level}">${eliteTopic.level}</span>${eliteTopic.zju ? '<span class="zju-badge">ZJU</span>' : ''}<span>${getSubject(eliteTopic.subject)?.name || ''}</span></div>
              <strong>${eliteTopic.title}</strong>
              <p>${eliteTopic.why}</p>
              <span class="elite-topic-drill">${icon('target', 13)} ${eliteTopic.drill}</span>
            </div>
          </div>`
        : ''
    }
    <div class="drawer-section callout">
      <span class="callout-label">输出任务</span>
      <p>${module.project}</p>
      <span class="callout-label">过关自检</span>
      <p>${module.checkpoint}</p>
    </div>
    <div class="drawer-section">
      <h3>配套资料</h3>
      <div class="resource-links">${module.resources
        .map((resource) => `<a href="${resource.url}" target="_blank" rel="noopener noreferrer"><span>${resource.kind}</span><strong>${resource.title}</strong>${icon('external', 14)}</a>`)
        .join('')}</div>
    </div>
    ${
      videos.length
        ? `<div class="drawer-section">
            <h3>对应视频讲解</h3>
            <div class="video-mini-list">${videos
              .map(
                (video) => `<a class="video-mini" href="${video.url}" target="_blank" rel="noopener noreferrer">
                  <span class="video-mini-level level-${video.level}">${video.level}</span>
                  <span class="video-mini-body"><strong>${video.creator}</strong><em>${video.topic}</em></span>
                  ${icon('external', 13)}
                </a>`,
              )
              .join('')}</div>
            <p class="video-mini-note">链接打开 B 站搜索（UP 主 + 知识点），优先看合集或最新版本。</p>
          </div>`
        : ''
    }
    <div class="drawer-actions">
      <button type="button" class="btn primary" data-drawer-guide="${module.id}">${icon('compass', 16)} 怎么学这一节</button>
      <button type="button" class="btn ghost" data-drawer-learn="${module.id}">${mastery >= 70 ? '再做一次输出 +4' : '学完这一节 +8'}</button>
      <button type="button" class="btn ghost" data-drawer-practice="${module.id}">${icon('practice', 16)} 做一组题</button>
    </div>
  </div>`;
  const panel = openOverlay(html, { className: 'drawer-backdrop' });
  panel.querySelector('[data-close]')?.addEventListener('click', closeOverlay);
  panel.querySelector('[data-drawer-guide]')?.addEventListener('click', () => {
    closeOverlay();
    ctx.navigate('guide', { module: module.id });
  });
  panel.querySelector('[data-drawer-learn]')?.addEventListener('click', () => {
    addMastery(module.id, mastery >= 70 ? 4 : 8);
    toast(mastery >= 70 ? '已记录一次输出，掌握度 +4' : '已记录学习，掌握度 +8', 'success');
    closeOverlay();
    ctx.refresh();
  });
  panel.querySelector('[data-drawer-practice]')?.addEventListener('click', () => {
    ctx.goPractice(module.id);
  });
}

function openSearchPalette() {
  const panel = openModal(
    `<div class="palette">
      <div class="palette-bar">
        ${icon('search', 19)}
        <input id="palette-input" type="search" placeholder="搜索「RAG 评测」「导数 极值」「辛亥革命」…" autocomplete="off" />
        <button type="button" class="overlay-close" data-close aria-label="关闭">${icon('x', 18)}</button>
      </div>
      <div class="palette-body" id="palette-body">
        <div class="palette-hint">
          <span>${icon('wifi', 15)} ${isStandalone() ? '单文件 · 站内索引' : '联网搜索 + 站内索引'}</span>
          <span>Enter 开始搜索</span>
        </div>
        <div class="palette-suggestions">
          <div class="mini-label">试试这些</div>
          ${['RAG 召回率 评测', '导数 极值 第二问', 'ReAct 循环 失败恢复', '辛亥革命 历史意义']
            .map((text) => `<button type="button" data-palette-suggest="${text}">${icon('search', 14)}${text}</button>`)
            .join('')}
        </div>
      </div>
    </div>`,
    { className: 'palette-backdrop' },
  );
  const input = panel.querySelector('#palette-input');
  const body = panel.querySelector('#palette-body');
  panel.querySelector('[data-close]')?.addEventListener('click', closeOverlay);

  const run = async (query) => {
    const value = String(query || input.value || '').trim();
    if (!value) return;
    input.value = value;
    body.innerHTML = `<div class="palette-loading"><span class="spinner"></span>正在检索「${value}」…</div>`;
    try {
      const data = await searchWeb({
        query: value,
        limit: 6,
        provider: state.settings.search.provider,
      });
      body.innerHTML = `<div class="palette-result-head">
          <span>${data.results.length} 条结果 · ${data.provider === 'local-index' ? '站内精选' : data.provider === 'bingweb' ? 'Bing 网页' : data.provider}</span>
          <button type="button" data-palette-full>在资料库中继续 ${icon('arrowRight', 14)}</button>
        </div>
        ${data.note ? `<p class="palette-note">${icon('alert', 14)} ${data.note}</p>` : ''}
        <div class="palette-results">
          ${data.results
            .map((result) => {
              const href = safeUrl(result.url);
              return `<a class="palette-result" href="${escapeHtml(href || '#')}" ${/^https?:/.test(href) ? 'target="_blank" rel="noopener noreferrer"' : ''}>
                <span class="palette-result-title">${escapeHtml(result.title)}</span>
                <span class="palette-result-snippet">${escapeHtml(result.snippet)}</span>
                <span class="palette-result-meta">${escapeHtml(result.source)}${result.meta ? ` · ${escapeHtml(result.meta)}` : ''}</span>
              </a>`;
            })
            .join('')}
        </div>`;
      body.querySelector('[data-palette-full]')?.addEventListener('click', () => {
        closeOverlay();
        ctx.navigate('library', { q: value });
      });
      body.querySelectorAll('.palette-result').forEach((link) => {
        link.addEventListener('click', () => {
          if (link.getAttribute('href')?.startsWith('#/')) closeOverlay();
        });
      });
    } catch (error) {
      body.innerHTML = `<div class="palette-error">${icon('alert', 18)}<strong>检索没有完成</strong><p>${escapeHtml(error.message)}</p><button type="button" data-palette-full class="btn small">去资料库重试</button></div>`;
      body.querySelector('[data-palette-full]')?.addEventListener('click', () => {
        closeOverlay();
        ctx.navigate('library', { q: value });
      });
    }
  };

  input?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') run();
  });
  panel.querySelectorAll('[data-palette-suggest]').forEach((button) => {
    button.addEventListener('click', () => run(button.dataset.paletteSuggest));
  });
}

function bindGlobalEvents() {
  document.addEventListener('click', (event) => {
    const nav = event.target.closest('[data-nav]');
    if (nav) {
      closeOverlay();
      ctx.navigate(nav.dataset.nav);
      return;
    }
    const close = event.target.closest('[data-close]');
    if (close) {
      closeOverlay();
      return;
    }
    const moduleButton = event.target.closest('[data-module]');
    if (moduleButton && !event.target.closest('[data-drawer-practice]')) {
      openModuleDrawer(moduleButton.dataset.module);
      return;
    }
    if (event.target.closest('[data-search-open]')) openSearchPalette();
    if (event.target.closest('.copy-code')) {
      const block = event.target.closest('.code-block');
      const code = block?.querySelector('code')?.textContent || '';
      navigator.clipboard?.writeText(code).then(
        () => toast('代码已复制', 'success'),
        () => toast('复制失败，请手动选择', 'error'),
      );
    }
  });

  document.addEventListener('keydown', (event) => {
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearchPalette();
    } else if (event.key === 'Escape') {
      closeOverlay();
    } else if (event.key === '/' && !typing) {
      event.preventDefault();
      openSearchPalette();
    }
  });

  window.addEventListener('hashchange', () => render());
  window.addEventListener('online', () => toast('网络已恢复，联网搜索可用', 'success'));
  window.addEventListener('offline', () => toast('网络已断开，将使用站内索引', 'error'));
}

function init() {
  if (!window.location.hash) window.location.hash = '#/start';
  bindGlobalEvents();
  render();
  if (!state.onboarded && !onboardedThisLoad && parseRoute().name !== 'start') setTimeout(openOnboarding, 300);
}

window.__stepwise = { state, ctx, STATS };
init();
