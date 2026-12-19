// Bilibili creator directory and knowledge-point video recommendations.
// Links intentionally use Bilibili search (creator + concept) instead of
// hard-coded video IDs, so the recommendation survives uploads/re-uploads.

import { getModule, getSubject } from './curriculum.js';

export const VIDEO_LEVELS = [
  { id: '基础', label: '基础', caption: '概念、课本例题、基础题型', color: 'sage' },
  { id: '拔高', label: '拔高', caption: '综合题、方法体系、易错点', color: 'amber' },
  { id: '培优', label: '培优', caption: '压轴、竞赛思维、跨模块连接', color: 'accent' },
];

export const VIDEO_CREATORS = [
  // 数学
  { id: 'math-yishu', name: '一数', subjects: ['math'], levels: ['基础', '拔高'], focus: '体系梳理与题型归纳', query: '一数 高中数学' },
  { id: 'math-tong', name: '佟大大还是ETT', subjects: ['math'], levels: ['拔高', '培优'], focus: '高考压轴与方法拓展', query: '佟大大还是ETT 高中数学' },
  { id: 'math-abu', name: '阿不高中数学', subjects: ['math'], levels: ['基础', '拔高'], focus: '基础同步与题型拆解', query: '阿不高中数学' },
  { id: 'math-weike', name: '数学微课帮', subjects: ['math'], levels: ['基础'], focus: '短课同步、概念补漏', query: '数学微课帮 高中数学' },
  { id: 'math-huyuan', name: '胡源', subjects: ['math'], levels: ['拔高', '培优'], focus: '压轴题与思维方法', query: '胡源 高中数学' },

  // 语文
  { id: 'chinese-shiyou', name: '学过石油的语文老师', subjects: ['chinese'], levels: ['基础', '拔高'], focus: '阅读与作文的考场方法', query: '学过石油的语文老师' },
  { id: 'chinese-guojiawei', name: '国家玮', subjects: ['chinese'], levels: ['拔高', '培优'], focus: '阅读思辨与写作升格', query: '国家玮 语文' },
  { id: 'chinese-wufeizi', name: '中文系五匪子', subjects: ['chinese'], levels: ['基础', '拔高'], focus: '文言文与文学素养', query: '中文系五匪子' },
  { id: 'chinese-songbeiping', name: '宋北平', subjects: ['chinese'], levels: ['培优'], focus: '作文立意与语言表达', query: '宋北平 语文' },

  // 英语
  { id: 'english-free', name: 'FREE高考英语', subjects: ['english'], levels: ['基础', '拔高'], focus: '高考题型与解题流程', query: 'FREE高考英语' },
  { id: 'english-tu', name: '英语兔', subjects: ['english'], levels: ['基础'], focus: '语法与发音基础', query: '英语兔 高中英语' },
  { id: 'english-liufeifei', name: '刘飞飞', subjects: ['english'], levels: ['拔高'], focus: '阅读与写作提分', query: '刘飞飞 高中英语' },
  { id: 'english-lihui', name: '李辉', subjects: ['english'], levels: ['基础', '拔高'], focus: '词汇、语法与题型', query: '李辉 高中英语' },
  { id: 'english-xulei', name: '徐磊老师', subjects: ['english'], levels: ['拔高', '培优'], focus: '长难句与高阶表达', query: '徐磊老师 高中英语' },

  // 物理
  { id: 'physics-huang', name: '黄夫人', subjects: ['physics'], levels: ['基础', '拔高'], focus: '模型建构与题型讲解', query: '黄夫人 HuangFuRen 高中物理' },
  { id: 'physics-kun', name: '坤哥物理', subjects: ['physics'], levels: ['基础', '拔高'], focus: '同步基础与模型拆解', query: '坤哥物理 杨顺坤' },
  { id: 'physics-lizheng', name: '李政物理', subjects: ['physics'], levels: ['拔高', '培优'], focus: '综合题与压轴方法', query: '李政物理 高中物理' },
  { id: 'physics-wangyu', name: '王羽物理', subjects: ['physics'], levels: ['拔高', '培优'], focus: '体系化方法与难题', query: '王羽物理' },
  { id: 'physics-xia', name: '夏梦迪', subjects: ['physics'], levels: ['培优'], focus: '思维拓展与竞赛衔接', query: '夏梦迪 物理' },

  // 化学
  { id: 'chem-lizheng', name: '化学老师李政', subjects: ['chemistry'], levels: ['拔高', '培优'], focus: '原理综合与工艺流程', query: '化学老师李政' },
  { id: 'chem-yihua', name: '一化儿', subjects: ['chemistry'], levels: ['基础', '拔高'], focus: '基础实验与题型', query: '一化儿 高中化学' },
  { id: 'chem-gao', name: '高东辉化学', subjects: ['chemistry'], levels: ['拔高'], focus: '反应原理与综合题', query: '高东辉化学' },
  { id: 'chem-zhao', name: '赵瑛瑛化学', subjects: ['chemistry'], levels: ['基础'], focus: '同步基础与实验规范', query: '赵瑛瑛化学' },
  { id: 'chem-zheng', name: '郑瑞化学', subjects: ['chemistry'], levels: ['培优'], focus: '有机与高阶综合', query: '郑瑞化学' },

  // 生物
  { id: 'bio-hanshui', name: '汉水丑生', subjects: ['biology'], levels: ['基础', '拔高'], focus: '教材精读与遗传专题', query: '汉水丑生 侯伟 高中生物' },
  { id: 'bio-lilin', name: '李林生物', subjects: ['biology'], levels: ['拔高'], focus: '遗传与实验综合', query: '李林生物 高中生物' },
  { id: 'bio-wanmeng', name: '万猛生物', subjects: ['biology'], levels: ['培优'], focus: '实验设计与高阶思维', query: '万猛生物' },

  // 政史地
  { id: 'his-dingge', name: '历史老师定哥', subjects: ['history'], levels: ['基础', '拔高'], focus: '通史框架与材料题', query: '历史老师定哥' },
  { id: 'human-liuxuwen', name: '刘勖雯政史地', subjects: ['history', 'geography', 'politics'], levels: ['拔高', '培优'], focus: '主观题方法与跨模块整合', query: '刘勖雯政史地' },
  { id: 'human-duansir', name: '段sir是懂王', subjects: ['history', 'politics'], levels: ['基础', '拔高'], focus: '基础框架与热点分析', query: '段sir是懂王' },
  { id: 'pol-linma', name: '琳妈讲政治', subjects: ['politics'], levels: ['基础'], focus: '教材同步与概念辨析', query: '琳妈讲政治' },
  { id: 'geo-anying', name: '地理安迎老师', subjects: ['geography'], levels: ['基础', '拔高'], focus: '自然地理与图表判读', query: '地理安迎老师' },
  { id: 'geo-yangyang', name: '羊羊的地理教室', subjects: ['geography'], levels: ['拔高', '培优'], focus: '区域案例与综合题', query: '羊羊的地理教室' },

  // 编程 × AI
  { id: 'code-yupi', name: '程序员鱼皮', subjects: ['code'], levels: ['基础', '拔高'], focus: 'Python 项目、后端与求职', query: '程序员鱼皮 Python 项目' },
  { id: 'code-heima', name: '黑马程序员', subjects: ['code'], levels: ['基础'], focus: 'Python / 前端 / Java 系统课', query: '黑马程序员 Python 入门' },
  { id: 'code-shangguigu', name: '尚硅谷', subjects: ['code'], levels: ['基础', '拔高'], focus: 'Java、前端与大数据体系课', query: '尚硅谷 Python 教程' },
  { id: 'code-pengpeng', name: '彭彭', subjects: ['code'], levels: ['基础'], focus: 'Python 零基础与数据分析', query: '彭彭 Python 教程' },
  { id: 'code-xiaoxiaomeng', name: '小小孟', subjects: ['code'], levels: ['基础', '拔高'], focus: 'Python 爬虫与实战', query: '小小孟 Python 爬虫' },
  { id: 'code-dan', name: '技术蛋老师', subjects: ['code'], levels: ['基础', '拔高'], focus: 'Python 自动化与项目', query: '技术蛋老师 Python' },
  { id: 'code-xiaolin', name: '小林coding', subjects: ['code'], levels: ['拔高'], focus: '计算机网络、操作系统与后端', query: '小林coding 计算机网络' },
  { id: 'code-suixiang', name: '代码随想录', subjects: ['code'], levels: ['拔高'], focus: '算法与数据结构刷题', query: '代码随想录 算法' },
  { id: 'code-mashu', name: '英雄哪里出来', subjects: ['code'], levels: ['拔高', '培优'], focus: '算法竞赛与思维', query: '英雄哪里出来 算法' },
  { id: 'code-limu', name: '李沐', subjects: ['code'], levels: ['培优'], focus: '深度学习与论文精读', query: '李沐 深度学习' },
  { id: 'code-kuangshen', name: '遇见狂神说', subjects: ['code'], levels: ['基础', '拔高'], focus: 'Java、后端与项目实战', query: '遇见狂神说 Java' },
  { id: 'code-andrew', name: '吴恩达', subjects: ['code'], levels: ['基础', '拔高'], focus: '机器学习、深度学习与大模型课程', query: '吴恩达 大模型 课程' },
  { id: 'code-zihao', name: '同济子豪兄', subjects: ['code'], levels: ['基础', '拔高'], focus: 'LLM 应用与开源项目实战', query: '同济子豪兄 大模型' },
  { id: 'code-wangshuyi', name: '王树义', subjects: ['code'], levels: ['拔高'], focus: 'RAG、知识库与 AI 工作流', query: '王树义 RAG 大模型' },
  { id: 'code-xiaotudui', name: '小土堆', subjects: ['code'], levels: ['基础'], focus: 'PyTorch 与深度学习入门', query: '小土堆 PyTorch' },
  { id: 'sec-qianfeng', name: '千锋网络安全', subjects: ['code'], levels: ['基础'], focus: 'Web 安全、渗透测试入门', query: '千锋网络安全 渗透测试' },
  { id: 'sec-longyu', name: '泷羽Sec', subjects: ['code'], levels: ['拔高'], focus: '红队、内网与靶场实战', query: '泷羽Sec 内网渗透' },
  { id: 'sec-zhangkong', name: '掌控安全学院', subjects: ['code'], levels: ['基础', '拔高'], focus: 'Web 漏洞与安全基础', query: '掌控安全学院 Web安全' },
  { id: 'sec-kanxue', name: '看雪学院', subjects: ['code'], levels: ['拔高', '培优'], focus: '逆向、二进制与系统安全', query: '看雪学院 逆向工程' },
  { id: 'code-bytebytego', name: 'ByteByteGo', subjects: ['code'], levels: ['拔高', '培优'], focus: '系统设计、分布式与架构', query: 'ByteByteGo 系统设计' },
];

const CREATOR_INDEX = new Map(VIDEO_CREATORS.map((creator) => [creator.id, creator]));

export function bilibiliSearch(query) {
  return `https://search.bilibili.com/all?keyword=${encodeURIComponent(query)}`;
}

export function creatorUrl(creator) {
  return bilibiliSearch(creator.query || creator.name);
}

export function subjectLabel(subjectId) {
  if (subjectId === 'code') return '编程';
  return getSubject(subjectId)?.name || subjectId;
}

export function levelForDifficulty(difficulty = 2) {
  if (Number(difficulty) >= 4) return '培优';
  if (Number(difficulty) >= 3) return '拔高';
  return '基础';
}

export function creatorsForSubject(subjectId, level = '') {
  return VIDEO_CREATORS.filter((creator) => creator.subjects.includes(subjectId))
    .filter((creator) => !level || creator.levels.includes(level))
    .sort((a, b) => a.name.localeCompare(b.name, 'zh'));
}

export function videosForModule(module, limit = 3) {
  if (!module) return [];
  const subject = module.track === 'code' ? 'code' : module.subject;
  if (!subject) return [];
  const level = levelForDifficulty(module.difficulty);
  const pool = VIDEO_CREATORS.filter((creator) => creator.subjects.includes(subject));
  const exact = pool.filter((creator) => creator.levels.includes(level));
  const others = pool.filter((creator) => !creator.levels.includes(level));
  const topic = module.concepts?.[0] || module.title;
  const suffix = subject === 'code' ? '编程' : `高中${subjectLabel(subject)}`;
  return [...exact, ...others].slice(0, limit).map((creator) => ({
    id: `${module.id}-${creator.id}`,
    creatorId: creator.id,
    creator: creator.name,
    level: creator.levels.includes(level) ? level : creator.levels[creator.levels.length - 1],
    topic,
    subject,
    url: bilibiliSearch(`${creator.name} ${topic} ${suffix}`),
  }));
}

export function videosForQuestion(question, limit = 3) {
  if (!question) return [];
  const module = question.moduleId ? getModule(question.moduleId) : null;
  const subject = module?.track === 'code' ? 'code' : module?.subject || question.subject || '';
  if (!subject) return [];
  const level = levelForDifficulty(question.difficulty || module?.difficulty || 2);
  const topic = module?.concepts?.[0] || question.domain || '知识点';
  const pool = VIDEO_CREATORS.filter((creator) => creator.subjects.includes(subject));
  const exact = pool.filter((creator) => creator.levels.includes(level));
  const others = pool.filter((creator) => !creator.levels.includes(level));
  return [...exact, ...others].slice(0, limit).map((creator) => ({
    creatorId: creator.id,
    creator: creator.name,
    level: creator.levels.includes(level) ? level : creator.levels[creator.levels.length - 1],
    topic,
    subject,
    url: bilibiliSearch(`${creator.name} ${topic} ${subject === 'code' ? '编程' : `高中${subjectLabel(subject)}`}`),
  }));
}

export function creatorsForIds(ids) {
  return ids.map((id) => CREATOR_INDEX.get(id)).filter(Boolean);
}

export const VIDEO_COUNT = VIDEO_CREATORS.length;
