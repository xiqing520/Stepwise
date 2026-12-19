import { CODE_STAGES, getModule, getSubject, getTerm } from '../../data/curriculum.js';
import { icon } from '../icons.js';
import { masteryBar, progressRing, sectionHead, statCard, timeAgo } from '../components.js';
import {
  currentModule,
  currentTerm,
  currentTermId,
  daysUntil,
  displayModule,
  formatDate,
  formatMinutes,
  masteredCount,
  masteryOf,
  planProgress,
  recommendModules,
  subjectStats,
  codeStats,
  todayKey,
  weekStats,
  weekdayName,
} from '../engine.js';
import { completeTask, currentStreak, logFocus, regeneratePlan, reviewSummary, state, todayPlan } from '../store.js';
import { ELITE_TOPICS, tierOf } from '../../data/elite.js';
import { gatePaperFor } from '../../data/exams.js';
import { learningBrief } from '../../data/guides.js';
import { quote } from '../../data/quotes.js';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 6) return '夜深了';
  if (hour < 11) return '早上好';
  if (hour < 14) return '中午好';
  if (hour < 18) return '下午好';
  return '晚上好';
}

function stageLabel(module) {
  if (!module) return '待定';
  if (module.track === 'code') {
    const stage = CODE_STAGES.find((item) => item.id === module.stage);
    return `${module.stage} · ${stage?.name || '编程'}`;
  }
  return `${getSubject(module.subject)?.name || ''} · ${getTerm(module.term)?.short || ''}`;
}

function taskIcon(type) {
  return type === 'learn' ? 'book' : type === 'practice' ? 'practice' : type === 'elite' ? 'target' : type === 'exam' ? 'alert' : 'rotate';
}

function taskLabel(type) {
  return type === 'learn' ? '精学' : type === 'practice' ? '练习' : type === 'elite' ? '冲顶' : type === 'exam' ? '检测' : '回顾';
}

function activityItems() {
  const sessions = (state.sessions || [])
    .slice(-6)
    .reverse()
    .map((session) => ({
      key: `${session.id}-s`,
      icon: session.kind === 'quiz' ? 'practice' : session.kind === 'focus' ? 'clock' : 'check',
      title:
        session.kind === 'quiz'
          ? '完成一组训练'
          : session.moduleId
            ? `${session.kind === 'review' ? '回顾' : session.kind === 'focus' ? '专注' : '学习'} · ${displayModule(getModule(session.moduleId))}`
            : '学习记录',
      meta: `${session.date === todayKey() ? '今天' : session.date.slice(5)} · ${session.minutes} 分钟`,
    }));
  const notes = (state.notes || []).slice(0, 2).map((note) => ({
    key: `${note.id}-n`,
    icon: 'note',
    title: `记下一条笔记：${note.title}`,
    meta: timeAgo(note.createdAt),
  }));
  return [...sessions, ...notes].slice(0, 5);
}

function html(ctx) {
  todayPlan();
  const profile = state.profile;
  const term = currentTermId(state);
  const plan = state.plan;
  const done = plan.tasks.filter((task) => task.done).length;
  const module = currentModule(state);
  const mastery = module ? masteryOf(state, module.id) : 0;
  const subject = module?.track === 'highschool' ? getSubject(module.subject) : null;
  const recommendations = recommendModules(state, 3);
  const stats = weekStats(state);
  const streak = currentStreak();
  const subjects = subjectStats(state)
    .filter((item) => profile.subjects.includes(item.subject.id))
    .sort((a, b) => b.average - a.average);
  const code = codeStats(state);
  const goalDays = daysUntil(profile.examDate);
  const reviewDue = reviewSummary().due;
  const activities = activityItems();
  const totalTasks = plan.tasks.length || 1;
  const tier = tierOf(state);
  const eliteTask = plan.tasks.find((task) => task.type === 'elite');
  const eliteTopicCount = ELITE_TOPICS.filter((topic) => profile.subjects.includes(topic.subject)).length;
  const gatePaper = state.gate?.required ? gatePaperFor(profile) : null;
  const direction = module ? learningBrief(module) : null;

  return `<div class="dashboard">
    <section class="page-intro">
      <div>
        <div class="eyebrow">${formatDate()} · ${weekdayName()} · ${currentTerm(state).short}</div>
        <h1>${greeting()}${profile.name ? `，${profile.name}` : ''}。<span class="ink-accent">「${quote('dashboard').text}」</span></h1>
        <p class="quote-source">—— ${quote('dashboard').source}</p>
        <p>${profile.focus === 'code' ? '编程 × Agent 主线' : profile.focus === 'highschool' ? '高中九科主线' : '双线并行'} · 目标 ${tier.name}（参考 ${tier.score}+） · 每天 ${profile.dailyMinutes} 分钟。</p>
      </div>
      <aside class="goal-strip">
        ${
          goalDays !== null
            ? `<span class="mini-label">距离目标日</span><strong>${Math.max(goalDays, 0)}<em>天</em></strong><span>${profile.examDate}</span>`
            : `<span class="mini-label">给学习一个截止日</span><strong class="goal-empty">定一个<br>目标日</strong><button type="button" class="text-link" data-nav="settings">去设置 ${icon('arrowRight', 13)}</button>`
        }
      </aside>
    </section>

    <section class="stats-strip" aria-label="本周学习数据">
      ${statCard({ iconName: 'flame', value: `${streak}<small>天</small>`, label: '连续学习', hint: streak ? '保持住节奏' : '今天开始' })}
      ${statCard({ iconName: 'clock', value: formatMinutes(stats.minutes), label: '本周投入', hint: `${stats.activeDays}/7 天有记录` })}
      ${statCard({ iconName: 'layers', value: `${masteredCount(state)}<small>个</small>`, label: '已掌握节点', hint: `已记录 ${state.progress ? Object.keys(state.progress).length : 0} 个学习节点` })}
      ${statCard({ iconName: 'target', value: stats.attempts ? `${stats.accuracy}<small>%</small>` : '—', label: '本周正确率', hint: stats.attempts ? `${stats.attempts} 次作答` : '还没有作答' })}
    </section>

    <section class="elite-strip" style="--tier-color:${tier.id === 'zju' ? 'var(--accent-deep)' : tier.id === 'top985' ? 'var(--accent)' : tier.id === '985' ? 'var(--amber)' : 'var(--sage)'}">
      <div class="elite-mark">${tier.short}</div>
      <div class="elite-copy">
        <span class="mini-label">TARGET INTENSITY · 冲顶模式</span>
        <h3>目标 ${tier.name}，参考 ${tier.score}+</h3>
        <p>${tier.desc} 建议每周 ${tier.weeklyHours} 小时；当前每天 ${profile.dailyMinutes} 分钟。</p>
      </div>
      <div class="elite-metrics">
        <div><span>进阶专题</span><strong>${eliteTopicCount}</strong></div>
        <div><span>今日冲顶</span><strong>${eliteTask ? (eliteTask.done ? '已完成' : `${eliteTask.minutes} 分钟`) : '待安排'}</strong></div>
        <div><span>目标分</span><strong>${tier.score}</strong></div>
      </div>
      <button type="button" class="text-link" data-nav="settings">调整目标 ${icon('arrowRight', 13)}</button>
    </section>

    ${
      gatePaper
        ? `<section class="gate-banner">
            <div class="gate-mark">${icon('target', 20)}</div>
            <div class="gate-copy">
              <span class="mini-label">CHECKPOINT · 先测后学</span>
              <h3>学习进度已到检查点：先完成阶段检测</h3>
              <p>${gatePaper.count} 题 · ${gatePaper.duration} 分钟 · ${gatePaper.pass} 分及格。通过后继续新内容；未通过可重考。</p>
            </div>
            <button type="button" class="btn primary" data-start-gate="${gatePaper.id}">开始阶段检测 ${icon('arrowRight', 14)}</button>
          </section>`
        : ''
    }

    <div class="hero-grid">
      <article class="quest-card" style="--quest-color:${subject?.color || 'var(--accent)'}">
        <span class="quest-watermark">${module?.stage && module.track === 'code' ? module.stage : '今'}</span>
        <div class="quest-meta">
          <span class="stage-tag">${stageLabel(module)}</span>
          <span class="quest-time">${icon('clock', 14)} 建议 ${profile.dailyMinutes >= 60 ? 25 : 15} 分钟</span>
        </div>
        <h2>${module?.title || '选择你的第一个节点'}</h2>
        <p>${module?.description || '去学习地图选一个模块，拾阶会为你排好今天的任务。'}</p>
        <div class="quest-tags">${(module?.concepts || []).slice(0, 3).map((concept) => `<span>${concept}</span>`).join('')}</div>
        <div class="quest-steps">
          ${(module?.steps || [])
            .slice(0, 3)
            .map(
              (step, index) => `<div class="quest-step"><span>${String(index + 1).padStart(2, '0')}</span><div><strong>${step.title}</strong><em>${step.type} · ${step.minutes} 分钟</em></div></div>`,
            )
            .join('')}
        </div>
        <button type="button" class="quest-guide-link" data-guide="${module?.id || ''}">${icon('compass', 14)} 不知道怎么学？先看这一节的学习导航 ${icon('arrowRight', 13)}</button>
        <div class="quest-foot">
          <div class="quest-progress">
            <div><span>节点掌握度</span><strong>${mastery}%</strong></div>
            ${masteryBar(mastery, subject?.color || 'var(--accent)')}
          </div>
          ${
            gatePaper
              ? `<button type="button" class="btn light" data-start-gate="${gatePaper.id}">先完成阶段检测 ${icon('arrowRight', 16)}</button>`
              : `<button type="button" class="btn light" data-module="${module?.id || ''}">继续这一节 ${icon('arrowRight', 16)}</button>`
          }
        </div>
      </article>

      <aside class="focus-card">
        <div class="card-head">
          <div><span class="mini-label">专注计时</span><h3>「${quote('timer').text}」</h3><cite class="quote-source">—— ${quote('timer').source}</cite></div>
          <button type="button" class="icon-btn subtle" data-timer-reset aria-label="重置计时">${icon('refresh', 16)}</button>
        </div>
        <div class="timer-dial" id="timer-dial">
          <svg viewBox="0 0 128 128" aria-hidden="true">
            <circle class="timer-track" cx="64" cy="64" r="56" fill="none" stroke-width="5"/>
            <circle class="timer-arc" id="timer-arc" cx="64" cy="64" r="56" fill="none" stroke-width="5" stroke-linecap="round" stroke-dasharray="351.86" stroke-dashoffset="0"/>
          </svg>
          <div class="timer-center"><strong id="timer-value">25:00</strong><span id="timer-state">准备开始</span></div>
        </div>
        <div class="timer-presets" role="group" aria-label="计时长度">
          <button type="button" class="timer-preset" data-timer-minutes="15">15</button>
          <button type="button" class="timer-preset active" data-timer-minutes="25">25</button>
          <button type="button" class="timer-preset" data-timer-minutes="45">45</button>
          <span>分钟</span>
        </div>
        <button type="button" class="btn primary wide" id="timer-toggle">${icon('play', 15)} 开始专注</button>
        <p class="timer-caption">${done}/${plan.tasks.length} 件事已完成${done === plan.tasks.length ? ' · 今天收工' : ' · 完成后记得回来打卡'}</p>
      </aside>
    </div>

    <section class="direction-strip">
      <div class="direction-item">
        <span>学什么</span>
        <strong>${module?.concepts?.slice(0, 2).join(' / ') || '先选一个节点'}</strong>
        <p>${module?.title || '从学习地图开始'}</p>
      </div>
      <div class="direction-item">
        <span>怎么学</span>
        <strong>定向 → 精学 → 回忆 → 练习</strong>
        <p>先 25 分钟，再决定要不要加时</p>
      </div>
      <div class="direction-item">
        <span>去哪学</span>
        <strong>${direction?.where.textbook || '教材 + 官方平台'}</strong>
        <p>教材优先，视频只解决卡点</p>
      </div>
      <div class="direction-actions">
        <button type="button" class="btn ghost" data-guide="${module?.id || ''}">完整学习导航 ${icon('arrowRight', 13)}</button>
        <button type="button" class="btn ghost" data-cycle>7 天路线 ${icon('calendar', 13)}</button>
        <button type="button" class="btn ghost" data-nav="review">复习回顾${reviewDue ? ` · ${reviewDue}` : ''} ${icon('refresh', 13)}</button>
      </div>
    </section>

    <div class="dashboard-lower">
      <section class="panel plan-panel">
        ${sectionHead({
          eyebrow: 'TODAY',
          title: '今日任务',
          desc: `「${quote('plan').text}」—— ${quote('plan').source}`,
          action: `<button type="button" class="text-link" id="plan-refresh">${icon('refresh', 14)} 换一组</button>`,
        })}
        <div class="plan-progress-row">
          <span>${done} / ${plan.tasks.length} 完成</span>
          <div class="plan-track"><span style="width:${Math.round((done / totalTasks) * 100)}%"></span></div>
          <em>${Math.round((done / totalTasks) * 100)}%</em>
        </div>
        <div class="task-list">
          ${plan.tasks
            .map(
              (task) => `<div class="task ${task.done ? 'done' : ''}">
                <button type="button" class="task-check" data-task="${task.id}" aria-label="${task.done ? '取消完成' : '标记完成'}">${task.done ? icon('check', 15) : ''}</button>
                <span class="task-icon">${icon(taskIcon(task.type), 17)}</span>
                <span class="task-body">
                  <span class="task-title">${task.title}</span>
                  <span class="task-detail">${task.detail}</span>
                </span>
                <span class="task-time">${task.minutes}′</span>
                <span class="task-type">${taskLabel(task.type)}</span>
              </div>`,
            )
            .join('')}
        </div>
        ${
          done === plan.tasks.length && plan.tasks.length
            ? `<div class="plan-complete">${icon('check', 18)}<div><strong>今天的任务全部完成了。</strong><span>可以合上电脑，也可以再做 10 分钟回顾。别把「还能学」变成负担。</span></div></div>`
            : `<div class="plan-note">${icon('sparkles', 15)} 卡住超过 8 分钟就标记，先往前走。回来再解决它。</div>`
        }
      </section>

      <section class="panel next-panel">
        ${sectionHead({
          eyebrow: 'NEXT',
          title: '接下来学什么',
          desc: '按前置关系与掌握度排序，不跳级。',
          action: `<button type="button" class="text-link" data-nav="map">完整地图 ${icon('arrowRight', 13)}</button>`,
        })}
        <div class="next-list">
          ${recommendations
            .map(
              (item) => `<button type="button" class="next-item" data-module="${item.module.id}" style="--item-color:${item.module.track === 'highschool' ? getSubject(item.module.subject)?.color : 'var(--accent)'}">
                <span class="next-ring">${progressRing(item.progress, { size: 42, stroke: 4, color: item.module.track === 'highschool' ? getSubject(item.module.subject)?.color : 'var(--accent)' })}</span>
                <span class="next-body"><strong>${displayModule(item.module)}</strong><em>${item.reason}</em></span>
                ${icon('chevronRight', 15)}
              </button>`,
            )
            .join('')}
        </div>
      </section>
    </div>

    <div class="dashboard-lower">
      <section class="panel heat-panel">
        ${sectionHead({
          eyebrow: 'BALANCE',
          title: '学科温度',
          desc: '不是分数，是你最近投入与掌握的程度。',
          action: `<button type="button" class="text-link" data-nav="map">调整路线 ${icon('arrowRight', 13)}</button>`,
        })}
        <div class="heat-list">
          <button type="button" class="heat-row" data-track="code">
            <span class="heat-name">${icon('code', 15)} 编程 × Agent</span>
            <span class="heat-bar">${masteryBar(code.average, 'var(--accent)')}</span>
            <strong>${code.average}%</strong>
          </button>
          ${subjects
            .map(
              (item) => `<button type="button" class="heat-row" data-subject-link="${item.subject.id}">
                <span class="heat-name"><i class="subject-dot" style="background:${item.subject.color}"></i>${item.subject.name}</span>
                <span class="heat-bar">${masteryBar(item.average, item.subject.color)}</span>
                <strong>${item.average}%</strong>
              </button>`,
            )
            .join('')}
        </div>
      </section>

      <section class="panel activity-panel">
        ${sectionHead({
          eyebrow: 'TRACE',
          title: '最近足迹',
          desc: '每一次完成都算数。',
          action: `<button type="button" class="text-link" data-nav="practice">去训练 ${icon('arrowRight', 13)}</button>`,
        })}
        ${
          activities.length
            ? `<div class="activity-list">${activities
                .map(
                  (item) => `<div class="activity-item"><span class="activity-icon">${icon(item.icon, 15)}</span><span><strong>${item.title}</strong><em>${item.meta}</em></span></div>`,
                )
                .join('')}</div>`
            : `<div class="activity-empty">
                <span class="empty-quote">“</span>
                <p>今天还没有记录。完成第一件事后，这里会留下你的足迹。</p>
                <span class="empty-sign">${quote('brand').text}——${quote('brand').source}</span>
              </div>`
        }
      </section>
    </div>
  </div>`;
}

function mount(root, ctx) {
  const current = currentModule(state);
  root.querySelectorAll('[data-subject-link]').forEach((button) => {
    button.addEventListener('click', () => {
      ctx.navigate('map', { track: 'highschool', subject: button.dataset.subjectLink });
    });
  });
  root.querySelectorAll('.heat-row[data-track="code"]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate('map', { track: 'code' }));
  });

  root.querySelectorAll('[data-start-gate]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate('practice', { paper: button.dataset.startGate }));
  });
  root.querySelectorAll('[data-guide]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate('guide', { module: button.dataset.guide }));
  });
  root.querySelectorAll('[data-cycle]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate('cycle'));
  });

  root.querySelectorAll('[data-task]').forEach((button) => {
    button.addEventListener('click', () => {
      const task = todayPlan().tasks.find((item) => item.id === button.dataset.task);
      if (button.closest('.task')?.classList.contains('done')) {
        ctx.toast('这件事已经完成了。想再练，可以去训练场。');
        return;
      }
      if (task?.type === 'exam') {
        ctx.navigate('practice', { paper: task.paperId });
        return;
      }
      const result = completeTask(button.dataset.task);
      if (result.blocked) {
        ctx.toast('进度检查点未通过：先完成阶段检测，再继续新内容。');
        if (result.gatePaperId) ctx.navigate('practice', { paper: result.gatePaperId });
        return;
      }
      if (!result.changed) return;
      if (result.gateTriggered) {
        ctx.toast('已到进度检查点。先完成阶段检测，再继续新内容。');
      } else if (result.allDone) {
        ctx.toast('今天的任务全部完成。可以收工了。', 'success');
      } else {
        ctx.toast('记录完成，掌握度 +' + (result.task.type === 'review' ? 4 : result.task.type === 'elite' ? 5 : 7), 'success');
      }
      ctx.refresh();
    });
  });

  root.querySelector('#plan-refresh')?.addEventListener('click', () => {
    regeneratePlan();
    ctx.toast('已按当前进度重新排了三条任务。');
    ctx.refresh();
  });

  // Focus timer -------------------------------------------------------------
  let minutes = 25;
  let remaining = minutes * 60;
  let timer = null;
  let running = false;
  const valueEl = root.querySelector('#timer-value');
  const stateEl = root.querySelector('#timer-state');
  const arcEl = root.querySelector('#timer-arc');
  const toggle = root.querySelector('#timer-toggle');
  const dial = root.querySelector('#timer-dial');
  const circumference = 351.86;

  const paint = () => {
    if (!valueEl) return;
    const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
    const ss = String(remaining % 60).padStart(2, '0');
    valueEl.textContent = `${mm}:${ss}`;
    const ratio = remaining / (minutes * 60);
    if (arcEl) arcEl.style.strokeDashoffset = String(circumference * (1 - ratio));
    if (dial) dial.style.setProperty('--timer-ratio', ratio.toFixed(3));
    if (stateEl) stateEl.textContent = running ? '专注中' : remaining === minutes * 60 ? '准备开始' : '已暂停';
  };
  const stop = () => {
    if (timer) clearInterval(timer);
    timer = null;
    running = false;
    if (toggle) toggle.innerHTML = `${icon('play', 15)} ${remaining === minutes * 60 ? '开始专注' : '继续专注'}`;
    paint();
  };
  const reset = () => {
    remaining = minutes * 60;
    stop();
    paint();
  };
  const finish = () => {
    if (timer) clearInterval(timer);
    timer = null;
    running = false;
    logFocus(minutes, current?.id);
    ctx.toast(`完成 ${minutes} 分钟专注，已记入今天。`, 'success');
    ctx.refresh();
  };

  toggle?.addEventListener('click', () => {
    if (running) {
      stop();
      return;
    }
    running = true;
    toggle.innerHTML = `${icon('pause', 15)} 暂停`;
    if (stateEl) stateEl.textContent = '专注中';
    timer = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        remaining = 0;
        paint();
        finish();
        return;
      }
      paint();
    }, 1000);
    paint();
  });
  root.querySelector('[data-timer-reset]')?.addEventListener('click', reset);
  root.querySelectorAll('[data-timer-minutes]').forEach((button) => {
    button.addEventListener('click', () => {
      if (running) {
        ctx.toast('先暂停当前计时，再切换时长。');
        return;
      }
      minutes = Number(button.dataset.timerMinutes) || 25;
      root.querySelectorAll('[data-timer-minutes]').forEach((item) => item.classList.toggle('active', item === button));
      reset();
    });
  });
  paint();
  ctx.addCleanup(() => {
    if (timer) clearInterval(timer);
  });
}

export default { html, mount };
