// Original basic drills used only to keep a small foundation set alongside real
// exam questions. They are explicitly marked as original, never as past papers.

function rotate(correct, wrongs, seed = 0) {
  const options = [correct, ...wrongs].map(String);
  const shift = seed % options.length;
  const rotated = [...options.slice(shift), ...options.slice(0, shift)];
  return { options: rotated, answer: rotated.indexOf(String(correct)) };
}

function build() {
  const out = [];
  const add = (id, subject, domain, moduleId, q, correct, wrongs, explain) => {
    const choice = rotate(correct, wrongs, out.length + 2);
    out.push({
      id,
      track: 'highschool',
      subject,
      domain,
      moduleId,
      difficulty: 1,
      sourceType: 'original',
      source: '拾阶 · 原创基础',
      q,
      options: choice.options,
      answer: choice.answer,
      explain,
    });
  };

  // 数学 30
  for (let i = 1; i <= 10; i += 1) {
    const a = 20 + i * 3;
    const b = 7 + i * 2;
    add(`orig-math-add-${i}`, 'math', '数学', 'math-g1a-1', `${a}+${b}=？`, a + b, [a + b + 1, a + b - 2, a + b + 5], `直接相加：${a}+${b}=${a + b}。`);
  }
  for (let i = 1; i <= 10; i += 1) {
    const a = 3 + (i % 5);
    const x = 4 + i;
    const b = 2 + (i % 6);
    const c = a * x + b;
    add(`orig-math-linear-${i}`, 'math', '数学', 'math-g1a-1', `解方程：${a}x+${b}=${c}。x=？`, x, [x + 1, x - 2, x + 3], `移项得 ${a}x=${c - b}，所以 x=${x}。`);
  }
  for (let i = 1; i <= 5; i += 1) {
    add(`orig-math-value-${i}`, 'math', '数学', 'math-g1a-1', `若 f(x)=3x−1，则 f(${i + 2})=？`, 3 * (i + 2) - 1, [3 * (i + 2), 3 * (i + 2) + 1, 3 * (i + 2) - 3], `代入 x=${i + 2}：3×${i + 2}−1=${3 * (i + 2) - 1}。`);
  }
  for (let n = 3; n <= 7; n += 1) {
    add(`orig-math-derivative-${n}`, 'math', '数学', 'math-g2b-2', `函数 f(x)=x^${n} 的导数是？`, `${n}x^${n - 1}`, [`${n - 1}x^${n}`, `x^${n - 1}`, `${n}x^${n}`], `(x^n)′=nx^(n−1)，所以为 ${n}x^${n - 1}。`);
  }

  // 物理 20
  for (let i = 1; i <= 5; i += 1) {
    const s = 12 * i;
    const t = 3 + i;
    add(`orig-phy-speed-${i}`, 'physics', '物理', 'physics-g1a-1', `物体 ${t} s 内运动 ${s} m，平均速度约为？`, `${(s / t).toFixed(1)} m/s`, [`${(s / t + 1).toFixed(1)} m/s`, `${(s / t - 1).toFixed(1)} m/s`, `${(s * t).toFixed(0)} m/s`], `v=s/t=${s}/${t}≈${(s / t).toFixed(1)} m/s。`);
  }
  for (let i = 1; i <= 5; i += 1) {
    const m = 300 * i;
    const v = 60 * i;
    add(`orig-phy-density-${i}`, 'physics', '物理', 'physics-g1a-1', `质量 ${m} g、体积 ${v} cm³ 的物体密度为？`, `${(m / v).toFixed(1)} g/cm³`, [`${(m / v + 1).toFixed(1)} g/cm³`, `${(m / v - 0.5).toFixed(1)} g/cm³`, `${m * v} g/cm³`], `ρ=m/V=${m}/${v}=${(m / v).toFixed(1)} g/cm³。`);
  }
  for (let i = 1; i <= 5; i += 1) {
    const m = 3 * i;
    const a = 2 + i;
    add(`orig-phy-force-${i}`, 'physics', '物理', 'physics-g1a-2', `质量 ${m} kg 的物体产生 ${a} m/s² 加速度，合力为？`, `${m * a} N`, [`${m + a} N`, `${m * a + 3} N`, `${a} N`], `F=ma=${m}×${a}=${m * a} N。`);
  }
  for (let i = 1; i <= 5; i += 1) {
    const u = 9 * i;
    const r = 3 + i;
    add(`orig-phy-ohm-${i}`, 'physics', '物理', 'physics-g2b-1', `电压 ${u} V、电阻 ${r} Ω，电流约为？`, `${(u / r).toFixed(1)} A`, [`${(u / r + 1).toFixed(1)} A`, `${(u / r - 1).toFixed(1)} A`, `${u * r} A`], `I=U/R=${u}/${r}≈${(u / r).toFixed(1)} A。`);
  }

  // 化学 20
  const molar = [
    ['H₂O', 18, '2×1+16'],
    ['CO₂', 44, '12+2×16'],
    ['NaCl', 58.5, '23+35.5'],
    ['NaOH', 40, '23+16+1'],
    ['CaCO₃', 100, '40+12+3×16'],
  ];
  molar.forEach(([formula, value, math], index) => {
    add(`orig-chem-molar-${index + 1}`, 'chemistry', '化学', 'chemistry-g1a-1', `${formula} 的摩尔质量约为？`, `${value} g/mol`, [`${value + 10} g/mol`, `${value - 4} g/mol`, `${value * 2} g/mol`], `${math}=${value}。`);
  });
  ['0.1', '0.01', '0.001', '0.05', '0.005'].forEach((c, index) => {
    const pH = -Math.log10(Number(c));
    add(`orig-chem-ph-${index + 1}`, 'chemistry', '化学', 'chemistry-g2a-2', `${c} mol/L 盐酸的 pH 约为？`, pH.toFixed(1), [(pH + 1).toFixed(1), (pH - 1).toFixed(1), (14 - pH).toFixed(1)], `pH=−lg(${c})=${pH.toFixed(1)}。`);
  });
  for (let i = 1; i <= 5; i += 1) {
    add(`orig-chem-gas-${i}`, 'chemistry', '化学', 'chemistry-g1a-1', `标准状况下 ${i} mol 气体体积约为？`, `${i * 22.4} L`, [`${i * 11.2} L`, `${i * 44.8} L`, `${i} L`], `V=n×22.4=${i}×22.4=${i * 22.4} L。`);
  }
  const oxidation = [
    ['Fe₂O₃ 中的 Fe', '+3', '+2'],
    ['H₂SO₄ 中的 S', '+6', '+4'],
    ['KMnO₄ 中的 Mn', '+7', '+6'],
    ['CO₂ 中的 C', '+4', '+2'],
    ['NH₃ 中的 N', '−3', '+3'],
  ];
  oxidation.forEach(([name, value, wrong], index) => {
    add(`orig-chem-oxi-${index + 1}`, 'chemistry', '化学', 'chemistry-g1a-2', `${name} 的化合价为？`, value, [wrong, '0', '+1'], `由化合物化合价代数和为 0 可求。`);
  });

  // 语文 15
  const chinese = [
    ['《劝学》的作者是？', '荀子', ['孔子', '孟子', '庄子']],
    ['《师说》的作者是？', '韩愈', ['柳宗元', '欧阳修', '苏轼']],
    ['《赤壁赋》的作者是？', '苏轼', ['辛弃疾', '李清照', '陆游']],
    ['「先天下之忧而忧」出自？', '《岳阳楼记》', ['《醉翁亭记》', '《滕王阁序》', '《出师表》']],
    ['「会当凌绝顶」的作者是？', '杜甫', ['李白', '王维', '白居易']],
    ['「长风破浪会有时」的作者是？', '李白', ['杜甫', '王昌龄', '岑参']],
    ['「但愿人长久」的作者是？', '苏轼', ['柳永', '李清照', '辛弃疾']],
    ['《红楼梦》的作者是？', '曹雪芹', ['罗贯中', '施耐庵', '吴承恩']],
    ['「不刊之论」的「刊」意为？', '削除、修改', ['刊登', '印刷', '删除文章']],
    ['「青出于蓝」出自？', '《荀子·劝学》', ['《论语》', '《孟子》', '《庄子》']],
    ['「落霞与孤鹜齐飞」出自？', '《滕王阁序》', ['《岳阳楼记》', '《赤壁赋》', '《兰亭集序》']],
    ['「人固有一死」出自？', '司马迁《报任安书》', ['《论语》', '《孟子》', '《左传》']],
    ['「山重水复疑无路」的作者是？', '陆游', ['苏轼', '王安石', '杨万里']],
    ['「醉翁之意不在酒」出自？', '《醉翁亭记》', ['《岳阳楼记》', '《赤壁赋》', '《小石潭记》']],
    ['「三人行，必有我师焉」出自？', '《论语》', ['《孟子》', '《荀子》', '《礼记》']],
  ];
  chinese.forEach(([q, correct, wrongs], index) => {
    add(`orig-chinese-${index + 1}`, 'chinese', '语文', 'chinese-g2a-1', q, correct, wrongs, '这是高中语文常见的文学常识。');
  });

  // 英语 15
  const english = [
    ['She ______ to school every day.', 'goes', ['go', 'going', 'went']],
    ['They ______ football now.', 'are playing', ['play', 'played', 'plays']],
    ['I ______ my homework yesterday.', 'did', ['do', 'does', 'doing']],
    ['He is taller ______ his brother.', 'than', ['then', 'as', 'that']],
    ['This book ______ by many students.', 'is read', ['reads', 'read', 'is reading']],
    ['If it ______ tomorrow, we will stay home.', 'rains', ['will rain', 'rained', 'raining']],
    ['I have ______ here for three years.', 'lived', ['live', 'living', 'lives']],
    ['The girl ______ is singing is my sister.', 'who', ['which', 'whom', 'whose']],
    ['He asked me ______ I was ready.', 'whether', ['that', 'what', 'which']],
    ['______ hard, and you will succeed.', 'Work', ['Working', 'Worked', 'To work']],
    ['The film is ______ than that one.', 'more interesting', ['interesting', 'most interesting', 'interested']],
    ['I look forward to ______ from you.', 'hearing', ['hear', 'heard', 'be heard']],
    ['Not only he but also I ______ interested.', 'am', ['is', 'are', 'be']],
    ['The homework ______ finished yet.', 'hasn’t been', ['haven’t', 'didn’t', 'isn’t']],
    ['It is important ______ English every day.', 'to practise', ['practise', 'practising', 'practised']],
  ];
  english.forEach(([q, correct, wrongs], index) => {
    add(`orig-english-${index + 1}`, 'english', '英语', 'english-g1b-1', q, correct, wrongs, '根据语法规则选择正确形式。');
  });

  return out;
}

export const EXTRA_BASIC_QUESTIONS = build();
