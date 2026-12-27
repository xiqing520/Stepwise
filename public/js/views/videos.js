import {
  VIDEO_CATALOG_STATS,
  VIDEO_LEVELS,
  hasVideoCatalog,
  levelForDifficulty,
  subjectLabel,
  videosForModule,
} from '../../data/videos.js';
import { MODULES, getTerm } from '../../data/curriculum.js';
import { currentModule, displayModule } from '../engine.js';
import { icon } from '../icons.js';
import { sectionHead } from '../components.js';
import { escapeAttr, escapeHtml } from '../escape.js';
import { markVideoWatched, state } from '../store.js';

const SUBJECT_FILTERS = ['全部', '编程', '语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治'];
const GRADES = ['高一', '高二', '高三'];

function videoTitle(video) {
  return escapeHtml(video.title || video.topic || '打开视频');
}

function videoMeta(video) {
  return [video.author || video.creator, video.duration].filter(Boolean).map(escapeHtml).join(' · ');
}

function recommendHtml() {
  const module = currentModule(state);
  const videos = module ? videosForModule(module, 2) : [];
  if (!module || !videos.length) {
    return `<div class="video-recommend-empty">${icon('video', 22)}<strong>先选一个学习模块</strong><p>视频推荐会跟随当天的主线模块；去学习地图选一个节点，再回来。</p><button type="button" class="btn ghost" data-nav="map">去学习地图 ${icon('arrowRight', 13)}</button></div>`;
  }
  return `<div class="video-recommend">
    <div class="video-recommend-copy">
      <span class="mini-label">TODAY'S WATCH · 今日推荐</span>
      <h3>${displayModule(module)}</h3>
      <p>先自己写出卡点，再看视频；看完关掉视频复述一遍，最后回到题上验证。</p>
    </div>
    <div class="recommend-list curated">
      ${videos
        .map(
          (video, index) => `<div class="recommend-item">
            <span class="recommend-index">${String(index + 1).padStart(2, '0')}</span>
            <div class="recommend-body">
              <div class="recommend-meta"><span class="level-badge level-${levelForDifficulty(module.difficulty)}">${levelForDifficulty(module.difficulty)}</span><strong>${escapeHtml(video.author || video.creator)}</strong></div>
              <a class="recommend-title" href="${escapeAttr(video.url)}" target="_blank" rel="noopener noreferrer">${videoTitle(video)} ${icon('external', 12)}</a>
              <em>${escapeHtml(video.duration || 'B 站视频')}</em>
            </div>
            <button type="button" class="watch-check" data-watch="${escapeAttr(video.author || video.creator)}" data-watch-topic="${escapeAttr(video.title)}" data-watch-url="${escapeAttr(video.url)}">${icon('check', 13)} 看完</button>
          </div>`,
        )
        .join('')}
    </div>
  </div>`;
}

function historyHtml() {
  const history = (state.videoWatched || []).slice(0, 4);
  if (!history.length) {
    return `<div class="video-history-empty">还没有观看记录。看完一个视频后点「看完」，会记一次 10 分钟的学习。</div>`;
  }
  return `<div class="video-history-list">
    ${history
      .map(
        (item) => `<div class="video-history-item">
          <span>${icon('video', 13)}</span>
          <div><strong>${escapeHtml(item.creator)}</strong><em>${escapeHtml(item.topic || '视频学习')}</em></div>
          <span class="video-history-date">${escapeHtml(item.date || '')}</span>
        </div>`,
      )
      .join('')}
  </div>`;
}

function videoLinks(videos) {
  return videos
    .map(
      (video) => `<a class="curated-video" href="${escapeAttr(video.url)}" target="_blank" rel="noopener noreferrer">
        <span class="curated-play">${icon('play', 11)}</span>
        <span class="curated-copy"><strong>${videoTitle(video)}</strong><em>${videoMeta(video)}</em></span>
        <span class="curated-arrow">${icon('external', 12)}</span>
      </a>`,
    )
    .join('');
}

function moduleCards(subject, grade) {
  const wanted = SUBJECT_FILTERS.includes(subject) ? subject : '全部';
  const gradeValue = GRADES.includes(grade) ? grade : GRADES[0];
  const list = MODULES.filter((module) => hasVideoCatalog(module.id))
    .filter((module) => {
      const trackSubject = module.track === 'code' ? '编程' : subjectLabel(module.subject);
      if (wanted === '编程') return module.track === 'code';
      if (module.track === 'code') return wanted === '全部';
      if (wanted !== '全部' && trackSubject !== wanted) return false;
      return gradeValue === '__all__' || getTerm(module.term)?.grade === gradeValue;
    });
  return list
    .map((module) => {
      const videos = videosForModule(module, 3);
      return `<article class="curated-module">
        <div class="curated-module-head">
          <div><span class="mini-label">${module.track === 'code' ? `PROGRAMMING · ${escapeHtml(module.stage || '')}` : `${escapeHtml(subjectLabel(module.subject))} · ${escapeHtml(getTerm(module.term)?.short || '')}`}</span><h3>${escapeHtml(module.title)}</h3><p>${escapeHtml(module.subtitle || '')}</p></div>
          <span class="curated-count">${videos.length} 条</span>
        </div>
        <div class="curated-links">${videoLinks(videos)}</div>
      </article>`;
    })
    .join('');
}

function html(ctx) {
  const params = ctx.route?.params || {};
  const current = currentModule(state);
  const profileGrade = state.profile?.grade || '高一';
  const subject = SUBJECT_FILTERS.includes(params.subject) ? params.subject : (current ? (current.track === 'code' ? '编程' : subjectLabel(current.subject)) : '数学');
  const defaultGrade = GRADES.includes(profileGrade) ? profileGrade : '高一';
  const grade = subject === '编程' ? '__all__' : (GRADES.includes(params.grade) || params.grade === '__all__' ? params.grade : defaultGrade);
  const watched = (state.videoWatched || []).length;
  const modulesHtml = moduleCards(subject, grade);

  return `<div class="video-view">
    <section class="page-intro">
      <div>
        <div class="eyebrow">VIDEO LEARNING · 视频学习</div>
        <h1>先自己卡住，<span class="ink-accent">再让视频讲透。</span></h1>
        <p>${VIDEO_CATALOG_STATS.modules} 个模块，${VIDEO_CATALOG_STATS.videos} 条 B 站公开视频；点开直接到原视频，不再跳搜索页。</p>
      </div>
      <div class="video-stats">
        <div><strong>${VIDEO_CATALOG_STATS.videos}</strong><span>条精选视频</span></div>
        <div><strong>${VIDEO_CATALOG_STATS.modules}</strong><span>个知识模块</span></div>
        <div><strong>${watched}</strong><span>次观看记录</span></div>
      </div>
    </section>

    <section class="panel video-today">
      ${sectionHead({ eyebrow: 'WATCH PLAN', title: '今日看什么', desc: '只推荐和当前模块相关的讲解，每条都直达原视频。', action: `<span class="video-rule">${icon('clock', 13)} 建议 10–15 分钟</span>` })}
      ${recommendHtml()}
    </section>

    <section class="panel video-library">
      ${sectionHead({ eyebrow: 'CURATED LIBRARY', title: '按模块找视频', desc: '每个模块收录 2–3 条公开视频；点标题就在 B 站打开，不替你跳转搜索。' })}
      <div class="material-filters">
        ${SUBJECT_FILTERS.map((item) => `<button type="button" class="material-filter ${item === subject ? 'active' : ''}" data-vsubject="${item}">${item}</button>`).join('')}
      </div>
      ${subject === '编程' ? '' : `<div class="material-filters video-grade-filters">
        ${GRADES.map((item) => `<button type="button" class="material-filter ${item === grade ? 'active' : ''}" data-vgrade="${item}">${item}</button>`).join('')}
        <button type="button" class="material-filter ${grade === '__all__' ? 'active' : ''}" data-vgrade="__all__">全部年级</button>
      </div>`}
      <div class="curated-grid">${modulesHtml || '<div class="material-empty">这个筛选下暂时没有收录，换一个科目或年级。</div>'}</div>
    </section>

    <section class="panel video-history">
      ${sectionHead({ eyebrow: 'WATCHED', title: '最近观看', desc: '看完打卡会记 10 分钟；不要求看完整个合集，只记录真正看懂的片段。' })}
      ${historyHtml()}
    </section>
  </div>`;
}

function mount(root, ctx) {
  root.querySelectorAll('[data-vsubject]').forEach((button) => {
    button.addEventListener('click', () => {
      const subject = button.dataset.vsubject;
      const currentGrade = ctx.route?.params?.grade;
      ctx.navigate('videos', { subject, grade: subject === '编程' ? '__all__' : (currentGrade || state.profile?.grade || '高一') });
    });
  });
  root.querySelectorAll('[data-vgrade]').forEach((button) => {
    button.addEventListener('click', () => {
      ctx.navigate('videos', { subject: ctx.route?.params?.subject || '数学', grade: button.dataset.vgrade });
    });
  });
  root.querySelectorAll('[data-watch]').forEach((button) => {
    button.addEventListener('click', () => {
      markVideoWatched({
        creator: button.dataset.watch,
        topic: button.dataset.watchTopic,
        url: button.dataset.watchUrl,
        moduleId: currentModule(state)?.id || '',
      });
      ctx.toast('已记录 10 分钟视频学习。回到题目验证一下。', 'success');
      ctx.refresh();
    });
  });
}

export default { html, mount };
