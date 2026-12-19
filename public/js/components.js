import { getSubject, getTerm } from '../data/curriculum.js';
import { masteryOf, displayModule } from './engine.js';
import { icon, subjectGlyph } from './icons.js';
import { escapeHtml, safeUrl } from './escape.js';

export function progressRing(value, { size = 64, stroke = 5, color = 'var(--accent)', label = '' } = {}) {
  const percent = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);
  return `<span class="ring" style="--ring-size:${size}px;--ring-color:${color}">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle class="ring-track" cx="${size / 2}" cy="${size / 2}" r="${radius}" stroke-width="${stroke}" fill="none"/>
      <circle class="ring-value" cx="${size / 2}" cy="${size / 2}" r="${radius}" stroke-width="${stroke}" fill="none"
        stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"
        transform="rotate(-90 ${size / 2} ${size / 2})"/>
    </svg>
    <span class="ring-label">${label || `${Math.round(percent)}<small>%</small>`}</span>
  </span>`;
}

export function masteryBar(value, color = 'var(--accent)') {
  const percent = Math.max(0, Math.min(100, Number(value) || 0));
  return `<span class="mastery-bar" style="--bar-color:${color}"><span style="width:${percent}%"></span></span>`;
}

export function badge(text, tone = 'neutral') {
  return `<span class="badge badge-${tone}">${text}</span>`;
}

export function sectionHead({ eyebrow = '', title, desc = '', action = '' }) {
  return `<div class="section-head">
    <div>
      ${eyebrow ? `<div class="eyebrow">${eyebrow}</div>` : ''}
      <h2>${title}</h2>
      ${desc ? `<p>${desc}</p>` : ''}
    </div>
    ${action ? `<div class="section-action">${action}</div>` : ''}
  </div>`;
}

export function moduleMeta(module) {
  if (module.track === 'code') {
    return `${module.hours} 小时 · 难度 ${'●'.repeat(module.difficulty)}${'○'.repeat(5 - module.difficulty)}`;
  }
  const subject = getSubject(module.subject);
  const term = getTerm(module.term);
  return `${subject?.name || ''} · ${term?.short || ''} · ${module.hours} 小时`;
}

export function moduleCard(module, state, { compact = false, showReason = '' } = {}) {
  const mastery = masteryOf(state, module.id);
  const subject = module.track === 'highschool' ? getSubject(module.subject) : null;
  const color = subject?.color || 'var(--accent)';
  return `<button type="button" class="module-card ${compact ? 'compact' : ''}" data-module="${module.id}" style="--module-color:${color}">
    <span class="module-top">
      <span class="module-kind">${module.track === 'code' ? 'CODE' : subject?.name || '高中'}</span>
      ${mastery >= 70 ? badge('已掌握', 'green') : mastery > 0 ? badge('进行中', 'amber') : badge('未开始', 'neutral')}
    </span>
    <span class="module-title">${module.title}</span>
    <span class="module-sub">${module.subtitle}</span>
    ${compact ? '' : `<span class="module-concepts">${module.concepts.slice(0, 3).map((concept) => `<span>${concept}</span>`).join('')}</span>`}
    <span class="module-foot">
      <span class="module-progress">${masteryBar(mastery, color)}<em>${mastery}%</em></span>
      <span class="module-arrow">${icon('arrowUpRight', 15)}</span>
    </span>
    ${showReason ? `<span class="module-reason">${showReason}</span>` : ''}
  </button>`;
}

export function moduleRow(module, state) {
  const mastery = masteryOf(state, module.id);
  const subject = module.track === 'highschool' ? getSubject(module.subject) : null;
  return `<button type="button" class="module-row" data-module="${module.id}" style="--module-color:${subject?.color || 'var(--accent)'}">
    <span class="row-index">${String(module.order).padStart(2, '0')}</span>
    <span class="row-main">
      <span class="row-title">${module.track === 'code' ? module.title : displayModule(module)}</span>
      <span class="row-sub">${module.subtitle}</span>
    </span>
    <span class="row-mastery">${mastery}%</span>
    ${mastery >= 70 ? icon('check', 16, 'row-check') : icon('chevronRight', 16, 'row-arrow')}
  </button>`;
}

export function sourceCards(sources, { compact = false } = {}) {
  if (!sources?.length) return '';
  return `<div class="source-list ${compact ? 'compact' : ''}">
    ${sources
      .map((source, index) => {
        const href = safeUrl(source.url);
        const external = /^https?:\/\//i.test(href);
        return `<a class="source-card" href="${escapeHtml(href || '#')}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''}>
          <span class="source-index">${index + 1}</span>
          <span class="source-body">
            <span class="source-title">${escapeHtml(source.title)}</span>
            <span class="source-snippet">${escapeHtml(source.snippet || '')}</span>
            <span class="source-meta">${escapeHtml(source.source || '')}${source.type === 'web' ? ' · 联网' : source.type === 'resource' ? ' · 精选' : ' · 站内'}</span>
          </span>
          ${external ? icon('external', 14) : icon('chevronRight', 14)}
        </a>`;
      })
      .join('')}
  </div>`;
}

export function subjectChip(subject, active = false) {
  return `<button type="button" class="subject-chip ${active ? 'active' : ''}" data-subject="${subject.id}" style="--subject:${subject.color};--subject-soft:${subject.soft}">
    ${subjectGlyph(subject)}<span>${subject.name}</span>
  </button>`;
}

export function emptyState({ iconName = 'compass', title, desc, action = '' }) {
  return `<div class="empty-state">
    <span class="empty-icon">${icon(iconName, 28)}</span>
    <h3>${title}</h3>
    <p>${desc}</p>
    ${action}
  </div>`;
}

export function timeAgo(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} 天前`;
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
}

export function statCard({ iconName, value, label, hint = '', tone = '' }) {
  return `<div class="stat-card ${tone}">
    <span class="stat-icon">${icon(iconName, 18)}</span>
    <span class="stat-value">${value}</span>
    <span class="stat-label">${label}</span>
    ${hint ? `<span class="stat-hint">${hint}</span>` : ''}
  </div>`;
}
