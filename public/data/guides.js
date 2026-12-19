// Study-navigation helpers: what to learn, how to learn it, where to learn it,
// and how to know it is actually learned. These are derived from the module
// data so every node gets the same complete briefing.

import { CODE_MODULES, HIGH_SCHOOL_MODULES, getSubject, getTerm, modulesFor } from './curriculum.js';
import { videosForModule } from './videos.js';
import { textbookChapter } from './textbook.js';

const TERM_ORDER = ['g1a', 'g1b', 'g2a', 'g2b', 'g3a', 'g3b'];

export const TEXTBOOK_HINTS = {
  chinese: {
    g1: '统编版必修上册 / 下册',
    g2: '统编版选择性必修上册 / 中册 / 下册',
    g3: '一轮复习：必修 + 选择性必修，按专题回看',
  },
  math: {
    g1: '人教A版必修第一册 / 第二册',
    g2: '人教A版选择性必修第一 / 二 / 三册',
    g3: '一轮复习：必修 + 选择性必修，按专题回看',
  },
  english: {
    g1: '人教版必修第一册 / 第二册',
    g2: '人教版选择性必修第一 / 二 / 三 / 四册',
    g3: '一轮复习：必修 + 选择性必修，按题型回看',
  },
  physics: {
    g1: '人教版必修第一册 / 第二册',
    g2: '人教版选择性必修第一 / 二 / 三册',
    g3: '一轮复习：必修 + 选择性必修，按模型回看',
  },
  chemistry: {
    g1: '人教版必修第一册 / 第二册',
    g2: '人教版选择性必修一 / 二 / 三',
    g3: '一轮复习：必修 + 选择性必修，按专题回看',
  },
  biology: {
    g1: '人教版必修一《分子与细胞》',
    g2: '人教版必修二《遗传与进化》 + 选择性必修',
    g3: '一轮复习：必修 + 选择性必修，按专题回看',
  },
  history: {
    g1: '统编版《中外历史纲要》上册',
    g2: '统编版《中外历史纲要》下册 + 选择性必修',
    g3: '一轮复习：通史框架 + 专题整合',
  },
  geography: {
    g1: '人教版必修第一册 / 第二册',
    g2: '人教版选择性必修一 / 二 / 三',
    g3: '一轮复习：自然地理 + 人文地理 + 区域',
  },
  politics: {
    g1: '统编版必修一《中国特色社会主义》 / 必修二《经济与社会》',
    g2: '统编版必修三 / 必修四 + 选择性必修',
    g3: '一轮复习：教材模块 + 时政专题',
  },
};

export const STUDY_METHODS = [
  {
    id: 'orient',
    label: '定向',
    action: '读模块目标、先修和验收标准；写下「我今天要解决的一个问题」。',
    where: '本页「学什么」+ 模块详情',
  },
  {
    id: 'preview',
    label: '预习',
    action: '快速翻教材对应小节，标出 3 个不熟悉的词或符号，不急着做题。',
    where: '教材目录 / 国家中小学智慧教育平台',
  },
  {
    id: 'learn',
    label: '精学',
    action: '只学 1–2 个核心概念，跟一个例题；卡住时先记问题，再问 AI 或看视频。',
    where: '教材 + 导师 + 对应视频',
  },
  {
    id: 'recall',
    label: '回忆',
    action: '合上资料，用 3 句话复述「条件—方法—易错点」，说不出来就回到精学。',
    where: '空白纸 / 笔记',
  },
  {
    id: 'practice',
    label: '练习',
    action: '做 5–8 道题，先写依据再选答案；错题只记一个主因。',
    where: '训练场 / 试卷库',
  },
  {
    id: 'review',
    label: '复盘',
    action: '把错因写成一句话，安排 24 小时内重做；标记下一次复习时间。',
    where: '错题本 / 今日任务',
  },
];

export const METHOD_MINUTES = {
  25: [3, 4, 6, 4, 6, 2],
  45: [5, 7, 12, 6, 10, 5],
  90: [8, 12, 28, 12, 22, 8],
};

function termIndex(termId) {
  return TERM_ORDER.indexOf(termId);
}

export function subjectModules(module) {
  if (module.track === 'code') {
    return [...CODE_MODULES].sort((a, b) => (a.stage || 0) - (b.stage || 0) || a.order - b.order);
  }
  return HIGH_SCHOOL_MODULES.filter((item) => item.subject === module.subject).sort(
    (a, b) => termIndex(a.term) - termIndex(b.term) || a.order - b.order,
  );
}

export function neighborModule(module, direction = 1) {
  const list = subjectModules(module);
  const index = list.findIndex((item) => item.id === module.id);
  if (index < 0) return null;
  return list[index + direction] || null;
}

export function textbookHint(module) {
  if (module.track === 'code') return '编程路线文档：官方文档 + 项目仓库 + 运行环境';
  const grade = String(module.term || '').slice(0, 2);
  return TEXTBOOK_HINTS[module.subject]?.[grade] || '对应教材的本章小节';
}

export function studyProtocol(minutes = 45) {
  const key = Number(minutes) >= 90 ? 90 : Number(minutes) >= 45 ? 45 : 25;
  return STUDY_METHODS.map((step, index) => ({
    ...step,
    minutes: METHOD_MINUTES[key][index],
  }));
}

export function whereToLearn(module) {
  const videos = videosForModule(module, 3);
  const textbook = textbookChapter(module);
  return {
    textbook: textbook.book,
    chapter: textbook.chapter,
    chapterMatched: textbook.matched || 0,
    resources: module.resources || [],
    videos,
    tutors: [
      {
        title: '让 导师先问我 3 个问题',
        prompt: `我在学「${module.title}」（${module.concepts.join('、')}）。请先用 3 个问题诊断我的理解，不要直接讲答案。`,
      },
      {
        title: '让 导师用例子讲清第一个概念',
        prompt:
          module.track === 'code'
            ? `请用一个最小可运行示例解释「${module.concepts[0]}」，再给我一个只改一行的练习。`
            : `请用一个高中课本里的例子解释「${module.concepts[0]}」，然后给我一道同类题。`,
      },
      {
        title: '让 导师帮我复盘错题',
        prompt: `我在「${module.title}」的题目上卡住了，请按「概念 / 方法 / 计算 / 审题」四类追问我，找出真正错因。`,
      },
    ],
  };
}

export function learningBrief(module) {
  if (!module) return null;
  const isCode = module.track === 'code';
  const subject = isCode ? { name: '编程 × AI', color: 'var(--accent)' } : getSubject(module.subject);
  const term = isCode ? { short: module.stage || 'CODE' } : getTerm(module.term);
  const previous = neighborModule(module, -1);
  const next = neighborModule(module, 1);
  const where = whereToLearn(module);
  const roadmap = subjectModules(module).map((item) => ({
    id: item.id,
    title: item.title,
    term: item.term,
    stage: item.stage,
  }));
  return {
    subject,
    term,
    previous,
    next,
    roadmap,
    why: `这是 ${subject?.name || ''} · ${term?.short || ''} 的第 ${module.order || 1} 个锚点。它承接「${previous?.title || '入门基础'}」，并为「${next?.title || '下一阶段综合'}」做准备。`,
    scope: module.concepts,
    outcomes: module.outcomes,
    checkpoint: module.checkpoint,
    project: module.project,
    hours: module.hours,
    difficulty: module.difficulty,
    where,
    protocol: studyProtocol(45),
    estimated: [
      { label: '保底', minutes: 25 },
      { label: '标准', minutes: 45 },
      { label: '冲顶', minutes: 90 },
    ],
    stuck: [
      { problem: '概念看不懂', action: '回到教材对应小节，用「一句话定义 + 一个反例」写下来，再问 导师。' },
      { problem: '例题能看懂，自己做不出', action: '合上答案，把例题条件抄一遍，遮住过程重做；只比较第一步差在哪。' },
      { problem: '总在计算/审题丢分', action: '把错题按计算/审题归类，限时重做 3 道，不刷新题。' },
      { problem: '做完还是不会迁移', action: '看 1 个对应视频，关掉后用自己的话讲一遍，再做一道变式。' },
    ],
  };
}

export function moduleNeighbors(module) {
  const list = modulesFor(module.subject, module.term);
  return list.map((item) => item.id);
}
