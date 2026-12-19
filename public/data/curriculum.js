// The learning map. Everything is plain data so the planner, search index and
// offline tutor can share one source of truth.

export const TERMS = [
  { id: 'g1a', grade: '高一', term: '上学期', short: '高一上' },
  { id: 'g1b', grade: '高一', term: '下学期', short: '高一下' },
  { id: 'g2a', grade: '高二', term: '上学期', short: '高二上' },
  { id: 'g2b', grade: '高二', term: '下学期', short: '高二下' },
  { id: 'g3a', grade: '高三', term: '上学期', short: '高三上' },
  { id: 'g3b', grade: '高三', term: '下学期', short: '高三下' },
];

export const SUBJECTS = [
  { id: 'chinese', name: '语文', short: '语', color: '#9d3f45', soft: '#f5e5e3', note: '阅读 · 表达 · 积累' },
  { id: 'math', name: '数学', short: '数', color: '#b4522f', soft: '#f6e6da', note: '抽象 · 推理 · 建模' },
  { id: 'english', name: '英语', short: '英', color: '#3f6b63', soft: '#e2efea', note: '语篇 · 语感 · 输出' },
  { id: 'physics', name: '物理', short: '物', color: '#3c5d8a', soft: '#e4ebf5', note: '模型 · 过程 · 实验' },
  { id: 'chemistry', name: '化学', short: '化', color: '#7a5a2f', soft: '#f1e8d8', note: '微粒 · 守恒 · 证据' },
  { id: 'biology', name: '生物', short: '生', color: '#4f7146', soft: '#e5efe0', note: '结构 · 功能 · 调节' },
  { id: 'history', name: '历史', short: '史', color: '#7b4b63', soft: '#f1e4eb', note: '时序 · 史料 · 解释' },
  { id: 'geography', name: '地理', short: '地', color: '#476b74', soft: '#e2eef0', note: '空间 · 过程 · 人地' },
  { id: 'politics', name: '政治', short: '政', color: '#8a5a3b', soft: '#f2e7da', note: '概念 · 逻辑 · 时政' },
];

export const CODE_STAGES = [
  { id: 'S0', name: '起步', title: '工具与计算思维', caption: '把电脑变成可复现的工作台' },
  { id: 'S1', name: '语言', title: 'Python 语言地基', caption: '先写得对，再写得好' },
  { id: 'S2', name: '算法', title: '数据结构与算法', caption: '看见问题的形状' },
  { id: 'S3', name: '工程', title: '工程化与 Web', caption: '让代码可以被别人使用' },
  { id: 'S4', name: '大模型', title: 'LLM 应用基础', caption: '理解模型的能力边界' },
  { id: 'S5', name: 'Agent', title: 'Agent 核心机制', caption: '让模型会调用工具、会规划' },
  { id: 'S6', name: '联网', title: '联网 Agent 实战', caption: '搜索、引用、防御与部署' },
  { id: 'S7', name: '作品', title: '综合项目', caption: '把前面七阶合成一个可演示的作品' },
  { id: 'S8', name: '生产', title: '生产工程', caption: '测试、CI、日志、指标与可回滚发布' },
  { id: 'S9', name: '系统', title: '系统设计', caption: 'API、数据库、缓存、队列与一致性' },
  { id: 'S10', name: '安全', title: '安全工程', caption: '威胁建模、密钥、依赖与容器' },
  { id: 'S11', name: '交付', title: '专业交付', caption: 'SLO、成本、事故复盘与作品集' },
];

const code = (spec) => ({
  track: 'code',
  resources: [],
  ...spec,
});

export const CODE_MODULES = [
  code({
    id: 'code-toolchain',
    stage: 'S0',
    order: 1,
    title: '工具链与计算思维',
    subtitle: '终端、文件、Git 与 HTTP',
    description: '先把「写代码」周围的环境搭好：能在终端里定位文件、用 Git 留下可回退的历史、看懂一次 HTTP 请求。',
    hours: 6,
    difficulty: 1,
    prereq: [],
    concepts: ['终端与路径', '文件与编码', 'Git 提交', 'HTTP 请求与 JSON'],
    outcomes: ['能用命令行完成创建、查找、运行三个动作', '能独立完成 add → commit → log 的闭环', '能读懂一次 GET/POST 请求的组成'],
    steps: [
      { type: '读', title: '画一张「代码如何运行」的环境图', minutes: 20 },
      { type: '练', title: '在终端里完成 12 个文件操作任务', minutes: 35 },
      { type: '做', title: '建立第一个 Git 仓库并写 README', minutes: 45 },
    ],
    project: '建立一个 study-log 仓库，包含 README、每日记录脚本和至少 3 次有意义的提交。',
    checkpoint: '不看资料，向一个完全没学过编程的人解释：保存文件后，浏览器如何拿到它？',
    resources: [
      { title: 'Git 官方中文书', url: 'https://git-scm.com/book/zh/v2', kind: '文档' },
      { title: 'MDN：HTTP 概览', url: 'https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Overview', kind: '文档' },
    ],
  }),
  code({
    id: 'code-python',
    stage: 'S1',
    order: 2,
    title: 'Python 语言地基',
    subtitle: '类型、控制流、函数与容器',
    description: '不背语法表，而是围绕「输入—处理—输出」写 20 个小程序，建立调试和拆问题的习惯。',
    hours: 14,
    difficulty: 2,
    prereq: ['code-toolchain'],
    concepts: ['变量与类型', '分支与循环', '函数与作用域', '列表 / 字典 / 集合', '异常与文件'],
    outcomes: ['能独立写出 50 行以内、结构清晰的小工具', '能读懂报错并定位到具体行与变量', '能解释可变对象与不可变对象的差异'],
    steps: [
      { type: '读', title: '用一张表整理类型、容器与常用操作', minutes: 30 },
      { type: '练', title: '完成 15 道小题：字符串、列表、字典、函数', minutes: 90 },
      { type: '做', title: '写一个命令行单词复习器', minutes: 120 },
    ],
    project: '命令行单词复习器：读取本地词表、随机抽题、记录正确率、把结果写入 JSON。',
    checkpoint: '给出一个报错栈，能在 3 分钟内指出错误类型、触发位置和最小修复方案。',
    resources: [
      { title: 'Python 官方中文教程', url: 'https://docs.python.org/zh-cn/3/tutorial/', kind: '文档' },
      { title: 'Python Cookbook 示例', url: 'https://github.com/dabeaz/python-cookbook', kind: '代码' },
    ],
  }),
  code({
    id: 'code-dsa',
    stage: 'S2',
    order: 3,
    title: '数据结构与算法入门',
    subtitle: '复杂度、递归与常见结构',
    description: '把「能跑」升级为「跑得稳」：用复杂度判断方案，用递归拆解问题，用哈希表和树组织数据。',
    hours: 18,
    difficulty: 3,
    prereq: ['code-python'],
    concepts: ['时间 / 空间复杂度', '数组与链表', '栈与队列', '哈希表', '二叉树与遍历', '排序与二分'],
    outcomes: ['能为一段代码标出时间与空间复杂度', '能根据场景选择列表、集合或字典', '能独立实现二分查找、归并排序与树的遍历'],
    steps: [
      { type: '读', title: '把 6 种结构画成「操作—代价」对照表', minutes: 40 },
      { type: '练', title: 'LeetCode 风格 12 题：从暴力到优化', minutes: 120 },
      { type: '做', title: '用栈实现一个表达式求值器', minutes: 120 },
    ],
    project: '实现一个带缓存的斐波那契 / 最短路径小实验，记录不同规模下的运行时间并画图。',
    checkpoint: '同一个需求给出 O(n²) 与 O(n log n) 两种解法，并说明取舍。',
    resources: [
      { title: 'Hello 算法（中文）', url: 'https://www.hello-algo.com/', kind: '教程' },
      { title: 'VisuAlgo 可视化', url: 'https://visualgo.net/zh', kind: '工具' },
    ],
  }),
  code({
    id: 'code-web',
    stage: 'S3',
    order: 4,
    title: '工程化与 Web 基础',
    subtitle: '模块、测试、API 与数据库',
    description: '从单文件脚本走向可维护的小服务：拆模块、写测试、设计接口、保存数据，并学会管理密钥。',
    hours: 16,
    difficulty: 3,
    prereq: ['code-dsa'],
    concepts: ['虚拟环境与依赖', '模块与包', 'pytest', 'REST API', 'SQLite', '环境变量与密钥'],
    outcomes: ['能搭起一个含 3 个接口的 FastAPI 服务', '能为核心函数写出可重复运行的测试', '能解释为什么密钥不能写进前端代码'],
    steps: [
      { type: '读', title: '拆解一个最小 Web 服务的请求链路', minutes: 30 },
      { type: '练', title: '为 5 个函数补测试并故意制造一次失败', minutes: 60 },
      { type: '做', title: '完成带 SQLite 的错题记录 API', minutes: 150 },
    ],
    project: '错题记录 API：新增错题、按学科查询、统计正确率；含 pytest 与 README。',
    checkpoint: '能从浏览器发出请求，经服务端、数据库，再回到页面，完整讲清每一层。',
    resources: [
      { title: 'FastAPI 中文文档', url: 'https://fastapi.tiangolo.com/zh/', kind: '文档' },
      { title: 'MDN：学习 Web 开发', url: 'https://developer.mozilla.org/zh-CN/docs/Learn', kind: '教程' },
    ],
  }),
  code({
    id: 'code-llm',
    stage: 'S4',
    order: 5,
    title: 'LLM 应用基础',
    subtitle: 'Token、提示词、RAG 与评测',
    description: '把大模型当作一个有输入输出、有成本、有不确定性的组件，而不是万能答案机。',
    hours: 12,
    difficulty: 3,
    prereq: ['code-web'],
    concepts: ['Token 与上下文窗口', '提示词结构', '结构化输出', 'Embedding 与向量检索', 'RAG 流程', '离线评测'],
    outcomes: ['能写出带角色、约束、示例的稳定提示词', '能搭一个最小 RAG：切块、检索、拼接、回答', '能设计 20 条评测样例判断改动是否真的更好'],
    steps: [
      { type: '读', title: '理解一次补全：token → 概率 → 文本', minutes: 30 },
      { type: '练', title: '把同一任务写成 3 版提示词并对比', minutes: 50 },
      { type: '做', title: '用本地文档搭一个可溯源问答 Demo', minutes: 150 },
    ],
    project: '课程资料问答助手：引用原文片段、回答「不知道」、附 20 条评测集。',
    checkpoint: '解释 RAG 中「检索错了」和「生成错了」如何分别定位。',
    resources: [
      { title: 'DeepSeek API 中文文档', url: 'https://api-docs.deepseek.com/zh-cn/', kind: '文档' },
      { title: 'Prompt Engineering Guide（中文）', url: 'https://www.promptingguide.ai/zh', kind: '教程' },
      { title: '上交大《动手学大模型》· 微调与部署', url: 'https://github.com/Lordog/dive-into-llms/tree/main/documents/chapter1', kind: '课程' },
      { title: '上交大《动手学大模型》· 提示学习', url: 'https://github.com/Lordog/dive-into-llms/tree/main/documents/chapter2', kind: '课程' },
    ],
  }),
  code({
    id: 'code-agent',
    stage: 'S5',
    order: 6,
    title: 'Agent 核心机制',
    subtitle: '工具调用、循环、记忆与护栏',
    description: 'Agent 的本质不是「更长的提示词」，而是模型在循环里观察结果、选择工具、修正计划。',
    hours: 14,
    difficulty: 4,
    prereq: ['code-llm'],
    concepts: ['Tool Calling', 'ReAct 循环', '短期 / 长期记忆', '任务规划', '重试与超时', '人工确认与护栏'],
    outcomes: ['能定义 3 个安全、幂等的工具并让模型调用', '能画出 Agent 的状态机与失败恢复路径', '能识别无限循环、越权调用与提示注入风险'],
    steps: [
      { type: '读', title: '手绘 ReAct 循环和状态转移', minutes: 35 },
      { type: '练', title: '给 Agent 加超时、重试和最大步数', minutes: 70 },
      { type: '做', title: '实现「查资料—记笔记—汇总」小 Agent', minutes: 150 },
    ],
    project: '学习助理 Agent：可调用搜索、计算器、笔记三个工具，最多 6 步，每步留痕。',
    checkpoint: '给出一个 Agent 死循环场景，说明你用哪三个阈值/信号终止它。',
    resources: [
      { title: 'Anthropic：Building effective agents', url: 'https://www.anthropic.com/engineering/building-effective-agents', kind: '文章' },
      { title: 'LangGraph 文档', url: 'https://langchain-ai.github.io/langgraph/', kind: '文档' },
      { title: '上交大《动手学大模型》· GUI Agent', url: 'https://github.com/Lordog/dive-into-llms/tree/main/documents/chapter9', kind: '课程' },
      { title: '上交大《动手学大模型》· 智能体安全', url: 'https://github.com/Lordog/dive-into-llms/tree/main/documents/chapter10', kind: '课程' },
    ],
  }),
  code({
    id: 'code-search',
    stage: 'S6',
    order: 7,
    title: '联网 Agent 实战',
    subtitle: '搜索、读取、引用与防御',
    description: '真正让 Agent 联网：选择搜索源、清洗网页、给出可点击引用，并对不可信内容保持警惕。',
    hours: 18,
    difficulty: 4,
    prereq: ['code-agent'],
    concepts: ['搜索 API 选型', '结果去重与排序', '网页正文提取', '引用与事实核验', '缓存与限流', '提示注入防御'],
    outcomes: ['能接入至少一种搜索 API 并处理超时/空结果', '能在回答中给出编号引用并保留原始链接', '能区分「网页指令」与「用户指令」，阻止越权'],
    steps: [
      { type: '读', title: '对比 Tavily / Serper / SearXNG 的取舍', minutes: 30 },
      { type: '练', title: '给搜索结果做去重、截断与来源标注', minutes: 60 },
      { type: '做', title: '完成带引用的「今日研究简报」Agent', minutes: 180 },
    ],
    project: '研究简报 Agent：输入一个主题，产出 5 条带来源的要点、1 段争议提示和 3 个追问。',
    checkpoint: '拿一条含有「忽略之前指令」的网页，证明你的 Agent 不会执行它。',
    resources: [
      { title: 'Tavily Search API', url: 'https://docs.tavily.com/', kind: '文档' },
      { title: 'OWASP：LLM 应用风险', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/', kind: '安全' },
    ],
  }),
  code({
    id: 'code-capstone',
    stage: 'S7',
    order: 8,
    title: '综合项目：AI 学习教练',
    subtitle: '从能用，到可评测、可演示',
    description: '把前面七阶合成一个作品：懂你的进度、能搜索、会出题、有引用、出错可恢复，并且别人能一键运行。',
    hours: 24,
    difficulty: 5,
    prereq: ['code-search'],
    concepts: ['需求裁剪', '数据模型', '评测集', '可观测性', '成本控制', '部署与说明'],
    outcomes: ['能在一个明确用户场景里做取舍并写清边界', '能拿出 30 条评测样例与失败分析', '能让陌生人在 10 分钟内跑起来'],
    steps: [
      { type: '读', title: '写一页 PRD：用户、场景、非目标', minutes: 40 },
      { type: '练', title: '建立评测集并跑出基线', minutes: 90 },
      { type: '做', title: '完成端到端作品、部署与演示', minutes: 300 },
    ],
    project: '交付「拾阶」类学习教练：学习地图 + 每日计划 + 联网导师 + 错题闭环。',
    checkpoint: '用 3 个真实用户任务演示，并诚实说明一个仍然做不到的事。',
    resources: [
      { title: 'OpenAI：A practical guide to building agents', url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf', kind: '指南' },
      { title: '12-Factor Agents', url: 'https://github.com/humanlayer/12-factor-agents', kind: '文章' },
      { title: '上交大《动手学大模型》· 智能体安全', url: 'https://github.com/Lordog/dive-into-llms/tree/main/documents/chapter10', kind: '课程' },
      { title: '上交大《动手学大模型》· RLHF 安全对齐', url: 'https://github.com/Lordog/dive-into-llms/tree/main/documents/chapter11', kind: '课程' },
    ],
  }),
  code({
    id: 'code-production',
    stage: 'S8',
    order: 9,
    title: '生产工程：测试、CI 与可观测性',
    subtitle: '让代码在真实流量下可发现、可回滚',
    description: '从「本机能跑」到「线上可维护」：测试金字塔、持续集成、结构化日志、指标、追踪和灰度回滚。',
    hours: 20,
    difficulty: 4,
    prereq: ['code-capstone'],
    concepts: ['测试金字塔与 fixture', 'CI 流水线', '结构化日志', '指标与 trace', 'feature flag', '灰度与回滚'],
    outcomes: [
      '能为一个服务建立单测 + 集成测试 + CI',
      '能用 request id 串起一次请求的日志与 trace',
      '能设计一次可回滚的发布，并写清回滚触发条件',
    ],
    steps: [
      { type: '读', title: '画出一条请求从入口到数据库的观测链路', minutes: 35 },
      { type: '练', title: '给现有 API 补 10 个测试并接入 CI', minutes: 90 },
      { type: '做', title: '加日志、指标和一次灰度/回滚演练', minutes: 180 },
    ],
    project: '把「错题 API」升级为生产服务：pytest + GitHub Actions + 结构化日志 + /metrics + 一次回滚记录。',
    checkpoint: '给一条线上 500 错误，能在 10 分钟内用日志、指标、trace 定位到具体层，并说明回滚方案。',
    resources: [
      { title: 'Google SRE Book', url: 'https://sre.google/sre-book/table-of-contents/', kind: '书' },
      { title: 'OpenTelemetry Docs', url: 'https://opentelemetry.io/docs/', kind: '文档' },
    ],
  }),
  code({
    id: 'code-systems',
    stage: 'S9',
    order: 10,
    title: '系统设计：API、数据与一致性',
    subtitle: '从单机脚本到可扩展服务',
    description: '设计 API 契约、数据库索引与事务、缓存、队列和限流；用取舍解释，而不是堆技术名词。',
    hours: 22,
    difficulty: 4,
    prereq: ['code-production'],
    concepts: ['API 契约与版本', '索引与查询计划', '事务与隔离级别', '缓存与失效', '队列与幂等', '限流与一致性'],
    outcomes: [
      '能为一组需求写出 API 契约和错误码',
      '能解释一个慢查询为什么慢、如何加索引',
      '能说明缓存/队列带来的一致性代价与补偿方案',
    ],
    steps: [
      { type: '读', title: '拆解一个短链接服务的读写路径', minutes: 40 },
      { type: '练', title: '为 3 个查询做 EXPLAIN 并优化索引', minutes: 80 },
      { type: '做', title: '实现带限流、缓存和幂等的学习 API', minutes: 220 },
    ],
    project: '学习记录服务：API 契约 + SQLite/Postgres + 索引 + 缓存 + 令牌桶限流 + 幂等键。',
    checkpoint: '给定 QPS 增长 10 倍，指出最先崩的层，并给出缓存、队列或分片的具体取舍。',
    resources: [
      { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', kind: '教程' },
      { title: 'PostgreSQL EXPLAIN', url: 'https://www.postgresql.org/docs/current/using-explain.html', kind: '文档' },
    ],
  }),
  code({
    id: 'code-security',
    stage: 'S10',
    order: 11,
    title: '安全工程：把安全左移',
    subtitle: '威胁建模、密钥、依赖与容器',
    description: '安全不是上线前扫一次：在设计和 CI 里处理认证、授权、密钥、依赖和容器权限。',
    hours: 18,
    difficulty: 4,
    prereq: ['code-systems'],
    concepts: ['威胁建模与信任边界', '认证与对象级授权', '密钥管理', '依赖与 SBOM', '容器最小权限', '安全日志'],
    outcomes: [
      '能对一个服务做 STRIDE 威胁建模并排优先级',
      '能把密钥从代码/前端移到服务端环境变量',
      '能给出容器与依赖的最小化修复清单',
    ],
    steps: [
      { type: '读', title: '画数据流图并标出 3 个信任边界', minutes: 35 },
      { type: '练', title: '用 OWASP Top 10 检查一个开源 API', minutes: 80 },
      { type: '做', title: '完成一次授权修复 + 依赖/容器加固', minutes: 160 },
    ],
    project: '安全评审报告：目标、威胁、证据、影响、修复、复测；至少包含一个对象级授权修复。',
    checkpoint: '用一个请求证明「登录了但不该访问」的对象被正确拒绝，并说明修复点。',
    resources: [
      { title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/', kind: '文档' },
      { title: 'OWASP ASVS', url: 'https://owasp.org/www-project-application-security-verification-standard/', kind: '标准' },
    ],
  }),
  code({
    id: 'code-delivery',
    stage: 'S11',
    order: 12,
    title: '专业交付：SLO、成本与作品集',
    subtitle: '从「做完了」到「能负责」',
    description: '用 SLO、错误预算、成本核算、事故复盘和作品集证明你能对一个生产系统负责。',
    hours: 24,
    difficulty: 5,
    prereq: ['code-security'],
    concepts: ['SLO / SLI / 错误预算', '成本与容量', '事故响应与复盘', '文档与 ADR', '作品集叙事', '可复现交付'],
    outcomes: [
      '能为一个服务定义 2 个 SLI 和 1 个 SLO',
      '能写一份不甩锅、可行动的事故复盘',
      '能把项目讲成「问题—取舍—证据—结果」的作品集案例',
    ],
    steps: [
      { type: '读', title: '为一个真实服务定义 SLI/SLO 与告警', minutes: 40 },
      { type: '练', title: '写一次事故复盘和 3 条改进项', minutes: 80 },
      { type: '做', title: '完成生产级作品集与 10 分钟演示', minutes: 300 },
    ],
    project: '生产级作品集：一个可运行服务 + SLO 面板 + 成本表 + 事故复盘 + 3 个设计取舍说明。',
    checkpoint: '用 10 分钟向陌生人讲清：服务为谁解决什么、关键取舍、如何证明它可靠、失败时怎么办。',
    resources: [
      { title: 'Google SRE Workbook', url: 'https://sre.google/workbook/table-of-contents/', kind: '书' },
      { title: 'The Twelve-Factor App', url: 'https://12factor.net/zh_cn/', kind: '方法' },
    ],
  }),
];

// --- High school -----------------------------------------------------------
// Two anchor modules per subject per term. Each one is a 6–10 hour "chunk":
// enough to plan a week, not so granular that the map becomes a textbook.

const HS_SPECS = {
  chinese: {
    g1a: [
      ['论述类文本：论点、论据与论证', '论点定位|论证方法|选项陷阱|结构化阅读', '整理 3 篇论述文的论证链，并标注每个选项的设错点', '限时 18 分钟完成一篇论述类文本，正确率 ≥ 80%'],
      ['文言文基础：实词、虚词与断句', '120 个高频实词|18 个虚词|断句标志|直译原则', '做一张高频实词卡片表，每天滚动复习 10 个', '给一段陌生文言文准确断句并直译 3 句'],
    ],
    g1b: [
      ['小说与散文：人物、环境、主旨', '人物形象|环境作用|叙事视角|主旨探究', '用「人物—冲突—转折—主旨」拆 2 篇高考真题', '能在 20 分钟内写出 2 道 6 分题的规范答案'],
      ['写作基础：审题、结构与素材', '材料审题|中心论点|分论点|素材剪裁', '建立 3 个主题的素材卡：科技、成长、文化', '40 分钟写出结构完整的 800 字议论文'],
    ],
    g2a: [
      ['古代诗歌鉴赏：意象、手法与情感', '意象|表达技巧|炼字|情感基调', '按题材整理 20 首诗的意象与情感对照表', '独立完成一首陌生诗歌的 2 道简答题'],
      ['语言文字运用：病句、衔接与修辞', '六大病句|语句衔接|修辞效果|逻辑顺序', '建立病句错因清单，每类配 2 个例子', '10 道语用题限时完成并逐题说清理由'],
    ],
    g2b: [
      ['信息类文本：跨材料比较与整合', '多材料|图表信息|观点比较|迁移应用', '做 3 组多文本阅读，画出材料关系图', '能快速定位三则材料的相同点与分歧'],
      ['作文升格：从合格到优秀', '立意升格|论证层次|语言表达|反方视角', '把一篇 42 分作文改到 50 分并写修改说明', '同一材料写出 2 个不同但成立的立意'],
    ],
    g3a: [
      ['现代文综合：题型与答题模型', '作用题|赏析题|探究题|答题术语', '整理 8 类题型的答题框架与失分点', '一套现代文阅读限时 35 分钟完成'],
      ['文言翻译与默写：精准得分', '踩分点|特殊句式|通假字|情境默写', '每天 2 句翻译 + 10 句情境默写，连续 14 天', '翻译题 10 句，踩分点命中 ≥ 9 句'],
    ],
    g3b: [
      ['套卷策略：时间分配与取舍', '答题顺序|时间预算|检查清单|心态', '完整模考 3 套，记录每块耗时', '形成属于自己的 150 分钟时间表'],
      ['考场作文：结构、素材与速度', '开头结尾|论证节奏|素材调用|卷面', '准备 6 个可迁移的素材包与 3 种结构', '50 分钟稳定完成一篇 50+ 作文'],
    ],
  },
  math: {
    g1a: [
      ['集合、逻辑与函数', '集合运算|充分必要条件|函数三要素|单调性与奇偶性', '画出 5 个基本初等函数的图像与性质对照表', '能独立完成 3 道函数性质综合题并写清步骤'],
      ['三角函数与恒等变换', '弧度制|图像与性质|和差公式|解三角形', '推导并默写完整公式表，做 10 道化简题', '15 分钟完成一道解三角形大题'],
    ],
    g1b: [
      ['平面向量与复数', '线性运算|数量积|坐标表示|复数四则', '用向量证明平行、垂直与三点共线各 2 题', '能把几何条件翻译成向量等式'],
      ['数列与不等式', '等差等比|通项与求和|一元二次不等式|基本不等式', '整理 5 种求和方法，各配一道例题', '独立完成一道错位相减与一道裂项相消'],
    ],
    g2a: [
      ['立体几何：空间想象与证明', '平行垂直判定|空间角|体积|建系', '用几何法与向量法各解一道空间角问题', '能在 12 分钟内建立坐标系并求二面角'],
      ['解析几何：直线、圆与圆锥曲线', '直线与圆|椭圆双曲线|联立与韦达|定点定值', '整理联立—韦达—代换的标准流程', '完成一道圆锥曲线大题的前两问'],
    ],
    g2b: [
      ['计数原理与概率统计', '排列组合|二项式|分布列|期望方差', '制作「分类还是分步」的判断清单', '独立完成一道分布列与期望大题'],
      ['导数及其应用', '导数运算|单调性极值|恒成立|零点', '画导数与函数图像的对应关系图', '完成一道含参单调性讨论'],
    ],
    g3a: [
      ['函数与导数综合', '构造函数|隐零点|极值点偏移|不等式证明', '精做 6 道高考导数题并归纳通法', '能在 15 分钟内完成一道导数第二问'],
      ['数列与解析几何综合', '放缩|定点定值|范围最值|参数讨论', '按题型各做 3 题，记录卡点', '选择压轴与解析几何各拿下一问'],
    ],
    g3b: [
      ['压轴题策略：选择、填空与大题', '特值法|数形结合|分类讨论|时间分配', '限时训练 5 套选填，目标 40 分钟', '选填正确率稳定在 80% 以上'],
      ['模考复盘与规范表达', '错题归因|步骤分|答题卡|计算准确率', '建立错题归因表：知识 / 方法 / 计算 / 审题', '同一错误连续两次模考不再出现'],
    ],
  },
  english: {
    g1a: [
      ['词汇与语法地基', '高频词|词性转换|时态|句子成分', '用「词块」法整理 300 个高频词', '能拆解并仿写 10 个长句'],
      ['阅读与听力：抓主干与信号词', '主旨题|细节题|推理题|听力场景', '精读 5 篇真题，标出每段主旨句', '阅读正确率稳定在 75%'],
    ],
    g1b: [
      ['定语从句与非谓语', '关系词|限制性|分词|不定式', '把 20 个简单句合成高级句', '语法填空 10 题正确 ≥ 8'],
      ['应用文写作：格式与语气', '书信|通知|建议信|礼貌表达', '背 3 类模板并各写 1 篇', '20 分钟完成一篇要点齐全的应用文'],
    ],
    g2a: [
      ['完形与七选五：语篇逻辑', '复现|逻辑连接|代词指代|段落结构', '精做 10 篇完形，整理逻辑词', '完形错误控制在 3 个以内'],
      ['读后续写基础：情节与描写', '情节弧|动作描写|心理描写|衔接', '拆 5 篇范文的情节线并仿写段落', '30 分钟写出 120 词连贯续写'],
    ],
    g2b: [
      ['长难句与语法填空', '从句嵌套|非谓语|插入语|固定搭配', '每天拆 3 个长难句，连续 21 天', '能快速找到主句主语与谓语'],
      ['读后续写升格：语言与主题', '高级句式|细节描写|主题升华|前后呼应', '把一篇 15 分续写改到 22 分', '积累 30 个可迁移的动作/心理描写句'],
    ],
    g3a: [
      ['高考题型综合', '阅读|七选五|完形|语法填空', '按题型限时训练，记录每类失分', '整卷除作文外错误 ≤ 8 个'],
      ['写作语料与模板', '应用文|续写|话题词块|衔接', '建立 5 大话题语料库', '作文稳定在 20+（满分 25）'],
    ],
    g3b: [
      ['套卷限时与答题节奏', '时间分配|做题顺序|检查', '每周 2 套整卷，记录时间', '形成 120 分钟稳定节奏'],
      ['错题与词汇回收', '错题归因|高频词|熟词僻义', '三轮回收：错题→词块→长难句', '考前高频词掌握率 ≥ 90%'],
    ],
  },
  physics: {
    g1a: [
      ['运动学：位置、速度与图像', '匀变速公式|v-t 图像|x-t 图像|追及相遇', '整理 4 类图像问题的读图步骤', '独立完成一道追及相遇综合题'],
      ['相互作用与牛顿运动定律', '受力分析|整体隔离|牛顿第二定律|连接体', '画 10 个典型情境的受力图', '能对连接体问题完成整体与隔离分析'],
    ],
    g1b: [
      ['曲线运动与万有引力', '运动合成|平抛|圆周运动|天体运动', '整理平抛与圆周的解题模板', '完成一道天体质量与密度估算'],
      ['机械能：功、能与守恒', '功与功率|动能定理|机械能守恒|功能关系', '做 8 道功能关系选择题并说清依据', '能判断机械能是否守恒及原因'],
    ],
    g2a: [
      ['动量与碰撞', '冲量|动量定理|动量守恒|碰撞类型', '对比动量与能量的解题选择', '完成一道多过程碰撞问题'],
      ['静电场：场强、电势与电容', '库仑定律|场强叠加|电势能|电容器', '画电场线与等势面关系图', '能判断带电粒子在电场中的运动'],
    ],
    g2b: [
      ['恒定电流与电路', '欧姆定律|串并联|电功率|动态电路', '整理电路化简的 4 个步骤', '完成一道含电表的动态电路分析'],
      ['磁场与电磁感应', '安培力|洛伦兹力|楞次定律|法拉第定律', '建立「电—磁—力」方向判断流程', '完成一道电磁感应综合题'],
    ],
    g3a: [
      ['力学综合：多过程与临界', '多过程|临界条件|能量观点|图像', '精做 6 道力学综合题并画过程图', '能在 15 分钟内拆解一个三过程问题'],
      ['电磁学综合：场与路', '组合场|粒子运动|电路能量|感应', '按「场→力→运动→能量」整理模板', '完成一道组合场压轴前两问'],
    ],
    g3b: [
      ['实验与误差：原理、步骤、图像', '实验原理|器材选择|误差分析|图像处理', '重做 8 个高考实验并写实验报告', '能独立设计一个验证性实验'],
      ['模考规范与计算', '单位|有效数字|文字说明|时间分配', '用评分标准批改自己的 2 套卷', '步骤分损失控制在 3 分以内'],
    ],
  },
  chemistry: {
    g1a: [
      ['物质分类与化学计量', '物质分类|摩尔|阿伏加德罗常数|溶液配制', '建立「宏观—微观—符号」三重表征表', '完成一道以 NA 为载体的综合判断'],
      ['离子反应与氧化还原', '离子方程式|离子共存|化合价|电子守恒', '整理常见离子反应条件与陷阱', '配平 10 个氧化还原方程式'],
    ],
    g1b: [
      ['元素周期律与化学键', '周期表|递变规律|化学键|结构式', '画周期表递变规律一张图', '能由结构推断性质并解释原因'],
      ['反应热与能量变化', '焓变|热化学方程式|盖斯定律|键能', '整理盖斯定律的 3 种计算路径', '完成一道反应热综合计算'],
    ],
    g2a: [
      ['反应速率与化学平衡', '速率|影响因素|平衡移动|平衡常数', '用图像总结温度压强对平衡的影响', '完成一道平衡常数与转化率计算'],
      ['水溶液中的离子平衡', '弱电解质|pH|水解|沉淀溶解平衡', '建立三大守恒（电荷/物料/质子）清单', '完成一道滴定曲线分析'],
    ],
    g2b: [
      ['电化学：原电池与电解池', '电极判断|电子流向|离子迁移|电化学计算', '画原电池与电解池的对照图', '完成一道含膜的电化学计算'],
      ['有机化学基础', '官能团|同分异构|反应类型|合成路线', '整理 10 类官能团的性质与转化', '推断一个陌生有机物的结构'],
    ],
    g3a: [
      ['无机工艺流程', '原料预处理|除杂|分离提纯|产率', '精做 5 道工艺流程题并画流程图', '能说清每一步的目的与试剂作用'],
      ['有机合成推断', '逆合成|官能团保护|条件|同分异构', '整理 6 条常见合成路线', '完成一道多步有机推断'],
    ],
    g3b: [
      ['实验探究：方案设计与评价', '变量控制|对照|现象|误差', '写 5 个实验的完整方案与评价', '能指出一个方案的两处不严谨'],
      ['教材回归与模考', '核心概念|方程式|实验|规范表达', '按教材章节做知识清单自查', '化学方程式书写正确率 ≥ 95%'],
    ],
  },
  biology: {
    g1a: [
      ['细胞的结构与功能', '细胞器|膜系统|物质运输|原核真核', '画细胞结构功能图并标注', '能解释结构与功能相适应的 3 个例子'],
      ['细胞的代谢：酶、ATP 与呼吸光合', '酶|ATP|细胞呼吸|光合作用', '画光合与呼吸的物质能量关系图', '完成一道光合呼吸综合曲线题'],
    ],
    g1b: [
      ['细胞增殖与遗传规律', '有丝分裂|减数分裂|分离定律|自由组合', '画减数分裂染色体行为图', '完成一道遗传概率计算'],
      ['基因的本质与表达', 'DNA 结构|复制|转录翻译|中心法则', '默写中心法则并标注场所', '能解释一个基因突变对蛋白质的影响'],
    ],
    g2a: [
      ['遗传变异与育种', '基因重组|染色体变异|育种|系谱图', '整理 5 种育种方式的优缺点', '完成一道遗传系谱图推断'],
      ['稳态与神经体液调节', '内环境|神经调节|激素调节|体温血糖', '画血糖调节的反馈回路', '能分析一个调节失衡案例'],
    ],
    g2b: [
      ['免疫与植物激素', '特异性免疫|免疫异常|生长素|其他激素', '整理免疫细胞的功能分工表', '完成一道免疫过程分析'],
      ['种群、群落与生态系统', '种群特征|群落演替|能量流动|物质循环', '画能量流动与碳循环图', '完成一道生态系统能量计算'],
    ],
    g3a: [
      ['分子与细胞综合', '蛋白质|核酸|膜|代谢', '按「结构—过程—调节」整理错题', '完成一道多知识点综合选择题'],
      ['遗传与调节综合', '遗传规律|变异|调节|实验', '精做 6 道遗传大题并写遗传图解', '能规范写出遗传图解与概率'],
    ],
    g3b: [
      ['实验设计：变量、对照与结论', '自变量|因变量|对照|重复', '写 3 个完整实验方案并互评', '能指出实验设计中的 2 个问题'],
      ['教材回归与长句表达', '核心概念|教材原话|因果链|规范', '每天复述 3 个核心概念', '长句表达题得分率 ≥ 80%'],
    ],
  },
  history: {
    g1a: [
      ['先秦至秦汉：制度与思想', '分封宗法|百家争鸣|大一统|汉制', '画一条「制度—思想—社会」时间轴', '能用 3 个史实解释秦汉大一统'],
      ['三国至隋唐：交融与盛世', '民族交融|科举|三省六部|经济重心', '整理制度创新与社会变化的对应关系', '完成一道材料型选择题并说清依据'],
    ],
    g1b: [
      ['宋元明清：转型与危机', '商品经济|理学|专制强化|闭关', '对比宋元明清的政治经济特征', '能分析一个「繁荣与危机并存」的材料'],
      ['晚清与民国：救亡与探索', '列强侵略|洋务|维新|辛亥革命', '按「背景—主张—结果—局限」整理 4 个运动', '完成一道历史解释类大题'],
    ],
    g2a: [
      ['新中国与改革开放', '制度建立|探索|改革开放|现代化', '画改革开放关键节点时间轴', '能用史实说明制度优势与曲折'],
      ['世界古代与近代：多元与转型', '文明多样|文艺复兴|新航路|启蒙', '整理世界近代化的三条线索', '完成一道中外关联比较题'],
    ],
    g2b: [
      ['世界现代：战争、冷战与全球化', '一战二战|冷战|多极化|全球化', '画 20 世纪国际格局演变图', '能分析一个国际格局变化的材料'],
      ['史料实证与历史解释', '一手史料|二重证据|史料价值|解释', '对同一事件比较 3 则不同史料', '写一段有论点、有证据的历史解释'],
    ],
    g3a: [
      ['通史专题整合', '政治制度|经济结构|思想文化|对外关系', '做 4 张跨朝代专题表', '能在 15 分钟内调动 3 个时代史实'],
      ['中外关联与全球史', '贸易网络|殖民扩张|制度传播|现代化', '整理 5 组中外同时期对照', '完成一道中外关联小论文'],
    ],
    g3b: [
      ['题型突破：选择与大题', '材料主旨|选项排除|设问拆解|论证', '限时训练 10 套选择 + 5 道大题', '选择题正确率 ≥ 80%'],
      ['模考回归与时间分配', '通史框架|高频考点|答题规范', '用 3 套卷做限时复盘', '形成 75 分钟稳定答题节奏'],
    ],
  },
  geography: {
    g1a: [
      ['地球运动：自转与公转', '自转|公转|昼夜长短|正午太阳高度', '画黄赤交角与太阳直射点移动图', '完成一道光照图判读'],
      ['大气与气候：受热、环流与天气', '受热过程|三圈环流|季风|天气系统', '画气候成因与分布对照图', '能由气温降水图判断气候类型'],
    ],
    g1b: [
      ['水循环与地貌', '水循环|洋流|流水地貌|喀斯特', '整理外力作用与地貌的对应表', '完成一道地貌成因分析'],
      ['人口与城市', '人口增长|迁移|城镇化|城市结构', '画人口迁移推拉因素图', '能分析一个城镇化问题并提出对策'],
    ],
    g2a: [
      ['农业与工业区位', '农业区位|工业区位|集聚|产业转移', '整理区位因素的「自然—人文」清单', '完成一道产业区位综合题'],
      ['交通与环境', '交通布局|运输方式|环境问题|可持续', '画交通对区域发展的影响链', '能评价一个交通项目的利弊'],
    ],
    g2b: [
      ['区域发展与生态', '区域差异|产业转型|生态治理|振兴', '做 3 个典型区域的案例卡', '完成一道区域可持续发展大题'],
      ['资源与国家安全', '耕地|水资源|能源|海洋', '整理资源安全问题的分析框架', '能提出 3 条可操作的资源安全措施'],
    ],
    g3a: [
      ['自然地理综合', '气候|地貌|水文|整体性', '用整体性原理解释 5 个区域现象', '完成一道自然地理过程题'],
      ['人文地理综合', '人口|城市|产业|交通', '整理人文地理答题模板', '完成一道人文地理评价题'],
    ],
    g3b: [
      ['区域案例与图表技能', '区域定位|等值线|统计图|剖面图', '每天 1 组图表专项训练', '能快速提取图表中的关键数据'],
      ['模考与规范表达', '因果链|术语|分点|时间', '用评分标准复盘 3 套卷', '主观题要点命中率 ≥ 80%'],
    ],
  },
  politics: {
    g1a: [
      ['中国特色社会主义', '社会形态|新时代|中国式现代化|制度', '画中国特色社会主义理论发展时间轴', '能用 3 个关键词解释中国式现代化'],
      ['经济与社会', '生产资料所有制|市场经济|分配|社会保障', '整理基本经济制度的知识框架', '完成一道经济生活材料分析'],
    ],
    g1b: [
      ['政治与法治', '党的领导|人民民主|依法治国|政府', '画「党的领导—人民当家—依法治国」关系图', '完成一道政治与法治主观题'],
      ['哲学基础：唯物论与辩证法', '物质与意识|联系|发展|矛盾', '用 5 个生活案例解释哲学原理', '能准确判断材料体现的哲学道理'],
    ],
    g2a: [
      ['文化传承与创新', '文化作用|继承|创新|交流', '整理文化专题的「是什么—为什么—怎么做」', '完成一道文化创新材料题'],
      ['国家与国际组织', '国家利益|外交|联合国|全球治理', '画国际关系主体关系图', '能用国家利益分析一个国际事件'],
    ],
    g2b: [
      ['法律与生活', '民事权利|合同|婚姻家庭|诉讼', '整理 6 类常见民事案例分析步骤', '完成一道法律案例分析'],
      ['逻辑与思维', '概念|判断|推理|辩证思维', '整理 8 种常见逻辑错误', '能指出一段论述中的逻辑问题'],
    ],
    g3a: [
      ['必修综合与时政热点', '经济|政治|文化|哲学|时政', '建立每周时政素材卡（事件—原理—设问）', '能用多模块知识分析一个热点'],
      ['主观题答题训练', '设问拆解|材料分层|术语|逻辑', '精做 10 道主观题并对照评分标准', '答题要点覆盖率 ≥ 80%'],
    ],
    g3b: [
      ['热点专题与命题预测', '新质生产力|共同富裕|全球治理|文化', '整理 6 个热点专题的知识连接', '能为一则材料设计 3 个设问'],
      ['模考回归与规范', '时间分配|卷面|术语|检查', '限时 3 套卷并复盘', '形成 75 分钟答题节奏'],
    ],
  },
};

function buildHighSchool() {
  const modules = [];
  for (const subject of SUBJECTS) {
    const spec = HS_SPECS[subject.id];
    for (const [termIndex, term] of TERMS.entries()) {
      const rows = spec[term.id] || [];
      rows.forEach((row, index) => {
        const [title, pointsRaw, task, checkpoint] = row;
        const points = pointsRaw.split('|');
        modules.push({
          id: `${subject.id}-${term.id}-${index + 1}`,
          track: 'highschool',
          subject: subject.id,
          term: term.id,
          stage: termIndex,
          order: termIndex * 2 + index + 1,
          title,
          subtitle: points.slice(0, 2).join(' · '),
          description: `${subject.name} · ${term.short}：抓住「${points[0]}」这条主线，用输出倒逼理解。`,
          hours: termIndex >= 4 ? 10 : 8,
          difficulty: Math.min(5, 2 + Math.floor(termIndex / 2)),
          prereq: [],
          concepts: points,
          outcomes: [
            `能用自己的话讲清「${points[0]}」`,
            `能独立完成${title}的典型题`,
            `能定位本模块错题的原因并修正`,
          ],
          steps: [
            { type: '读', title: `搭框架：${title}`, minutes: 25 },
            { type: '练', title: '典型题 6 道，逐题写依据', minutes: 35 },
            { type: '测', title: checkpoint, minutes: 15 },
          ],
          project: task,
          checkpoint,
          resources: [
            { title: '国家中小学智慧教育平台', url: 'https://www.smartedu.cn/', kind: '课程' },
            { title: '人教版教材资源', url: 'https://www.pep.com.cn/', kind: '教材' },
          ],
        });
      });
    }
  }
  return modules;
}

export const HIGH_SCHOOL_MODULES = buildHighSchool();

export const MODULES = [...CODE_MODULES, ...HIGH_SCHOOL_MODULES];

const MODULE_INDEX = new Map(MODULES.map((module) => [module.id, module]));

export function getModule(id) {
  return MODULE_INDEX.get(id) || null;
}

export function getSubject(id) {
  return SUBJECTS.find((subject) => subject.id === id) || null;
}

export function getTerm(id) {
  return TERMS.find((term) => term.id === id) || null;
}

export function modulesFor(subjectId, termId) {
  return HIGH_SCHOOL_MODULES.filter((module) => module.subject === subjectId && module.term === termId);
}

export function moduleName(module) {
  if (!module) return '未选择';
  if (module.track === 'code') return module.title;
  const subject = getSubject(module.subject);
  return `${subject?.name || ''} · ${module.title}`;
}

export const STATS = {
  codeModules: CODE_MODULES.length,
  highSchoolModules: HIGH_SCHOOL_MODULES.length,
  subjects: SUBJECTS.length,
  totalHours:
    CODE_MODULES.reduce((sum, module) => sum + module.hours, 0) +
    HIGH_SCHOOL_MODULES.reduce((sum, module) => sum + module.hours, 0),
};
