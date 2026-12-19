import {
  CODE_MODULES,
  CODE_STAGES,
  MODULES,
  SUBJECTS,
  TERMS,
  getModule,
  getSubject,
  getTerm,
  modulesFor,
} from '../../data/curriculum.js';
import { icon, subjectGlyph } from '../icons.js';
import { quote } from '../../data/quotes.js';
import { masteryBar, progressRing } from '../components.js';
import {
  currentModule,
  currentTermId,
  displayModule,
  isUnlocked,
  masteryOf,
  codeStats,
} from '../engine.js';
import { state } from '../store.js';


function gradeTerms() {
  const grade = currentTermId(state).slice(0, 2);
  return TERMS.filter((term) => term.id.slice(0, 2) === grade);
}

function clampTerm(value) {
  return gradeTerms().some((term) => term.id === value) ? value : currentTermId(state);
}

function currentCodeStage() {
  return currentModule(state)?.stage || 'S0';
}

function pathCard(module, { current = false } = {}) {
  const locked = !isUnlocked(state, module);
  const mastery = masteryOf(state, module.id);
  const subject = module.track === 'highschool' ? getSubject(module.subject) : null;
  const color = subject?.color || 'var(--accent)';
  const prereqNames = (module.prereq || []).map((id) => getModule(id)?.title).filter(Boolean);
  return `<button type="button" class="path-card ${current ? 'current' : ''} ${locked ? 'locked' : ''} ${mastery >= 70 ? 'complete' : ''}"
    data-module="${module.id}" style="--card-color:${color}">
    <span class="path-card-top">
      <span class="path-code">${module.track === 'code' ? module.stage : getTerm(module.term)?.short}</span>
      <span class="path-status">${mastery >= 70 ? `${icon('check', 13)} 已掌握` : mastery > 0 ? `${mastery}%` : locked ? `${icon('lock', 12)} 未解锁` : '未开始'}</span>
    </span>
    <span class="path-title">${module.title}</span>
    <span class="path-sub">${module.subtitle}</span>
    <span class="path-concepts">${module.concepts.slice(0, 3).map((concept) => `<i>${concept}</i>`).join('')}</span>
    <span class="path-foot">
      <span>${module.hours} 小时</span>
      <span class="path-meter">${masteryBar(mastery, color)}</span>
    </span>
    ${
      locked && prereqNames.length
        ? `<span class="path-lock">${icon('lock', 12)} 先完成「${prereqNames[0]}」到 50%</span>`
        : current
          ? `<span class="path-current-mark">${icon('compass', 12)} 当前主线</span>`
          : ''
    }
  </button>`;
}

function codeMap() {
  const current = currentModule(state);
  const code = codeStats(state);
  return `<div class="code-progress-banner">
    <div class="code-progress-copy">
      <span class="mini-label">PROGRAMMING × AI</span>
      <h2>从第一行 Python，到能负责的生产级 AI 服务。</h2>
      <p>${CODE_STAGES.length} 个阶段，前置关系明确。每个节点 70% 掌握度即可进入下一阶段，不必在同一个知识点上无限打磨。</p>
    </div>
    <div class="code-progress-stats">
      ${progressRing(code.average, { size: 88, stroke: 6 })}
      <div><strong>${code.average}%</strong><span>主线平均掌握</span><em>${CODE_MODULES.length} 个节点 · ${CODE_MODULES.reduce((sum, module) => sum + module.hours, 0)} 小时</em></div>
    </div>
  </div>
  <div class="code-path">
    ${CODE_STAGES.map((stage) => {
      const modules = CODE_MODULES.filter((module) => module.stage === stage.id);
      const active = stage.id === current?.stage;
      const complete = modules.length && modules.every((module) => masteryOf(state, module.id) >= 70);
      return `<section class="stage-block ${active ? 'active' : ''} ${complete ? 'complete' : ''}" id="stage-${stage.id}">
        <div class="stage-rail">
          <span class="stage-node">${complete ? icon('check', 15) : stage.id}</span>
          <span class="stage-line"></span>
        </div>
        <div class="stage-body">
          <div class="stage-head">
            <div><span class="stage-kicker">${stage.id} · ${stage.name}</span><h3>${stage.title}</h3><p>${stage.caption}</p></div>
            ${active ? `<span class="badge badge-amber">当前阶段</span>` : complete ? `<span class="badge badge-green">已打通</span>` : ''}
          </div>
          <div class="stage-modules">${modules.map((module) => pathCard(module, { current: module.id === current?.id })).join('')}</div>
        </div>
      </section>`;
    }).join('')}
  </div>`;
}

function termStrip(selectedTerm) {
  const terms = gradeTerms();
  return `<div class="term-strip" role="tablist" aria-label="选择个人年级学期">
    ${terms.map(
      (term, index) => `<button type="button" class="term-step ${term.id === selectedTerm ? 'active' : ''} ${index < terms.findIndex((item) => item.id === selectedTerm) ? 'past' : ''}"
        data-term="${term.id}" role="tab" aria-selected="${term.id === selectedTerm}">
        <span>${term.grade}</span><strong>${term.term.replace('学期', '')}</strong><i></i>
      </button>`,
    ).join('')}
  </div>`;
}

function highSchoolMap(params) {
  const selectedTerm = clampTerm(params.term);
  const selectedSubject = getSubject(params.subject) || getSubject(state.profile.subjects[0]) || SUBJECTS[0];
  const statsMap = new Map(SUBJECTS.map((subject) => {
    const modules = modulesFor(subject.id, selectedTerm);
    const average = modules.length
      ? Math.round(modules.reduce((sum, module) => sum + masteryOf(state, module.id), 0) / modules.length)
      : 0;
    return [subject.id, { average }];
  }));
  const modules = modulesFor(selectedSubject.id, selectedTerm);
  const term = getTerm(selectedTerm);
  const current = currentModule(state);
  const subjectAverage = statsMap.get(selectedSubject.id).average;
  return `<div class="term-overview">
      <div>
        <span class="mini-label">PERSONAL GRADE · 个人年级</span>
        <h2>${term.grade}${term.term}</h2>
        <p>只展示个人选择的${term.grade}两个学期，每科每学期两个锚点模块。可在「个人与设置」中切换年级，已有学习进度保留。</p>
      </div>
      ${termStrip(selectedTerm)}
    </div>
    <div class="subject-map-layout">
      <aside class="subject-rail" aria-label="学科">
        <div class="mini-label">九科全景</div>
        ${SUBJECTS.map((subject) => {
          const stat = statsMap.get(subject.id);
          const active = subject.id === selectedSubject.id;
          return `<button type="button" class="subject-rail-item ${active ? 'active' : ''}" data-subject="${subject.id}" style="--subject:${subject.color};--subject-soft:${subject.soft}">
            ${subjectGlyph(subject)}
            <span class="subject-rail-copy"><strong>${subject.name}</strong><em>${stat?.average || 0}% · ${subject.note}</em></span>
            <span class="subject-rail-track"><i style="width:${stat?.average || 0}%"></i></span>
          </button>`;
        }).join('')}
      </aside>
      <section class="subject-board" style="--subject:${selectedSubject.color};--subject-soft:${selectedSubject.soft}">
        <div class="subject-board-head">
          <div class="subject-title-wrap">
            ${subjectGlyph(selectedSubject)}
            <div><span class="mini-label">${selectedSubject.name} · ${term.short}</span><h2>${selectedSubject.note}</h2><p>两个锚点，一条主线。掌握度到 70% 就进入下一阶段。</p></div>
          </div>
          ${progressRing(subjectAverage, { size: 74, stroke: 6, color: selectedSubject.color })}
        </div>
        <div class="subject-modules">
          ${modules
            .map(
              (module, index) => `<article class="subject-module ${current?.id === module.id ? 'current' : ''}">
                <div class="subject-module-top">
                  <span class="subject-module-index">${String(index + 1).padStart(2, '0')}</span>
                  <span class="subject-module-meta">${module.hours} 小时 · 难度 ${module.difficulty}/5</span>
                  ${current?.id === module.id ? `<span class="badge badge-amber">今日主线</span>` : ''}
                </div>
                <h3>${module.title}</h3>
                <p>${module.description}</p>
                <div class="subject-module-points">${module.concepts.map((concept) => `<span>${concept}</span>`).join('')}</div>
                <div class="subject-module-output"><span>输出</span><p>${module.project}</p></div>
                <div class="subject-module-foot">
                  <span class="subject-mastery">${masteryBar(masteryOf(state, module.id), selectedSubject.color)}<em>${masteryOf(state, module.id)}%</em></span>
                  <button type="button" class="btn small" data-module="${module.id}">打开 ${icon('arrowRight', 14)}</button>
                </div>
              </article>`,
            )
            .join('')}
        </div>
      </section>
    </div>`;
}

function html(ctx) {
  const params = ctx.route?.params || {};
  const track = params.track === 'highschool' ? 'highschool' : 'code';
  const grade = currentTermId(state).slice(0, 2);
  const highSchoolModules = MODULES.filter((module) => module.track === 'highschool' && module.term.slice(0, 2) === grade);
  const visibleModules = [...CODE_MODULES, ...highSchoolModules];
  const mastered = visibleModules.filter((module) => masteryOf(state, module.id) >= 70).length;
  const learning = visibleModules.filter((module) => {
    const mastery = masteryOf(state, module.id);
    return mastery > 0 && mastery < 70;
  }).length;
  return `<div class="map-view">
    <section class="page-intro map-intro">
      <div>
        <div class="eyebrow">CURRICULUM · 学习地图</div>
        <h1><span class="ink-accent">「${quote('map').text}」</span></h1>
        <p class="quote-source">—— ${quote('map').source}</p>
        <p>编程可查看全部 ${CODE_STAGES.length} 个阶段，高中只展示个人年级。节点统计包含完整编程路线与个人年级高中课程。</p>
      </div>
      <div class="map-summary">
        <div><span>已掌握</span><strong>${mastered}<em>节点</em></strong></div>
        <div><span>正在学</span><strong>${learning}<em>节点</em></strong></div>
        <div><span>当前路线总量</span><strong>${visibleModules.length}<em>节点</em></strong></div>
      </div>
    </section>

    <div class="track-tabs">
      <button type="button" class="track-tab ${track === 'code' ? 'active' : ''}" data-track="code">
        <span class="track-icon">${icon('code', 20)}</span>
        <span><strong>编程 × Agent</strong><em>Python → 算法 → 工程 → LLM → 联网 Agent</em></span>
        <span class="track-count">${CODE_MODULES.length}</span>
      </button>
      <button type="button" class="track-tab ${track === 'highschool' ? 'active' : ''}" data-track="highschool">
        <span class="track-icon">${icon('book', 20)}</span>
        <span><strong>高中九科 · ${getTerm(currentTermId(state)).grade}</strong><em>按学期与科目，逐个模块推进</em></span>
        <span class="track-count">${highSchoolModules.length}</span>
      </button>
    </div>

    ${track === 'code' ? codeMap() : highSchoolMap(params)}
  </div>`;
}

function mount(root, ctx) {
  root.querySelectorAll('[data-track]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.track === 'code') ctx.navigate('map', { track: 'code' });
      else ctx.navigate('map', { track: 'highschool', subject: ctx.route?.params?.subject || currentSubjectId(root), term: clampTerm(ctx.route?.params?.term) });
    });
  });
  root.querySelectorAll('[data-subject]').forEach((button) => {
    button.addEventListener('click', () => {
      ctx.navigate('map', { track: 'highschool', subject: button.dataset.subject, term: clampTerm(ctx.route?.params?.term) });
    });
  });
  root.querySelectorAll('[data-term]').forEach((button) => {
    button.addEventListener('click', () => {
      ctx.navigate('map', {
        track: 'highschool',
        subject: currentSubjectId(root),
        term: button.dataset.term,
      });
    });
  });
  const requested = getModule(ctx.route?.params?.module);
  const grade = currentTermId(state).slice(0, 2);
  if (requested && (requested.track === 'code' || requested.term?.startsWith(grade))) {
    const timer = setTimeout(() => ctx.openModuleDrawer(requested.id), 80);
    ctx.addCleanup(() => clearTimeout(timer));
  }
}

function currentSubjectId(root) {
  return root.querySelector('.subject-rail-item.active')?.dataset.subject || getSubject(state.profile.subjects[0])?.id || 'math';
}

export default { html, mount };
