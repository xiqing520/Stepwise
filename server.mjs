import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runSearch } from './server/search.mjs';
import { buildGuidancePlan, buildLocalAnswer, buildSystemPrompt, shouldSearch } from './server/agent.mjs';

// Tiny .env loader so the app works on Node versions without --env-file.
try {
  const envText = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '.env'), 'utf8');
  for (const rawLine of envText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;
    const value = match[2].replace(/^(['"])(.*)\1$/, '$2');
    if (process.env[match[1]] === undefined) process.env[match[1]] = value;
  }
} catch {
  // .env is optional.
}

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 4317);
const HOST = process.env.HOST || '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'SAMEORIGIN',
  'Content-Security-Policy':
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'",
};

// Very small in-memory limiter: enough for a single-user local study app.
const hits = new Map();
function rateLimited(ip, max = 40, windowMs = 60_000) {
  const now = Date.now();
  const bucket = hits.get(ip) || [];
  const fresh = bucket.filter((t) => now - t < windowMs);
  fresh.push(now);
  hits.set(ip, fresh);
  return fresh.length > max;
}

function json(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

async function readBody(req, limit = 1_200_000) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('请求体过大');
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new Error('请求 JSON 格式不正确');
  }
}

function sse(res, event, data) {
  if (res.writableEnded) return;
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function normalizeBaseUrl(value) {
  if (!value || typeof value !== 'string') return '';
  let raw = value.trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(raw)) return '';
  try {
    const u = new URL(raw);
    if (!['http:', 'https:'].includes(u.protocol)) return '';
    return raw;
  } catch {
    return '';
  }
}

function isLoopback(url) {
  try {
    const host = new URL(url).hostname;
    return host === 'localhost' || host === '127.0.0.1' || host === '::1';
  } catch {
    return false;
  }
}

function tutorService() {
  const baseUrl = normalizeBaseUrl(process.env.TUTOR_BASE_URL || '');
  const apiKey = String(process.env.TUTOR_API_KEY || '').trim();
  const model = String(process.env.TUTOR_MODEL || '').trim().slice(0, 80);
  return { baseUrl, apiKey, model, usable: Boolean(baseUrl && model && (apiKey || isLoopback(baseUrl))) };
}

async function handleSearch(req, res, ip) {
  if (rateLimited(ip)) return json(res, 429, { error: '请求太频繁，请稍后再试。' });
  const body = await readBody(req);
  const query = String(body.query || '').trim().slice(0, 240);
  if (!query) return json(res, 400, { error: '请输入搜索内容。' });
  const limit = Math.min(Math.max(Number(body.limit) || 5, 1), 8);
  const started = Date.now();
  const result = await runSearch({
    query,
    limit,
    provider: String(body.provider || 'auto'),
  });
  return json(res, 200, { ...result, query, tookMs: Date.now() - started });
}

async function streamModel(res, { config, messages, contextText, sources, query, tutorState = {}, mode = 'socratic' }) {
  const base = config.baseUrl.replace(/\/+$/, '');
  const endpoint = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90_000);
  res.on('close', () => controller.abort());

  const sourceBlock = sources.length
    ? sources
        .map((s, i) => `[${i + 1}] ${s.title}\n链接: ${s.url}\n摘要: ${String(s.snippet || '').slice(0, 500)}`)
        .join('\n\n')
    : '（本轮没有可用的联网搜索结果）';

  const history = messages
    .slice(-12)
    .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '').slice(0, 6000) }));

  const guidancePlan = buildGuidancePlan({ query, tutorState, mode });
  const payload = {
    model: config.model,
    stream: true,
    temperature: mode === 'brainstorm' ? 0.7 : 0.3,
    messages: [
      {
        role: 'system',
        content: buildSystemPrompt({
          contextText,
          sourceBlock,
          query,
          hasSources: sources.length > 0,
          tutorState,
          mode,
          guidancePlan,
        }),
      },
      ...history,
    ],
  };

  let upstream;
  try {
    upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (error) {
    clearTimeout(timer);
    throw new Error(error?.name === 'AbortError' ? '回答服务响应超时' : `无法连接回答服务：${error.message}`);
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => '');
    clearTimeout(timer);
    throw new Error(`回答服务返回 ${upstream.status}${detail ? `：${detail.slice(0, 180)}` : ''}`);
  }

  let gotToken = false;
  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const data = trimmed.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        try {
          const parsed = JSON.parse(data);
          const delta = parsed?.choices?.[0]?.delta?.content;
          if (delta) {
            gotToken = true;
            sse(res, 'delta', { text: delta });
          }
        } catch {
          // Ignore keep-alive or non-JSON chunks from compatible gateways.
        }
      }
    }
  } catch (error) {
    clearTimeout(timer);
    if (!res.writableEnded) {
      sse(res, 'error', { message: error?.name === 'AbortError' ? '生成被中断' : `流式读取失败：${error.message}`, gotToken });
      sse(res, 'done', { ok: false });
      res.end();
    }
    return;
  }
  clearTimeout(timer);
  if (!gotToken) {
    sse(res, 'error', { message: '回答服务没有返回内容，请检查本机服务配置。', gotToken: false });
    sse(res, 'done', { ok: false });
    return res.end();
  }
  sse(res, 'done', { ok: true });
  res.end();
}

async function handleChat(req, res, ip) {
  if (rateLimited(ip, 30)) return json(res, 429, { error: '请求太频繁，请稍后再试。' });
  const body = await readBody(req);
  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (!messages.length) return json(res, 400, { error: '缺少对话内容。' });

  res.writeHead(200, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
  const query = String(lastUser).slice(0, 240);
  const config = tutorService();
  const context = body.context && typeof body.context === 'object' ? body.context : {};
  const tutorState = body.tutorState && typeof body.tutorState === 'object' ? body.tutorState : {};
  const mode = ['socratic', 'roleplay', 'brainstorm'].includes(body.mode) ? body.mode : 'socratic';
  const contextText = JSON.stringify({ ...context, tutorState }).slice(0, 5200);

  let sources = [];
  let searchInfo = null;
  if (body.web !== false && shouldSearch(query)) {
    sse(res, 'status', { stage: 'searching', message: '正在检索公开资料…' });
    try {
      searchInfo = await runSearch({
        query,
        limit: 4,
        provider: String(body.searchConfig?.provider || 'auto'),
      });
      sources = searchInfo.results || [];
    } catch {
      searchInfo = { results: [], provider: 'none', degraded: true, note: '联网检索暂时不可用。' };
    }
  }

  sse(res, 'meta', {
    sources,
    search: searchInfo
      ? { provider: searchInfo.provider, degraded: searchInfo.degraded, note: searchInfo.note }
      : null,
  });

  if (config.usable) {
    sse(res, 'status', { stage: 'writing', message: '正在组织回答…' });
    try {
      await streamModel(res, { config, messages, contextText, sources, query, tutorState, mode });
      return;
    } catch (error) {
      sse(res, 'notice', {
        message: `${error.message}。已切换到本地导师模式，你仍可使用学习计划、检索与训练功能。`,
      });
      sse(res, 'meta', {
        sources,
        search: null,
      });
    }
  }

  const answer = buildLocalAnswer({ messages, context, sources });
  const chunks = answer.match(/[\s\S]{1,24}/g) || [answer];
  for (const chunk of chunks) {
    if (res.writableEnded) return;
    sse(res, 'delta', { text: chunk });
    await new Promise((r) => setTimeout(r, 10));
  }
  sse(res, 'done', { ok: true });
  res.end();
}

async function serveStatic(req, res, pathname) {
  let relative = decodeURIComponent(pathname);
  if (relative === '/') relative = '/index.html';
  const candidate = path.resolve(PUBLIC, `.${relative}`);
  if (candidate !== PUBLIC && !candidate.startsWith(PUBLIC + path.sep)) {
    return json(res, 403, { error: '禁止访问。' });
  }
  try {
    const info = await stat(candidate);
    if (!info.isFile()) throw new Error('not a file');
    const ext = path.extname(candidate).toLowerCase();
    const content = await readFile(candidate);
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'Content-Length': content.length,
    });
    res.end(content);
  } catch {
    if (!path.extname(relative)) {
      try {
        const html = await readFile(path.join(PUBLIC, 'index.html'));
        res.writeHead(200, {
          ...SECURITY_HEADERS,
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        return res.end(html);
      } catch {
        // Fall through to 404.
      }
    }
    json(res, 404, { error: '页面不存在。' });
  }
}

const server = http.createServer(async (req, res) => {
  const ip = req.socket.remoteAddress || 'local';
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname === '/api/health' && req.method === 'GET') {
      return json(res, 200, {
        ok: true,
        app: '拾阶 Stepwise',
        version: '0.9.3',
      });
    }
    if (url.pathname === '/api/search' && req.method === 'POST') return await handleSearch(req, res, ip);
    if (url.pathname === '/api/chat' && req.method === 'POST') return await handleChat(req, res, ip);
    if (url.pathname.startsWith('/api/')) return json(res, 404, { error: '接口不存在。' });
    if (!['GET', 'HEAD'].includes(req.method)) return json(res, 405, { error: '不支持该请求方法。' });
    return await serveStatic(req, res, url.pathname);
  } catch (error) {
    if (res.headersSent) {
      if (!res.writableEnded) res.end();
      return;
    }
    return json(res, 500, { error: error.message || '服务器内部错误。' });
  }
});

server.listen(PORT, HOST, () => {
  const shown = HOST === '0.0.0.0' ? 'localhost' : HOST;
  console.log(`拾阶 Stepwise running at http://${shown}:${PORT}`);
});
