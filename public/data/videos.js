// Bilibili creator directory and knowledge-point video recommendations.
// Links intentionally use Bilibili search (creator + concept) instead of
// hard-coded video IDs, so the recommendation survives uploads/re-uploads.

import { getModule, getSubject } from './curriculum.js';
import { VIDEO_CATALOG } from './video-catalog.js';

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

// Mid comes from the chosen public video's owner; avoids a name-search page.
const CREATOR_MID = {
  "遇见狂神说": "95256449",
  "GeekHour": "102438649",
  "黑马程序员": "37974444",
  "莫烦Python": "243821484",
  "蜂考": "176932693",
  "逊哥带你学计算机": "454637713",
  "苑昊老师": "393081225",
  "尚硅谷": "302417610",
  "恋恋风辰zack": "271469206",
  "郑城_": "329954990",
  "AIAgent开发": "316396038",
  "程序员花菜": "71239058",
  "程序员鱼皮": "12890453",
  "飞翔的企鹅编号9527": "39255636",
  "技术蛋老师": "327247876",
  "隐雾SEC": "503070487",
  "小杨一直在卷": "1683052693",
  "高考语文要逆袭": "1094388177",
  "国家玮的语文日常": "485578465",
  "高中语文-凝语素笺": "50993866",
  "早茶老师": "84521760",
  "刘老狮讲语文": "509653699",
  "OK语文": "3493281113573620",
  "阿贞爱上了语文": "3546752302975108",
  "教语文的旦旦飘香": "522107107",
  "天哥高考": "3494377953430491",
  "北大学长跳跳": "439177375",
  "萧萧竹-": "474257884",
  "高中教材帮": "3546712752786136",
  "凉学长喜欢讲数学": "438836652",
  "一数": "14229967",
  "fanxl_kw": "506123929",
  "数理余论": "389275077",
  "zzk与数": "3493093579950107",
  "一数公益课程-": "3546918974131156",
  "番茄学数": "1820388116",
  "小平哥高中数学": "487908509",
  "做数学题的老爸": "624467767",
  "北大糖的数学课": "85803565",
  "讲极难": "276194160",
  "高中数学了解一下": "56837775",
  "神奇小猪的数学课": "23289785",
  "北大刘秋龙讲数学": "1599222842",
  "高考数学张琳老师": "3493082106431858",
  "北大邱怼怼": "1851735112",
  "肖神Xmath": "2217423",
  "ToMath小火车": "2918884",
  "一英儿": "632207543",
  "英语朱博士": "1693432409",
  "维琪的英语笔记": "17573743",
  "Cathy的英语课堂": "2005814792",
  "高中英语颖姐": "14847623",
  "一只壳Ker": "29288296",
  "凯伦特Karrot": "521342409",
  "英语盖老师": "395867084",
  "晓艳教英语": "1497463202",
  "Alinda高中英语教学": "298303729",
  "教英语的千千和月月": "280764599",
  "白岸cc": "3546744403003862",
  "学姐请你吃桃桃": "396247638",
  "夏梦迪-高考物理": "53265107",
  "花傘": "299857190",
  "郭爷物理": "149335520",
  "宋承泽Physics": "10770584",
  "物理ccc": "1086769175",
  "楠叔大物理": "214004443",
  "一化儿": "1526560679",
  "化学老师李政": "476738879",
  "清越高中化学课": "1407319999",
  "韩伟化学": "96990112",
  "不伶不俐的人": "3546937032706356",
  "孙悟饭的任意门": "1118823303",
  "化学超人": "416601949",
  "枕月听香": "669690369",
  "余学长数理可视化": "3747571096883114",
  "化学教员张子涵": "407270850",
  "Teacher-Peng-化学课": "180821329",
  "芷兰轩": "298055586",
  "智姐高中化学": "3546735571896649",
  "化学YY老师": "2098154476",
  "虎皮的化学心得": "20700180",
  "云鹏生物": "3546963637176547",
  "锦城大同教育": "455710037",
  "一毛生物": "510762590",
  "小宗老师讲生物": "1730814531",
  "见医知二": "1842737120",
  "生物苏na老师": "501769170",
  "果果老师讲生物": "567884857",
  "医学苦旅": "3546734959528578",
  "李林生物": "229823308",
  "小白杨Populus生物课堂": "619088580",
  "中流邸柱": "3546664788822443",
  "一史er": "1893255165",
  "-海岛小树-": "3546644146555776",
  "谢老师讲历史": "3546725407001469",
  "汤糖躺烫唐小胖": "1169482524",
  "段sir是懂王": "402847001",
  "咩咩扬仔": "399545642",
  "秋名山智慧学神": "1753542594",
  "是彭彭诶_教历史版": "41661849",
  "袁史部落": "420218044",
  "来一杯冷静": "453844233",
  "一数er公益课堂": "3493144635115783",
  "中文系五匪子": "7920565",
  "历史老师定哥": "321084528",
  "高中地理老师-小7": "3461565468641443",
  "羊羊的地理教室": "471009583",
  "做课件的地理杨老师": "27275772",
  "LINSKY707": "1987180616",
  "地理星河馆": "502834124",
  "木慕沐的地理世界": "109210883",
  "吃掉一颗药": "66980811",
  "刘勖雯政史地": "341071568",
  "地理老师图图": "3546579407473115",
  "高中地理姜老师": "1741074410",
  "一政er": "1783648697",
  "Koi大大": "280683362",
  "高中政治研究者": "1678544209",
  "仁哥高考政治": "1872993878",
  "我是紫童": "642203764",
  "琳妈讲政治": "3494354035411221",
  "一政治儿": "1586660993",
  "政治老师爱政治": "588666649"
};

const VIDEO_INDEX = new Map(Object.entries(VIDEO_CATALOG).map(([moduleId, list]) => [moduleId, list.map((video) => ({
  ...video,
  id: `${moduleId}-${video.bvid}`,
  creator: video.author,
  url: `https://www.bilibili.com/video/${video.bvid}`,
}))]));

export function creatorUrl(creator) {
  const mid = creator.mid || CREATOR_MID[creator.name];
  return mid ? `https://space.bilibili.com/${mid}` : 'https://www.bilibili.com/';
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
  const list = VIDEO_INDEX.get(module.id) || [];
  if (!list.length) return videosForLegacyModule(module, limit);
  const subject = module.track === 'code' ? 'code' : module.subject;
  return list.slice(0, limit).map((video) => ({
    ...video,
    creatorId: '',
    level: levelForDifficulty(module.difficulty),
    topic: module.concepts?.[0] || module.title,
    subject,
  }));
}

// Fallback only for modules added after this catalog was curated.
function videosForLegacyModule(module, limit = 3) {
  const subject = module.track === 'code' ? 'code' : module.subject;
  if (!subject) return [];
  const level = levelForDifficulty(module.difficulty);
  const pool = VIDEO_CREATORS.filter((creator) => creator.subjects.includes(subject));
  const exact = pool.filter((creator) => creator.levels.includes(level));
  const others = pool.filter((creator) => !creator.levels.includes(level));
  const topic = module.concepts?.[0] || module.title;
  const suffix = subject === 'code' ? '编程' : `高中${subjectLabel(subject)}`;
  return [];
}

export function videosForQuestion(question, limit = 3) {
  if (!question) return [];
  const module = question.moduleId ? getModule(question.moduleId) : null;
  if (!module) return [];
  const list = VIDEO_INDEX.get(module.id) || [];
  if (!list.length) return [];
  const subject = module.track === 'code' ? 'code' : module.subject;
  return list.slice(0, limit).map((video) => ({
    ...video,
    creatorId: '',
    level: levelForDifficulty(question.difficulty || module.difficulty || 2),
    topic: module.concepts?.[0] || question.domain || '知识点',
    subject,
  }));
}

export function creatorsForIds(ids) {
  return ids.map((id) => CREATOR_INDEX.get(id)).filter(Boolean);
}

export const VIDEO_COUNT = VIDEO_CREATORS.length;

export const VIDEO_CATALOG_STATS = {
  modules: Object.keys(VIDEO_CATALOG).length,
  videos: Object.values(VIDEO_CATALOG).reduce((sum, list) => sum + list.length, 0),
};

export function hasVideoCatalog(moduleId) {
  return Boolean(VIDEO_CATALOG[moduleId]?.length);
}
