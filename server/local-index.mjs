import { MODULES, SUBJECTS, TERMS, getSubject, getTerm } from '../public/data/curriculum.js';
import { CONCEPTS } from '../public/data/concepts.js';
import { RESOURCES } from '../public/data/resources.js';

const STOP = new Set([
  '怎么',
  '如何',
  '什么',
  '为什么',
  '可以',
  '帮我',
  '推荐',
  '一下',
  '学习',
  '资料',
  '搜索',
  '请问',
  '告诉',
  '想要',
  '需要',
  '一个',
  '哪些',
  '这个',
  '那个',
  'the',
  'and',
  'for',
  'with',
  'how',
  'what',
]);

function tokens(query) {
  const text = String(query || '').toLowerCase().replace(/[，。！？、；：,.!?;:()[\]{}"“”'']/g, ' ');
  const out = new Set();
  for (const word of text.split(/\s+/)) {
    if (word.length >= 2 && !STOP.has(word)) out.add(word);
  }
  const cjk = text.replace(/[^\u4e00-\u9fa5]/g, '');
  for (let i = 0; i < cjk.length - 1; i++) {
    const gram = cjk.slice(i, i + 2);
    if (!STOP.has(gram)) out.add(gram);
  }
  return [...out].slice(0, 24);
}

function score(queryTokens, title, body, tags = '') {
  if (!queryTokens.length) return 0;
  const t = String(title || '').toLowerCase();
  const b = String(body || '').toLowerCase();
  const g = String(tags || '').toLowerCase();
  let value = 0;
  for (const token of queryTokens) {
    if (t.includes(token)) value += 6;
    else if (g.includes(token)) value += 3;
    else if (b.includes(token)) value += 1.5;
  }
  return value;
}

function moduleResult(module) {
  const subject = module.track === 'highschool' ? getSubject(module.subject) : null;
  const term = module.track === 'highschool' ? getTerm(module.term) : null;
  return {
    title: module.track === 'code' ? module.title : `${subject?.name || ''} · ${module.title}`,
    url: `#/map?module=${module.id}`,
    snippet: `${term ? `${term.short} · ` : ''}${module.description}`,
    source: '学习地图',
    type: 'module',
    moduleId: module.id,
    meta: module.concepts.slice(0, 3).join(' / '),
  };
}

const index = [
  ...RESOURCES.map((item) => ({
    kind: 'resource',
    title: item.title,
    body: `${item.desc} ${item.tags.join(' ')}`,
    tags: `${item.category} ${item.tags.join(' ')}`,
    url: item.url,
    snippet: item.desc,
    source: item.source,
    type: 'resource',
  })),
  ...MODULES.map((module) => {
    const subject = module.track === 'highschool' ? getSubject(module.subject) : null;
    const term = module.track === 'highschool' ? getTerm(module.term) : null;
    return {
      kind: 'module',
      title: module.track === 'code' ? module.title : `${subject?.name || ''} · ${module.title}`,
      body: `${module.description} ${module.concepts.join(' ')} ${module.outcomes.join(' ')}`,
      tags: `${module.track} ${term?.short || ''} ${module.subtitle}`,
      module,
    };
  }),
  ...CONCEPTS.map((concept) => ({
    kind: 'concept',
    title: concept.title,
    body: `${concept.summary} ${concept.points.join(' ')} ${concept.aliases.join(' ')}`,
    tags: `${concept.domain} ${concept.aliases.join(' ')}`,
    concept,
  })),
];

export const LOCAL_INDEX_SIZE = index.length;

export function localSearch(query, limit = 5) {
  const qTokens = tokens(query);
  const ranked = index
    .map((doc) => {
      const value =
        score(qTokens, doc.title, doc.body, doc.tags) +
        (doc.kind === 'module' ? 2 : doc.kind === 'concept' ? 1 : 0);
      return { doc, value };
    })
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);

  const results = ranked.map(({ doc }) => {
    if (doc.kind === 'module') return moduleResult(doc.module);
    if (doc.kind === 'concept') {
      return {
        title: doc.concept.title,
        url: `#/tutor?ask=${encodeURIComponent(doc.concept.title)}`,
        snippet: doc.concept.summary,
        source: '概念卡片',
        type: 'concept',
        meta: doc.concept.domain,
      };
    }
    return {
      title: doc.title,
      url: doc.url,
      snippet: doc.snippet,
      source: doc.source,
      type: 'resource',
    };
  });

  if (results.length) return results;

  // Never leave a search UI empty: offer a small, clearly-labelled starter set.
  return RESOURCES.filter((item) => item.featured)
    .slice(0, limit)
    .map((item) => ({
      title: item.title,
      url: item.url,
      snippet: item.desc,
      source: item.source,
      type: 'resource',
      meta: '起步资源',
    }));
}

export function searchModules(query, limit = 6) {
  const qTokens = tokens(query);
  return MODULES.map((module) => {
    const subject = module.track === 'highschool' ? getSubject(module.subject) : null;
    return {
      module,
      value: score(
        qTokens,
        `${subject?.name || ''} ${module.title}`,
        `${module.description} ${module.concepts.join(' ')}`,
        module.subtitle,
      ),
    };
  })
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
    .map((item) => item.module);
}

export function allSubjects() {
  return SUBJECTS;
}

export function allTerms() {
  return TERMS;
}
