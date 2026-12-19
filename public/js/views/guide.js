import {
  learningBrief,
  studyProtocol,
} from '../../data/guides.js';
import { getModule, getTerm } from '../../data/curriculum.js';
import { currentModule, displayModule, masteryOf } from '../engine.js';
import { icon } from '../icons.js';
import { masteryBar, progressRing, sectionHead } from '../components.js';
import { state } from '../store.js';

function hourLabel(minutes) {
  return minutes >= 60 ? `${Math.round((minutes / 60) * 10) / 10} 小时` : `${minutes} 分钟`;
}

function stepList(protocol) {
  return protocol
    .map(
      (step, index) => `<div class="study-step">
        <span class="study-step-index">${String(index + 1).padStart(2, '0')}</span>
        <div class="study-step-body">
          <div class="study-step-head"><strong>${step.label}</strong><em>${step.minutes} 分钟</em></div>
          <p>${step.action}</p>
          <span class="study-step-where">${icon('arrowRight', 11)} ${step.where}</span>
        </div>
      </div>`,
    )
    .join('');
}

function linkRows(brief) {
  const rows = [
    ...brief.where.resources.map(
      (resource) => `<a class="guide-link" href="${resource.url}" target="_blank" rel="noopener noreferrer">
        <span>${resource.kind}</span><strong>${resource.title}</strong>${icon('external', 13)}
      </a>`,
    ),
    ...brief.where.videos.map(
      (video) => `<a class="guide-link" href="${video.url}" target="_blank" rel="noopener noreferrer">
        <span>${video.level}</span><strong>${video.creator} · ${video.topic}</strong>${icon('external', 13)}
      </a>`,
    ),
  ];
  return rows.join('');
}

function html(ctx) {
  const moduleId = ctx.route?.params?.module || currentModule(state)?.id || '';
  const module = getModule(moduleId);
  if (!module) {
    return `<div class="guide-view"><section class="panel guide-empty">${icon('compass', 24)}<h2>先选一个学习节点</h2><p>学习导航需要知道你在学哪一节。</p><button type="button" class="btn primary" data-nav="map">去学习地图 ${icon('arrowRight', 14)}</button></section></div>`;
  }
  const brief = learningBrief(module);
  const minutes = Number(ctx.route?.params?.minutes) >= 90 ? 90 : Number(ctx.route?.params?.minutes) >= 25 ? Number(ctx.route?.params?.minutes) : 45;
  const protocol = studyProtocol(minutes);
  const mastery = masteryOf(state, module.id);
  const subject = brief.subject;
  const term = brief.term;

  return `<div class="guide-view" style="--guide-color:${subject?.color || 'var(--accent)'}">
    <section class="page-intro guide-intro">
      <div>
        <div class="eyebrow">${subject?.name || ''} · ${term?.short || ''} · STUDY BRIEF</div>
        <h1>${module.title}</h1>
        <p>${brief.why}</p>
        <div class="guide-meta">
          <span>${icon('clock', 13)} 本模块 ${module.hours} 小时</span>
          <span>${icon('target', 13)} 难度 ${module.difficulty}/5</span>
          <span>${icon('layers', 13)} 掌握度 ${mastery}%</span>
        </div>
      </div>
      <div class="guide-ring">${progressRing(mastery, { size: 92, stroke: 6, color: subject?.color || 'var(--accent)' })}<span>当前掌握</span></div>
    </section>

    <div class="guide-grid">
      <section class="panel guide-panel">
        ${sectionHead({ eyebrow: '01 · WHAT', title: '学什么', desc: '先看边界，避免一开始就陷进题海。' })}
        <div class="guide-block">
          <span class="mini-label">这一节的核心概念</span>
          <div class="concept-chips">${brief.scope.map((concept) => `<span>${concept}</span>`).join('')}</div>
        </div>
        <div class="guide-block">
          <span class="mini-label">学完要能做出什么</span>
          <ul class="guide-outcomes">${brief.outcomes.map((outcome) => `<li>${icon('check', 14)}<span>${outcome}</span></li>`).join('')}</ul>
        </div>
        <div class="guide-block">
          <span class="mini-label">先修与后续</span>
          <div class="guide-neighbors">
            <div><em>先修</em><strong>${brief.previous?.title || '从零开始'}</strong></div>
            <div><em>下一节</em><strong>${brief.next?.title || '本学科综合'}</strong></div>
          </div>
        </div>
        <div class="guide-block">
          <span class="mini-label">这一科的学习路线</span>
          <div class="guide-roadmap">
            ${brief.roadmap
              .map(
                (item) => `<button type="button" class="roadmap-item ${item.id === module.id ? 'current' : ''}" data-guide-module="${item.id}">
                  <span>${getTerm(item.term)?.short || ''}</span><strong>${item.title}</strong>${item.id === module.id ? `<i>${icon('arrowRight', 11)} 当前</i>` : ''}
                </button>`,
              )
              .join('')}
          </div>
        </div>
        <p class="guide-boundary">${icon('alert', 13)} 这一节先不追求压轴；先把「${brief.scope[0]}」讲到别人能听懂，再扩展。</p>
      </section>

      <section class="panel guide-panel">
        ${sectionHead({ eyebrow: '02 · HOW', title: '怎么学', desc: '按「定向—预习—精学—回忆—练习—复盘」走一遍。' })}
        <div class="guide-duration">
          <span>选一个时间盒</span>
          ${[25, 45, 90].map((value) => `<button type="button" class="duration-chip ${value === minutes ? 'active' : ''}" data-guide-minutes="${value}">${value} 分钟</button>`).join('')}
        </div>
        <div class="study-steps">${stepList(protocol)}</div>
        <div class="guide-method-note">${icon('sparkles', 13)} 时间不够就只做「定向 + 精学 + 回忆」；不要用看视频代替回忆。</div>
      </section>

      <section class="panel guide-panel">
        ${sectionHead({ eyebrow: '03 · WHERE', title: '去哪学', desc: '教材优先，视频只用来解决卡点。' })}
        <div class="guide-textbook">
          <span class="mini-label">教材定位</span>
          <strong>${brief.where.textbook}</strong>
          <span class="guide-chapter">对应章节：${brief.where.chapter}</span>
          <p>按章节主题在目录中核对，不写死页码；页码以学校教材和印次为准。</p>
        </div>
        <div class="guide-links">${linkRows(brief)}</div>
        <div class="guide-tutors">
          <span class="mini-label">卡住时，让 导师怎么问</span>
          ${brief.where.tutors.map((tutor) => `<button type="button" class="tutor-prompt" data-guide-ask="${tutor.prompt}">${tutor.title} ${icon('arrowRight', 12)}</button>`).join('')}
        </div>
      </section>

      <section class="panel guide-panel">
        ${sectionHead({ eyebrow: '04 · PROOF', title: '怎么算学会', desc: '不看「看完没有」，看能不能独立输出。' })}
        <div class="guide-proof">
          <div><span>掌握度底线</span><strong>70%</strong><em>进入下一节</em></div>
          <div><span>冲顶目标</span><strong>85%</strong><em>能讲给别人听</em></div>
        </div>
        <div class="guide-bar">${masteryBar(mastery, subject?.color || 'var(--accent)')}</div>
        <div class="guide-block">
          <span class="mini-label">过关证据</span>
          <p>${brief.checkpoint}</p>
        </div>
        <div class="guide-actions">
          <button type="button" class="btn primary" data-guide-practice="${module.id}">做一组验证题 ${icon('arrowRight', 14)}</button>
          <button type="button" class="btn ghost" data-guide-search="${module.title}">去资料库搜这一节</button>
          <button type="button" class="btn ghost" data-guide-exam="${module.subject}">去试卷库</button>
        </div>
      </section>
    </div>

    <section class="panel guide-stuck">
      ${sectionHead({ eyebrow: 'WHEN STUCK', title: '卡住时，按这个顺序排查', desc: '不要一卡住就看答案；先判断卡在哪一层。' })}
      <div class="stuck-grid">
        ${brief.stuck.map((item, index) => `<div class="stuck-item"><span>${String(index + 1).padStart(2, '0')}</span><strong>${item.problem}</strong><p>${item.action}</p></div>`).join('')}
      </div>
    </section>

    <section class="guide-next">
      <span class="mini-label">NEXT STEP</span>
      <h3>${brief.next ? `下一节：${brief.next.title}` : '完成本学科当前阶段'}</h3>
      <p>${brief.next ? '先别提前学下一节；把这一节的 3 个过关证据做出来，再进入下一节。' : '回学习地图选择下一阶段，或做一张综合卷检查迁移。'}</p>
      ${brief.next ? `<button type="button" class="btn ghost" data-guide-module="${brief.next.id}">看下一节导航 ${icon('arrowRight', 14)}</button>` : `<button type="button" class="btn ghost" data-nav="map">回学习地图 ${icon('arrowRight', 14)}</button>`}
    </section>
  </div>`;
}

function mount(root, ctx) {
  const moduleId = ctx.route?.params?.module || currentModule(state)?.id || '';
  root.querySelectorAll('[data-guide-minutes]').forEach((button) => {
    button.addEventListener('click', () => {
      ctx.navigate('guide', { module: moduleId, minutes: button.dataset.guideMinutes });
    });
  });
  root.querySelectorAll('[data-guide-ask]').forEach((button) => {
    button.addEventListener('click', () => {
      ctx.navigate('tutor', { ask: button.dataset.guideAsk });
    });
  });
  root.querySelectorAll('[data-guide-practice]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate('practice', { module: button.dataset.guidePractice }));
  });
  root.querySelectorAll('[data-guide-exam]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate('practice'));
  });
  root.querySelectorAll('[data-guide-search]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate('library', { q: button.dataset.guideSearch }));
  });
  root.querySelectorAll('[data-guide-module]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate('guide', { module: button.dataset.guideModule }));
  });
}

export default { html, mount };
