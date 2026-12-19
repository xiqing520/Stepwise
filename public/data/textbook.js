// Textbook book/chapter hints. This maps a module to a *chapter theme*, not to a
// page number: page numbers differ by edition, printing and school handouts.

export const TEXTBOOK_CHAPTERS = {
  chinese: {
    g1: {
      book: '统编版必修上册 / 下册',
      chapters: [
        { title: '必修上 · 第一至四单元：青春、劳动、生命、家乡', keywords: ['青春', '劳动', '生命', '家乡', '散文', '诗歌'] },
        { title: '必修上 · 第五至八单元：整本书阅读、文言文、议论', keywords: ['论语', '文言', '劝学', '师说', '议论', '论述'] },
        { title: '必修下 · 第一至四单元：诸子、戏剧、科普、文言', keywords: ['诸子', '戏剧', '科普', '文言', '鸿门宴'] },
        { title: '必修下 · 第五至八单元：书信、小说、信息类文本', keywords: ['书信', '小说', '信息类', '多文本', '论证'] },
        { title: '必修下 · 写作：审题、结构与素材', keywords: ['写作', '审题', '中心论点', '分论点', '素材'] },
      ],
    },
    g2: {
      book: '统编版选择性必修上 / 中 / 下',
      chapters: [
        { title: '选择性必修上 · 诸子散文与外国小说', keywords: ['诸子', '老子', '庄子', '外国小说', '叙事'] },
        { title: '选择性必修中 · 苏俄文学、革命传统与文言', keywords: ['苏俄', '革命', '文言', '史记', '汉书'] },
        { title: '选择性必修下 · 古代诗歌、现当代散文与学术论著', keywords: ['诗歌', '散文', '学术', '论文', '比较鉴赏'] },
        { title: '选必上 · 语言文字运用：病句、衔接与修辞', keywords: ['病句', '衔接', '修辞', '逻辑顺序'] },
        { title: '选必中 · 信息类文本：跨材料比较与整合', keywords: ['多材料', '图表信息', '观点比较', '信息类'] },
        { title: '选必下 · 作文升格：立意与论证', keywords: ['作文', '立意', '论证层次', '反方'] },
      ],
    },
    g3: {
      book: '一轮复习：必修 + 选择性必修',
      chapters: [
        { title: '一轮 · 信息类/论述类文本阅读', keywords: ['论述', '信息类', '多文本', '论证'] },
        { title: '一轮 · 文言文与古代诗歌', keywords: ['文言', '翻译', '诗歌', '鉴赏'] },
        { title: '一轮 · 文学类文本与语用', keywords: ['文学类', '小说', '散文', '语用'] },
        { title: '一轮 · 考场作文', keywords: ['作文', '思辨', '立意', '论证'] },
        { title: '一轮 · 现代文综合与答题模型', keywords: ['作用题', '赏析题', '探究题', '答题术语'] },
        { title: '一轮 · 套卷策略与时间分配', keywords: ['套卷', '时间分配', '答题顺序', '检查'] },
      ],
    },
  },
  math: {
    g1: {
      book: '人教A版必修第一册 / 第二册',
      chapters: [
        { title: '必修一 · 第一章 集合与常用逻辑用语', keywords: ['集合', '逻辑', '充分条件', '必要条件'] },
        { title: '必修一 · 第二章 一元二次函数、方程和不等式', keywords: ['不等式', '一元二次', '方程'] },
        { title: '必修一 · 第三章 函数的概念与性质', keywords: ['函数', '单调性', '奇偶性', '最值'] },
        { title: '必修一 · 第四章 指数函数与对数函数', keywords: ['指数', '对数', '幂函数'] },
        { title: '必修一 · 第五章 三角函数', keywords: ['三角函数', '恒等变换', '图象'] },
        { title: '必修二 · 平面向量、复数、立体几何、统计概率', keywords: ['向量', '复数', '立体几何', '统计', '概率'] },
      ],
    },
    g2: {
      book: '人教A版选择性必修第一 / 二 / 三册',
      chapters: [
        { title: '选必一 · 空间向量与立体几何', keywords: ['空间向量', '立体几何', '角度', '距离'] },
        { title: '选必一 · 直线和圆的方程', keywords: ['直线', '圆', '方程'] },
        { title: '选必一 · 圆锥曲线的方程', keywords: ['椭圆', '双曲线', '抛物线', '圆锥曲线'] },
        { title: '选必二 · 数列', keywords: ['数列', '等差', '等比', '递推'] },
        { title: '选必二 · 一元函数导数及其应用', keywords: ['导数', '极值', '切线', '单调'] },
        { title: '选必三 · 计数原理、概率与统计', keywords: ['计数', '排列', '组合', '随机变量', '统计'] },
      ],
    },
    g3: {
      book: '一轮复习：必修 + 选择性必修',
      chapters: [
        { title: '一轮 · 函数与导数', keywords: ['函数', '导数', '不等式', '零点'] },
        { title: '一轮 · 三角函数与解三角形', keywords: ['三角函数', '解三角形'] },
        { title: '一轮 · 数列与不等式', keywords: ['数列', '不等式', '放缩'] },
        { title: '一轮 · 立体几何与空间向量', keywords: ['立体几何', '空间向量'] },
        { title: '一轮 · 解析几何', keywords: ['圆锥曲线', '直线', '圆', '定点'] },
        { title: '一轮 · 概率统计与选填压轴', keywords: ['概率', '统计', '选填', '压轴'] },
        { title: '一轮 · 模考复盘与规范表达', keywords: ['错题归因', '步骤分', '答题卡', '计算'] },
      ],
    },
  },
  english: {
    g1: {
      book: '人教版必修第一册 / 第二册',
      chapters: [
        { title: '必修一 · Welcome Unit + Unit 1–2：校园与旅行', keywords: ['校园', '旅行', 'school', 'travel'] },
        { title: '必修一 · Unit 3–5：运动、灾害、语言', keywords: ['运动', '灾害', '语言', 'sport', 'disaster'] },
        { title: '必修二 · Unit 1–3：文化遗产、野生动物、互联网', keywords: ['文化', '动物', '互联网', 'culture', 'wildlife'] },
        { title: '必修二 · Unit 4–5：历史与传统、音乐', keywords: ['历史', '传统', '音乐', 'history', 'music'] },
        { title: '必修一 · 词汇与语法地基', keywords: ['高频词', '词性转换', '时态', '句子成分'] },
        { title: '必修一 · 阅读与听力：抓主干与信号词', keywords: ['主旨题', '细节题', '推理题', '听力场景'] },
        { title: '必修二 · 定语从句与非谓语', keywords: ['定语从句', '关系词', '分词', '不定式'] },
        { title: '必修二 · 应用文写作：格式与语气', keywords: ['书信', '通知', '建议信', '礼貌'] },
      ],
    },
    g2: {
      book: '人教版选择性必修第一至四册',
      chapters: [
        { title: '选必一 · 人物、健康、国家公园', keywords: ['人物', '健康', '国家公园', 'people', 'health'] },
        { title: '选必二 · 科学与技术、农业、食品', keywords: ['科学', '技术', '农业', 'science', 'food'] },
        { title: '选必三 · 艺术、环境、文学', keywords: ['艺术', '环境', '文学', 'art', 'environment'] },
        { title: '选必四 · 职业、文化、未来', keywords: ['职业', '文化', '未来', 'career', 'future'] },
        { title: '选必四 · 写作：应用文与读后续写', keywords: ['续写', '描写', '写作', '高级句式', '呼应'] },
        { title: '选必三 · 完形与七选五：语篇逻辑', keywords: ['完形', '七选五', '复现', '代词指代'] },
        { title: '选必四 · 长难句与语法填空', keywords: ['长难句', '从句嵌套', '插入语', '固定搭配'] },
      ],
    },
    g3: {
      book: '一轮复习：必修 + 选择性必修',
      chapters: [
        { title: '一轮 · 阅读理解（细节、推断、主旨）', keywords: ['阅读', '细节', '推断', '主旨'] },
        { title: '一轮 · 七选五与完形', keywords: ['七选五', '完形', '逻辑', '词汇'] },
        { title: '一轮 · 语法填空与长难句', keywords: ['语法', '长难句', '非谓语', '从句'] },
        { title: '一轮 · 应用文与读后续写', keywords: ['应用文', '续写', '写作', '描写'] },
        { title: '一轮 · 套卷限时与答题节奏', keywords: ['套卷', '时间分配', '做题顺序', '检查'] },
      ],
    },
  },
  physics: {
    g1: {
      book: '人教版必修第一册 / 第二册',
      chapters: [
        { title: '必修一 · 第一章 运动的描述', keywords: ['质点', '参考系', '速度', '加速度'] },
        { title: '必修一 · 第二章 匀变速直线运动', keywords: ['匀变速', '直线运动', '图像'] },
        { title: '必修一 · 第三章 相互作用', keywords: ['重力', '弹力', '摩擦力', '受力'] },
        { title: '必修一 · 第四章 运动和力的关系', keywords: ['牛顿', '运动', '临界'] },
        { title: '必修二 · 第五章 抛体运动', keywords: ['抛体', '平抛', '运动合成'] },
        { title: '必修二 · 第六章 圆周运动', keywords: ['圆周', '向心'] },
        { title: '必修二 · 第七章 万有引力与宇宙航行', keywords: ['万有引力', '天体'] },
        { title: '必修二 · 第八章 机械能守恒定律', keywords: ['功', '能', '机械能'] },
      ],
    },
    g2: {
      book: '人教版选择性必修第一 / 二 / 三册',
      chapters: [
        { title: '选必一 · 动量守恒定律', keywords: ['动量', '碰撞', '反冲'] },
        { title: '选必一 · 机械振动与机械波', keywords: ['振动', '波', '波长'] },
        { title: '选必一 · 光', keywords: ['光', '折射', '干涉'] },
        { title: '选必二 · 静电场与电路', keywords: ['电场', '电势', '电路', '电容'] },
        { title: '选必二 · 磁场与电磁感应', keywords: ['磁场', '电磁感应', '感应电流'] },
        { title: '选必三 · 交变电流、传感器、原子物理', keywords: ['交变电流', '传感器', '原子'] },
      ],
    },
    g3: {
      book: '一轮复习：必修 + 选择性必修',
      chapters: [
        { title: '一轮 · 力学多过程与临界', keywords: ['力学', '多过程', '临界', '弹簧'] },
        { title: '一轮 · 电磁学综合', keywords: ['电磁', '复合场', '感应', '双杆'] },
        { title: '一轮 · 实验与误差', keywords: ['实验', '误差', '测量'] },
        { title: '一轮 · 图像与信息题', keywords: ['图像', '信息', '估算'] },
        { title: '一轮 · 模考规范与计算', keywords: ['单位', '有效数字', '文字说明', '时间分配'] },
      ],
    },
  },
  chemistry: {
    g1: {
      book: '人教版必修第一册 / 第二册',
      chapters: [
        { title: '必修一 · 第一章 物质及其变化', keywords: ['物质分类', '离子反应', '氧化还原'] },
        { title: '必修一 · 第二章 海水中的重要元素——钠和氯', keywords: ['钠', '氯', '物质的量'] },
        { title: '必修一 · 第三章 铁 金属材料', keywords: ['铁', '金属', '合金'] },
        { title: '必修一 · 第四章 物质结构 元素周期律', keywords: ['周期律', '化学键', '结构'] },
        { title: '必修二 · 第五章 化工生产中的重要非金属元素', keywords: ['硫', '氮', '非金属'] },
        { title: '必修二 · 第六章 化学反应与能量', keywords: ['反应热', '电化学', '速率'] },
        { title: '必修二 · 第七章 有机化合物', keywords: ['有机', '烃', '乙醇'] },
        { title: '必修二 · 第八章 化学与可持续发展', keywords: ['资源', '环境', '可持续'] },
      ],
    },
    g2: {
      book: '人教版选择性必修一 / 二 / 三',
      chapters: [
        { title: '选必一 · 化学反应的热效应', keywords: ['焓变', '反应热'] },
        { title: '选必一 · 化学反应速率与化学平衡', keywords: ['速率', '平衡', '图像'] },
        { title: '选必一 · 水溶液中的离子反应与平衡', keywords: ['电离', '水解', '沉淀', 'pH'] },
        { title: '选必二 · 原子结构与性质、分子结构与性质', keywords: ['原子', '分子', '键'] },
        { title: '选必二 · 晶体结构与性质', keywords: ['晶体', '晶胞'] },
        { title: '选必三 · 有机化学基础', keywords: ['有机', '官能团', '同分异构', '合成'] },
        { title: '选必一 · 电化学：原电池与电解池', keywords: ['原电池', '电解池', '电极', '电子流向', '离子迁移'] },
      ],
    },
    g3: {
      book: '一轮复习：必修 + 选择性必修',
      chapters: [
        { title: '一轮 · 化学计量与元素化合物', keywords: ['计量', '元素', '流程'] },
        { title: '一轮 · 反应原理（热、速率、平衡、水溶液）', keywords: ['平衡', '速率', 'pH', '电化学'] },
        { title: '一轮 · 有机化学', keywords: ['有机', '推断', '同分异构'] },
        { title: '一轮 · 实验与工业流程', keywords: ['实验', '流程', '除杂'] },
      ],
    },
  },
  biology: {
    g1: {
      book: '人教版必修一《分子与细胞》',
      chapters: [
        { title: '第1章 走近细胞', keywords: ['细胞', '原核', '真核'] },
        { title: '第2章 组成细胞的分子', keywords: ['蛋白质', '核酸', '糖类', '脂质'] },
        { title: '第3章 细胞的基本结构', keywords: ['细胞膜', '细胞器', '细胞核'] },
        { title: '第4章 细胞的物质输入和输出', keywords: ['运输', '渗透', '主动运输'] },
        { title: '第5章 细胞的能量供应和利用', keywords: ['酶', '呼吸', '光合'] },
        { title: '第6章 细胞的生命历程', keywords: ['增殖', '分化', '衰老', '凋亡'] },
        { title: '必修二 · 基因的本质与表达', keywords: ['DNA', '复制', '转录', '翻译', '中心法则'] },
      ],
    },
    g2: {
      book: '人教版必修二《遗传与进化》 + 选择性必修',
      chapters: [
        { title: '必修二 · 遗传因子的发现', keywords: ['孟德尔', '分离', '自由组合'] },
        { title: '必修二 · 基因和染色体的关系', keywords: ['减数分裂', '伴性遗传', '基因'] },
        { title: '必修二 · 基因的本质与表达', keywords: ['DNA', '复制', '转录', '翻译'] },
        { title: '必修二 · 变异与进化', keywords: ['突变', '重组', '进化'] },
        { title: '选必一 · 稳态与调节', keywords: ['神经', '体液', '免疫', '稳态'] },
        { title: '选必二 · 生物与环境', keywords: ['种群', '群落', '生态系统'] },
        { title: '选必三 · 生物技术与工程', keywords: ['发酵', '基因工程', '细胞工程'] },
      ],
    },
    g3: {
      book: '一轮复习：必修 + 选择性必修',
      chapters: [
        { title: '一轮 · 细胞代谢与增殖', keywords: ['光合', '呼吸', '细胞'] },
        { title: '一轮 · 遗传与变异', keywords: ['遗传', '系谱', '基因'] },
        { title: '一轮 · 稳态与调节', keywords: ['调节', '免疫', '神经'] },
        { title: '一轮 · 生态与实验设计', keywords: ['生态', '实验', '变量'] },
        { title: '一轮 · 教材回归与长句表达', keywords: ['教材原话', '因果链', '规范', '核心概念'] },
      ],
    },
  },
  history: {
    g1: {
      book: '统编版《中外历史纲要》上册',
      chapters: [
        { title: '第一单元 从中华文明起源到秦汉统一', keywords: ['先秦', '秦汉', '分封', '郡县'] },
        { title: '第二单元 三国两晋南北朝到隋唐', keywords: ['三国', '隋唐', '科举'] },
        { title: '第三单元 辽宋夏金多民族政权并立', keywords: ['宋', '辽', '夏', '金'] },
        { title: '第四单元 明清中国版图的奠定与面临挑战', keywords: ['明清', '专制', '闭关'] },
        { title: '晚清与民国：救亡与探索', keywords: ['晚清', '洋务', '维新', '辛亥', '民国'] },
      ],
    },
    g2: {
      book: '统编版《中外历史纲要》下册 + 选择性必修',
      chapters: [
        { title: '第五至六单元 晚清与民国', keywords: ['晚清', '辛亥', '民国', '新文化'] },
        { title: '第七至八单元 中共成立与新中国', keywords: ['中共', '抗战', '新中国'] },
        { title: '第九单元 古代世界文明', keywords: ['古希腊', '罗马', '文明'] },
        { title: '第十单元 近代世界与工业革命', keywords: ['工业革命', '启蒙', '资本主义'] },
        { title: '第十一至十二单元 20 世纪世界', keywords: ['一战', '二战', '冷战'] },
        { title: '选必 · 史料实证与历史解释', keywords: ['一手史料', '二重证据', '史料价值', '解释'] },
      ],
    },
    g3: {
      book: '一轮复习：通史 + 专题',
      chapters: [
        { title: '一轮 · 中国古代史通史框架', keywords: ['古代', '制度', '经济', '思想'] },
        { title: '一轮 · 中国近现代史', keywords: ['近代', '现代', '革命', '改革'] },
        { title: '一轮 · 世界史', keywords: ['世界', '工业', '冷战', '全球化'] },
        { title: '一轮 · 史料实证与小论文', keywords: ['史料', '小论文', '观点', '论证'] },
        { title: '一轮 · 模考回归与时间分配', keywords: ['通史框架', '高频考点', '答题规范', '时间'] },
      ],
    },
  },
  geography: {
    g1: {
      book: '人教版必修第一册 / 第二册',
      chapters: [
        { title: '必修一 · 第一章 宇宙中的地球', keywords: ['地球', '太阳', '时间', '光照'] },
        { title: '必修一 · 第二章 地球上的大气', keywords: ['大气', '气候', '季风', '热力环流'] },
        { title: '必修一 · 第三章 地球上的水', keywords: ['水循环', '洋流', '河流'] },
        { title: '必修一 · 第四章 地貌', keywords: ['地貌', '侵蚀', '沉积'] },
        { title: '必修一 · 第五章 植被与土壤', keywords: ['植被', '土壤'] },
        { title: '必修一 · 第六章 自然灾害', keywords: ['灾害', '防灾'] },
        { title: '必修二 · 人口、城镇、产业、交通与环境', keywords: ['人口', '城市', '产业', '交通'] },
      ],
    },
    g2: {
      book: '人教版选择性必修一 / 二 / 三',
      chapters: [
        { title: '选必一 · 地球运动与自然环境', keywords: ['地球运动', '时区', '气候'] },
        { title: '选必一 · 自然地理过程', keywords: ['过程', '地貌', '水循环'] },
        { title: '选必二 · 区域发展与资源环境', keywords: ['区域', '资源', '生态'] },
        { title: '选必二 · 区域联系与产业转移', keywords: ['产业', '联系', '城市'] },
        { title: '选必三 · 资源、环境与国家安全', keywords: ['资源安全', '环境安全', '国家安全'] },
        { title: '选必二 · 交通与环境', keywords: ['交通', '运输', '环境', '可持续'] },
      ],
    },
    g3: {
      book: '一轮复习：自然 + 人文 + 区域',
      chapters: [
        { title: '一轮 · 自然地理过程与图表', keywords: ['自然', '过程', '等高线', '图表'] },
        { title: '一轮 · 人文地理与区位', keywords: ['人口', '城市', '农业', '工业', '区位'] },
        { title: '一轮 · 区域案例与可持续发展', keywords: ['区域', '案例', '可持续'] },
        { title: '一轮 · 资源环境与国家安全', keywords: ['资源', '环境', '安全'] },
        { title: '一轮 · 模考与规范表达', keywords: ['因果链', '术语', '分点', '时间'] },
      ],
    },
  },
  politics: {
    g1: {
      book: '统编版必修一 / 必修二',
      chapters: [
        { title: '必修一 · 中国特色社会主义', keywords: ['中国特色社会主义', '新时代', '制度'] },
        { title: '必修二 · 生产资料所有制与经济体制', keywords: ['所有制', '市场', '经济体制'] },
        { title: '必修二 · 经济发展与社会进步', keywords: ['发展', '分配', '社会保障'] },
        { title: '必修三 · 政治与法治', keywords: ['党的领导', '人民民主', '依法治国', '政府'] },
      ],
    },
    g2: {
      book: '统编版必修三 / 必修四 + 选择性必修',
      chapters: [
        { title: '必修三 · 政治与法治', keywords: ['党', '人大', '法治', '政府'] },
        { title: '必修四 · 哲学与文化', keywords: ['哲学', '矛盾', '文化'] },
        { title: '选必一 · 当代国际政治与经济', keywords: ['国际', '经济', '全球化'] },
        { title: '选必二 · 法律与生活', keywords: ['法律', '合同', '诉讼'] },
        { title: '选必三 · 逻辑与思维', keywords: ['逻辑', '推理', '辩证'] },
      ],
    },
    g3: {
      book: '一轮复习：教材模块 + 时政',
      chapters: [
        { title: '一轮 · 经济与社会', keywords: ['经济', '市场', '分配'] },
        { title: '一轮 · 政治与法治', keywords: ['政治', '法治', '政府'] },
        { title: '一轮 · 哲学与文化', keywords: ['哲学', '矛盾', '文化'] },
        { title: '一轮 · 国际与法律、逻辑', keywords: ['国际', '法律', '逻辑'] },
      ],
    },
  },
};

export function textbookChapter(module) {
  if (!module || module.track !== 'highschool') {
    return { book: '编程路线文档：官方文档 + 项目仓库 + 运行环境', chapter: '按项目阶段查找', matched: 0 };
  }
  const grade = String(module.term || '').slice(0, 2);
  const entry = TEXTBOOK_CHAPTERS[module.subject]?.[grade];
  if (!entry) return { book: '对应教材', chapter: '按教材目录查找', matched: 0 };
  const text = [module.title, module.subtitle, ...(module.concepts || [])].join(' ');
  const ranked = entry.chapters
    .map((chapter) => ({
      ...chapter,
      score: (chapter.keywords || []).reduce((sum, keyword) => sum + (text.includes(keyword) ? 1 : 0), 0),
    }))
    .sort((a, b) => b.score - a.score);
  const best = ranked[0];
  return {
    book: entry.book,
    chapter: best?.score > 0 ? best.title : '按教材目录查找对应小节',
    matched: best?.score || 0,
    candidates: ranked.filter((item) => item.score > 0).slice(0, 2).map((item) => item.title),
  };
}
