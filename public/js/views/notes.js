import { icon } from '../icons.js';
import { sectionHead } from '../components.js';
import { renderMarkdown } from '../markdown.js';
import { escapeHtml } from '../escape.js';
import { addNote, deleteNote, state, updateNote } from '../store.js';

const TEMPLATES = [
  {
    id: 'course',
    name: '课程笔记',
    tag: '课程',
    desc: '一节课后，用自己的话留下可复习的骨架。',
    title: '课程笔记 · ',
    body: `## 本节解决什么问题\n\n\n## 三个关键概念\n1. \n2. \n3. \n\n## 一个例子 / 推导\n\n\n## 我还没懂的地方\n\n\n## 下次复习先看\n`,
  },
  {
    id: 'paper',
    name: '论文精读',
    tag: '论文',
    desc: '问题、方法、实验、局限，四段就够了。',
    title: '论文精读 · ',
    body: `## 论文信息\n- 标题：\n- 年份 / 会议：\n- 链接：\n\n## 它解决什么问题\n\n\n## 核心方法\n\n\n## 实验与证据\n\n\n## 局限与可复用点\n\n\n## 一句话总结\n`,
  },
  {
    id: 'lab',
    name: '实验记录',
    tag: '实验',
    desc: '复现实验时，记录环境、步骤、结果和失败原因。',
    title: '实验记录 · ',
    body: `## 目标\n\n## 环境\n- 机器 / GPU：\n- 依赖版本：\n- 数据：\n\n## 步骤\n1. \n2. \n\n## 结果\n\n## 失败与原因\n\n## 下一步\n`,
  },
  {
    id: 'wrong',
    name: '错题复盘',
    tag: '错题',
    desc: '错因比答案重要：概念、方法、计算还是审题。',
    title: '错题复盘 · ',
    body: `## 题目 / 场景\n\n## 我的错误做法\n\n## 正确思路\n\n## 错因归类\n- [ ] 概念不清\n- [ ] 方法不熟\n- [ ] 计算失误\n- [ ] 审题遗漏\n\n## 48 小时后重做\n`,
  },
  {
    id: 'security',
    name: '安全实验',
    tag: '网安',
    desc: '只在自己的靶场里做；记录授权范围与复现步骤。',
    title: '安全实验 · ',
    body: `## 授权与范围\n仅限本地靶场 / 明确授权环境。\n\n## 目标\n\n## 环境\n\n## 复现步骤\n1. \n2. \n\n## 影响\n\n## 修复建议\n\n## 证据与日志\n`,
  },
];

function noteTags(notes) {
  return [...new Set(notes.flatMap((note) => note.tags || []))].slice(0, 10);
}

function noteCard(note) {
  return `<article class="note-card">
    <div class="note-top"><span class="note-tag">${escapeHtml(note.tags?.[0] || '笔记')}</span><span>${new Date(note.updatedAt || note.createdAt).toLocaleDateString('zh-CN')}</span></div>
    <h3>${escapeHtml(note.title)}</h3>
    <div class="note-excerpt">${renderMarkdown(String(note.body || '').slice(0, 260))}</div>
    <div class="note-foot"><span>${String(note.body || '').length} 字</span>
      <div class="note-actions">
        <button type="button" data-open-note="${note.id}">打开</button>
        <button type="button" data-edit-note="${note.id}">${icon('edit', 12)} 编辑</button>
      </div>
    </div>
  </article>`;
}

function emptyHtml() {
  return `<div class="notes-empty">
    <span>${icon('note', 28)}</span>
    <strong>还没有笔记</strong>
    <p>从上面的模板开始，先写一条 100 字的笔记。用自己的话写，比收藏十篇文章更有用。</p>
    <button type="button" class="btn primary" data-new-note>${icon('plus', 14)} 写第一条</button>
  </div>`;
}

function html(ctx) {
  const params = ctx.route?.params || {};
  const all = state.notes || [];
  const tag = params.tag || '全部';
  const query = String(params.q || '').trim();
  const tags = noteTags(all);
  const notes = all
    .filter((note) => tag === '全部' || (note.tags || []).includes(tag))
    .filter((note) => !query || `${note.title} ${note.body} ${(note.tags || []).join(' ')}`.toLowerCase().includes(query.toLowerCase()));

  return `<div class="notes-view">
    <section class="page-intro">
      <div>
        <div class="eyebrow">NOTES · 学习笔记</div>
        <h1>把「看懂」变成<span class="ink-accent">「写得出」</span>。</h1>
        <p>课程、论文、实验、错题和安全实验，各自用固定模板。笔记不是摘抄，是压缩、连接和暴露空白。</p>
      </div>
      <div class="notes-stats">
        <div><strong>${all.length}</strong><span>条笔记</span></div>
        <div><strong>${all.reduce((sum, note) => sum + String(note.body || '').length, 0)}</strong><span>总字数</span></div>
        <div><strong>${tags.length}</strong><span>个标签</span></div>
      </div>
    </section>

    <section class="notes-toolbar panel">
      <div class="notes-search">
        ${icon('search', 15)}
        <input id="notes-query" value="${escapeHtml(query)}" placeholder="搜索标题、正文或标签…" />
        <button type="button" class="btn small" id="notes-search-btn">搜索</button>
      </div>
      <div class="notes-actions">
        <button type="button" class="btn small" data-new-note>${icon('plus', 14)} 新建</button>
        <button type="button" class="btn small ghost" id="notes-export">${icon('download', 14)} 导出 Markdown</button>
      </div>
    </section>

    <section class="notes-templates">
      ${TEMPLATES.map(
        (template) => `<button type="button" class="template-card" data-template="${template.id}">
          <span>${template.tag}</span><strong>${template.name}</strong><em>${template.desc}</em>
        </button>`,
      ).join('')}
    </section>

    <section class="panel notes-list">
      ${sectionHead({ eyebrow: 'LIBRARY', title: '我的笔记', desc: '点击卡片打开；编辑和删除都在卡片内。' })}
      <div class="notes-filter">
        <button type="button" class="${tag === '全部' ? 'active' : ''}" data-note-tag="全部">全部</button>
        ${tags.map((item) => `<button type="button" class="${tag === item ? 'active' : ''}" data-note-tag="${escapeHtml(item)}">${escapeHtml(item)}</button>`).join('')}
      </div>
      ${notes.length ? `<div class="note-grid">${notes.map(noteCard).join('')}</div>` : emptyHtml()}
    </section>
  </div>`;
}

function openEditor(ctx, note = null, prefill = {}) {
  const isEdit = Boolean(note);
  const data = note || prefill;
  const tags = Array.isArray(data.tags) ? data.tags.join(', ') : data.tags || '';
  const panel = ctx.openModal(
    `<div class="note-modal">
      <div class="modal-head"><div><span class="eyebrow">${isEdit ? 'EDIT NOTE' : 'NEW NOTE'}</span><h2>${isEdit ? '编辑笔记' : '写一条能复用的笔记'}</h2></div><button type="button" class="overlay-close" data-close aria-label="关闭">${icon('x', 18)}</button></div>
      <form id="notes-form" class="note-form">
        <label class="field"><span>标题</span><input name="title" maxlength="100" required value="${escapeHtml(data.title || '')}" placeholder="例如：RAG 召回失败的三个原因" /></label>
        <label class="field"><span>标签 <em>用逗号分隔</em></span><input name="tags" value="${escapeHtml(tags)}" placeholder="AI, RAG, 课程" /></label>
        <label class="field"><span>正文 <em>支持 Markdown</em></span><textarea name="body" rows="12" required placeholder="它是什么？为什么重要？我哪里还没懂？">${escapeHtml(data.body || '')}</textarea></label>
        <label class="field"><span>来源链接 <em>选填</em></span><input name="sourceUrl" type="url" value="${escapeHtml(data.sourceUrl || '')}" placeholder="https://…" /></label>
        <div class="modal-actions"><button type="button" class="btn ghost" data-close>取消</button><button type="submit" class="btn primary">${isEdit ? '保存修改' : '保存笔记'}</button></div>
      </form>
    </div>`,
    { className: 'modal-backdrop' },
  );
  panel.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => ctx.closeModal()));
  panel.querySelector('#notes-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const patch = {
      title: String(form.get('title') || '').trim(),
      body: String(form.get('body') || '').trim(),
      sourceUrl: String(form.get('sourceUrl') || '').trim(),
      tags: String(form.get('tags') || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    };
    if (isEdit) updateNote(note.id, patch);
    else addNote(patch);
    ctx.closeModal();
    ctx.toast(isEdit ? '笔记已更新。' : '笔记已保存。', 'success');
    ctx.refresh();
  });
}

function openReader(ctx, note) {
  const panel = ctx.openModal(
    `<article class="note-reader">
      <div class="modal-head"><div><span class="eyebrow">${new Date(note.updatedAt || note.createdAt).toLocaleDateString('zh-CN')}</span><h2>${escapeHtml(note.title)}</h2></div><button type="button" class="overlay-close" data-close aria-label="关闭">${icon('x', 18)}</button></div>
      <div class="note-tags">${(note.tags || []).map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>
      <div class="note-reader-body md">${renderMarkdown(note.body)}</div>
      ${note.sourceUrl ? `<a class="note-source" href="${escapeHtml(note.sourceUrl)}" target="_blank" rel="noopener noreferrer">${icon('external', 14)} 查看来源</a>` : ''}
      <div class="modal-actions">
        <button type="button" class="btn ghost" data-close>关闭</button>
        <button type="button" class="btn" data-edit-reader>${icon('edit', 14)} 编辑</button>
        <button type="button" class="btn danger" data-delete-reader>${icon('trash', 14)} 删除</button>
      </div>
    </article>`,
  );
  panel.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => ctx.closeModal()));
  panel.querySelector('[data-edit-reader]')?.addEventListener('click', () => {
    ctx.closeModal();
    openEditor(ctx, note);
  });
  panel.querySelector('[data-delete-reader]')?.addEventListener('click', () => {
    if (!window.confirm('删除这条笔记？此操作不可撤销。')) return;
    deleteNote(note.id);
    ctx.closeModal();
    ctx.toast('笔记已删除。');
    ctx.refresh();
  });
}

function exportNotes() {
  const notes = state.notes || [];
  if (!notes.length) return false;
  const markdown = notes
    .map(
      (note) => `# ${note.title}\n\n标签：${(note.tags || []).join(' / ') || '无'}\n\n${note.body}\n\n---\n`,
    )
    .join('\n');
  const blob = new Blob([`# 拾阶学习笔记\n\n共 ${notes.length} 条\n\n---\n\n${markdown}`], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `拾阶笔记-${new Date().toISOString().slice(0, 10)}.md`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 800);
  return true;
}

function mount(root, ctx) {
  const go = (params = {}) => {
    const query = new URLSearchParams();
    if (params.tag) query.set('tag', params.tag);
    if (params.q) query.set('q', params.q);
    ctx.navigate('notes', Object.fromEntries(query.entries()));
  };

  root.querySelectorAll('[data-template]').forEach((button) => {
    button.addEventListener('click', () => {
      const template = TEMPLATES.find((item) => item.id === button.dataset.template);
      if (template) openEditor(ctx, null, { title: template.title, body: template.body, tags: [template.tag] });
    });
  });
  root.querySelectorAll('[data-new-note]').forEach((button) => {
    button.addEventListener('click', () => openEditor(ctx));
  });
  root.querySelectorAll('[data-note-tag]').forEach((button) => {
    button.addEventListener('click', () => go({ tag: button.dataset.noteTag, q: ctx.route?.params?.q || '' }));
  });
  const search = () => go({ tag: ctx.route?.params?.tag || '全部', q: root.querySelector('#notes-query')?.value.trim() || '' });
  root.querySelector('#notes-search-btn')?.addEventListener('click', search);
  root.querySelector('#notes-query')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') search();
  });
  root.querySelector('#notes-export')?.addEventListener('click', () => {
    const exported = exportNotes();
    ctx.toast(exported ? '笔记已导出为 Markdown。' : '还没有笔记可导出。', exported ? 'success' : 'error');
  });
  root.querySelectorAll('[data-open-note]').forEach((button) => {
    button.addEventListener('click', () => {
      const note = (state.notes || []).find((item) => item.id === button.dataset.openNote);
      if (note) openReader(ctx, note);
    });
  });
  root.querySelectorAll('[data-edit-note]').forEach((button) => {
    button.addEventListener('click', () => {
      const note = (state.notes || []).find((item) => item.id === button.dataset.editNote);
      if (note) openEditor(ctx, note);
    });
  });
}

export default { html, mount };
