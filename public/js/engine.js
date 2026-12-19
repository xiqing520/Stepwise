import {
  CODE_MODULES,
  HIGH_SCHOOL_MODULES,
  MODULES,
  SUBJECTS,
  TERMS,
  getModule,
  getSubject,
  getTerm,
  modulesFor,
} from '../data/curriculum.js';
import { QUESTIONS } from '../data/questions.js';
import { eliteTopicForModule, isEliteTier, tierOf } from '../data/elite.js';

export const TARGET = 70;
export const UNLOCK = 50;

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDate(dateKey, offset) {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setDate(date.getDate() + offset);
  return todayKey(date);
}

export function formatDate(date = new Date()) {
  return `${date.getMonth() + 1} 月 ${date.getDate()} 日`;
}

export function weekdayName(date = new Date()) {
  return ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][date.getDay()];
}

export function currentTermId(state) {
  const grade = ['g1', 'g2', 'g3'].includes(state.profile.grade) ? state.profile.grade : 'g1';
  const term = state.profile.term === 'b' ? 'b' : 'a';
  return `${grade}${term}`;
}

export function currentTerm(state) {
  return getTerm(currentTermId(state)) || TERMS[0];
}

export function gradeLabel(state) {
  return currentTerm(state).short;
}

export function masteryOf(state, moduleId) {
  return clamp(Number(state.progress?.[moduleId]?.mastery) || 0, 0, 100);
}

export function displayModule(module) {
  if (!module) return '未选择';
  if (module.track === 'code') return module.title;
  return `${getSubject(module.subject)?.name || ''} · ${module.title}`;
}

export function isUnlocked(state, module) {
  if (!module) return false;
  if (module.track !== 'code') return true;
  return (module.prereq || []).every((id) => masteryOf(state, id) >= UNLOCK);
}

export function nextCodeModule(state) {
  const unlocked = CODE_MODULES.filter((module) => isUnlocked(state, module));
  const active = unlocked.find((module) => masteryOf(state, module.id) < TARGET);
  if (active) return active;
  return unlocked[unlocked.length - 1] || CODE_MODULES[0];
}

export function highSchoolCandidates(state) {
  const term = currentTermId(state);
  const selected = Array.isArray(state.profile.subjects) && state.profile.subjects.length
    ? state.profile.subjects
    : SUBJECTS.map((subject) => subject.id);
  const dayIndex = Math.floor(new Date(`${todayKey()}T12:00:00`).getTime() / 86400000);
  const list = selected.flatMap((subjectId) =>
    modulesFor(subjectId, term).map((module, index) => ({
      module,
      subjectId,
      index,
      mastery: masteryOf(state, module.id),
      last: state.progress?.[module.id]?.lastStudied || '',
    })),
  );
  return list.sort((a, b) => {
    if (a.mastery !== b.mastery) return a.mastery - b.mastery;
    if (a.last !== b.last) return (a.last || '').localeCompare(b.last || '');
    const ar = (a.index + dayIndex) % Math.max(list.length, 1);
    const br = (b.index + dayIndex) % Math.max(list.length, 1);
    return ar - br;
  });
}

export function nextHighSchoolModule(state) {
  return highSchoolCandidates(state)[0]?.module || HIGH_SCHOOL_MODULES[0];
}

export function trackCompletion(state, track) {
  const modules = track === 'code' ? CODE_MODULES : HIGH_SCHOOL_MODULES.filter((m) => {
    const selected = state.profile.subjects?.length ? state.profile.subjects : SUBJECTS.map((s) => s.id);
    return selected.includes(m.subject) && m.term === currentTermId(state);
  });
  if (!modules.length) return 0;
  const total = modules.reduce((sum, module) => sum + Math.min(masteryOf(state, module.id), TARGET), 0);
  return total / (modules.length * TARGET);
}

export function computeActiveTrack(state) {
  if (state.profile.focus === 'code') return 'code';
  if (state.profile.focus === 'highschool') return 'highschool';
  const code = trackCompletion(state, 'code');
  const hs = trackCompletion(state, 'highschool');
  if (Math.abs(code - hs) < 0.02) {
    const day = new Date(`${todayKey()}T12:00:00`).getDay();
    return day % 2 === 0 ? 'code' : 'highschool';
  }
  return code <= hs ? 'code' : 'highschool';
}

export function activeTrack(state) {
  // Stick to the track chosen when today's plan was generated. Otherwise
  // completing one task would immediately flip the hero to the other track.
  if (state.plan?.date === todayKey() && ['code', 'highschool'].includes(state.plan.track)) {
    return state.plan.track;
  }
  return computeActiveTrack(state);
}

export function currentModule(state) {
  // The hero should match the module the daily plan was built around, even
  // after the learner records progress (otherwise the card can jump to a
  // different untouched module the moment they finish).
  const planTask = state.plan?.date === todayKey()
    ? state.plan.tasks?.find((task) => task.type === 'learn')
    : null;
  const planned = planTask ? getModule(planTask.moduleId) : null;
  if (planned) return planned;
  return activeTrack(state) === 'code' ? nextCodeModule(state) : nextHighSchoolModule(state);
}

export function secondaryModule(state) {
  const track = activeTrack(state);
  if (state.profile.focus !== 'both') {
    return track === 'code' ? nextCodeModule(state) : nextHighSchoolModule(state);
  }
  return track === 'code' ? nextHighSchoolModule(state) : nextCodeModule(state);
}

export function recommendModules(state, limit = 4) {
  const track = activeTrack(state);
  const code = CODE_MODULES.filter((module) => isUnlocked(state, module) && masteryOf(state, module.id) < TARGET).slice(0, limit);
  const hs = highSchoolCandidates(state).map((item) => item.module).slice(0, limit);
  let list;
  if (state.profile.focus === 'code') list = code;
  else if (state.profile.focus === 'highschool') list = hs;
  else if (track === 'code') list = [...code.slice(0, 3), ...hs.slice(0, 1)];
  else list = [...hs.slice(0, 3), ...code.slice(0, 1)];

  const seen = new Set();
  return list
    .filter((module) => (seen.has(module.id) ? false : seen.add(module.id)))
    .slice(0, limit)
    .map((module) => ({
      module,
      progress: masteryOf(state, module.id),
      reason: reasonFor(state, module),
    }));
}

export function reasonFor(state, module) {
  const progress = state.progress?.[module.id];
  if (!progress || !progress.mastery) {
    if (module.track === 'code' && (module.prereq || []).length) return '前置节点已打通，可以进入';
    return '新节点 · 先建立框架';
  }
  if (progress.mastery < 35) return '刚起步 · 需要一次完整练习';
  if (progress.mastery < TARGET) return '接近掌握 · 再补一次输出';
  return '已掌握 · 适合做间隔回顾';
}

export function generatePlan(state, date = todayKey(), forcedTrack = '') {
  const total = clamp(Number(state.profile.dailyMinutes) || 60, 20, 180);
  const mainTrack = forcedTrack || computeActiveTrack(state);
  const main = mainTrack === 'code' ? nextCodeModule(state) : nextHighSchoolModule(state);
  const other = secondaryModule(state);
  const eliteModule = isEliteTier(state) && total >= 60 && state.profile.focus !== 'code'
    ? main.track === 'highschool'
      ? main
      : other
    : null;
  const eliteTopic = eliteModule ? eliteTopicForModule(eliteModule, tierOf(state).id === 'zju') : null;
  const eliteMinutes = eliteTopic ? clamp(Math.round(total * 0.15), 10, 25) : 0;
  const learnMinutes = clamp(Math.round(total * (eliteTopic ? 0.34 : 0.4)), 15, 45);
  const practiceMinutes = clamp(Math.round(total * (eliteTopic ? 0.3 : 0.35)), 10, 40);
  const reviewMinutes = Math.max(
    5,
    eliteTopic
      ? total - learnMinutes - practiceMinutes - eliteMinutes
      : total - learnMinutes - practiceMinutes,
  );
  const mainStep = main.steps?.[0] || { title: '建立概念框架' };
  const practiceStep = main.steps?.[1] || { title: '完成典型练习' };

  const review =
    state.profile.focus === 'both' && other && other.id !== main.id
      ? other
      : pickReviewModule(state, main.id);

  const tasks = [
    {
      id: `${date}-learn`,
      type: 'learn',
      moduleId: main.id,
      title: `精学 · ${displayModule(main)}`,
      detail: mainStep.title,
      minutes: learnMinutes,
      done: false,
    },
    {
      id: `${date}-practice`,
      type: 'practice',
      moduleId: main.id,
      title: `练习 · ${main.concepts?.[0] || '核心题型'}`,
      detail: practiceStep.title,
      minutes: practiceMinutes,
      done: false,
    },
  ];
  if (total >= 35) {
    tasks.push({
      id: `${date}-review`,
      type: 'review',
      moduleId: review.id,
      title: `回顾 · ${displayModule(review)}`,
      detail: review.checkpoint || '用 3 句话复述，并重做 1 道错题',
      minutes: reviewMinutes,
      done: false,
    });
  }
  if (eliteTopic && eliteMinutes >= 10) {
    tasks.push({
      id: `${date}-elite`,
      type: 'elite',
      moduleId: eliteModule?.id || main.id,
      title: `${eliteTopic.zju ? '浙大冲刺' : '冲顶'} · ${eliteTopic.title}`,
      detail: eliteTopic.drill,
      minutes: eliteMinutes,
      done: false,
    });
  }
  return tasks;
}

export function pickReviewModule(state, excludeId) {
  const candidates = [
    ...CODE_MODULES,
    ...HIGH_SCHOOL_MODULES.filter((module) => {
      const selected = state.profile.subjects?.length ? state.profile.subjects : SUBJECTS.map((s) => s.id);
      return selected.includes(module.subject);
    }),
  ]
    .filter((module) => module.id !== excludeId)
    .map((module) => ({
      module,
      mastery: masteryOf(state, module.id),
      last: state.progress?.[module.id]?.lastStudied || '',
    }))
    .filter((item) => item.mastery > 0 && item.mastery < TARGET)
    .sort((a, b) => a.mastery - b.mastery || (a.last || '').localeCompare(b.last || ''));
  if (candidates.length) return candidates[0].module;

  const untouched = highSchoolCandidates(state).find((item) => item.module.id !== excludeId);
  return untouched?.module || getModule(excludeId) || CODE_MODULES[0];
}

export function weekStats(state) {
  const days = [];
  for (let i = 6; i >= 0; i--) days.push(shiftDate(todayKey(), -i));
  const sessions = (state.sessions || []).filter((session) => days.includes(session.date));
  const minutes = sessions.reduce((sum, session) => sum + (Number(session.minutes) || 0), 0);
  const activeDays = new Set(sessions.map((session) => session.date)).size;
  const attempts = (state.quiz?.attempts || []).filter((attempt) => days.includes(attempt.date));
  const correct = attempts.filter((attempt) => attempt.correct).length;
  return {
    days,
    minutes,
    activeDays,
    sessions,
    attempts: attempts.length,
    correct,
    accuracy: attempts.length ? Math.round((correct / attempts.length) * 100) : 0,
  };
}

export function masteredCount(state) {
  return MODULES.filter((module) => masteryOf(state, module.id) >= TARGET).length;
}

export function learningCount(state) {
  return MODULES.filter((module) => {
    const value = masteryOf(state, module.id);
    return value > 0 && value < TARGET;
  }).length;
}

export function levelInfo(state) {
  const xp = Number(state.xp) || 0;
  const level = Math.min(9, 1 + Math.floor(xp / 220));
  const titles = ['初识', '起步', '筑基', '进阶', '贯通', '自觉', '自如', '深耕', '登顶'];
  const currentFloor = (level - 1) * 220;
  const nextAt = Math.min(level, 8) * 220;
  return {
    level,
    title: titles[level - 1],
    xp,
    nextAt,
    progress: level >= 9 ? 100 : clamp(((xp - currentFloor) / (nextAt - currentFloor)) * 100, 0, 100),
  };
}

export function subjectStats(state) {
  const term = currentTermId(state);
  return SUBJECTS.map((subject) => {
    const modules = modulesFor(subject.id, term);
    const values = modules.map((module) => masteryOf(state, module.id));
    const average = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
    return {
      subject,
      average: Math.round(average),
      modules,
      started: values.some((value) => value > 0),
    };
  });
}

export function codeStats(state) {
  const values = CODE_MODULES.map((module) => masteryOf(state, module.id));
  const average = values.reduce((a, b) => a + b, 0) / values.length;
  return {
    average: Math.round(average),
    started: values.some((value) => value > 0),
    modules: CODE_MODULES,
  };
}

export function daysUntil(dateString) {
  if (!dateString) return null;
  const target = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date(`${todayKey()}T00:00:00`);
  return Math.ceil((target - now) / 86400000);
}

export function pickQuiz(state, group = 'all', count = 5, grade = '') {
  let pool = [...QUESTIONS];
  if (grade && grade !== 'all') pool = pool.filter((q) => q.grade === grade);
  if (group === 'code') pool = pool.filter((q) => q.track === 'code');
  else if (group === 'real') pool = pool.filter((q) => q.sourceType === 'real');
  else if (group === 'style2026') pool = pool.filter((q) => q.sourceType === 'style2026');
  else if (group === 'basic') pool = pool.filter((q) => q.sourceType === 'original');
  else if (group === 'elite') pool = pool.filter((q) => q.elite);
  else if (group === 'zju') pool = pool.filter((q) => q.zju);
  else if (group === 'humanities') pool = pool.filter((q) => ['history', 'geography', 'politics'].includes(q.subject));
  else if (group !== 'all') pool = pool.filter((q) => q.subject === group);

  if (group === 'all') {
    const rankedModules = [...CODE_MODULES, ...HIGH_SCHOOL_MODULES]
      .map((module) => ({ module, mastery: masteryOf(state, module.id) }))
      .sort((a, b) => a.mastery - b.mastery)
      .slice(0, 8)
      .map((item) => item.module.id);
    const preferred = pool.filter((q) => rankedModules.includes(q.moduleId));
    const wrongIds = new Set((state.quiz?.wrong || []).map((item) => item.questionId));
    const wrongFirst = preferred.filter((q) => wrongIds.has(q.id));
    const rest = preferred.filter((q) => !wrongIds.has(q.id));
    pool = [...wrongFirst, ...shuffle(rest, 7)];
    if (pool.length < count) {
      const fallback = grade ? QUESTIONS.filter((question) => question.grade === grade) : QUESTIONS;
      pool = [...pool, ...shuffle(fallback, 11)];
    }
  }
  return shuffle(pool, count + 3).slice(0, count);
}

function shuffle(list, seed = 1) {
  const array = [...list];
  let value = seed * 9301 + 49297;
  for (let i = array.length - 1; i > 0; i--) {
    value = (value * 9301 + 49297) % 233280;
    const j = Math.floor((value / 233280) * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export function wrongQuestions(state) {
  const ids = new Set((state.quiz?.wrong || []).map((item) => item.questionId));
  return QUESTIONS.filter((question) => ids.has(question.id));
}

export function formatMinutes(minutes) {
  const value = Number(minutes) || 0;
  if (value < 60) return `${value} 分钟`;
  const hours = Math.floor(value / 60);
  const rest = value % 60;
  return rest ? `${hours} 小时 ${rest} 分` : `${hours} 小时`;
}

export function planProgress(tasks) {
  if (!tasks?.length) return 0;
  return Math.round((tasks.filter((task) => task.done).length / tasks.length) * 100);
}
