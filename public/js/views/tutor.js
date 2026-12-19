import { icon } from '../icons.js';
import { progressRing, sourceCards } from '../components.js';
import { renderMarkdown } from '../markdown.js';
import { escapeHtml } from '../escape.js';
import { streamChat } from '../api.js';
import { isStandalone } from '../env.js';
import {
  currentModule,
  currentTerm,
  displayModule,
  gradeLabel,
  masteredCount,
  masteryOf,
  recommendModules,
  weekStats,
  wrongQuestions,
} from '../engine.js';
import {
  addNote,
  clearChat,
  currentStreak,
  state,
  updateChat,
  updateTutorState,
} from '../store.js';

const QUICK_PROMPTS = [
  { icon: 'calendar', title: '排今晚的计划', text: '按我的进度，安排今晚 60 分钟，具体到每个时间块。' },
  { icon: 'brain', title: '先问我一个问题', text: '我卡在 ReAct 循环这里，先别讲答案，问我一个能开始思考的问题。' },
  { icon: 'practice', title: '出三道题', text: '根据我最薄弱的模块出 3 道题，先别给答案。' },
  { icon: 'search', title: '联网查资料', text: '搜索 RAG 的召回率怎么评测，给出可核验的来源。' },
];

function summarizeHistory(messages) {
  return messages
    .filter((message) => message.role === 'user' || message.role === 'assistant')
    .slice(-8)
    .map((message) => `${message.role === 'user' ? '学生' : '导师'}：${String(message.content || '').replace(/\s+/g, ' ').slice(0, 90)}`)
    .join('；')
    .slice(0, 420);
}

function escapeUser(text) {
  return escapeHtml(text).replace(/\n/g, '<br>');
}

function messageHtml(message, index) {
  if (message.role === 'user') {
    return `<article class="message user" data-msg-index="${index}">
      <div class="msg-content"><p>${escapeUser(message.content)}</p></div>
      <span class="msg-avatar user-avatar">${(state.profile.name || '我')[0]}</span>
    </article>`;
  }
  const body = message.content
    ? renderMarkdown(message.content)
    : message.status
      ? `<div class="thinking"><span class="spinner"></span>${escapeHtml(message.status)}</div>`
      : '<div class="thinking"><span class="spinner"></span>正在组织回答…</div>';
  return `<article class="message assistant" data-msg-index="${index}">
    <span class="msg-avatar ai-avatar">导</span>
    <div class="msg-content">
      <div class="msg-meta"><strong>导师</strong><span>苏格拉底式</span></div>
      <div class="md">${body}</div>
      ${message.status && message.content ? `<div class="thinking inline"><span class="spinner"></span>${escapeHtml(message.status)}</div>` : ''}
      ${message.notice ? `<div class="msg-notice">${icon('alert', 14)} ${escapeHtml(message.notice)}</div>` : ''}
      ${message.sources?.length ? `<div class="msg-sources"><div class="mini-label">本轮引用</div>${sourceCards(message.sources, { compact: true })}</div>` : ''}
      ${
        message.content && !message.status
          ? `<div class="msg-actions"><button type="button" data-copy-msg="${index}">${icon('note', 13)} 复制</button><button type="button" data-note-msg="${index}">${icon('plus', 13)} 存为笔记</button></div>`
          : ''
      }
    </div>
  </article>`;
}

function welcomeHtml() {
  return `<div class="chat-welcome">
    <div class="welcome-seal">导</div>
    <div class="eyebrow">SOCRATIC MENTOR · 引而不发，问而不答</div>
    <h2>先说说你卡在哪一步。</h2>
    <p>我不会直接给答案。我会先问你一个小问题，再给一个提示，让你自己往下走；实在卡住，我们再把台阶拆细。</p>
    <div class="prompt-grid">
      ${QUICK_PROMPTS.map(
        (prompt) => `<button type="button" class="prompt-card" data-prompt="${escapeHtml(prompt.text)}">
          <span>${icon(prompt.icon, 18)}</span>
          <strong>${prompt.title}</strong>
          <em>${prompt.text}</em>
        </button>`,
      ).join('')}
    </div>
    <div class="chat-principle">
      <span>${icon('compass', 16)}</span>
      <p><strong>我的原则：</strong>不替你写完整作业，不假装看过你的屏幕；不确定的资料会标注来源。真正学会，比快速得到答案重要。</p>
    </div>
  </div>`;
}

function contextForModel() {
  const current = currentModule(state);
  const term = currentTerm(state);
  const recs = recommendModules(state, 3);
  return {
    profile: {
      name: state.profile.name,
      focus: state.profile.focus,
      gradeLabel: gradeLabel(state),
      term: term.short,
      dailyMinutes: state.profile.dailyMinutes,
    },
    currentModule: current
      ? {
          id: current.id,
          title: displayModule(current),
          description: current.description,
          concepts: current.concepts,
          checkpoint: current.checkpoint,
          steps: current.steps,
          track: current.track,
        }
      : null,
    nextModules: recs.map((item) => ({ title: displayModule(item.module), reason: item.reason })),
    stats: {
      mastered: masteredCount(state),
      streak: currentStreak(),
      weekMinutes: weekStats(state).minutes,
    },
    subject: current?.track === 'highschool' ? current.subject : '',
  };
}

function railHtml(sources, searchInfo) {
  const current = currentModule(state);
  const term = currentTerm(state);
  return `<div class="rail-card context-card">
      <div class="rail-head"><span class="mini-label">学习上下文</span>${icon('target', 15)}</div>
      <strong class="rail-title">${term.short} · ${state.profile.focus === 'code' ? '编程主线' : state.profile.focus === 'highschool' ? '高中主线' : '双线并行'}</strong>
      ${
        current
          ? `<button type="button" class="rail-module" data-module="${current.id}">
              <span><em>当前节点</em><strong>${displayModule(current)}</strong></span>
              ${progressRing(masteryOf(state, current.id), { size: 42, stroke: 4 })}
            </button>`
          : '<p class="rail-muted">还没有选择节点。</p>'
      }
      <div class="rail-stats">
        <div><span>已掌握</span><strong>${masteredCount(state)}</strong></div>
        <div><span>连续</span><strong>${currentStreak()} 天</strong></div>
        <div><span>本周</span><strong>${weekStats(state).minutes} 分</strong></div>
      </div>
    </div>
    <div class="rail-card">
      <div class="rail-head"><span class="mini-label">引导状态</span>${icon('compass', 15)}</div>
      <div class="rail-row"><span>方式</span><strong>${state.chat.tutor?.mode === 'roleplay' ? '角色扮演' : state.chat.tutor?.mode === 'brainstorm' ? '头脑风暴' : '苏格拉底'}</strong></div>
      <div class="rail-row"><span>水平</span><strong>${escapeHtml(state.chat.tutor?.level || '中级')}</strong></div>
      <div class="rail-row"><span>轮次</span><strong>${Number(state.chat.tutor?.turns) || 0}</strong></div>
      <p class="rail-muted">${escapeHtml(state.chat.tutor?.summary || '每 4 轮生成一次对话摘要，用来保持上下文。')}</p>
    </div>
    <div class="rail-card">
      <div class="rail-head"><span class="mini-label">检索状态</span>${icon('wifi', 15)}</div>
      <div class="rail-row"><span>方式</span><strong>追问式</strong></div>
      <div class="rail-row"><span>资料</span><strong>${webEnabledLabel()}</strong></div>
      ${
        searchInfo
          ? `<div class="rail-row"><span>上次来源</span><strong>${escapeHtml(searchInfo.provider || '—')}</strong></div>
             ${searchInfo.degraded ? `<p class="rail-warn">${icon('alert', 13)} ${escapeHtml(String(searchInfo.note || '已使用站内索引').replace('。可在设置中配置 Tavily / Serper，或检查网络。', '；可检查网络后再试。'))}</p>` : ''}`
          : '<p class="rail-muted">回答前会先检索，最多 4 条来源。</p>'
      }
    </div>
    <div class="rail-card" id="rail-sources">
      <div class="rail-head"><span class="mini-label">本轮引用</span><span class="rail-count">${sources?.length || 0}</span></div>
      ${sources?.length ? sourceCards(sources, { compact: true }) : '<p class="rail-muted">有来源时，会在这里保留可点击的链接。</p>'}
    </div>
    ${
      isStandalone()
        ? `<div class="rail-card rail-upgrade">
            <span class="mini-label">单文件离线版</span>
            <p>学习地图、计划、训练场、错题本与导师都可离线使用；需要公开检索时打开完整版。</p>
          </div>`
        : ''
    }`;
}

let webEnabled = true;
function webEnabledLabel() {
  return webEnabled ? '已开启' : '已关闭';
}

function tutorModesHtml() {
  const tutor = state.chat.tutor || {};
  const mode = tutor.mode || 'socratic';
  const level = tutor.level || '中级';
  const current = currentModule(state);
  return `<div class="tutor-modes" id="tutor-modes">
    <div class="tutor-mode-group"><span>引导方式</span>
      <button type="button" class="${mode === 'socratic' ? 'active' : ''}" data-tutor-mode="socratic">苏格拉底</button>
      <button type="button" class="${mode === 'roleplay' ? 'active' : ''}" data-tutor-mode="roleplay">角色扮演</button>
      <button type="button" class="${mode === 'brainstorm' ? 'active' : ''}" data-tutor-mode="brainstorm">头脑风暴</button>
    </div>
    <div class="tutor-mode-group"><span>我的水平</span>
      ${['初级', '中级', '高级'].map((item) => `<button type="button" class="${level === item ? 'active' : ''}" data-tutor-level="${item}">${item}</button>`).join('')}
    </div>
    <span class="tutor-scenario">${current ? `场景：${displayModule(current)}` : '场景：未选择节点'}</span>
  </div>`;
}

function html(ctx) {
  const messages = state.chat.messages || [];
  const lastAssistant = [...messages].reverse().find((message) => message.role === 'assistant');
  const standalone = isStandalone();
  return `<div class="tutor-view">
    <section class="chat-shell">
      <header class="chat-head">
        <div class="chat-identity">
          <span class="mentor-seal">${icon('sparkles', 20)}</span>
          <div><span class="mini-label">MENTOR</span><h1>导师</h1></div>
        </div>
        <div class="chat-head-actions">
          <button type="button" class="web-toggle ${webEnabled ? 'on' : ''}" id="web-toggle" role="switch" aria-checked="${webEnabled}">
            ${icon('wifi', 15)}<span>${standalone ? '站内' : '联网'}</span><i></i>
          </button>
          <button type="button" class="icon-btn subtle" id="clear-chat" aria-label="清空对话">${icon('trash', 16)}</button>
        </div>
      </header>
      <div class="chat-mode-bar" id="chat-mode-bar">
        <span class="mode-dot"></span>
        <span>${standalone ? '单文件离线版：导师 + 站内精选索引，不发起网络请求。' : '导师模式：先追问，再给提示；需要资料时检索公开来源。'}</span>
      </div>
      ${tutorModesHtml()}
      <div class="chat-thread" id="chat-thread">
        ${messages.length ? messages.map((message, index) => messageHtml(message, index)).join('') : welcomeHtml()}
      </div>
      <div class="composer">
        <textarea id="chat-input" rows="2" maxlength="2000" placeholder="描述你卡住的地方，越具体越好…"></textarea>
        <div class="composer-foot">
          <span class="composer-hint">Enter 发送 · Shift + Enter 换行 · 先自己写一步，再问</span>
          <div class="composer-actions">
            <button type="button" class="btn stop" id="chat-stop" hidden>${icon('stop', 14)} 停止</button>
            <button type="button" class="btn primary" id="chat-send" disabled>发送 ${icon('send', 15)}</button>
          </div>
        </div>
      </div>
    </section>
    <aside class="tutor-rail" id="tutor-rail">${railHtml(lastAssistant?.sources, lastAssistant?.search)}</aside>
  </div>`;
}

function mount(root, ctx) {
  const thread = root.querySelector('#chat-thread');
  const input = root.querySelector('#chat-input');
  const sendBtn = root.querySelector('#chat-send');
  const stopBtn = root.querySelector('#chat-stop');
  const toggle = root.querySelector('#web-toggle');
  const rail = root.querySelector('#tutor-rail');
  let messages = (state.chat.messages || []).map((message) => ({ ...message }));
  let streaming = false;
  let controller = null;
  let lastSearch = null;
  let autoSent = false;

  const scroll = () => {
    thread.scrollTop = thread.scrollHeight;
  };

  const refreshRail = () => {
    const last = [...messages].reverse().find((message) => message.role === 'assistant');
    rail.innerHTML = railHtml(last?.sources, lastSearch || last?.search);
  };

  const renderThread = () => {
    thread.innerHTML = messages.length ? messages.map((message, index) => messageHtml(message, index)).join('') : welcomeHtml();
    scroll();
  };

  const updateStreaming = () => {
    const index = messages.length - 1;
    const message = messages[index];
    if (!message || message.role !== 'assistant') return;
    const node = thread.querySelector(`[data-msg-index="${index}"]`);
    if (!node) {
      renderThread();
      return;
    }
    const body = node.querySelector('.md');
    if (body) body.innerHTML = renderMarkdown(message.content || '');
    const status = node.querySelector('.thinking');
    if (status && message.status) status.innerHTML = `<span class="spinner"></span>${escapeHtml(message.status)}`;
    if (message.status && !status) {
      node.querySelector('.msg-content')?.insertAdjacentHTML(
        'beforeend',
        `<div class="thinking inline"><span class="spinner"></span>${escapeHtml(message.status)}</div>`,
      );
    }
    if (!message.status) node.querySelector('.thinking')?.remove();
    scroll();
  };

  const setBusy = (busy) => {
    streaming = busy;
    sendBtn.disabled = busy || !input.value.trim();
    stopBtn.hidden = !busy;
    input.disabled = false;
    toggle.disabled = busy;
  };

  const persist = () => {
    updateChat(messages.filter((message) => message.role === 'user' || message.content || message.notice));
  };

  const send = async (text) => {
    const content = String(text || input.value || '').trim();
    if (!content || streaming) return;
    input.value = '';
    input.style.height = 'auto';
    sendBtn.disabled = true;
    const userMessage = { role: 'user', content };
    const assistantMessage = {
      role: 'assistant',
      content: '',
      status: webEnabled && content.length > 3 ? '正在检索公开资料…' : '正在准备追问…',
      sources: [],
    };
    messages.push(userMessage, assistantMessage);
    renderThread();
    setBusy(true);
    controller = new AbortController();

    const tutor = state.chat.tutor || {};
    const current = currentModule(state);
    const tutorState = {
      ...tutor,
      scenario: current ? displayModule(current) : tutor.scenario || '',
      wrong: wrongQuestions(state).slice(0, 5).map((question) => ({
        subject: question.subject,
        question: question.q.slice(0, 120),
        explanation: question.explain.slice(0, 160),
      })),
    };
    const mode = tutor.mode || 'socratic';

    try {
      await streamChat({
        messages: messages.filter((message) => message.role === 'user' || message.content),
        context: contextForModel(),
        web: webEnabled,
        searchConfig: { provider: state.settings.search.provider },
        tutorState,
        mode,
        signal: controller.signal,
        onStatus: (data) => {
          assistantMessage.status = data.message || '正在处理…';
          updateStreaming();
        },
        onMeta: (data) => {
          assistantMessage.sources = data.sources || [];
          lastSearch = data.search || null;
          assistantMessage.search = data.search || null;
          assistantMessage.status = null;
          renderThread();
          refreshRail();
          updateStreaming();
        },
        onDelta: (delta) => {
          assistantMessage.content += delta;
          assistantMessage.status = null;
          updateStreaming();
        },
        onNotice: (message) => {
          assistantMessage.notice = message;
          updateStreaming();
        },
        onDone: () => {
          assistantMessage.status = null;
          updateStreaming();
        },
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        assistantMessage.notice = '已停止生成。你可以继续追问，或把问题拆小一点。';
      } else {
        assistantMessage.notice = `本轮没有完成：${error.message}`;
      }
      if (!assistantMessage.content) {
        assistantMessage.content = '';
        assistantMessage.status = null;
      }
    } finally {
      setBusy(false);
      controller = null;
      if (!document.body.contains(thread)) return;
      assistantMessage.status = null;
      const nextTurns = (tutor.turns || 0) + 1;
      updateTutorState({
        turns: nextTurns,
        scenario: tutorState.scenario,
        summary: nextTurns % 4 === 0 ? summarizeHistory(messages) : tutor.summary || '',
      });
      persist();
      renderThread();
      refreshRail();
      input.focus({ preventScroll: true });
    }
  };

  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
    sendBtn.disabled = streaming || !input.value.trim();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      send();
    }
  });
  sendBtn.addEventListener('click', () => send());
  stopBtn.addEventListener('click', () => controller?.abort());
  toggle?.addEventListener('click', () => {
    webEnabled = !webEnabled;
    toggle.classList.toggle('on', webEnabled);
    toggle.setAttribute('aria-checked', String(webEnabled));
    refreshRail();
    ctx.toast(webEnabled ? '联网搜索已开启：回答前会先检索。' : '联网搜索已关闭：只用你的学习上下文。');
  });
  root.querySelectorAll('[data-tutor-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      updateTutorState({ mode: button.dataset.tutorMode });
      root.querySelectorAll('[data-tutor-mode]').forEach((item) => item.classList.toggle('active', item === button));
      ctx.toast(`已切换到${button.textContent.trim()}模式。`, 'success');
    });
  });
  root.querySelectorAll('[data-tutor-level]').forEach((button) => {
    button.addEventListener('click', () => {
      updateTutorState({ level: button.dataset.tutorLevel });
      root.querySelectorAll('[data-tutor-level]').forEach((item) => item.classList.toggle('active', item === button));
      ctx.toast(`回答会按「${button.dataset.tutorLevel}」水平调整。`, 'success');
    });
  });

  root.querySelector('#clear-chat')?.addEventListener('click', () => {
    controller?.abort();
    messages = [];
    clearChat();
    ctx.refresh();
    ctx.toast('对话已清空。');
  });

  thread.addEventListener('click', (event) => {
    const prompt = event.target.closest('[data-prompt]');
    if (prompt) {
      send(prompt.dataset.prompt);
      return;
    }
    const copy = event.target.closest('[data-copy-msg]');
    if (copy) {
      const message = messages[Number(copy.dataset.copyMsg)];
      navigator.clipboard?.writeText(message?.content || '').then(
        () => ctx.toast('回答已复制', 'success'),
        () => ctx.toast('复制失败', 'error'),
      );
      return;
    }
    const note = event.target.closest('[data-note-msg]');
    if (note) {
      const message = messages[Number(note.dataset.noteMsg)];
      if (!message?.content) return;
      addNote({
        title: `导师回答 · ${new Date().toLocaleDateString('zh-CN')}`,
        body: message.content,
        tags: ['导师'],
        sourceUrl: message.sources?.[0]?.url || '',
      });
      ctx.toast('已存入资料库的笔记。', 'success');
    }
  });

  const ask = ctx.route?.params?.ask;
  if (ask && !autoSent) {
    autoSent = true;
    setTimeout(() => send(ask), 350);
  }
  input.focus({ preventScroll: true });
  scroll();

  ctx.addCleanup(() => {
    if (controller) controller.abort();
  });
}

export default { html, mount };
