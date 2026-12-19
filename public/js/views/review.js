import { QUESTIONS } from '../../data/questions.js';
import { getModule, getSubject, getTerm } from '../../data/curriculum.js';
import { quote } from '../../data/quotes.js';
import { icon } from '../icons.js';
import { escapeAttr, escapeHtml } from '../escape.js';
import { mathHtml } from '../math.js';
import { renderMarkdown } from '../markdown.js';
import { sectionHead, statCard } from '../components.js';
import { todayKey } from '../engine.js';
import {
  gradeReview,
  reviewForecast,
  reviewHistory,
  reviewQueue,
  reviewSummary,
  state,
} from '../store.js';

const QUESTION_INDEX = new Map(QUESTIONS.map((question) => [question.id, question]));

const TYPE_META = {
  question: { label: '错题回顾', short: '错题', icon: 'practice' },
  module: { label: '概念回顾', short: '概念', icon: 'layers' },
  note: { label: '笔记回顾', short: '笔记', icon: 'note' },
};

const RESULT_META = {
  again: { label: '忘记', tone: 'again' },
  hard: { label: '模糊', tone: 'hard' },
  good: { label: '记得', tone: 'good' },
  easy: { label: '很熟', tone: 'easy' },
};

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function shortDate(date) {
  if (!date) return '未排期';
  const [year, month, day] = date.split('-');
  return `${year === String(new Date().getFullYear()) ? '' : `${year}.`}${month}.${day}`;
}

function dueText(item) {
  if (item.overdue > 0) return `逾期 ${item.overdue} 天`;
  return '今天到期';
}

function figureHtml(question) {
  const images = Array.isArray(question.images) ? question.images : [];
  if (!images.length) return '';
  return `<div class="question-figures">${images
    .map((src) => `<img src="${escapeAttr(src)}" alt="题目配图" loading="lazy" referrerpolicy="no-referrer" />`)
    .join('')}</div>`;
}

function questionTopic(question) {
  const module = getModule(question.moduleId);
  const subject = module?.subject ? getSubject(module.subject) : null;
  return {
    module,
    subject,
    name: subject?.name || question.domain || '题目',
    source:
      question.sourceType === 'real'
        ? `真题${question.year ? ` · ${question.year}` : ''}`
        : question.sourceType === 'style2026'
          ? '2026 风格'
          : '基础巩固',
  };
}

function questionTitle(question) {
  const meta = questionTopic(question);
  return `${meta.name} · ${meta.source}`;
}

function itemTitle(item) {
  if (item.type === 'question') {
    const question = QUESTION_INDEX.get(item.targetId);
    return question ? questionTitle(question) : '已移除的错题';
  }
  if (item.type === 'module') {
    const module = getModule(item.targetId);
    return module ? `${module.track === 'code' ? '编程' : getSubject(module.subject)?.name || '高中'} · ${module.title}` : '已移除的模块';
  }
  const note = (state.notes || []).find((entry) => entry.id === item.targetId);
  return note ? note.title : '已移除的笔记';
}

function itemSubject(item) {
  if (item.type === 'question') {
    const question = QUESTION_INDEX.get(item.targetId);
    return question ? questionTopic(question).name : '错题';
  }
  if (item.type === 'module') {
    const module = getModule(item.targetId);
    return module?.track === 'code' ? '编程 × Agent' : getSubject(module?.subject)?.name || '高中';
  }
  return '笔记';
}

function questionCard(item, question) {
  const meta = questionTopic(question);
  const answerLetter = String.fromCharCode(65 + Number(question.answer || 0));
  return `<article class="review-card" data-review-key="${escapeAttr(item.key)}">
    <div class="review-card-top">
      <span class="review-type-pill">${icon('practice', 13)} 错题回顾</span>
      <span class="review-topic">${escapeHtml(meta.name)}${meta.module ? ` · ${escapeHtml(meta.module.title)}` : ''}</span>
      <span class="review-due">${dueText(item)}</span>
    </div>
    <div class="review-question">
      <div class="review-question-kicker">先在心里选出答案，再展开核对。</div>
      <h2>${mathHtml(question.q)}</h2>
      ${figureHtml(question)}
      <div class="review-options" aria-label="选项">
        ${(question.options || [])
          .map(
            (option, index) => `<div class="review-option"><span>${String.fromCharCode(65 + index)}</span><p>${mathHtml(option)}</p></div>`,
          )
          .join('')}
      </div>
    </div>
    <div class="review-answer" data-review-answer hidden>
      <div class="review-answer-head">
        <span class="review-answer-label">正确答案</span>
        <strong>${answerLetter}</strong>
        <span class="review-answer-source">${escapeHtml(meta.source)}</span>
      </div>
      <p>${mathHtml(question.explain || '这道题还没有写解析。回到题目，找出第一步卡在哪里。')}</p>
      <button type="button" class="text-link" data-nav="practice">再做一组同类题 ${icon('arrowRight', 13)}</button>
    </div>
    <div class="review-reveal-row">
      <button type="button" class="btn primary" data-review-reveal>${icon('chevronDown', 15)} 先回忆，再展开</button>
      <span class="review-key-hint">空格展开 · 1–4 评分</span>
    </div>
    <div class="review-grades" data-review-grades hidden>
      <button type="button" class="review-grade grade-again" data-grade="again" data-grade-key="${escapeAttr(item.key)}">
        <strong>忘记</strong><span>明天再来</span>
      </button>
      <button type="button" class="review-grade grade-hard" data-grade="hard" data-grade-key="${escapeAttr(item.key)}">
        <strong>模糊</strong><span>缩短间隔</span>
      </button>
      <button type="button" class="review-grade grade-good" data-grade="good" data-grade-key="${escapeAttr(item.key)}">
        <strong>记得</strong><span>正常升级</span>
      </button>
      <button type="button" class="review-grade grade-easy" data-grade="easy" data-grade-key="${escapeAttr(item.key)}">
        <strong>很熟</strong><span>跳一级</span>
      </button>
    </div>
  </article>`;
}

function moduleCard(item, module) {
  return `<article class="review-card" data-review-key="${escapeAttr(item.key)}">
    <div class="review-card-top">
      <span class="review-type-pill">${icon('layers', 13)} 概念回顾</span>
      <span class="review-topic">${module.track === 'code' ? '编程 × Agent' : getSubject(module.subject)?.name || '高中'}${module.term ? ` · ${getTerm(module.term)?.short || ''}` : ''}</span>
      <span class="review-due">${dueText(item)}</span>
    </div>
    <div class="review-question">
      <div class="review-question-kicker">不看资料，用 3 句话回答：</div>
      <h2>${escapeHtml(module.checkpoint || `「${module.title}」的核心是什么？`)}</h2>
      <p class="review-module-title">${escapeHtml(module.title)}${module.subtitle ? ` · ${escapeHtml(module.subtitle)}` : ''}</p>
      <div class="review-cues">
        ${(module.concepts || [])
          .slice(0, 2)
          .map((concept) => `<span>${escapeHtml(concept)}</span>`)
          .join('')}
      </div>
    </div>
    <div class="review-answer" data-review-answer hidden>
      <div class="review-answer-head"><span class="review-answer-label">参考骨架</span><span class="review-answer-source">能说出因果，比背名词更重要</span></div>
      <ul class="review-outcomes">
        ${(module.outcomes || module.concepts || [])
          .slice(0, 4)
          .map((outcome) => `<li>${escapeHtml(outcome)}</li>`)
          .join('')}
      </ul>
      <p>${escapeHtml(module.description || '')}</p>
      <button type="button" class="text-link" data-module="${escapeAttr(module.id)}">打开这一节 ${icon('arrowRight', 13)}</button>
    </div>
    <div class="review-reveal-row">
      <button type="button" class="btn primary" data-review-reveal>${icon('chevronDown', 15)} 先回忆，再展开</button>
      <span class="review-key-hint">空格展开 · 1–4 评分</span>
    </div>
    <div class="review-grades" data-review-grades hidden>
      <button type="button" class="review-grade grade-again" data-grade="again" data-grade-key="${escapeAttr(item.key)}">
        <strong>忘记</strong><span>明天再来</span>
      </button>
      <button type="button" class="review-grade grade-hard" data-grade="hard" data-grade-key="${escapeAttr(item.key)}">
        <strong>模糊</strong><span>缩短间隔</span>
      </button>
      <button type="button" class="review-grade grade-good" data-grade="good" data-grade-key="${escapeAttr(item.key)}">
        <strong>记得</strong><span>正常升级</span>
      </button>
      <button type="button" class="review-grade grade-easy" data-grade="easy" data-grade-key="${escapeAttr(item.key)}">
        <strong>很熟</strong><span>跳一级</span>
      </button>
    </div>
  </article>`;
}

function noteCard(item, note) {
  const excerpt = String(note.body || '').trim();
  return `<article class="review-card" data-review-key="${escapeAttr(item.key)}">
    <div class="review-card-top">
      <span class="review-type-pill">${icon('note', 13)} 笔记回顾</span>
      <span class="review-topic">${escapeHtml((note.tags || []).join(' / ') || '学习笔记')}</span>
      <span class="review-due">${dueText(item)}</span>
    </div>
    <div class="review-question">
      <div class="review-question-kicker">合上笔记，说出三个要点：</div>
      <h2>${escapeHtml(note.title)}</h2>
      <p class="review-module-title">${excerpt ? '想不起来也没关系，展开后先找自己漏掉的那一点。' : '这条笔记还没有正文。'}</p>
    </div>
    <div class="review-answer" data-review-answer hidden>
      <div class="review-answer-head"><span class="review-answer-label">笔记原文</span><span class="review-answer-source">${new Date(note.updatedAt || note.createdAt || Date.now()).toLocaleDateString('zh-CN')}</span></div>
      <div class="review-note-body">${excerpt ? renderMarkdown(excerpt) : '<p>还没有正文。</p>'}</div>
      <button type="button" class="text-link" data-review-open-note="${escapeAttr(note.title)}">去笔记里打开 ${icon('arrowRight', 13)}</button>
    </div>
    <div class="review-reveal-row">
      <button type="button" class="btn primary" data-review-reveal>${icon('chevronDown', 15)} 先回忆，再展开</button>
      <span class="review-key-hint">空格展开 · 1–4 评分</span>
    </div>
    <div class="review-grades" data-review-grades hidden>
      <button type="button" class="review-grade grade-again" data-grade="again" data-grade-key="${escapeAttr(item.key)}">
        <strong>忘记</strong><span>明天再来</span>
      </button>
      <button type="button" class="review-grade grade-hard" data-grade="hard" data-grade-key="${escapeAttr(item.key)}">
        <strong>模糊</strong><span>缩短间隔</span>
      </button>
      <button type="button" class="review-grade grade-good" data-grade="good" data-grade-key="${escapeAttr(item.key)}">
        <strong>记得</strong><span>正常升级</span>
      </button>
      <button type="button" class="review-grade grade-easy" data-grade="easy" data-grade-key="${escapeAttr(item.key)}">
        <strong>很熟</strong><span>跳一级</span>
      </button>
    </div>
  </article>`;
}

function cardFor(item) {
  if (item.type === 'question') {
    const question = QUESTION_INDEX.get(item.targetId);
    if (question) return questionCard(item, question);
  }
  if (item.type === 'module') {
    const module = getModule(item.targetId);
    if (module) return moduleCard(item, module);
  }
  if (item.type === 'note') {
    const note = (state.notes || []).find((entry) => entry.id === item.targetId);
    if (note) return noteCard(item, note);
  }
  return `<div class="review-missing">这张卡片对应的内容已经删除了。<button type="button" class="text-link" data-nav="review">刷新队列</button></div>`;
}

function forecastLabel(row) {
  if (row.index === 0) return '今天';
  if (row.index === 1) return '明天';
  return WEEKDAYS[new Date(`${row.date}T12:00:00`).getDay()];
}

function forecastHtml() {
  const rows = reviewForecast(7);
  const max = Math.max(...rows.map((row) => row.count), 1);
  return `<div class="review-forecast">${rows
    .map(
      (row) => `<div class="forecast-row ${row.index === 0 ? 'today' : ''}">
        <span>${forecastLabel(row)}</span>
        <div class="forecast-track"><i style="width:${row.count ? Math.max(6, Math.round((row.count / max) * 100)) : 0}%"></i></div>
        <strong>${row.count || '—'}</strong>
      </div>`,
    )
    .join('')}</div>`;
}

function historyHtml() {
  const history = reviewHistory(10);
  if (!history.length) {
    return `<div class="review-history-empty">
      <span>${icon('rotate', 24)}</span>
      <p>完成第一张回顾后，这里会留下你的记忆轨迹。</p>
    </div>`;
  }
  return `<div class="review-history-list">${history
    .map((entry) => {
      const result = RESULT_META[entry.result] || RESULT_META.good;
      const item = { type: entry.type, targetId: entry.targetId };
      return `<div class="review-history-row">
        <span class="history-date">${shortDate(entry.date)}</span>
        <span class="history-type">${TYPE_META[entry.type]?.short || '回顾'}</span>
        <strong>${escapeHtml(itemTitle(item))}</strong>
        <span class="history-result result-${result.tone}">${result.label}</span>
        <span class="history-due">下次 ${shortDate(entry.due)}</span>
      </div>`;
    })
    .join('')}</div>`;
}

function emptyHtml(summary) {
  if (!summary.total) {
    return `<div class="review-empty">
      <span class="review-empty-mark">${icon('rotate', 30)}</span>
      <h2>还没有可回顾的内容。</h2>
      <p>先去学一节，或做一组题。第一次回顾会在一到两天后出现，错题会优先进入队列。</p>
      <div class="review-empty-actions">
        <button type="button" class="btn primary" data-nav="practice">去做一组题 ${icon('arrowRight', 14)}</button>
        <button type="button" class="btn ghost" data-nav="map">去学习地图</button>
      </div>
    </div>`;
  }
  return `<div class="review-empty">
    <span class="review-empty-mark">${icon('check', 30)}</span>
    <h2>今天的到期卡片清空了。</h2>
    <p>${summary.nextDate ? `下一次排期在 ${shortDate(summary.nextDate)}，有 ${summary.nextCount} 张卡片。` : '新的排期会在你继续学习后出现。'}</p>
    <div class="review-empty-actions">
      <button type="button" class="btn primary" data-nav="practice">再做一组题 ${icon('arrowRight', 14)}</button>
      <button type="button" class="btn ghost" data-nav="map">回到学习地图</button>
    </div>
  </div>`;
}

function html(ctx) {
  const summary = reviewSummary();
  const queue = reviewQueue(30);
  const current = queue[0] || null;
  const typeCounts = summary.typeCounts;
  const quoteText = quote('practice');

  return `<div class="review-view">
    <section class="page-intro review-intro">
      <div>
        <div class="eyebrow">REVIEW · 间隔回顾</div>
        <h1>把学过的，<span class="ink-accent">重新变回你的。</span></h1>
        <p class="quote-source">「${quoteText.text}」—— ${quoteText.source}</p>
        <p>不重看，先回忆。每天只清空到期卡片；忘记不是失败，是下一次复习的坐标。</p>
      </div>
      <aside class="review-head-note">
        <span class="mini-label">TODAY</span>
        <strong>${summary.due}<em>张待回顾</em></strong>
        <span>${summary.nextDate ? `下次排期 ${shortDate(summary.nextDate)}` : '完成一次学习后自动排期'}</span>
      </aside>
    </section>

    <section class="stats-strip review-stats" aria-label="回顾数据">
      ${statCard({ iconName: 'rotate', value: `${summary.due}<small>张</small>`, label: '待回顾', hint: summary.nextDate ? `最近排期 ${shortDate(summary.nextDate)}` : '先学一节，再回来' })}
      ${statCard({ iconName: 'check', value: `${summary.todayReviews}<small>次</small>`, label: '今日已回顾', hint: summary.todayReviews ? `记忆率 ${summary.memoryRate}%` : '今天还没有展开卡片' })}
      ${statCard({ iconName: 'layers', value: `${summary.stable}<small>张</small>`, label: '稳定记忆', hint: '连续 3 级及以上的卡片' })}
      ${statCard({ iconName: 'flame', value: `${summary.streak}<small>天</small>`, label: '连续回顾', hint: summary.streak ? '保持住这个节奏' : '从今天开始' })}
    </section>

    <div class="review-layout">
      <section class="panel review-stage">
        ${sectionHead({
          eyebrow: 'RECALL · 今日队列',
          title: '一次只看一张卡',
          desc: '先回忆，再看答案。不要用「看懂了」代替「想起来了」。',
          action: `<button type="button" class="text-link" data-nav="practice">去训练场 ${icon('arrowRight', 13)}</button>`,
        })}
        ${
          current
            ? `<div class="review-stage-meta">
                <span>${icon('layers', 13)} 还剩 ${summary.due} 张</span>
                <span>今日已回顾 ${summary.todayReviews} 张</span>
              </div>
              ${cardFor(current)}`
            : emptyHtml(summary)
        }
      </section>

      <aside class="review-side">
        <section class="panel review-queue-panel">
          ${sectionHead({ eyebrow: 'QUEUE', title: '队列构成', desc: '按类型看今天要清什么。' })}
          <div class="review-type-list">
            ${['question', 'module', 'note']
              .map(
                (type) => `<div class="review-type-row">
                  <span class="review-type-icon">${icon(TYPE_META[type].icon, 16)}</span>
                  <span><strong>${TYPE_META[type].short}</strong><em>${type === 'question' ? '做错过的题，优先回顾' : type === 'module' ? '学过的节点，检查骨架' : '写下的笔记，复述要点'}</em></span>
                  <b>${typeCounts[type] || 0}</b>
                </div>`,
              )
              .join('')}
          </div>
          <div class="review-forecast-head"><span class="mini-label">NEXT 7 DAYS</span><span>到期卡片</span></div>
          ${forecastHtml()}
        </section>

        <section class="review-rule-panel">
          <span class="mini-label">HOW IT WORKS</span>
          <h3>间隔不是拖延，<br>是给遗忘留出位置。</h3>
          <div class="review-ladder">
            <div><span>忘记</span><i>明天再来</i></div>
            <div><span>模糊</span><i>间隔减半</i></div>
            <div><span>记得</span><i>升一级</i></div>
            <div><span>很熟</span><i>跳两级</i></div>
          </div>
          <p>卡片会按 1 / 2 / 4 / 8 / 16 / 32 / 60 天逐步拉开。错题、学过的节点和写过的笔记共用同一条队列。</p>
        </section>
      </aside>

      <section class="panel review-history-panel">
        ${sectionHead({
          eyebrow: 'TRACE · 记忆轨迹',
          title: '最近回顾',
          desc: '不是打卡记录，是你把哪些东西重新想起来过。',
          action: `<button type="button" class="text-link" data-nav="notes">去笔记 ${icon('arrowRight', 13)}</button>`,
        })}
        ${historyHtml()}
      </section>
    </div>
  </div>`;
}

function mount(root, ctx) {
  const answer = root.querySelector('[data-review-answer]');
  const grades = root.querySelector('[data-review-grades]');
  const reveal = root.querySelector('[data-review-reveal]');
  const key = root.querySelector('[data-review-key]')?.dataset.reviewKey || '';

  const showAnswer = () => {
    if (!answer || !grades || !reveal) return;
    answer.hidden = false;
    grades.hidden = false;
    reveal.hidden = true;
    answer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  reveal?.addEventListener('click', showAnswer);

  const rate = (result) => {
    if (!key) return;
    const outcome = gradeReview(key, result);
    if (!outcome) {
      ctx.toast('这张卡片已经不在队列里了。');
      ctx.refresh();
      return;
    }
    const dueLabel = outcome.due === todayKey() ? '今天' : shortDate(outcome.due);
    const messages = {
      again: `已排到明天。先承认忘记，再重建一次。`,
      hard: `已缩短间隔，下次 ${dueLabel}。`,
      good: `记得。下次 ${dueLabel} 再见。`,
      easy: `很熟。下次 ${dueLabel}。`,
    };
    ctx.toast(messages[result] || messages.good, result === 'again' ? '' : 'success');
    ctx.refresh();
  };

  root.querySelectorAll('[data-grade]').forEach((button) => {
    button.addEventListener('click', () => {
      root.querySelectorAll('[data-grade]').forEach((item) => {
        item.disabled = true;
      });
      rate(button.dataset.grade);
    });
  });

  root.querySelectorAll('[data-review-open-note]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate('notes', { q: button.dataset.reviewOpenNote }));
  });

  const onKey = (event) => {
    if (!root.isConnected) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target?.tagName)) return;
    if (event.key === ' ' && reveal && !reveal.hidden) {
      event.preventDefault();
      showAnswer();
      return;
    }
    if (grades && !grades.hidden && ['1', '2', '3', '4'].includes(event.key)) {
      event.preventDefault();
      const result = { 1: 'again', 2: 'hard', 3: 'good', 4: 'easy' }[event.key];
      rate(result);
    }
  };
  document.addEventListener('keydown', onKey);
  ctx.addCleanup(() => document.removeEventListener('keydown', onKey));
}

export default { html, mount };
