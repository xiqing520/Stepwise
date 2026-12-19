import { icon } from '../icons.js';
import { sectionHead } from '../components.js';
import { escapeHtml } from '../escape.js';
import { addNote } from '../store.js';
import { AI_TOPICS, PRO_TRACKS, SECURITY_TOPICS, SJTU_CHAPTERS } from '../../data/pro.js';

function topicsFor(track) {
  return track === 'security' ? SECURITY_TOPICS : AI_TOPICS;
}

function courseHtml() {
  return `<section class="panel pro-course">
    ${sectionHead({
      eyebrow: 'COURSE MAP · 上海交大',
      title: '《动手学大模型》课程板块',
      desc: '按上海交大开源课程的 11 个实践板块重组专题；每个板块都给出对应知识点和可直接打开的教程目录。先跑通 notebook，再补理论。',
      action: `<a class="resource-link" href="https://github.com/Lordog/dive-into-llms" target="_blank" rel="noopener noreferrer">课程主页 ${icon('external', 13)}</a>`,
    })}
    <div class="pro-course-grid">
      ${SJTU_CHAPTERS.map(
        (chapter) => `<article class="course-card">
          <div class="course-num">CH.${chapter.num}</div>
          <h3>${chapter.title}</h3>
          <p>${chapter.desc}</p>
          <div class="course-topics">${chapter.topicIds
            .map((id) => AI_TOPICS.find((topic) => topic.id === id))
            .filter(Boolean)
            .map((topic) => `<span>${topic.title}</span>`)
            .join('')}</div>
          <a class="course-link" href="${chapter.url}" target="_blank" rel="noopener noreferrer">打开本章教程 ${icon('arrowRight', 12)}</a>
        </article>`,
      ).join('')}
    </div>
  </section>`;
}

function topicCard(topic, track) {
  return `<article class="pro-card">
    <div class="pro-card-top"><span class="pro-level ${topic.level === '专家' ? 'expert' : topic.level === '进阶' ? 'advanced' : ''}">${topic.level}</span><span class="pro-index">${topic.id}</span></div>
    <h3>${escapeHtml(topic.title)}</h3>
    <p class="pro-summary">${escapeHtml(topic.summary)}</p>
    <details class="pro-details">
      <summary>展开知识点与练习</summary>
      <ul class="pro-points">${topic.keyPoints.map((point) => `<li>${escapeHtml(point)}</li>`).join('')}</ul>
      <p class="pro-practice"><strong>动手：</strong>${escapeHtml(topic.practice)}</p>
      <div class="pro-refs">${topic.refs.map((ref) => `<a href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ref.title)}${icon('external', 11)}</a>`).join('')}</div>
    </details>
    <div class="pro-foot">
      <button type="button" class="btn tiny ghost" data-pro-note="${topic.id}">${icon('note', 12)} 存为笔记</button>
      <span>${track === 'security' ? '仅限授权靶场' : '实现 + 评测'}</span>
    </div>
  </article>`;
}

function html(ctx) {
  const params = ctx.route?.params || {};
  const track = params.track === 'security' ? 'security' : 'ai';
  const level = ['入门', '进阶', '专家'].includes(params.level) ? params.level : '全部';
  const meta = PRO_TRACKS[track];
  const all = topicsFor(track);
  const topics = level === '全部' ? all : all.filter((topic) => topic.level === level);
  return `<div class="pro-view">
    <section class="page-intro pro-intro">
      <div>
        <div class="eyebrow">PROFESSIONAL · 专业路线</div>
        <h1>把「会用」推到<span class="ink-accent">「能交付」</span>。</h1>
        <p>这里不是名词表，而是按「概念 → 动手 → 评测」组织的大模型与网络安全专业路线。覆盖不等于精通，真正达标要靠项目和复盘。</p>
      </div>
      <div class="pro-stats">
        <div><strong>${AI_TOPICS.length}</strong><span>AI / LLM 专题</span></div>
        <div><strong>${SECURITY_TOPICS.length}</strong><span>网安专题</span></div>
        <div><strong>${AI_TOPICS.length + SECURITY_TOPICS.length}</strong><span>专业主题</span></div>
      </div>
    </section>

    <div class="pro-tabs">
      <button type="button" class="${track === 'ai' ? 'active' : ''}" data-pro-track="ai">${icon('brain', 16)} AI / 大模型</button>
      <button type="button" class="${track === 'security' ? 'active' : ''}" data-pro-track="security">${icon('lock', 16)} 网络安全</button>
    </div>

    ${track === 'ai' ? courseHtml() : ''}

    <section class="panel pro-panel">
      ${sectionHead({ eyebrow: meta.eyebrow, title: meta.name, desc: meta.desc })}
      <div class="pro-outcome">${icon('target', 15)} <span><strong>学完能做到：</strong>${meta.outcome}</span></div>
      <div class="pro-levels">
        <span>难度</span>
        ${['全部', '入门', '进阶', '专家'].map((item) => `<button type="button" class="${level === item ? 'active' : ''}" data-pro-level="${item}">${item}</button>`).join('')}
      </div>
      <div class="pro-grid">${topics.map((topic) => topicCard(topic, track)).join('')}</div>
      ${topics.length ? '' : '<p class="pro-empty">这个难度暂时没有专题。</p>'}
    </section>

    ${
      track === 'ai'
        ? `<section class="panel pro-source">
            ${sectionHead({ eyebrow: 'RECOMMENDED COURSE', title: '上海交大《动手学大模型》', desc: '本页的实践路线参考了上海交通大学开源课程《动手学大模型 Dive into LLMs》：微调与部署、提示学习、知识编辑、数学推理、水印、越狱、多模态、GUI Agent、智能体安全、RLHF 等。' })}
            <div class="pro-source-body">
              <p>建议顺序：先做第 1–2 章（微调/提示），再选一个方向做深：RAG 与 Agent，或安全（越狱/水印/智能体安全）。每章至少交一个可复现的 notebook 和一段评测结论。</p>
              <a class="resource-link" href="https://github.com/Lordog/dive-into-llms" target="_blank" rel="noopener noreferrer">打开 GitHub 课程 ${icon('external', 13)}</a>
            </div>
          </section>`
        : ''
    }
  </div>`;
}

function mount(root, ctx) {
  root.querySelectorAll('[data-pro-track]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate('pro', { track: button.dataset.proTrack }));
  });
  root.querySelectorAll('[data-pro-level]').forEach((button) => {
    button.addEventListener('click', () => {
      const track = ctx.route?.params?.track === 'security' ? 'security' : 'ai';
      const level = button.dataset.proLevel;
      ctx.navigate('pro', level === '全部' ? { track } : { track, level });
    });
  });
  root.querySelectorAll('[data-pro-note]').forEach((button) => {
    button.addEventListener('click', () => {
      const topic = [...AI_TOPICS, ...SECURITY_TOPICS].find((item) => item.id === button.dataset.proNote);
      if (!topic) return;
      addNote({
        title: `${topic.title} · 专业笔记`,
        tags: [topic.id.startsWith('sec-') ? '网安' : 'AI', topic.level, '专业路线'],
        body: `## 一句话\n${topic.summary}\n\n## 关键点\n${topic.keyPoints.map((point) => `- ${point}`).join('\n')}\n\n## 动手\n${topic.practice}\n\n## 参考\n${topic.refs.map((ref) => `- [${ref.title}](${ref.url})`).join('\n')}\n\n## 我的疑问\n`,
      });
      ctx.toast('已存入笔记，可以去「笔记」继续补充。', 'success');
    });
  });
}

export default { html, mount };
