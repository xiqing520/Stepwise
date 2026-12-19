import { RESOURCES, RESOURCE_CATEGORIES } from '../../data/resources.js';
import { icon } from '../icons.js';
import { sectionHead, timeAgo } from '../components.js';
import { renderMarkdown } from '../markdown.js';
import { escapeHtml, safeUrl } from '../escape.js';
import { searchWeb } from '../api.js';
import { isStandalone } from '../env.js';
import { addNote, deleteNote, state } from '../store.js';

function resourceGrid(category = '全部') {
  const items = category === '全部' ? RESOURCES : RESOURCES.filter((item) => item.category === category);
  return `<div class="resource-grid">
    ${items
      .map(
        (item) => `<a class="resource-card ${item.featured ? 'featured' : ''}" href="${item.url}" target="_blank" rel="noopener noreferrer">
          <span class="resource-card-top"><span class="resource-cat">${item.category}</span>${item.featured ? `<span class="resource-star">${icon('star', 13)} 精选</span>` : ''}</span>
          <strong>${item.title}</strong>
          <p>${item.desc}</p>
          <span class="resource-tags">${item.tags.map((tag) => `<i>${tag}</i>`).join('')}</span>
          <span class="resource-foot"><span>${item.source}</span>${icon('external', 14)}</span>
        </a>`,
      )
      .join('')}
  </div>`;
}

function notesHtml() {
  if (!state.notes?.length) {
    return `<div class="notes-empty">
      <span>${icon('note', 26)}</span>
      <strong>还没有笔记</strong>
      <p>把「用自己的话解释一遍」写下来，比收藏十篇文章更有用。</p>
      <button type="button" class="btn small" data-add-note>写第一条</button>
    </div>`;
  }
  return `<div class="note-grid">
    ${state.notes
      .map(
        (note) => `<article class="note-card" data-note-id="${note.id}">
          <div class="note-top"><span class="note-tag">${escapeHtml(note.tags?.[0] || '笔记')}</span><span>${timeAgo(note.createdAt)}</span></div>
          <h3>${escapeHtml(note.title)}</h3>
          <div class="note-excerpt">${renderMarkdown(String(note.body || '').slice(0, 220))}</div>
          <div class="note-foot"><span>${note.body.length} 字</span><button type="button" data-open-note="${note.id}">打开 ${icon('arrowRight', 13)}</button></div>
        </article>`,
      )
      .join('')}
  </div>`;
}

function html(ctx) {
  const q = ctx.route?.params?.q || '';
  const counts = {
    resources: RESOURCES.length,
    notes: state.notes?.length || 0,
  };
  return `<div class="library-view">
    <section class="page-intro">
      <div>
        <div class="eyebrow">LIBRARY · 资料库</div>
        <h1>少收藏，多使用。<span class="ink-accent">资料不是进度。</span></h1>
        <p>这里放两类东西：经过筛选的起点资料，以及你自己写下的笔记。搜索会优先联网，失败时回退到站内索引。</p>
      </div>
      <div class="library-counts">
        <div><strong>${counts.resources}</strong><span>精选资料</span></div>
        <div><strong>${counts.notes}</strong><span>我的笔记</span></div>
      </div>
    </section>

    <section class="search-panel">
      <form id="library-search" class="library-search-form">
        ${icon('search', 20)}
        <input id="library-query" type="search" name="q" value="${escapeHtml(q)}" placeholder="搜索知识点、题目、方法或最新资料…" autocomplete="off" />
        <button type="submit" class="btn primary">${icon('search', 15)} 搜索</button>
      </form>
      <div class="search-meta-row">
        <span>${icon('wifi', 14)} ${isStandalone() ? '单文件离线版 · 仅站内精选索引' : '联网优先 · 自动回退站内索引'}</span>
        <span>${isStandalone() ? '不发起网络请求' : state.settings.search.provider === 'auto' ? '自动选择检索源' : `检索源：${state.settings.search.provider}`}</span>
      </div>
      <div id="library-results" class="library-results"></div>
    </section>

    <section class="resources-section">
      ${sectionHead({
        eyebrow: 'CURATED',
        title: '精选资料',
        desc: '每一条都值得打开，但不是每一条都需要收藏。',
        action: `<button type="button" class="text-link" data-nav="settings">选择检索源 ${icon('settings', 13)}</button>`,
      })}
      <div class="category-tabs">
        ${RESOURCE_CATEGORIES.map((category, index) => `<button type="button" class="category-tab ${index === 0 ? 'active' : ''}" data-category="${category}">${category}</button>`).join('')}
      </div>
      <div id="resource-grid">${resourceGrid('全部')}</div>
    </section>

    <section class="notes-section">
      ${sectionHead({
        eyebrow: 'MY NOTES',
        title: '我的笔记',
        desc: '用自己的话写，短一点也没关系。',
        action: `<button type="button" class="btn small" data-add-note>${icon('plus', 14)} 新建笔记</button>`,
      })}
      ${notesHtml()}
    </section>
  </div>`;
}

function renderSearchResults(container, data, ctx) {
  if (!data.results.length) {
    container.innerHTML = `<div class="search-empty">${icon('search', 22)}<strong>没有找到结果</strong><p>换一个更具体的查询，或检查设置里的搜索源。</p></div>`;
    return;
  }
  container.innerHTML = `<div class="search-result-head">
      <div><span class="mini-label">SEARCH RESULTS</span><h3>${data.results.length} 条结果</h3></div>
      <span class="search-provider ${data.degraded && data.provider !== 'local-index' ? 'degraded' : ''}">${data.provider === 'local-index' ? '站内精选' : data.provider === 'bingweb' ? 'Bing 网页' : data.provider}${data.degraded && data.provider !== 'local-index' ? ' · 已降级' : ''}</span>
    </div>
    ${data.note ? `<div class="search-warn">${icon('alert', 15)}<span>${escapeHtml(data.note)}</span></div>` : ''}
    <div class="search-results">
      ${data.results
        .map((result, index) => {
          const href = safeUrl(result.url);
          return `<article class="search-result">
            <span class="search-result-index">${String(index + 1).padStart(2, '0')}</span>
            <div class="search-result-body">
              <a class="search-result-title" href="${escapeHtml(href || '#')}" ${/^https?:/.test(href) ? 'target="_blank" rel="noopener noreferrer"' : ''}>${escapeHtml(result.title)}${/^https?:/.test(href) ? icon('external', 13) : ''}</a>
              <p>${escapeHtml(result.snippet || '')}</p>
              <div class="search-result-meta"><span>${escapeHtml(result.source || '')}</span>${result.meta ? `<span>${escapeHtml(result.meta)}</span>` : ''}<span>${result.type === 'web' ? '联网结果' : '站内'}</span></div>
            </div>
            <button type="button" class="btn tiny ghost" data-save-result="${index}">存为笔记</button>
          </article>`;
        })
        .join('')}
    </div>`;
  container.querySelectorAll('[data-save-result]').forEach((button) => {
    button.addEventListener('click', () => {
      const result = data.results[Number(button.dataset.saveResult)];
      if (!result) return;
      openNoteModal(ctx, {
        title: result.title,
        body: `${result.snippet || ''}\n\n来源：${result.url || ''}\n\n我的理解：\n`,
        sourceUrl: result.url || '',
        tags: [result.type === 'web' ? '联网检索' : '站内资料'],
      });
    });
  });
  container.querySelectorAll('a[href^="#/"]').forEach((link) => {
    link.addEventListener('click', () => ctx.closeOverlay());
  });
}

async function runSearch(root, ctx, query) {
  const container = root.querySelector('#library-results');
  if (!container) return;
  const value = String(query || '').trim();
  if (!value) return;
  container.innerHTML = `<div class="search-loading"><span class="spinner"></span><span>正在检索「${escapeHtml(value)}」…</span></div>`;
  try {
    const data = await searchWeb({
      query: value,
      limit: 7,
      provider: state.settings.search.provider,
    });
    renderSearchResults(container, data, ctx);
    container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    container.innerHTML = `<div class="search-error">${icon('alert', 20)}<div><strong>检索没有完成</strong><p>${escapeHtml(error.message)}</p><button type="button" class="btn small" id="retry-search">重试</button></div></div>`;
    container.querySelector('#retry-search')?.addEventListener('click', () => runSearch(root, ctx, value));
  }
}

function openNoteModal(ctx, prefill = {}) {
  const panel = ctx.openModal(
    `<div class="note-modal">
      <div class="modal-head"><div><span class="eyebrow">NEW NOTE</span><h2>写一条能复用的笔记</h2></div><button type="button" class="overlay-close" data-close aria-label="关闭">${icon('x', 18)}</button></div>
      <form id="note-form" class="note-form">
        <label class="field"><span>标题</span><input name="title" maxlength="100" required value="${escapeHtml(prefill.title || '')}" placeholder="例如：RAG 召回失败的三个原因" /></label>
        <label class="field"><span>内容 <em>用自己的话</em></span><textarea name="body" rows="8" required placeholder="它是什么？为什么重要？我哪里还没懂？">${escapeHtml(prefill.body || '')}</textarea></label>
        <label class="field"><span>来源链接 <em>选填</em></span><input name="sourceUrl" type="url" value="${escapeHtml(prefill.sourceUrl || '')}" placeholder="https://…" /></label>
        <div class="modal-actions"><button type="button" class="btn ghost" data-close>取消</button><button type="submit" class="btn primary">保存笔记</button></div>
      </form>
    </div>`,
    { className: 'modal-backdrop' },
  );
  panel.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => ctx.closeModal()));
  panel.querySelector('#note-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    addNote({
      title: String(form.get('title') || '').trim(),
      body: String(form.get('body') || '').trim(),
      sourceUrl: String(form.get('sourceUrl') || '').trim(),
      tags: prefill.tags || ['手动笔记'],
    });
    ctx.closeModal();
    ctx.toast('笔记已保存。', 'success');
    ctx.refresh();
  });
}

function openNoteView(ctx, note) {
  const panel = ctx.openModal(
    `<article class="note-reader">
      <div class="modal-head"><div><span class="eyebrow">${new Date(note.createdAt).toLocaleDateString('zh-CN')}</span><h2>${escapeHtml(note.title)}</h2></div><button type="button" class="overlay-close" data-close aria-label="关闭">${icon('x', 18)}</button></div>
      <div class="note-reader-body md">${renderMarkdown(note.body)}</div>
      ${note.sourceUrl ? `<a class="note-source" href="${escapeHtml(safeUrl(note.sourceUrl) || '#')}" target="_blank" rel="noopener noreferrer">${icon('external', 14)} 查看来源</a>` : ''}
      <div class="modal-actions"><button type="button" class="btn ghost" data-close>关闭</button><button type="button" class="btn danger" id="delete-note">${icon('trash', 14)} 删除</button></div>
    </article>`,
  );
  panel.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => ctx.closeModal()));
  panel.querySelector('#delete-note')?.addEventListener('click', () => {
    if (!window.confirm('删除这条笔记？此操作不可撤销。')) return;
    deleteNote(note.id);
    ctx.closeModal();
    ctx.toast('笔记已删除。');
    ctx.refresh();
  });
}

function mount(root, ctx) {
  const form = root.querySelector('#library-search');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const query = root.querySelector('#library-query').value.trim();
    if (!query) return;
    history.replaceState(null, '', `#/library?q=${encodeURIComponent(query)}`);
    runSearch(root, ctx, query);
  });

  root.querySelectorAll('[data-category]').forEach((button) => {
    button.addEventListener('click', () => {
      root.querySelectorAll('[data-category]').forEach((item) => item.classList.toggle('active', item === button));
      root.querySelector('#resource-grid').innerHTML = resourceGrid(button.dataset.category);
    });
  });

  root.querySelectorAll('[data-add-note]').forEach((button) => {
    button.addEventListener('click', () => openNoteModal(ctx));
  });
  root.querySelectorAll('[data-open-note]').forEach((button) => {
    button.addEventListener('click', () => {
      const note = state.notes.find((item) => item.id === button.dataset.openNote);
      if (note) openNoteView(ctx, note);
    });
  });

  const q = ctx.route?.params?.q;
  if (q) setTimeout(() => runSearch(root, ctx, q), 120);
}

export default { html, mount };
