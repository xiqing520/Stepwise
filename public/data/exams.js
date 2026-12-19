// Exam blueprints. Papers are generated from the shared question bank, so
// adding a question automatically makes it eligible for future papers.

import { QUESTIONS } from './questions.js';
import { getModule, getTerm } from './curriculum.js';

export const EXAM_TYPES = [
  { id: 'weekly', name: '周考卷', short: '周考', desc: '一周知识回收，短时高频' },
  { id: 'monthly', name: '月考卷', short: '月考', desc: '月度综合，检查漏洞' },
  { id: 'midterm', name: '期中卷', short: '期中', desc: '前半学期综合' },
  { id: 'final', name: '期末卷', short: '期末', desc: '全学期综合' },
  { id: 'mock', name: '模拟卷', short: '模拟', desc: '高三整卷节奏' },
  { id: 'gate', name: '阶段检测', short: '检测', desc: '学习进度达标后的强制练习' },
];

export const EXAM_PAPERS = [
  {
    id: 'g1a-weekly',
    type: 'weekly',
    title: '高一上 · 周考卷',
    terms: ['g1a'],
    subjects: ['chinese', 'math', 'english', 'physics', 'chemistry', 'biology'],
    count: 8,
    duration: 30,
    pass: 60,
    minDifficulty: 1,
    desc: '一周一次的轻量检测，优先覆盖基础题与易错点。',
  },
  {
    id: 'g1a-monthly',
    type: 'monthly',
    title: '高一上 · 月考卷',
    terms: ['g1a'],
    subjects: ['chinese', 'math', 'english', 'physics', 'chemistry', 'biology'],
    count: 10,
    duration: 45,
    pass: 60,
    minDifficulty: 2,
    desc: '月度综合，难度高于周考，开始出现跨知识点题。',
  },
  {
    id: 'g1a-midterm',
    type: 'midterm',
    title: '高一上 · 期中卷',
    terms: ['g1a'],
    subjects: ['chinese', 'math', 'english', 'physics', 'chemistry', 'biology'],
    count: 12,
    duration: 60,
    pass: 65,
    minDifficulty: 2,
    desc: '前半学期综合检测，重点看基础题是否稳定。',
  },
  {
    id: 'g1a-final',
    type: 'final',
    title: '高一上 · 期末卷',
    terms: ['g1a'],
    subjects: ['chinese', 'math', 'english', 'physics', 'chemistry', 'biology'],
    count: 12,
    duration: 60,
    pass: 65,
    minDifficulty: 2,
    desc: '全学期综合，包含少量拔高题。',
  },
  {
    id: 'g2a-midterm',
    type: 'midterm',
    title: '高二上 · 期中卷',
    terms: ['g2a'],
    subjects: ['chinese', 'math', 'english', 'physics', 'chemistry', 'biology'],
    count: 12,
    duration: 60,
    pass: 65,
    minDifficulty: 3,
    desc: '高二分化阶段，重点检验综合题与方法迁移。',
  },
  {
    id: 'g2b-final',
    type: 'final',
    title: '高二下 · 期末卷',
    terms: ['g2b'],
    subjects: ['chinese', 'math', 'english', 'physics', 'chemistry', 'biology'],
    count: 12,
    duration: 60,
    pass: 65,
    minDifficulty: 3,
    desc: '高二收口，开始按高三标准要求步骤与表达。',
  },
  {
    id: 'g3a-mock',
    type: 'mock',
    title: '高三上 · 一轮模拟卷',
    terms: ['g3a'],
    subjects: ['chinese', 'math', 'english', 'physics', 'chemistry', 'biology'],
    count: 15,
    duration: 75,
    pass: 70,
    minDifficulty: 3,
    includeElite: true,
    desc: '一轮复习节奏，压轴题按高考标准限时。',
  },
  {
    id: 'g3b-mock',
    type: 'mock',
    title: '高三下 · 冲刺模拟卷',
    terms: ['g3b', 'g3a'],
    subjects: ['chinese', 'math', 'english', 'physics', 'chemistry', 'biology'],
    count: 15,
    duration: 75,
    pass: 70,
    minDifficulty: 4,
    includeElite: true,
    includeZju: true,
    desc: '高难度整卷，优先覆盖压轴、实验与综合表达。',
  },
];

const PAPER_INDEX = new Map(EXAM_PAPERS.map((paper) => [paper.id, paper]));

export function paperById(id) {
  return PAPER_INDEX.get(id) || null;
}

export function gatePaperFor(profile) {
  const termId = `${profile?.grade || 'g1'}${profile?.term === 'b' ? 'b' : 'a'}`;
  const term = getTerm(termId);
  return {
    id: `gate-${termId}`,
    type: 'gate',
    title: `${term?.short || '当前学期'} · 阶段检测`,
    terms: [termId],
    subjects: profile?.subjects?.length ? profile.subjects : ['chinese', 'math', 'english', 'physics', 'chemistry', 'biology'],
    count: 8,
    duration: 25,
    pass: 60,
    minDifficulty: 1,
    gate: true,
    desc: '学习进度已到检查点，先完成这次检测，再继续新内容。',
  };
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

function paperSeed(id) {
  return [...String(id)].reduce((sum, char) => sum + char.charCodeAt(0), 11);
}

export function buildPaperQuestions(paper) {
  if (!paper) return [];
  const subjects = new Set(paper.subjects || []);
  const terms = new Set(paper.terms || []);
  const highSchool = QUESTIONS.filter((question) => {
    if (question.track !== 'highschool') return false;
    const module = getModule(question.moduleId);
    if (!module) return false;
    if (subjects.size && !subjects.has(module.subject)) return false;
    if (terms.size && !terms.has(module.term)) return false;
    if (question.difficulty < (paper.minDifficulty || 1)) return false;
    if (paper.includeZju && !question.zju) return false;
    return true;
  });

  let pool = [...highSchool];
  if (!paper.includeZju && !paper.includeElite) {
    pool = pool.filter((question) => !question.zju);
  }
  if (paper.includeZju) {
    const advanced = pool.filter((question) => question.zju);
    if (advanced.length) pool = advanced;
  } else if (paper.includeElite) {
    const advanced = pool.filter((question) => question.elite || question.zju);
    if (advanced.length) pool = [...advanced, ...pool.filter((question) => !question.elite && !question.zju)];
  }

  if (pool.length < paper.count) {
    // Papers should always be runnable. For advanced papers, do not fill the
    // gap with generated basic drills; prefer core high-school questions.
    const used = new Set(pool.map((question) => question.id));
    const fill = QUESTIONS.filter((question) => {
      if (question.track !== 'highschool' || used.has(question.id)) return false;
      if ((paper.minDifficulty || 1) >= 3 && question.generated) return false;
      return true;
    });
    pool = [...pool, ...shuffle(fill, paperSeed(`${paper.id}-fill`))];
  }

  return shuffle(pool, paperSeed(paper.id)).slice(0, paper.count);
}

export function examType(typeId) {
  return EXAM_TYPES.find((type) => type.id === typeId) || EXAM_TYPES[0];
}
