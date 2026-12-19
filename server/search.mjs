import { localSearch } from './local-index.mjs';

const TIMEOUT_MS = 5000;

function decodeEntities(value) {
  return String(value || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function clean(value, max = 280) {
  return decodeEntities(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'web';
  }
}

function dedupe(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = String(item.url || item.title || '').replace(/\/$/, '');
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function fetchWithTimeout(url, options = {}, ms = TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function providerStatus() {
  return {
    bingweb: true,
    tavily: Boolean(process.env.TAVILY_API_KEY),
    serper: Boolean(process.env.SERPER_API_KEY),
    bing: Boolean(process.env.BING_SEARCH_KEY),
    jina: true,
    wikipedia: true,
    searxng: Boolean(process.env.SEARXNG_URL),
  };
}

async function tavily(query, limit, key) {
  const response = await fetchWithTimeout('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: key,
      query,
      search_depth: 'basic',
      max_results: limit,
      include_answer: false,
      include_raw_content: false,
    }),
  });
  if (!response.ok) throw new Error(`Tavily ${response.status}`);
  const data = await response.json();
  return (data.results || []).map((item) => ({
    title: clean(item.title, 120),
    url: item.url,
    snippet: clean(item.content, 320),
    source: hostOf(item.url),
    type: 'web',
  }));
}

async function serper(query, limit, key) {
  const response = await fetchWithTimeout('https://google.serper.dev/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-API-KEY': key },
    body: JSON.stringify({ q: query, num: limit, hl: 'zh-cn' }),
  });
  if (!response.ok) throw new Error(`Serper ${response.status}`);
  const data = await response.json();
  return (data.organic || []).map((item) => ({
    title: clean(item.title, 120),
    url: item.link,
    snippet: clean(item.snippet, 320),
    source: hostOf(item.link),
    type: 'web',
  }));
}

async function bing(query, limit, key) {
  const endpoint = new URL('https://api.bing.microsoft.com/v7.0/search');
  endpoint.searchParams.set('q', query);
  endpoint.searchParams.set('count', String(limit));
  endpoint.searchParams.set('mkt', 'zh-CN');
  const response = await fetchWithTimeout(endpoint, {
    headers: { 'Ocp-Apim-Subscription-Key': key },
  });
  if (!response.ok) throw new Error(`Bing ${response.status}`);
  const data = await response.json();
  return (data.webPages?.value || []).map((item) => ({
    title: clean(item.name, 120),
    url: item.url,
    snippet: clean(item.snippet, 320),
    source: hostOf(item.url),
    type: 'web',
  }));
}

async function searxng(query, limit, baseUrl) {
  const endpoint = new URL('/search', baseUrl);
  endpoint.searchParams.set('q', query);
  endpoint.searchParams.set('format', 'json');
  const response = await fetchWithTimeout(endpoint);
  if (!response.ok) throw new Error(`SearXNG ${response.status}`);
  const data = await response.json();
  return (data.results || []).slice(0, limit).map((item) => ({
    title: clean(item.title, 120),
    url: item.url,
    snippet: clean(item.content, 320),
    source: hostOf(item.url),
    type: 'web',
  }));
}

async function jina(query, limit) {
  const endpoint = `https://s.jina.ai/${encodeURIComponent(query)}`;
  const response = await fetchWithTimeout(endpoint, {
    headers: {
      Accept: 'text/plain',
      'X-No-Cache': 'true',
      'User-Agent': 'StepwiseLearning/1.0',
    },
  });
  if (!response.ok) throw new Error(`Jina ${response.status}`);
  const text = await response.text();
  const results = [];
  const blocks = text.split(/\n{2,}/);
  for (const block of blocks) {
    const link = block.match(/\[([^\]]{2,160})\]\((https?:\/\/[^\s)]+)\)/);
    if (!link) continue;
    const url = link[2];
    if (url.includes('s.jina.ai') || url.includes('r.jina.ai')) continue;
    const snippet = clean(
      block
        .replace(link[0], ' ')
        .replace(/^#+\s*/gm, '')
        .replace(/[*_`>]/g, ' '),
      300,
    );
    results.push({
      title: clean(link[1], 120),
      url,
      snippet,
      source: hostOf(url),
      type: 'web',
    });
    if (results.length >= limit) break;
  }
  return results;
}

async function wikipedia(query, limit) {
  const endpoint = new URL('https://zh.wikipedia.org/w/api.php');
  endpoint.searchParams.set('action', 'query');
  endpoint.searchParams.set('generator', 'search');
  endpoint.searchParams.set('gsrsearch', query);
  endpoint.searchParams.set('gsrlimit', String(limit));
  endpoint.searchParams.set('prop', 'extracts|info');
  endpoint.searchParams.set('exintro', '1');
  endpoint.searchParams.set('explaintext', '1');
  endpoint.searchParams.set('inprop', 'url');
  endpoint.searchParams.set('format', 'json');
  endpoint.searchParams.set('utf8', '1');
  const response = await fetchWithTimeout(endpoint, {
    headers: { 'User-Agent': 'StepwiseLearning/1.0 (local study app)' },
  });
  if (!response.ok) throw new Error(`Wikipedia ${response.status}`);
  const data = await response.json();
  const pages = Object.values(data?.query?.pages || {});
  return pages
    .filter((page) => page.extract)
    .map((page) => ({
      title: clean(page.title, 120),
      url: page.fullurl || `https://zh.wikipedia.org/wiki/${encodeURIComponent(page.title)}`,
      snippet: clean(page.extract, 320),
      source: 'zh.wikipedia.org',
      type: 'web',
    }));
}


async function bingWeb(query, limit) {
  const endpoint = new URL('https://cn.bing.com/search');
  endpoint.searchParams.set('q', query);
  endpoint.searchParams.set('format', 'rss');
  endpoint.searchParams.set('setlang', 'zh-Hans');
  endpoint.searchParams.set('count', String(Math.max(limit, 8)));
  const response = await fetchWithTimeout(endpoint, {
    headers: {
      Accept: 'application/rss+xml, application/xml, text/xml',
      'Accept-Language': 'zh-CN,zh;q=0.9',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125 Safari/537.36',
    },
  });
  if (!response.ok) throw new Error(`Bing ${response.status}`);
  const xml = await response.text();
  const results = [];
  for (const match of xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
    const block = match[1];
    const title = clean(block.match(/<title>([\s\S]*?)<\/title>/i)?.[1], 120);
    const url = decodeEntities(block.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '').trim();
    const snippet = clean(block.match(/<description>([\s\S]*?)<\/description>/i)?.[1], 320);
    if (!title || !/^https?:\/\//i.test(url)) continue;
    results.push({ title, url, snippet, source: hostOf(url), type: 'web' });
  }
  const tokens = String(query || '').toLowerCase().split(/\s+/).filter((token) => token.length >= 2);
  const relevant = tokens.length
    ? results.filter((item) => tokens.some((token) => `${item.title} ${item.snippet}`.toLowerCase().includes(token)))
    : results;
  return relevant.slice(0, limit);
}

function configuredProviders({ provider }) {
  const env = process.env;
  const explicit = String(provider || 'auto').toLowerCase();

  // Public desktop mode never reads or uses developer credentials.
  if (explicit === 'public') return [{ name: 'bingweb', fn: bingWeb }, { name: 'jina', fn: jina }, { name: 'wikipedia', fn: wikipedia }];

  if (explicit === 'tavily') {
    return [{ name: 'tavily', fn: tavily, key: env.TAVILY_API_KEY || '' }];
  }
  if (explicit === 'serper') {
    return [{ name: 'serper', fn: serper, key: env.SERPER_API_KEY || '' }];
  }
  if (explicit === 'bing') {
    return [{ name: 'bing', fn: bing, key: env.BING_SEARCH_KEY || '' }];
  }
  if (explicit === 'bingweb') return [{ name: 'bingweb', fn: bingWeb }];
  if (explicit === 'jina') return [{ name: 'jina', fn: jina }];
  if (explicit === 'wikipedia') return [{ name: 'wikipedia', fn: wikipedia }];
  if (explicit === 'searxng') return [{ name: 'searxng', fn: searxng, baseUrl: env.SEARXNG_URL }];

  const list = [];
  if (env.TAVILY_API_KEY) list.push({ name: 'tavily', fn: tavily, key: env.TAVILY_API_KEY });
  if (env.SERPER_API_KEY) list.push({ name: 'serper', fn: serper, key: env.SERPER_API_KEY });
  if (env.BING_SEARCH_KEY) list.push({ name: 'bing', fn: bing, key: env.BING_SEARCH_KEY });
  if (env.SEARXNG_URL) list.push({ name: 'searxng', fn: searxng, baseUrl: env.SEARXNG_URL });
  list.push({ name: 'bingweb', fn: bingWeb });
  list.push({ name: 'jina', fn: jina });
  list.push({ name: 'wikipedia', fn: wikipedia });
  return list;
}

export async function runSearch({ query, limit = 5, provider = 'auto' }) {
  const explicit = String(provider || 'auto').toLowerCase();
  if (explicit === 'local' || explicit === 'offline') {
    return {
      results: localSearch(query, limit),
      provider: 'local-index',
      degraded: true,
      note: '当前为站内精选索引，不产生联网请求。',
    };
  }

  const providers = configuredProviders({ provider: explicit });
  const errors = [];
  const callProvider = async (item) => {
    const args = [query, limit];
    if (['tavily', 'serper', 'bing'].includes(item.name)) args.push(item.key);
    if (item.name === 'searxng') args.push(item.baseUrl);
    const raw = await item.fn(...args);
    return dedupe(raw).filter((r) => r.url && r.title).slice(0, limit);
  };

  const keyed = providers.filter((item) => !['jina', 'wikipedia', 'bingweb'].includes(item.name));
  const free = providers.filter((item) => ['jina', 'wikipedia', 'bingweb'].includes(item.name));

  for (const item of keyed) {
    if (item.key === '' && ['tavily', 'serper', 'bing'].includes(item.name)) {
      errors.push(`${item.name}: 未配置 Key`);
      continue;
    }
    try {
      const results = await callProvider(item);
      if (results.length) {
        return { results, provider: item.name, degraded: false, note: '' };
      }
      errors.push(`${item.name}: 无结果`);
    } catch (error) {
      errors.push(`${item.name}: ${error?.name === 'AbortError' ? '超时' : error.message}`);
    }
  }

  const settleFree = async (items) => {
    const settled = await Promise.allSettled(items.map((item) => callProvider(item)));
    const combined = [];
    const used = [];
    settled.forEach((outcome, index) => {
      const item = items[index];
      if (outcome.status === 'fulfilled' && outcome.value.length) {
        combined.push(...outcome.value);
        used.push(item.name);
      } else if (outcome.status === 'rejected') {
        errors.push(`${item.name}: ${outcome.reason?.name === 'AbortError' ? '超时' : outcome.reason?.message || '失败'}`);
      } else {
        errors.push(`${item.name}: 无结果`);
      }
    });
    return { results: dedupe(combined).slice(0, limit), used };
  };

  // Bing RSS is reachable without a key; try it first so a blocked Jina or
  // Wikipedia endpoint does not delay a usable search by a full timeout.
  const fastFree = free.filter((item) => item.name === 'bingweb');
  const slowFree = free.filter((item) => item.name !== 'bingweb');
  if (fastFree.length) {
    const fast = await settleFree(fastFree);
    if (fast.results.length) {
      return { results: fast.results, provider: fast.used.join(' + '), degraded: false, note: '' };
    }
  }
  if (slowFree.length) {
    const slow = await settleFree(slowFree);
    if (slow.results.length) {
      return { results: slow.results, provider: slow.used.join(' + '), degraded: false, note: '' };
    }
  }

  return {
    results: localSearch(query, limit),
    provider: 'local-index',
    degraded: true,
    note: '联网检索未成功，已切换为站内精选索引；可检查网络后再试。',
    errors,
  };
}
