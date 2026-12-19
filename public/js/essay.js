// Local rubric estimator for essays. It does NOT judge whether an argument is
// "correct"; it only scores visible writing quality and points out bonus points.

export const ESSAY_TYPES = [
  { id: 'argument', name: '议论文', lang: 'zh', target: 800 },
  { id: 'narrative', name: '记叙文', lang: 'zh', target: 800 },
  { id: 'continuation', name: '英语读后续写', lang: 'en', target: 150 },
  { id: 'application', name: '英语应用文', lang: 'en', target: 100 },
];

const TRANSITIONS_ZH = ['首先', '其次', '然后', '接着', '然而', '但是', '因此', '所以', '总之', '可见', '不仅', '而且', '另一方面', '与此同时', '相反', '换句话说', '归根结底'];
const TRANSITIONS_EN = ['however', 'therefore', 'moreover', 'furthermore', 'meanwhile', 'in addition', 'as a result', 'on the other hand', 'finally', 'first', 'then', 'besides'];
const EVIDENCE_ZH = ['例如', '比如', '例如说', '数据显示', '根据', '材料', '调查', '研究表明', '据统计', '以', '为例', '正如'];
const RHETORIC_ZH = ['正如', '不难发现', '试想', '倘若', '何尝', '岂不', '不是', '而是', '与其', '不如', '排比', '比喻', '引用', '对比', '设问', '反问'];
const SENSORY_ZH = ['看见', '听见', '闻到', '触到', '光', '影', '声音', '气味', '温度', '风', '雨', '阳光', '夜色'];
const PAST_EN = ['was', 'were', 'had', 'did', 'walked', 'looked', 'said', 'felt', 'thought', 'ran', 'turned', 'smiled'];
const SENSORY_EN = ['smell', 'sound', 'light', 'shadow', 'cold', 'warm', 'rain', 'wind', 'voice', 'silence', 'tears', 'smile'];
const DIALOGUE_MARKERS = ['“', '”', '「', '」', '"', "'", ':', '：'];

function countChinese(text) {
  return (text.match(/[\u4e00-\u9fa5]/g) || []).length;
}

function countEnglishWords(text) {
  return (text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)?/g) || []).length;
}

function countParagraphs(text) {
  return text.split(/\n\s*\n|\n/).map((item) => item.trim()).filter(Boolean).length;
}

function countMatches(text, list) {
  const lower = text.toLowerCase();
  return list.reduce((sum, word) => sum + (lower.split(word.toLowerCase()).length - 1), 0);
}

function sentenceLengths(text) {
  return text
    .split(/[。！？!?\.]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => (countChinese(item) ? countChinese(item) : countEnglishWords(item)))
    .filter((value) => value > 0);
}

function varianceScore(lengths) {
  if (lengths.length < 4) return 1;
  const avg = lengths.reduce((sum, value) => sum + value, 0) / lengths.length;
  const variance = lengths.reduce((sum, value) => sum + (value - avg) ** 2, 0) / lengths.length;
  return Math.min(6, Math.round(Math.sqrt(variance) / 4));
}

function uniqueRatio(text) {
  const chars = (text.match(/[\u4e00-\u9fa5]/g) || []);
  if (!chars.length) return 0;
  return new Set(chars).size / chars.length;
}

function repeatWarning(text) {
  const chars = text.match(/[\u4e00-\u9fa5]/g) || [];
  if (chars.length < 80) return false;
  const freq = new Map();
  chars.forEach((char) => freq.set(char, (freq.get(char) || 0) + 1));
  const top = [...freq.entries()].sort((a, b) => b[1] - a[1])[0];
  return top ? top[1] / chars.length > 0.09 : false;
}

function clampScore(value, max) {
  return Math.max(0, Math.min(max, Math.round(value)));
}

export function analyzeEssay({ text = '', type = 'argument', title = '' } = {}) {
  const config = ESSAY_TYPES.find((item) => item.id === type) || ESSAY_TYPES[0];
  const clean = String(text || '').trim();
  const lang = config.lang;
  const length = lang === 'zh' ? countChinese(clean) : countEnglishWords(clean);
  const target = config.target;
  const paragraphs = countParagraphs(clean);
  const transitions = countMatches(clean, lang === 'zh' ? TRANSITIONS_ZH : TRANSITIONS_EN);
  const evidence = countMatches(clean, lang === 'zh' ? EVIDENCE_ZH : ['for example', 'for instance', 'according to', 'data', 'research', 'study', 'statistics']);
  const rhetoric = countMatches(clean, lang === 'zh' ? RHETORIC_ZH : ['imagine', 'just as', 'not only', 'rather than', 'what if', 'like', 'as if']);
  const sensory = countMatches(clean, lang === 'zh' ? SENSORY_ZH : SENSORY_EN);
  const dialogue = countMatches(clean, DIALOGUE_MARKERS);
  const lengths = sentenceLengths(clean);
  const variety = varianceScore(lengths);
  const unique = uniqueRatio(clean);
  const hasTitle = String(title || '').trim().length >= 2;
  const conclusion = /总之|因此|可见|最后|归根结底|in conclusion|to sum up|therefore|finally/i.test(clean);
  const opening = /我认为|在我看来|有人说|曾经|那天|as far as|when i|i still remember/i.test(clean);
  const paragraphsScore = paragraphs >= 5 ? 10 : paragraphs >= 4 ? 8 : paragraphs >= 3 ? 5 : 2;
  const lengthRatio = Math.min(1, length / target);
  const lengthScore = Math.round(lengthRatio * 10);
  const evidenceScore = Math.min(10, evidence * 2 + (sensory > 2 ? 2 : 0) + (dialogue > 1 ? 1 : 0));
  const lengthFactor = Math.min(1, 0.55 + (length / target) * 0.45);
  const structureRaw = Math.min(25, paragraphsScore + (conclusion ? 7 : 0) + (opening ? 5 : 0) + Math.min(3, transitions));
  const languageRaw = Math.min(25, Math.round(unique * 10) + variety + Math.min(5, rhetoric) + (length >= target ? 4 : 1));
  const structureScore = Math.round(structureRaw * lengthFactor);
  const languageScore = Math.round(languageRaw * lengthFactor);
  const normScore = Math.min(20, (hasTitle ? 5 : 0) + (length >= target * 0.6 ? 5 : 1) + (paragraphs >= 3 ? 5 : 1) + (length >= target ? 5 : 2));
  const insightScore = Math.min(10, Math.round(unique * 5) + (conclusion ? 2 : 0) + (rhetoric > 0 ? 1 : 0));
  const contentScore = clampScore(lengthScore + evidenceScore + insightScore, 30);
  const total = clampScore(contentScore + structureScore + languageScore + normScore, 100);

  const bonuses = [];
  const warnings = [];

  if (evidence > 0) bonuses.push(`有具体论据：出现 ${evidence} 处例子/数据/材料线索，比空泛说理更可信。`);
  if (paragraphs >= 4) bonuses.push(`结构完整：${paragraphs} 段，能看出「开头—展开—收束」的层次。`);
  if (transitions >= 2) bonuses.push(`有过渡意识：使用了 ${transitions} 处连接词，段落之间不是硬拼。`);
  if (rhetoric > 0) bonuses.push(`有修辞/思辨标记：如对比、设问、引用或「不是……而是……」，能制造亮点。`);
  if (variety >= 3) bonuses.push('句式有长短变化，不是通篇同一长度的句子。');
  if (conclusion) bonuses.push('结尾有回扣/总结句，阅卷时更容易抓住中心。');
  if (hasTitle) bonuses.push('有标题，且不是把题目原样抄一遍。');
  if (sensory > 1 && lang === 'zh') bonuses.push(`有画面/感官细节（${sensory} 处），记叙或开头更容易得分。`);
  if (dialogue > 1 && config.id === 'continuation') bonuses.push('有对话或直接引语，续写更有场景感。');
  if (transitions === 0) warnings.push('几乎没有连接词：段落之间可能跳跃，补 2–3 个「然而/因此/另一方面」。');
  if (evidence === 0) warnings.push('论据偏空：至少补一个具体例子、数字或材料，不要只写「很重要」。');
  if (paragraphs < 3) warnings.push('段落过少：议论文至少 4 段，续写至少 3 段。');
  if (length < target * 0.6) warnings.push(`字数不足：目标约 ${target}，当前 ${length}。先补到 80%，再谈文采。`);
  if (repeatWarning(clean)) warnings.push('高频字重复偏多：换用同义词或调整语序，避免语言单调。');
  if (!hasTitle) warnings.push('没有标题：中文作文先补一个能体现观点的标题。');
  if (lengths.length && Math.max(...lengths) > 80) warnings.push('有超长句：拆成 2–3 句，阅卷时更清楚。');
  if (!warnings.length) warnings.push('暂未发现明显硬伤；下一步重点看立意是否具体、论据是否扣题。');

  return {
    type: config,
    length,
    target,
    paragraphs,
    total,
    dimensions: [
      { id: 'content', name: '内容与论据', score: contentScore, max: 30 },
      { id: 'structure', name: '结构', score: structureScore, max: 25 },
      { id: 'language', name: '语言', score: languageScore, max: 25 },
      { id: 'norm', name: '规范', score: normScore, max: 20 },
    ],
    bonuses: bonuses.slice(0, 7),
    warnings: warnings.slice(0, 5),
    conclusion,
    disclaimer: '本地规则估分，只看长度、结构、论据线索、语言变化与规范；不判断立意对错，也不能替代老师评分。',
  };
}
