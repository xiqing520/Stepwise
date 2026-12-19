import {
  VIDEO_CREATORS,
  VIDEO_LEVELS,
  creatorUrl,
  creatorsForSubject,
  subjectLabel,
  videosForModule,
} from '../../data/videos.js';
import { currentModule, displayModule } from '../engine.js';
import { icon } from '../icons.js';
import { sectionHead } from '../components.js';
import { markVideoWatched, state } from '../store.js';

function recommendHtml() {
  const module = currentModule(state);
  const videos = module ? videosForModule(module, 3) : [];
  if (!videos.length) {
    return `<div class="video-recommend-empty">${icon('video', 22)}<strong>先选一个学习模块</strong><p>视频推荐会跟随当天的主线模块；去学习地图选一个节点，再回来。</p><button type="button" class="btn ghost" data-nav="map">去学习地图 ${icon('arrowRight', 13)}</button></div>`;
  }
  return `<div class="video-recommend">
    <div class="video-recommend-copy">
      <span class="mini-label">TODAY'S WATCH · 今日推荐</span>
      <h3>${displayModule(module)}</h3>
      <p>先自己写出卡点，再看视频；看完关掉视频复述一遍，最后回到题上验证。</p>
    </div>
    <div class="recommend-list">
      ${videos
        .map(
          (video, index) => `<div class="recommend-item">
            <span class="recommend-index">${String(index + 1).padStart(2, '0')}</span>
            <div class="recommend-body">
              <div class="recommend-meta"><span class="level-badge level-${video.level}">${video.level}</span><strong>${video.creator}</strong></div>
              <em>${video.topic}</em>
            </div>
            <a class="recommend-link" href="${video.url}" target="_blank" rel="noopener noreferrer" aria-label="在 B 站看 ${video.creator}">${icon('external', 14)}</a>
            <button type="button" class="watch-check" data-watch="${video.creator}" data-watch-topic="${video.topic}" data-watch-url="${video.url}">${icon('check', 13)} 看完</button>
          </div>`,
        )
        .join('')}
    </div>
  </div>`;
}

function creatorCards(list) {
  return list
    .map(
      (creator) => `<a class="creator-card" href="${creatorUrl(creator)}" target="_blank" rel="noopener noreferrer">
        <div class="creator-top"><span class="creator-avatar">${creator.name.slice(0, 1)}</span><span class="creator-subject">${creator.subjects.map(subjectLabel).join(' / ')}</span></div>
        <h3>${creator.name}</h3>
        <p>${creator.focus}</p>
        <div class="creator-levels">${creator.levels.map((item) => `<span class="level-badge level-${item}">${item}</span>`).join('')}</div>
        <span class="creator-link">在 B 站找 TA ${icon('external', 13)}</span>
      </a>`,
    )
    .join('');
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
          <div><strong>${item.creator}</strong><em>${item.topic || '视频学习'}</em></div>
          <span class="video-history-date">${item.date}</span>
        </div>`,
      )
      .join('')}
  </div>`;
}

function html(ctx) {
  const params = ctx.route?.params || {};
  const subjectNames = ['全部', '编程', '数学', '语文', '英语', '物理', '化学', '生物', '历史', '地理', '政治'];
  const subject = subjectNames.includes(params.subject) ? params.subject : '全部';
  const level = VIDEO_LEVELS.some((item) => item.id === params.level) ? params.level : '全部';
  const list = VIDEO_CREATORS.filter((creator) => {
    const subjectOk = subject === '全部' || creator.subjects.some((id) => subjectLabel(id) === subject);
    const levelOk = level === '全部' || creator.levels.includes(level);
    return subjectOk && levelOk;
  });
  const watched = (state.videoWatched || []).length;

  return `<div class="video-view">
    <section class="page-intro">
      <div>
        <div class="eyebrow">VIDEO LEARNING · 视频学习</div>
        <h1>先自己卡住，<span class="ink-accent">再让视频讲透。</span></h1>
        <p>${VIDEO_CREATORS.length} 位 B 站 UP 主，按基础 / 拔高 / 培优分层；推荐跟随当天模块，看完打卡计入学习记录。</p>
      </div>
      <div class="video-stats">
        <div><strong>${VIDEO_CREATORS.length}</strong><span>位 UP 主</span></div>
        <div><strong>${VIDEO_LEVELS.length}</strong><span>个层级</span></div>
        <div><strong>${watched}</strong><span>次观看记录</span></div>
      </div>
    </section>

    <section class="panel video-today">
      ${sectionHead({ eyebrow: 'WATCH PLAN', title: '今日看什么', desc: '只推荐和当前模块相关的讲解，不按播放量乱刷。', action: `<span class="video-rule">${icon('clock', 13)} 建议 10–15 分钟</span>` })}
      ${recommendHtml()}
    </section>

    <section class="panel video-directory">
      ${sectionHead({ eyebrow: 'DIRECTORY', title: '按科目与层级找 UP 主', desc: '层级是按常见内容难度做的学习建议，不代表 UP 主官方定位。' })}
      <div class="material-filters">
        ${subjectNames.map((item) => `<button type="button" class="material-filter ${item === subject ? 'active' : ''}" data-vsubject="${item}">${item}</button>`).join('')}
      </div>
      <div class="material-filters">
        <button type="button" class="material-filter ${level === '全部' ? 'active' : ''}" data-vlevel="全部">全部层级</button>
        ${VIDEO_LEVELS.map((item) => `<button type="button" class="material-filter ${item.id === level ? 'active' : ''}" data-vlevel="${item.id}">${item.id}</button>`).join('')}
      </div>
      <div class="creator-grid">${creatorCards(list)}</div>
      ${list.length ? '' : '<div class="material-empty">这个筛选下暂时没有收录，换一个科目或层级。</div>'}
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
      ctx.navigate('videos', { subject: button.dataset.vsubject, level: ctx.route?.params?.level || '全部' });
    });
  });
  root.querySelectorAll('[data-vlevel]').forEach((button) => {
    button.addEventListener('click', () => {
      ctx.navigate('videos', { subject: ctx.route?.params?.subject || '全部', level: button.dataset.vlevel });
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
