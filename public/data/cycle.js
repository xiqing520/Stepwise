// A rolling 7-day cycle. It deliberately does NOT bind to real calendar dates or
// school schedules; it only says "day 1..7" and can be restarted anytime.

import { HIGH_SCHOOL_MODULES } from './curriculum.js';
import { EXAM_PAPERS } from './exams.js';
import { currentModule, displayModule, subjectStats } from '../js/engine.js';
import { neighborModule } from './guides.js';

function paperFor(state, type = 'weekly') {
  const term = `${state.profile.grade}${state.profile.term === 'b' ? 'b' : 'a'}`;
  return (
    EXAM_PAPERS.find((paper) => paper.type === type && paper.terms.includes(term)) ||
    EXAM_PAPERS.find((paper) => paper.type === type) ||
    EXAM_PAPERS[0]
  );
}

function subjectModuleFor(state, subjectId) {
  const candidates = HIGH_SCHOOL_MODULES.filter((module) => module.subject === subjectId);
  return candidates[0] || null;
}

export function buildCycle(state) {
  const module = currentModule(state);
  const next = module ? neighborModule(module, 1) : null;
  const stats = subjectStats(state).filter((item) => state.profile.subjects.includes(item.subject.id));
  const weakest = [...stats].sort((a, b) => a.average - b.average)[0];
  const weakModule = weakest ? subjectModuleFor(state, weakest.subject.id) : null;
  const weekly = paperFor(state, 'weekly');
  const monthly = paperFor(state, 'monthly');
  const weeklyPaper = weekly;
  const isCode = module?.track === 'code';

  const days = [
    {
      day: 1,
      type: 'learn',
      title: `精学 · ${module ? displayModule(module) : '当前节点'}`,
      detail: module?.concepts?.[0] ? `先只学「${module.concepts[0]}」，做 3 句复述。` : '先建立一个核心概念。',
      minutes: 45,
      moduleId: module?.id || '',
    },
    {
      day: 2,
      type: 'practice',
      title: '练习 · 当节 6 题',
      detail: '先写依据再选答案；错题只记一个主因。',
      minutes: 35,
      moduleId: module?.id || '',
    },
    {
      day: 3,
      type: 'learn',
      title: `精学 · ${next ? displayModule(next) : '下一节点'}`,
      detail: '不追求全部学完；先看概念和一个例题。',
      minutes: 40,
      moduleId: next?.id || '',
    },
    {
      day: 4,
      type: 'exam',
      title: `周考 · ${weeklyPaper?.title || '本周检测'}`,
      detail: `${weeklyPaper?.count || 8} 题 · ${weeklyPaper?.duration || 30} 分钟，限时完成。`,
      minutes: weeklyPaper?.duration || 30,
      paperId: weeklyPaper?.id || '',
    },
    {
      day: 5,
      type: 'repair',
      title: `补弱 · ${weakest?.subject.name || '薄弱科目'}`,
      detail: weakModule ? `回到「${weakModule.title}」补一个概念，再做 3 题。` : '选一个最不稳的科目，回炉一个概念。',
      minutes: 35,
      moduleId: weakModule?.id || '',
    },
    {
      day: 6,
      type: 'review',
      title: '复盘 · 本周错题',
      detail: '只重做错题，不刷新题；按概念/方法/计算/审题归类。',
      minutes: 30,
      moduleId: '',
    },
    {
      day: 7,
      type: 'rest',
      title: '休息 / 自由探索',
      detail: '不安排新内容。散步、看一个科普视频，或者什么都不做。',
      minutes: 0,
      moduleId: '',
    },
  ];

  return {
    module,
    next,
    weakest,
    weekly: weeklyPaper,
    monthly,
    isCode,
    days,
    note: '7 天一个循环，不绑定真实日期；中断后从第 1 天重新开始，不需要补打卡。',
  };
}
