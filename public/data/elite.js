// Preparation intensity tiers and advanced topic cards for 985/211-oriented study.
// Scores are planning references, not admission guarantees; actual cutoffs vary
// by province, subject combination and year.

export const TARGET_TIERS = [
  {
    id: 'foundation',
    name: '稳基础',
    short: '本科',
    score: 500,
    weeklyHours: 8,
    dailyMinutes: 45,
    desc: '先把概念与常规题做稳，不追求压轴。',
  },
  {
    id: '211',
    name: '211',
    short: '211',
    score: 600,
    weeklyHours: 12,
    dailyMinutes: 60,
    desc: '常规题稳定，开始系统处理中档综合题。',
  },
  {
    id: '985',
    name: '985',
    short: '985',
    score: 630,
    weeklyHours: 18,
    dailyMinutes: 90,
    desc: '中档题提速，压轴题拿前两问，错题 48 小时内回炉。',
  },
  {
    id: 'top985',
    name: '顶尖 985',
    short: 'C9',
    score: 660,
    weeklyHours: 22,
    dailyMinutes: 120,
    desc: '压轴与跨模块综合为主，严格限时与复盘。',
  },
  {
    id: 'zju',
    name: '浙大冲刺',
    short: 'ZJU',
    score: 670,
    weeklyHours: 24,
    dailyMinutes: 120,
    desc: '参考 2025 浙大浙江普通类投档：物理 659 / 不限 668；热门专业更高，按位次与专业校准。',
  },
];

export const DEFAULT_TIER = '985';

export const TIER_SUBJECT_SCORES = {
  foundation: { chinese: 100, math: 105, english: 105, physics: 65, chemistry: 65, biology: 65, history: 65, geography: 65, politics: 65 },
  '211': { chinese: 112, math: 122, english: 122, physics: 78, chemistry: 76, biology: 76, history: 75, geography: 76, politics: 76 },
  '985': { chinese: 120, math: 135, english: 135, physics: 85, chemistry: 82, biology: 82, history: 82, geography: 83, politics: 83 },
  top985: { chinese: 126, math: 142, english: 142, physics: 92, chemistry: 88, biology: 88, history: 88, geography: 89, politics: 89 },
  zju: { chinese: 128, math: 143, english: 143, physics: 94, chemistry: 90, biology: 90, history: 90, geography: 90, politics: 90 },
};

export const ELITE_TOPICS = [
  // 数学
  {
    id: 'math-derivative-final',
    subject: 'math',
    moduleId: 'math-g3a-1',
    title: '导数压轴：隐零点与极值点偏移',
    level: '培优',
    why: '从「会求导」升级到「用导数证明不等式」，是 985 数学拉开差距的核心。',
    drill: '精做 3 道：一道隐零点、一道极值点偏移、一道含参分类；只写关键构造。',
  },
  {
    id: 'math-conic',
    subject: 'math',
    moduleId: 'math-g3a-2',
    title: '圆锥曲线：定点定值与范围',
    level: '培优',
    why: '解析几何的难点不在联立，而在设参、消参与条件的等价转化。',
    drill: '限时 20 分钟完成一道定点题；再用 5 分钟写「为什么这样设直线」。',
  },
  {
    id: 'math-parameter',
    subject: 'math',
    moduleId: 'math-g2b-2',
    title: '含参讨论与恒成立',
    level: '拔高',
    why: '分类讨论的完整性，是 985 线附近最容易丢步骤分的地方。',
    drill: '做 2 道含参单调性题，先在草稿上写分类标准，再动笔。',
  },
  {
    id: 'math-probability',
    subject: 'math',
    moduleId: 'math-g2b-1',
    title: '概率统计创新题',
    level: '拔高',
    why: '新高考概率题阅读量大，先建模再计算，不能套旧题型。',
    drill: '精读 2 道长题干，先画「状态/事件」图，再列式。',
  },
  {
    id: 'math-choice-final',
    subject: 'math',
    moduleId: 'math-g3b-1',
    title: '选填压轴：特值、数形结合与排除',
    level: '培优',
    why: '选填题的性价比最高：用 3 分钟拿到 5 分，靠的是策略而非硬算。',
    drill: '限时 40 分钟做 16 道选填，记录每题使用的方法。',
  },

  // 语文
  {
    id: 'chinese-info',
    subject: 'chinese',
    moduleId: 'chinese-g2b-1',
    title: '信息类多文本：选项陷阱与跨材料整合',
    level: '拔高',
    why: '信息类阅读的失分常来自「偷换概念/以偏概全」，不是读不懂。',
    drill: '做 2 组多文本，给每个错项标注设错类型。',
  },
  {
    id: 'chinese-classical',
    subject: 'chinese',
    moduleId: 'chinese-g3a-2',
    title: '文言翻译：踩分点与特殊句式',
    level: '拔高',
    why: '985 语文的差距常在文言翻译的实词与句式，必须逐点落实。',
    drill: '每天 2 句，先圈踩分点，再翻译，最后对照评分点。',
  },
  {
    id: 'chinese-poetry',
    subject: 'chinese',
    moduleId: 'chinese-g2a-1',
    title: '诗歌比较鉴赏：意象与手法',
    level: '培优',
    why: '比较题不是分别翻译，而是找「同中异、异中同」。',
    drill: '选 2 首同题材诗，列一张「意象—手法—情感」对照表。',
  },
  {
    id: 'chinese-essay',
    subject: 'chinese',
    moduleId: 'chinese-g3b-2',
    title: '考场作文：思辨结构与反方视角',
    level: '培优',
    why: '高分作文的差别不在辞藻，而在能否回应反方、把观点推进一层。',
    drill: '用同一材料写 2 个不同立意，各列 3 个分论点。',
  },

  // 英语
  {
    id: 'english-continuation',
    subject: 'english',
    moduleId: 'english-g2b-2',
    title: '读后续写：情节弧与高级描写',
    level: '培优',
    why: '续写先要「情节合理」，再谈语言；很多低分不是词汇少，而是逻辑断。',
    drill: '拆 3 篇范文的情节线，仿写 1 段动作 + 1 段心理。',
  },
  {
    id: 'english-seven',
    subject: 'english',
    moduleId: 'english-g2a-2',
    title: '七选五：代词、复现与逻辑连接',
    level: '拔高',
    why: '七选五考的是语篇结构，先找主题句和指代，再选选项。',
    drill: '做 5 篇，每篇标出空格前后的逻辑词与代词指代。',
  },
  {
    id: 'english-long-sentence',
    subject: 'english',
    moduleId: 'english-g2b-1',
    title: '长难句：主干、从句与非谓语',
    level: '拔高',
    why: '阅读速度卡住，往往不是词汇，而是不会快速找主干。',
    drill: '每天拆 3 句：先划主谓宾，再标从句和非谓语。',
  },
  {
    id: 'english-writing',
    subject: 'english',
    moduleId: 'english-g3a-2',
    title: '应用文与续写的高级表达',
    level: '培优',
    why: '高级表达不是生僻词，而是准确、简洁、有衔接。',
    drill: '把一篇普通作文改写出 5 处升级句，并说明升级理由。',
  },

  // 物理
  {
    id: 'physics-multiprocess',
    subject: 'physics',
    moduleId: 'physics-g3a-1',
    title: '力学多过程：临界、能量与图像',
    level: '培优',
    why: '压轴题的第一步是拆过程，第二步才是列方程；过程图画错，后面全错。',
    drill: '精做 2 道多过程题，先画 v-t 图与受力图，再列式。',
  },
  {
    id: 'physics-combined-field',
    subject: 'physics',
    moduleId: 'physics-g3a-2',
    title: '组合场：粒子运动与边界',
    level: '培优',
    why: '组合场题考「场—力—运动—几何」的连续翻译。',
    drill: '做 1 道组合场压轴，只求前两问，写清每段运动性质。',
  },
  {
    id: 'physics-induction',
    subject: 'physics',
    moduleId: 'physics-g2b-2',
    title: '电磁感应：双杆、图像与能量',
    level: '拔高',
    why: '双杆问题的核心是「谁在切割、谁在受力、能量去哪」。',
    drill: '做 2 道双杆题，画电流方向与受力方向，列动量/能量方程。',
  },
  {
    id: 'physics-experiment',
    subject: 'physics',
    moduleId: 'physics-g3b-1',
    title: '实验设计：变量、对照与误差',
    level: '拔高',
    why: '实验题不是背步骤，而是解释「为什么这样测」。',
    drill: '重做 3 个高考实验，写「目的—变量—关键操作—误差来源」。',
  },

  // 化学
  {
    id: 'chem-process',
    subject: 'chemistry',
    moduleId: 'chemistry-g3a-1',
    title: '工业流程：除杂、分离与产率',
    level: '培优',
    why: '流程题考的是「每一步为什么加这个试剂」，不是方程式默写。',
    drill: '精做 2 道流程题，给每一步标注目的与离子去向。',
  },
  {
    id: 'chem-equilibrium-image',
    subject: 'chemistry',
    moduleId: 'chemistry-g2a-1',
    title: '反应原理：多变量图像与平衡常数',
    level: '培优',
    why: '图像题的难点是「先拐先平」与「定一议二」。',
    drill: '做 3 道图像题，先判断变量，再解释曲线变化。',
  },
  {
    id: 'chem-organic',
    subject: 'chemistry',
    moduleId: 'chemistry-g3a-2',
    title: '有机推断：官能团与同分异构',
    level: '拔高',
    why: '有机大题的突破口是反应条件与官能团转化。',
    drill: '做 2 道推断，先写官能团转化链，再补同分异构。',
  },
  {
    id: 'chem-experiment',
    subject: 'chemistry',
    moduleId: 'chemistry-g3b-1',
    title: '实验评价：方案、现象与安全',
    level: '拔高',
    why: '实验评价要同时看「能不能做、现象是否明显、是否安全」。',
    drill: '写 3 个实验的改进方案，各指出原方案 1 个问题。',
  },

  // 生物
  {
    id: 'bio-genetics',
    subject: 'biology',
    moduleId: 'biology-g2a-1',
    title: '遗传系谱：概率与遗传图解',
    level: '培优',
    why: '遗传题失分多在「判断显隐/基因位置」与概率连乘。',
    drill: '做 2 道系谱图，先写判断依据，再算概率。',
  },
  {
    id: 'bio-photosynthesis',
    subject: 'biology',
    moduleId: 'biology-g1a-2',
    title: '光合呼吸：多曲线与限制因素',
    level: '拔高',
    why: '曲线题要先确定自变量，再找交点、拐点与限制因素。',
    drill: '做 2 道曲线题，给每段曲线写「限制因素是什么」。',
  },
  {
    id: 'bio-experiment',
    subject: 'biology',
    moduleId: 'biology-g3b-1',
    title: '实验设计：变量、对照与结论',
    level: '培优',
    why: '实验设计题要用「单一变量 + 对照 + 重复」组织语言。',
    drill: '写 2 个完整实验方案，互相检查变量是否唯一。',
  },
  {
    id: 'bio-ecosystem',
    subject: 'biology',
    moduleId: 'biology-g2b-2',
    title: '生态系统：能量流动与物质循环',
    level: '拔高',
    why: '能量计算题的关键是「同化量」与「摄入量」的区分。',
    drill: '做 2 道能量流动计算，画能量去向图。',
  },

  // 历史
  {
    id: 'history-source',
    subject: 'history',
    moduleId: 'history-g2b-2',
    title: '史料实证：价值、互证与局限',
    level: '培优',
    why: '史料题不是概括材料，而是判断「这则材料能证明什么、不能证明什么」。',
    drill: '对同一事件找 3 则史料，写各自价值与局限。',
  },
  {
    id: 'history-frame',
    subject: 'history',
    moduleId: 'history-g3a-1',
    title: '通史框架：政治—经济—思想',
    level: '拔高',
    why: '大题调用史实慢，往往是脑中没有可检索的框架。',
    drill: '做 4 张跨朝代专题表，每张不超过 8 个关键词。',
  },
  {
    id: 'history-essay',
    subject: 'history',
    moduleId: 'history-g3a-2',
    title: '中外关联小论文：论点与证据',
    level: '培优',
    why: '小论文得分靠「观点明确 + 史实准确 + 逻辑递进」。',
    drill: '写 1 篇 200 字小论文，限定 3 个史实、1 个反方。',
  },

  // 地理
  {
    id: 'geo-process',
    subject: 'geography',
    moduleId: 'geography-g3a-1',
    title: '自然地理过程：因果链与时间尺度',
    level: '培优',
    why: '过程题要按「起因—过程—结果」写，不能只写结论。',
    drill: '选 3 个地貌/气候现象，各写 4 步因果链。',
  },
  {
    id: 'geo-region',
    subject: 'geography',
    moduleId: 'geography-g3b-1',
    title: '区域案例：定位、特征与措施',
    level: '拔高',
    why: '区域题先定位，再调用自然/人文要素，最后落到可持续措施。',
    drill: '做 2 个区域案例，画「位置—条件—问题—措施」四格。',
  },
  {
    id: 'geo-resource',
    subject: 'geography',
    moduleId: 'geography-g2b-2',
    title: '资源安全：供需、运输与储备',
    level: '培优',
    why: '资源安全题要用「开源、节流、储备、合作」四条路径。',
    drill: '选一个资源，写 4 条安全措施并说明依据。',
  },

  // 政治
  {
    id: 'pol-philosophy',
    subject: 'politics',
    moduleId: 'politics-g1b-2',
    title: '哲学主观题：原理—材料—结论',
    level: '拔高',
    why: '哲学题不是堆原理，而是「原理 + 材料对应 + 方法论」。',
    drill: '精做 3 道哲学题，每道只写 2 个原理，但材料对应要具体。',
  },
  {
    id: 'pol-logic',
    subject: 'politics',
    moduleId: 'politics-g2b-2',
    title: '逻辑与思维：推理规则与错误识别',
    level: '培优',
    why: '逻辑题考规则，不考语感；先写前提，再判形式。',
    drill: '做 10 道逻辑题，每题写「前提—形式—结论」。',
  },
  {
    id: 'pol-current',
    subject: 'politics',
    moduleId: 'politics-g3a-1',
    title: '时政热点：事件—原理—设问',
    level: '拔高',
    why: '时政不是背新闻，而是用学科语言解释事件。',
    drill: '每周做 1 张时政卡：事件、3 个原理、2 个设问。',
  },
  {
    id: 'pol-law',
    subject: 'politics',
    moduleId: 'politics-g2b-1',
    title: '法律案例：权利、合同与诉讼',
    level: '拔高',
    why: '法律题要按「主体—行为—权利/义务—责任」分析。',
    drill: '分析 2 个案例，画主体关系图，再写结论。',
  },

  // 高一入口的拔高衔接：让冲顶任务在早期也有明确落点
  {
    id: 'math-g1-function',
    subject: 'math',
    moduleId: 'math-g1a-1',
    title: '函数性质综合：奇偶、单调与最值',
    level: '拔高',
    why: '高一函数是整个高中数学的地基，早一点做性质综合，后面导数与不等式会轻很多。',
    drill: '做 3 道函数性质综合题，每题先画图，再写代数证明。',
  },
  {
    id: 'physics-g1-motion',
    subject: 'physics',
    moduleId: 'physics-g1a-1',
    title: '运动图像与追及相遇',
    level: '拔高',
    why: '图像题是物理的第一个分水岭：先读斜率/面积，再列方程。',
    drill: '做 2 道追及题，画 v-t 图，标出相遇条件。',
  },
  {
    id: 'chem-g1-mole',
    subject: 'chemistry',
    moduleId: 'chemistry-g1a-1',
    title: '化学计量与 NA 综合判断',
    level: '拔高',
    why: 'NA 题看似简单，实际同时考物质状态、电子转移与可逆反应。',
    drill: '做 6 道 NA 判断题，每道写「陷阱在哪」。',
  },
  {
    id: 'bio-g1-cell',
    subject: 'biology',
    moduleId: 'biology-g1a-1',
    title: '细胞结构与功能综合',
    level: '拔高',
    why: '高一生物的高分起点是「结构—功能—过程」三者对应。',
    drill: '画一张细胞结构功能图，标出 5 个「结构决定功能」的例子。',
  },
  {
    id: 'chinese-g1-argument',
    subject: 'chinese',
    moduleId: 'chinese-g1a-1',
    title: '论述类文本：论证链与选项陷阱',
    level: '拔高',
    why: '高一就要建立「论点—论据—论证」的阅读框架，而不是凭语感选。',
    drill: '精读 2 篇论述文，画出论证链，给每个错项标设错类型。',
  },
  {
    id: 'english-g1-grammar',
    subject: 'english',
    moduleId: 'english-g1a-1',
    title: '词汇语法地基：句子成分与易错点',
    level: '拔高',
    why: '英语提分不是背更多词，而是先把句子主干和词性转换弄准。',
    drill: '拆 10 个长句的主谓宾，整理 5 个高频词性转换。',
  },
  {
    id: 'history-g1-institution',
    subject: 'history',
    moduleId: 'history-g1a-1',
    title: '先秦秦汉：制度比较与史料阅读',
    level: '拔高',
    why: '早期通史要先搭制度框架，后面材料题才有可调用的史实。',
    drill: '做一张「分封—郡县」比较表，各配 2 条史料。',
  },
  {
    id: 'geo-g1-earth',
    subject: 'geography',
    moduleId: 'geography-g1a-1',
    title: '地球运动：光照图与时间计算',
    level: '拔高',
    why: '地球运动是地理最像理科的部分，必须用图和时间线推理。',
    drill: '做 2 道光照图题，先标晨昏线，再算地方时。',
  },
  {
    id: 'pol-g1-economy',
    subject: 'politics',
    moduleId: 'politics-g1a-1',
    title: '经济概念辨析：制度与市场',
    level: '拔高',
    why: '政治主观题先要概念准确，再谈材料；混淆制度与市场是常见失分点。',
    drill: '整理 8 组易混概念，每组用一句话区分。',
  },

  // ZJU 冲刺：更强调跨步骤、跨模块与限时表达
  {
    id: 'zju-math-inequality',
    subject: 'math',
    moduleId: 'math-g3a-1',
    title: 'ZJU：导数与数列不等式放缩',
    level: '培优',
    zju: true,
    why: '浙大层次的数学差距常在「构造函数 + 放缩」的完整证明，而不是会求导。',
    drill: '限时 20 分钟：完成一道数列不等式，写出放缩依据与取等条件。',
  },
  {
    id: 'zju-math-conic',
    subject: 'math',
    moduleId: 'math-g3a-2',
    title: 'ZJU：解析几何非对称韦达与定点',
    level: '培优',
    zju: true,
    why: '非对称韦达、设线方式与定点定值是压轴区分点。',
    drill: '精做 1 道非对称韦达题，写清「设线—联立—消参—定值」四步。',
  },
  {
    id: 'zju-physics-spring',
    subject: 'physics',
    moduleId: 'physics-g3a-1',
    title: 'ZJU：多体碰撞与弹簧振子',
    level: '培优',
    zju: true,
    why: '多体 + 弹簧题同时考动量、能量与过程分段，是理综压轴的常见组合。',
    drill: '做 1 道三物体弹簧题，先画速度/位移图像，再列动量与能量方程。',
  },
  {
    id: 'zju-physics-field',
    subject: 'physics',
    moduleId: 'physics-g3a-2',
    title: 'ZJU：复合场临界与轨迹',
    level: '培优',
    zju: true,
    why: '复合场的难点是几何边界与临界条件，计算量反而不是第一位。',
    drill: '做 1 道复合场题，先画轨迹草图，标出「恰好不穿出」的几何条件。',
  },
  {
    id: 'zju-chem-equilibrium',
    subject: 'chemistry',
    moduleId: 'chemistry-g2a-1',
    title: 'ZJU：多平衡体系与图像',
    level: '培优',
    zju: true,
    why: '多平衡、滴定曲线与分布系数图，是化学高分段的综合区分点。',
    drill: '精做 2 道多平衡图像题，写「先拐先平、定一议二」的判断依据。',
  },
  {
    id: 'zju-bio-genetics',
    subject: 'biology',
    moduleId: 'biology-g2a-1',
    title: 'ZJU：基因定位与遗传实验设计',
    level: '培优',
    zju: true,
    why: '遗传实验设计要同时写清「选材—交配—预期—结论」，不能只算概率。',
    drill: '写 1 个完整基因定位方案，包含正反交与预期结果。',
  },
  {
    id: 'zju-chinese-essay',
    subject: 'chinese',
    moduleId: 'chinese-g3b-2',
    title: 'ZJU：思辨作文的概念界定与反方',
    level: '培优',
    zju: true,
    why: '高分作文的差距在概念是否界定清楚、反方是否被真正回应。',
    drill: '同一材料写 2 个立意：一个主流、一个反直觉；各列 3 个分论点。',
  },
  {
    id: 'zju-english-continuation',
    subject: 'english',
    moduleId: 'english-g2b-2',
    title: 'ZJU：读后续写多线索收束',
    level: '培优',
    zju: true,
    why: '续写高分不只靠高级词，而是多条线索在结尾合理收束。',
    drill: '拆 2 篇高分续写，画「线索—转折—收束」图，仿写结尾段。',
  },
  {
    id: 'zju-history-essay',
    subject: 'history',
    moduleId: 'history-g3a-2',
    title: 'ZJU：小论文观点—论证—升华',
    level: '培优',
    zju: true,
    why: '历史小论文要有明确观点、至少 3 个史实和一层升华。',
    drill: '限时 15 分钟写 250 字小论文，标出观点句、史实句、升华句。',
  },
  {
    id: 'zju-geo-process',
    subject: 'geography',
    moduleId: 'geography-g3a-1',
    title: 'ZJU：自然地理多要素耦合过程',
    level: '培优',
    zju: true,
    why: '地理高分段要能写出多要素耦合的因果链，而不是罗列知识点。',
    drill: '选 1 个区域，画「气候—水文—地貌—人类活动」耦合图并写 4 步链。',
  },
  {
    id: 'zju-politics-philosophy',
    subject: 'politics',
    moduleId: 'politics-g1b-2',
    title: 'ZJU：哲学矛盾分析法综合',
    level: '培优',
    zju: true,
    why: '哲学主观题要用「原理 + 材料 + 方法论」三层推进，不能只背原理。',
    drill: '精做 2 道矛盾分析法题，每道写 2 个原理并逐句对应材料。',
  },
];

export const ELITE_HABITS = [
  {
    id: 'timed',
    title: '每周一次整卷限时',
    desc: '按高考时间做完整套卷，重点练时间分配，不是刷题量。',
  },
  {
    id: 'error-48',
    title: '错题 48 小时内回炉',
    desc: '当天标记，第二天重做；只看答案不复盘，等于没做。',
  },
  {
    id: 'final-two',
    title: '压轴只拿前两问',
    desc: '顶尖 985 的差距在基础题不丢分；压轴第三问允许策略性放弃。',
  },
  {
    id: 'explain',
    title: '每周讲清 3 个难点',
    desc: '能用自己的话讲清条件、步骤和易错点，才算真正掌握。',
  },
];

const TOPIC_INDEX = new Map(ELITE_TOPICS.map((topic) => [topic.id, topic]));

export function tierOf(state) {
  const id = state?.profile?.targetTier || DEFAULT_TIER;
  return TARGET_TIERS.find((tier) => tier.id === id) || TARGET_TIERS.find((tier) => tier.id === DEFAULT_TIER);
}

export function isEliteTier(state) {
  return ['985', 'top985', 'zju'].includes(tierOf(state).id);
}

export function tierSubjectScore(state, subjectId) {
  return TIER_SUBJECT_SCORES[tierOf(state).id]?.[subjectId] || 0;
}

export function eliteTopicsForModule(moduleId) {
  return ELITE_TOPICS.filter((topic) => topic.moduleId === moduleId);
}

export function eliteTopicForModule(module, preferZju = false) {
  if (!module || module.track !== 'highschool') return null;
  const direct = eliteTopicsForModule(module.id);
  if (direct.length) {
    return (preferZju ? direct.find((topic) => topic.zju) : null) || direct[0];
  }
  const fallback = ELITE_TOPICS.filter((topic) => topic.subject === module.subject);
  return (preferZju ? fallback.find((topic) => topic.zju) : null) || fallback[0] || null;
}

export function topicById(id) {
  return TOPIC_INDEX.get(id) || null;
}
