import { isStandalone } from './env.js';

let localEnginePromise = null;
function loadLocalEngine() {
  if (!localEnginePromise) {
    localEnginePromise = import('./local-engine.bundle.js').then((engine) => engine);
  }
  return localEnginePromise;
}

async function jsonRequest(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `请求失败（${response.status}）`);
  return data;
}

export async function searchWeb({ query, limit = 5, provider = 'auto' }) {
  if (isStandalone()) {
    const { localSearch } = await loadLocalEngine();
    return {
      results: localSearch(query, limit),
      provider: 'local-index',
      degraded: true,
      note: '单文件离线版：只检索内置精选索引，不发起联网请求。',
    };
  }
  return jsonRequest('/api/search', { query, limit, provider });
}

export async function health() {
  if (isStandalone()) {
    return {
      ok: true,
      standalone: true,
      app: '拾阶 Stepwise · 单文件版',
    };
  }
  const response = await fetch('/api/health');
  if (!response.ok) throw new Error('无法读取服务状态');
  return response.json();
}

function parseEvent(block) {
  let event = 'message';
  const dataLines = [];
  for (const line of block.split('\n')) {
    if (line.startsWith('event:')) event = line.slice(6).trim();
    else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
  }
  if (!dataLines.length) return null;
  let data;
  try {
    data = JSON.parse(dataLines.join('\n'));
  } catch {
    return null;
  }
  return { event, data };
}

export async function streamChat(options) {
  if (isStandalone()) return streamLocalAnswer(options);
  const {
    messages,
    context,
    web,
    searchConfig,
    tutorState,
    mode,
    onMeta,
    onStatus,
    onDelta,
    onNotice,
    onDone,
    signal,
  } = options;
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: messages.map(({ role, content }) => ({ role, content })),
      context,
      web,
      searchConfig,
      tutorState,
      mode,
    }),
    signal,
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || `对话请求失败（${response.status}）`);
  }
  if (!response.body) throw new Error('浏览器不支持流式响应。');

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let index = buffer.indexOf('\n\n');
    while (index >= 0) {
      const block = buffer.slice(0, index);
      buffer = buffer.slice(index + 2);
      const parsed = parseEvent(block);
      if (parsed) {
        if (parsed.event === 'meta') onMeta?.(parsed.data);
        else if (parsed.event === 'status') onStatus?.(parsed.data);
        else if (parsed.event === 'delta') onDelta?.(parsed.data.text || '');
        else if (parsed.event === 'notice') onNotice?.(parsed.data.message || '');
        else if (parsed.event === 'error') throw new Error(parsed.data.message || '生成失败');
        else if (parsed.event === 'done') onDone?.(parsed.data);
      }
      index = buffer.indexOf('\n\n');
    }
  }
}

async function streamLocalAnswer({ messages, context, web, tutorState, mode, onMeta, onStatus, onDelta, onDone, signal }) {
  const { buildLocalAnswer, localSearch } = await loadLocalEngine();
  const last = [...messages].reverse().find((message) => message.role === 'user');
  const query = String(last?.content || '').slice(0, 240);
  let sources = [];
  let search = null;

  const wantsLookup = /搜索|搜一下|查一下|最新|资料|链接|来源|网址|文献/.test(query);
  if (web && wantsLookup) {
    onStatus?.({ stage: 'searching', message: '正在检索站内精选索引…' });
    sources = localSearch(query, 4);
    search = {
      provider: 'local-index',
      degraded: true,
      note: '单文件离线版：只检索内置精选索引，不发起联网请求。',
    };
  } else {
    onStatus?.({ stage: 'writing', message: '正在读取学习地图…' });
  }

  onMeta?.({
    sources,
    search,
  });

  const answer = buildLocalAnswer({ messages, context, sources, tutorState, mode });
  const chunks = answer.match(/[\s\S]{1,18}/g) || [answer];
  for (const chunk of chunks) {
    if (signal?.aborted) {
      const error = new Error('Aborted');
      error.name = 'AbortError';
      throw error;
    }
    onDelta?.(chunk);
    await new Promise((resolve) => setTimeout(resolve, 8));
  }
  onDone?.({ ok: true });
}
