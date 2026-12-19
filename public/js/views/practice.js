import { QUESTIONS, QUESTION_GROUPS } from '../../data/questions.js';
import { getModule, getSubject } from '../../data/curriculum.js';
import { videosForQuestion } from '../../data/videos.js';
import { EXAM_PAPERS, buildPaperQuestions, examType, gatePaperFor, paperById } from '../../data/exams.js';
import { icon } from '../icons.js';
import { escapeAttr, escapeHtml } from '../escape.js';
import { mathHtml } from '../math.js';
import { quote } from '../../data/quotes.js';
import { masteryBar, progressRing, sectionHead } from '../components.js';
import {
  displayModule,
  masteredCount,
  pickQuiz,
  weekStats,
  wrongQuestions,
} from '../engine.js';
import { finishExam, finishQuiz, recordQuizAnswer, state } from '../store.js';

function videoLinksHtml(question, compact = false) {
  const videos = videosForQuestion(question, 2);
  if (!videos.length) return '';
  return `<div class="wrong-videos ${compact ? 'compact' : ''}">
    <span>${icon('video', 13)} 按知识点看讲解</span>
    <div>${videos
      .map(
        (video) => `<a href="${video.url}" target="_blank" rel="noopener noreferrer">
          <i class="level-badge level-${video.level}">${video.level}</i>${video.creator}
        </a>`,
      )
      .join('')}</div>
  </div>`;
}

function figureHtml(question) {
  const images = Array.isArray(question.images) ? question.images : [];
  if (!images.length) return '';
  return `<div class="question-figures">${images
    .map((src) => `<img src="${escapeAttr(src)}" alt="题目配图" loading="lazy" referrerpolicy="no-referrer" />`)
    .join('')}</div>`;
}

function overallStats() {
  const attempts = state.quiz.attempts || [];
  const correct = attempts.filter((attempt) => attempt.correct).length;
  return {
    attempts: attempts.length,
    accuracy: attempts.length ? Math.round((correct / attempts.length) * 100) : 0,
    wrong: wrongQuestions(state).length,
    week: weekStats(state),
  };
}

function resolvePaper(id) {
  return paperById(id) || (String(id || '').startsWith('gate-') ? gatePaperFor(state.profile) : null);
}

function paperCardHtml(paper) {
  const type = examType(paper.type);
  const last = (state.exams || []).filter((exam) => exam.paperId === paper.id).slice(-1)[0];
  return `<button type="button" class="paper-card" data-paper="${paper.id}">
    <div class="paper-top"><span class="paper-type">${type.short}</span><span class="paper-time">${icon('clock', 12)} ${paper.duration} 分钟</span></div>
    <strong>${paper.title}</strong>
    <p>${paper.desc}</p>
    <div class="paper-meta"><span>${paper.count} 题</span><span>及格 ${paper.pass}%</span>${last ? `<span class="${last.passed ? 'pass' : 'fail'}">上次 ${last.score}%</span>` : ''}</div>
    <span class="paper-go">开始考试 ${icon('arrowRight', 13)}</span>
  </button>`;
}

function landingHtml(ctx, selectedGroup, selectedCount, moduleId, selectedGrade = 'all') {
  const stats = overallStats();
  const wrongs = wrongQuestions(state);
  const module = moduleId ? getModule(moduleId) : null;
  const scienceSubjects = ['math', 'physics', 'chemistry', 'biology'];
  const gradeCounts = Object.fromEntries(
    ['g1', 'g2', 'g3'].map((grade) => [
      grade,
      QUESTIONS.filter((question) => question.grade === grade && scienceSubjects.includes(question.subject)).length,
    ]),
  );
  return `<div class="practice-view">
    <section class="page-intro">
      <div>
        <div class="eyebrow">PRACTICE · 训练场</div>
        <h1><span class="ink-accent">「${quote('practice').text}」</span></h1>
        <p class="quote-source">—— ${quote('practice').source}</p>
        <p>每组 5–10 题，当前题库 ${QUESTIONS.length} 道。答完立刻看解析，错题自动进入错题本；正确率不是目的，暴露问题才是。</p>
      </div>
      <div class="practice-score">
        ${progressRing(stats.accuracy, { size: 92, stroke: 6, color: 'var(--sage)' })}
        <div><strong>${stats.attempts ? `${stats.accuracy}%` : '—'}</strong><span>历史正确率 · ${stats.attempts} 次作答</span><em>已掌握 ${masteredCount(state)} 个节点</em></div>
      </div>
    </section>

    <div class="practice-layout">
      <section class="panel launch-panel">
        ${sectionHead({ eyebrow: 'NEW SET', title: module ? `专项训练 · ${displayModule(module)}` : '开始一组新的训练', desc: module ? '先做这个节点的题；不够时自动补充同科题目。' : '选择范围。智能推荐会优先抽你最薄弱的模块。' })}
        ${
          module
            ? `<div class="module-filter">${icon('target', 15)}<span>${displayModule(module)}</span><button type="button" id="clear-module" aria-label="取消专项">${icon('x', 14)}</button></div>`
            : ''
        }
        <div class="grade-filter">
          <span>年级</span>
          <button type="button" class="${selectedGrade === 'all' ? 'active' : ''}" data-grade-filter="all">全部</button>
          <button type="button" class="${selectedGrade === 'g1' ? 'active' : ''}" data-grade-filter="g1">高一 <i>理科 ${gradeCounts.g1}</i></button>
          <button type="button" class="${selectedGrade === 'g2' ? 'active' : ''}" data-grade-filter="g2">高二 <i>理科 ${gradeCounts.g2}</i></button>
          <button type="button" class="${selectedGrade === 'g3' ? 'active' : ''}" data-grade-filter="g3">高三 <i>理科 ${gradeCounts.g3}</i></button>
        </div>
        <p class="grade-note">高考真题没有官方年级标签；2015 年及以前归入高一挑战池，2016–2020 归入高二，2021 年起归入高三。这个分组只用于练习，不是官方年级认定。</p>
        <div class="group-grid">
          ${QUESTION_GROUPS.map(
            (group) => `<button type="button" class="group-card ${selectedGroup === group.id ? 'active' : ''}" data-group="${group.id}">
              <strong>${group.name}</strong><em>${group.hint}</em>
              ${selectedGroup === group.id ? `<span class="group-check">${icon('check', 13)}</span>` : ''}
            </button>`,
          ).join('')}
        </div>
        <div class="launch-controls">
          <div class="count-choice" role="group" aria-label="题目数量">
            <span>题量</span>
            ${[5, 10].map((count) => `<button type="button" class="${selectedCount === count ? 'active' : ''}" data-count="${count}">${count} 题</button>`).join('')}
          </div>
          <button type="button" class="btn primary" id="start-quiz">${icon('play', 15)} 开始训练</button>
        </div>
        <p class="launch-note">${icon('sparkles', 14)} 建议用时 ${selectedCount * 2} 分钟。不确定的题先标记，别停在一道题上超过 3 分钟。</p>
      </section>

      <aside class="panel wrong-panel">
        ${sectionHead({ eyebrow: 'ERROR LOG', title: '错题本', desc: `${stats.wrong} 道题还没过关。` })}
        ${
          wrongs.length
            ? `<div class="wrong-list">
                ${wrongs
                  .slice(0, 4)
                  .map(
                    (question) => `<button type="button" class="wrong-item" data-wrong-id="${question.id}">
                      <span class="wrong-domain">${escapeDomain(question.domain)}</span>
                      <span class="wrong-q">${mathHtml(question.q)}</span>
                      <span class="wrong-meta">${getModule(question.moduleId) ? displayModule(getModule(question.moduleId)) : question.domain}</span>
                    </button>`,
                  )
                  .join('')}
              </div>
              <button type="button" class="btn ghost wide" id="retry-wrong">${icon('rotate', 15)} 重练这 ${Math.min(wrongs.length, 5)} 道</button>`
            : `<div class="wrong-empty">${icon('check', 22)}<strong>暂时没有错题</strong><p>做完一组训练后，答错的题会自动收在这里。</p></div>`
        }
      </aside>
    </div>

    <section class="panel exam-panel">
      ${sectionHead({
        eyebrow: 'EXAM PAPERS',
        title: '试卷库 · 周考 / 月考 / 期中 / 期末',
        desc: '从题库按学期与难度组卷；考试中不显示答案，交卷后统一复盘。',
        action: state.gate?.required
          ? `<button type="button" class="btn primary" data-paper="${gatePaperFor(state.profile).id}">先完成阶段检测 ${icon('arrowRight', 13)}</button>`
          : '',
      })}
      ${state.gate?.required ? `<div class="exam-gate-note">${icon('alert', 14)} 学习进度已到检查点：通过阶段检测后才能继续新内容。</div>` : ''}
      <div class="paper-grid">${EXAM_PAPERS.map(paperCardHtml).join('')}</div>
    </section>

    <section class="panel achievement-panel">
      ${sectionHead({ eyebrow: 'THIS WEEK', title: '本周训练节奏', desc: '稳定的小步，比周末突击更有效。', action: `<button type="button" class="text-link" data-nav="dashboard">回今日 ${icon('arrowRight', 13)}</button>` })}
      <div class="achievement-grid">
        <div><span>本周作答</span><strong>${stats.week.attempts}<em>题</em></strong>${masteryBar(Math.min(100, stats.week.attempts * 4), 'var(--accent)')}</div>
        <div><span>本周正确率</span><strong>${stats.week.attempts ? stats.week.accuracy : 0}<em>%</em></strong>${masteryBar(stats.week.accuracy, 'var(--sage)')}</div>
        <div><span>学习记录</span><strong>${stats.week.activeDays}<em>/7 天</em></strong>${masteryBar((stats.week.activeDays / 7) * 100, 'var(--blue)')}</div>
      </div>
    </section>
  </div>`;
}

function escapeDomain(domain) {
  return String(domain || '综合');
}

function sessionHtml(session) {
  const question = session.questions[session.index];
  const total = session.questions.length;
  const number = session.index + 1;
  const percent = Math.round((session.index / total) * 100);
  return `<div class="quiz-session">
    <header class="quiz-head">
      <button type="button" class="text-link" id="exit-session">${icon('arrowRight', 14)} 退出本组</button>
      <div class="quiz-progress"><span style="width:${percent}%"></span></div>
      <span class="quiz-count">${number} / ${total}</span>
    </header>
    <main class="quiz-main">
      <div class="quiz-card">
        <div class="quiz-meta">
          <span class="quiz-domain">${escapeDomain(question.domain)}</span>
          <span>${getModule(question.moduleId) ? displayModule(getModule(question.moduleId)) : question.domain}</span>
          <span class="quiz-source">${question.sourceType === 'real' ? `真题${question.year ? ` · ${question.year}` : ''}` : question.sourceType === 'style2026' ? '2026 风格' : '基础'}</span>
          <span class="quiz-difficulty">${'●'.repeat(question.difficulty)}${'○'.repeat(5 - question.difficulty)}</span>
        </div>
        <h2>${mathHtml(question.q)}</h2>
        ${figureHtml(question)}
        <div class="option-list" role="radiogroup" aria-label="选项">
          ${question.options
            .map((option, index) => {
              let stateClass = '';
              if (session.submitted) {
                if (index === question.answer) stateClass = 'correct';
                else if (index === session.selected) stateClass = 'wrong';
                else stateClass = 'muted';
              } else if (index === session.selected) {
                stateClass = 'selected';
              }
              return `<button type="button" class="option ${stateClass}" data-option="${index}" ${session.submitted ? 'disabled' : ''}>
                <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                <span class="option-text">${mathHtml(option)}</span>
                ${session.submitted && index === question.answer ? `<span class="option-mark">${icon('check', 15)}</span>` : ''}
                ${session.submitted && index === session.selected && index !== question.answer ? `<span class="option-mark">${icon('x', 15)}</span>` : ''}
              </button>`;
            })
            .join('')}
        </div>
        ${
          session.submitted
            ? `<div class="explain-box ${session.answers[session.answers.length - 1]?.correct ? 'good' : 'bad'}">
                <div class="explain-head">${session.answers[session.answers.length - 1]?.correct ? `${icon('check', 16)} 答对了` : `${icon('alert', 16)} 需要修正`}<span>正确答案：${String.fromCharCode(65 + question.answer)}</span></div>
                <p>${mathHtml(question.explain)}</p>
                ${session.answers[session.answers.length - 1]?.correct ? '' : videoLinksHtml(question)}
              </div>`
            : ''
        }
        <div class="quiz-actions">
          ${
            session.submitted
              ? `<button type="button" class="btn primary" id="next-question">${session.index === total - 1 ? '查看结果' : '下一题'} ${icon('arrowRight', 15)}</button>`
              : `<button type="button" class="btn primary" id="submit-answer" ${session.selected === null ? 'disabled' : ''}>提交答案</button>
                 <span class="quiz-tip">先写依据，再选答案</span>`
          }
        </div>
      </div>
      <aside class="quiz-aside">
        <span class="mini-label">本组进度</span>
        <div class="quiz-dots">
          ${session.questions
            .map((_, index) => {
              const answer = session.answers[index];
              return `<span class="${index === session.index ? 'current' : ''} ${answer ? (answer.correct ? 'correct' : 'wrong') : ''}">${index + 1}</span>`;
            })
            .join('')}
        </div>
        <p>答错不是失败，是定位。每题只记一个错因：概念 / 方法 / 计算 / 审题。</p>
      </aside>
    </main>
  </div>`;
}

function resultHtml(session) {
  const correct = session.answers.filter((answer) => answer.correct).length;
  const percent = Math.round((correct / session.answers.length) * 100);
  const headline =
    percent >= 80 ? '这一组很稳，可以进入下一个节点。' : percent >= 60 ? '基础在，但有明显的漏洞。' : '先别急着刷更多，回到概念。';
  return `<div class="quiz-result">
    <section class="result-hero">
      ${progressRing(percent, { size: 132, stroke: 8, color: percent >= 80 ? 'var(--sage)' : percent >= 60 ? 'var(--amber)' : 'var(--accent)' })}
      <div class="result-copy">
        <span class="eyebrow">SET COMPLETE</span>
        <h1>${headline}</h1>
        <p>${correct} / ${session.answers.length} 题正确。${percent < 60 ? '把错题对应的概念重新读一遍，再做一次，不用换新题。' : '把错因写下来，明天用 10 分钟回顾。'}</p>
        <div class="result-actions">
          <button type="button" class="btn primary" id="result-again">再来一组</button>
          <button type="button" class="btn ghost" id="result-wrong" ${wrongQuestions(state).length ? '' : 'disabled'}>重练错题</button>
          <button type="button" class="btn ghost" data-nav="dashboard">回到今日</button>
        </div>
      </div>
    </section>
    <section class="panel result-review">
      ${sectionHead({ eyebrow: 'REVIEW', title: '逐题复盘', desc: '只看错题也可以；重点是下次遇到同类题时，你知道先做什么。' })}
      <div class="review-list">
        ${session.answers
          .map(
            (answer, index) => `<div class="review-item ${answer.correct ? 'correct' : 'wrong'}">
              <span class="review-index">${String(index + 1).padStart(2, '0')}</span>
              <div class="review-body">
                <div class="review-q">${mathHtml(answer.question.q)}</div>
                ${figureHtml(answer.question)}
                <div class="review-answer">你的答案：${answer.chosen === null ? '未作答' : String.fromCharCode(65 + answer.chosen)} · 正确答案：${String.fromCharCode(65 + answer.question.answer)}</div>
                <div class="review-source">${escapeHtml(answer.question.source || '')}</div>
                <p>${mathHtml(answer.question.explain)}</p>
                ${answer.correct ? '' : videoLinksHtml(answer.question, true)}
              </div>
              <span class="review-mark">${answer.correct ? icon('check', 16) : icon('x', 16)}</span>
            </div>`,
          )
          .join('')}
      </div>
    </section>
  </div>`;
}

function startSession(root, ctx, { group = 'all', count = 5, moduleId = '', grade = '' } = {}) {
  let questions = [];
  if (moduleId) {
    const module = getModule(moduleId);
    questions = QUESTIONS.filter((question) => question.moduleId === moduleId);
    const fallbackGroup = module?.track === 'code' ? 'code' : module?.subject || 'all';
    const extra = pickQuiz(state, fallbackGroup, count + 4).filter((question) => !questions.some((item) => item.id === question.id));
    questions = [...questions, ...extra];
  } else {
    questions = pickQuiz(state, group, count, grade);
  }
  const unique = [];
  for (const question of questions) {
    if (!unique.some((item) => item.id === question.id)) unique.push(question);
  }
  const session = {
    questions: unique.slice(0, count),
    index: 0,
    selected: null,
    submitted: false,
    answers: [],
    group,
    moduleId,
  };
  if (!session.questions.length) {
    ctx.toast('这个范围暂时没有题目，换一个分组试试。', 'error');
    return null;
  }
  renderSession(root, ctx, session);
  return session;
}

function renderSession(root, ctx, session) {
  root.innerHTML = sessionHtml(session);
  const question = session.questions[session.index];

  root.querySelectorAll('[data-option]').forEach((button) => {
    button.addEventListener('click', () => {
      if (session.submitted) return;
      session.selected = Number(button.dataset.option);
      root.querySelectorAll('[data-option]').forEach((item) => item.classList.toggle('selected', Number(item.dataset.option) === session.selected));
      const submit = root.querySelector('#submit-answer');
      if (submit) submit.disabled = false;
    });
  });

  root.querySelector('#submit-answer')?.addEventListener('click', () => {
    if (session.selected === null || session.submitted) return;
    const correct = session.selected === question.answer;
    session.submitted = true;
    session.answers.push({ question, chosen: session.selected, correct });
    recordQuizAnswer(question, correct, session.selected);
    renderSession(root, ctx, session);
  });

  root.querySelector('#next-question')?.addEventListener('click', () => {
    if (session.index >= session.questions.length - 1) {
      const correct = session.answers.filter((answer) => answer.correct).length;
      finishQuiz({ count: session.answers.length, correct });
      root.innerHTML = resultHtml(session);
      bindResult(root, ctx);
    } else {
      session.index += 1;
      session.selected = null;
      session.submitted = false;
      renderSession(root, ctx, session);
    }
  });

  root.querySelector('#exit-session')?.addEventListener('click', () => {
    if (session.answers.length) {
      const correct = session.answers.filter((answer) => answer.correct).length;
      finishQuiz({ count: session.answers.length, correct });
    }
    ctx.toast('已退出本组，已作答的题已记录。');
    renderLanding(root, ctx);
  });
}

function formatClock(seconds) {
  const safe = Math.max(0, Number(seconds) || 0);
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
}

function examHtml(session) {
  const paper = session.paper;
  const question = session.questions[session.index];
  const total = session.questions.length;
  const number = session.index + 1;
  const type = examType(paper.type);
  return `<div class="exam-session">
    <header class="exam-head">
      <div class="exam-title"><span class="paper-type">${type.short}</span><strong>${paper.title}</strong><em>${paper.count} 题 · 及格 ${paper.pass}%</em></div>
      <div class="exam-clock" id="exam-timer">${icon('clock', 14)} ${formatClock(session.remaining)}</div>
      <button type="button" class="text-link" id="exit-exam">退出考试</button>
    </header>
    <main class="exam-main">
      <div class="quiz-card exam-card">
        <div class="quiz-meta">
          <span class="quiz-domain">${escapeDomain(question.domain)}</span>
          <span>${getModule(question.moduleId) ? displayModule(getModule(question.moduleId)) : question.domain}</span>
          <span class="quiz-source">${question.sourceType === 'real' ? `真题${question.year ? ` · ${question.year}` : ''}` : question.sourceType === 'style2026' ? '2026 风格' : '基础'}</span>
          <span class="quiz-difficulty">${'●'.repeat(question.difficulty)}${'○'.repeat(5 - question.difficulty)}</span>
        </div>
        <div class="exam-progress"><span style="width:${Math.round(((session.index) / total) * 100)}%"></span></div>
        <h2>${mathHtml(question.q)}</h2>
        ${figureHtml(question)}
        <div class="option-list" role="radiogroup" aria-label="选项">
          ${question.options
            .map(
              (option, index) => `<button type="button" class="option ${session.selected === index ? 'selected' : ''}" data-exam-option="${index}">
                <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                <span class="option-text">${mathHtml(option)}</span>
              </button>`,
            )
            .join('')}
        </div>
        <div class="quiz-actions">
          <button type="button" class="btn primary" id="exam-next" ${session.selected === null ? 'disabled' : ''}>
            ${session.index === total - 1 ? '交卷' : '下一题'} ${icon('arrowRight', 15)}
          </button>
          <span class="quiz-tip">${number} / ${total} · 考试中不显示实时答案</span>
        </div>
      </div>
      <aside class="quiz-aside exam-aside">
        <span class="mini-label">答题卡</span>
        <div class="quiz-dots">
          ${session.questions
            .map((_, index) => `<span class="${index === session.index ? 'current' : ''} ${session.answers[index] ? 'answered' : ''}">${index + 1}</span>`)
            .join('')}
        </div>
        <p>先做会做的，卡住超过 3 分钟就跳过；交卷后统一看解析。</p>
      </aside>
    </main>
  </div>`;
}

function startExam(root, ctx, paper) {
  if (!paper) return;
  const questions = buildPaperQuestions(paper);
  if (!questions.length) {
    ctx.toast('这张卷子暂时没有可用题目。', 'error');
    return;
  }
  const session = {
    paper,
    questions,
    index: 0,
    selected: null,
    answers: [],
    remaining: Math.max(60, Number(paper.duration) * 60 || 1800),
    timerId: null,
    finished: false,
    score: 0,
    correct: 0,
  };
  session.timerId = setInterval(() => {
    session.remaining -= 1;
    const timer = root.querySelector('#exam-timer');
    if (timer) timer.innerHTML = `${icon('clock', 14)} ${formatClock(session.remaining)}`;
    if (session.remaining <= 0) {
      clearInterval(session.timerId);
      gradeExam(root, ctx, session);
    }
  }, 1000);
  ctx.addCleanup?.(() => clearInterval(session.timerId));
  renderExam(root, ctx, session);
}

function renderExam(root, ctx, session) {
  root.innerHTML = examHtml(session);
  const question = session.questions[session.index];
  root.querySelectorAll('[data-exam-option]').forEach((button) => {
    button.addEventListener('click', () => {
      session.selected = Number(button.dataset.examOption);
      root.querySelectorAll('[data-exam-option]').forEach((item) => item.classList.toggle('selected', Number(item.dataset.examOption) === session.selected));
      const next = root.querySelector('#exam-next');
      if (next) next.disabled = false;
    });
  });

  root.querySelector('#exam-next')?.addEventListener('click', () => {
    if (session.selected === null) return;
    session.answers[session.index] = {
      question,
      chosen: session.selected,
      correct: session.selected === question.answer,
    };
    if (session.index >= session.questions.length - 1) {
      gradeExam(root, ctx, session);
      return;
    }
    session.index += 1;
    session.selected = null;
    renderExam(root, ctx, session);
  });

  root.querySelector('#exit-exam')?.addEventListener('click', () => {
    clearInterval(session.timerId);
    ctx.toast('已退出考试，本次没有记录成绩。');
    renderLanding(root, ctx);
  });
}

function gradeExam(root, ctx, session) {
  if (session.finished) return;
  session.finished = true;
  clearInterval(session.timerId);
  const answers = session.questions.map((question, index) => {
    const answer = session.answers[index];
    return answer || { question, chosen: null, correct: false };
  });
  answers.forEach((answer) => recordQuizAnswer(answer.question, answer.correct, answer.chosen));
  const correct = answers.filter((answer) => answer.correct).length;
  const score = Math.round((correct / Math.max(answers.length, 1)) * 100);
  session.answers = answers;
  session.correct = correct;
  session.score = score;
  const result = finishExam({
    paper: session.paper,
    score,
    correct,
    total: answers.length,
  });
  root.innerHTML = examResultHtml(session, result);
  bindExamResult(root, ctx, session);
}

function examResultHtml(session, result) {
  const paper = session.paper;
  const passed = result.passed;
  const review = session.answers;
  return `<div class="quiz-result exam-result">
    <section class="result-hero">
      ${progressRing(session.score, { size: 132, stroke: 8, color: passed ? 'var(--sage)' : 'var(--danger)' })}
      <div class="result-copy">
        <span class="eyebrow">${paper.gate ? 'CHECKPOINT' : 'EXAM COMPLETE'} · ${paper.title}</span>
        <h1>${passed ? (paper.gate ? '阶段检测通过，已解锁新内容。' : '达到及格线，继续推进。') : '还没到及格线，先回炉。'}</h1>
        <p>${session.correct} / ${session.answers.length} 题正确，得分 ${session.score}%。${paper.gate && !passed ? `需要达到 ${paper.pass}% 才能继续新内容，建议先复盘错题再重考。` : '把错题按概念 / 方法 / 计算 / 审题归类，再做下一张。'}</p>
        <div class="result-actions">
          <button type="button" class="btn primary" id="exam-retry">${passed ? '再考一次' : '重新考试'}</button>
          <button type="button" class="btn ghost" id="exam-back">回训练场</button>
          <button type="button" class="btn ghost" data-nav="dashboard">回到今日</button>
        </div>
      </div>
    </section>
    <section class="panel result-review">
      ${sectionHead({ eyebrow: 'REVIEW', title: '整卷复盘', desc: '先看错题，再看蒙对的题；不要只改答案。' })}
      <div class="review-list">
        ${review
          .map(
            (answer, index) => `<div class="review-item ${answer.correct ? 'correct' : 'wrong'}">
              <span class="review-index">${String(index + 1).padStart(2, '0')}</span>
              <div class="review-body">
                <div class="review-q">${mathHtml(answer.question.q)}</div>
                ${figureHtml(answer.question)}
                <div class="review-answer">你的答案：${answer.chosen === null ? '未作答' : String.fromCharCode(65 + answer.chosen)} · 正确答案：${String.fromCharCode(65 + answer.question.answer)}</div>
                <div class="review-source">${escapeHtml(answer.question.source || '')}</div>
                <p>${mathHtml(answer.question.explain)}</p>
                ${answer.correct ? '' : videoLinksHtml(answer.question, true)}
              </div>
              <span class="review-mark">${answer.correct ? icon('check', 16) : icon('x', 16)}</span>
            </div>`,
          )
          .join('')}
      </div>
    </section>
  </div>`;
}

function bindExamResult(root, ctx, session) {
  root.querySelector('#exam-retry')?.addEventListener('click', () => startExam(root, ctx, session.paper));
  root.querySelector('#exam-back')?.addEventListener('click', () => renderLanding(root, ctx));
}

function bindResult(root, ctx) {
  root.querySelector('#result-again')?.addEventListener('click', () => renderLanding(root, ctx));
  root.querySelector('#result-wrong')?.addEventListener('click', () => {
    const wrong = wrongQuestions(state).slice(0, 5);
    if (!wrong.length) return;
    const session = {
      questions: wrong,
      index: 0,
      selected: null,
      submitted: false,
      answers: [],
      group: 'wrong',
      moduleId: '',
    };
    renderSession(root, ctx, session);
  });
}

function renderLanding(root, ctx, options = {}) {
  const selectedGroup = options.group || 'all';
  const selectedCount = options.count || 5;
  const moduleId = options.moduleId || '';
  const selectedGrade = options.grade || 'all';
  const stats = overallStats();
  root.innerHTML = landingHtml(ctx, selectedGroup, selectedCount, moduleId, selectedGrade);
  const startBtn = root.querySelector('#start-quiz');
  const updateStart = () => {
    if (startBtn) startBtn.innerHTML = `${icon('play', 15)} 开始 ${selectedCountValue} 题${selectedGradeValue === 'all' ? '' : ` · ${selectedGradeValue === 'g1' ? '高一' : selectedGradeValue === 'g2' ? '高二' : '高三'}`}`;
  };

  root.querySelectorAll('[data-group]').forEach((button) => {
    button.addEventListener('click', () => {
      root.querySelectorAll('[data-group]').forEach((item) => item.classList.toggle('active', item === button));
      selectedGroupValue = button.dataset.group;
    });
  });
  root.querySelectorAll('[data-count]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedCountValue = Number(button.dataset.count) || 5;
      root.querySelectorAll('[data-count]').forEach((item) => item.classList.toggle('active', item === button));
      updateStart();
    });
  });
  let selectedGroupValue = selectedGroup;
  let selectedCountValue = selectedCount;
  let selectedGradeValue = selectedGrade;
  root.querySelectorAll('[data-grade-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedGradeValue = button.dataset.gradeFilter;
      root.querySelectorAll('[data-grade-filter]').forEach((item) => item.classList.toggle('active', item === button));
      updateStart();
    });
  });

  startBtn?.addEventListener('click', () => {
    startSession(root, ctx, { group: selectedGroupValue, count: selectedCountValue, moduleId, grade: selectedGradeValue });
  });
  root.querySelectorAll('[data-paper]').forEach((button) => {
    button.addEventListener('click', () => {
      const paper = resolvePaper(button.dataset.paper);
      if (paper) startExam(root, ctx, paper);
    });
  });
  root.querySelector('#retry-wrong')?.addEventListener('click', () => {
    const wrong = wrongQuestions(state).slice(0, 5);
    if (!wrong.length) return;
    const session = {
      questions: wrong,
      index: 0,
      selected: null,
      submitted: false,
      answers: [],
      group: 'wrong',
      moduleId: '',
    };
    renderSession(root, ctx, session);
  });
  root.querySelector('#clear-module')?.addEventListener('click', () => {
    ctx.navigate('practice');
  });
  updateStart();
}

function html(ctx) {
  return landingHtml(ctx, 'all', 5, ctx.route?.params?.module || '', ctx.route?.params?.grade || 'all');
}

function mount(root, ctx) {
  const moduleId = ctx.route?.params?.module || '';
  const paperId = ctx.route?.params?.paper || '';
  const grade = ctx.route?.params?.grade || 'all';
  renderLanding(root, ctx, { moduleId, grade });
  if (paperId) {
    setTimeout(() => {
      const paper = resolvePaper(paperId);
      if (paper) startExam(root, ctx, paper);
    }, 180);
  } else if (moduleId) {
    setTimeout(() => startSession(root, ctx, { moduleId, count: 5 }), 220);
  }
}

export default { html, mount };
