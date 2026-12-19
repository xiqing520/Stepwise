import {
  LISTENING_PLATFORMS,
  LISTENING_SETS,
  ESSAY_SOURCES,
  ESSAY_MATERIALS,
  SCIENCE_SOURCES,
  EXPERIMENTS,
} from '../../data/explore.js';
import { VIDEO_CREATORS, VIDEO_LEVELS, creatorUrl, subjectLabel } from '../../data/videos.js';
import { icon } from '../icons.js';
import { escapeAttr, escapeHtml } from '../escape.js';
import { mathHtml } from '../math.js';
import { sectionHead } from '../components.js';
import { analyzeEssay, ESSAY_TYPES } from '../essay.js';
import { CHALLENGE_QUESTIONS } from '../../data/challenge.js';

const TABS = [
  { id: 'listening', name: '英语听力', icon: 'headphones', hint: '精听 + 平台入口' },
  { id: 'writing', name: '作文素材', icon: 'pen', hint: '角度 + 可用表达' },
  { id: 'science', name: '理科实验', icon: 'flask', hint: '原理 + 安全 + 观察重点' },
  { id: 'video', name: '视频讲解', icon: 'video', hint: 'UP主分层 + B站跳转' },
  { id: 'challenge', name: '压轴题', icon: 'target', hint: '高考压轴难度 + 分步解析' },
];

function cardLink(url, label, className = '') {
  return `<a class="resource-link ${className}" href="${url}" target="_blank" rel="noopener noreferrer">${label}${icon('external', 13)}</a>`;
}

function tabsHtml(active) {
  return `<div class="explore-tabs" role="tablist" aria-label="拓展学习">
    ${TABS.map(
      (tab) => `<button type="button" class="explore-tab ${active === tab.id ? 'active' : ''}" data-explore-tab="${tab.id}" role="tab" aria-selected="${active === tab.id}">
        <span class="explore-tab-icon">${icon(tab.icon, 19)}</span>
        <span><strong>${tab.name}</strong><em>${tab.hint}</em></span>
      </button>`,
    ).join('')}
  </div>`;
}

function platformCards(platforms) {
  return `<div class="source-grid">
    ${platforms
      .map(
        (item) => `<a class="source-card-lg" href="${item.url}" target="_blank" rel="noopener noreferrer">
          <span class="source-logo">${icon(item.icon || 'book', 18)}</span>
          <span class="source-main">
            <span class="source-name">${item.name}</span>
            <span class="source-desc">${item.desc}</span>
            <span class="source-tags">${item.tags.map((tag) => `<i>${tag}</i>`).join('')}</span>
            ${item.note ? `<span class="source-note">${item.note}</span>` : ''}
          </span>
          ${icon('external', 15)}
        </a>`,
      )
      .join('')}
  </div>`;
}

function listeningHtml(params) {
  const selectedId = params.set || LISTENING_SETS[0].id;
  const set = LISTENING_SETS.find((item) => item.id === selectedId) || LISTENING_SETS[0];
  return `<div class="listen-layout">
    <section class="panel listen-main">
      ${sectionHead({ eyebrow: 'INTENSIVE LISTENING', title: '站内精听训练', desc: '浏览器朗读，不依赖外部音频；先听两遍，再看原文。' })}
      <div class="listen-set-row">
        ${LISTENING_SETS.map(
          (item) => `<button type="button" class="listen-set ${item.id === set.id ? 'active' : ''}" data-listen-set="${item.id}">
            <span>${item.level}</span><strong>${item.title}</strong><em>${item.scene}</em>
          </button>`,
        ).join('')}
      </div>

      <div class="listen-player" id="listen-player">
        <div class="listen-now">
          <div class="listen-wave" id="listen-wave" aria-hidden="true">${Array.from({ length: 18 }, (_, index) => `<i style="--i:${index}"></i>`).join('')}</div>
          <div class="listen-copy"><span class="mini-label">NOW PLAYING</span><h3>${set.title}</h3><p>${set.scene} · ${set.level}</p></div>
          <button type="button" class="listen-play" id="listen-play" aria-label="播放听力">${icon('play', 19)}</button>
        </div>
        <div class="listen-toolbar">
          <label class="rate-control">语速
            <select id="listen-rate">
              <option value="0.75">0.75×</option>
              <option value="0.9" selected>0.9×</option>
              <option value="1">1.0×</option>
              <option value="1.15">1.15×</option>
            </select>
          </label>
          <button type="button" class="text-link" id="listen-transcript-toggle">${icon('book', 14)} 显示原文</button>
          <span class="listen-status" id="listen-status">点击播放，先不看原文</span>
        </div>
        <div class="listen-transcript" id="listen-transcript" hidden>
          ${set.lines
            .map(
              (line, index) => `<div class="transcript-line" data-line="${index}"><span>${line.speaker}</span><p>${line.text}</p></div>`,
            )
            .join('')}
        </div>
        <div class="listen-tip">${icon('sparkles', 14)} ${set.tip}</div>
      </div>

      <div class="listen-questions" id="listen-questions">
        <div class="mini-label">听后作答 · ${set.questions.length} 题</div>
        ${set.questions
          .map(
            (question, qIndex) => `<div class="listen-q" data-q="${qIndex}">
              <h4>${qIndex + 1}. ${mathHtml(question.q)}</h4>
              <div class="listen-options">
                ${question.options
                  .map(
                    (option, oIndex) => `<button type="button" class="listen-option" data-option="${oIndex}">${String.fromCharCode(65 + oIndex)}. ${option}</button>`,
                  )
                  .join('')}
              </div>
              <div class="listen-explain" hidden>${question.explain}</div>
            </div>`,
          )
          .join('')}
        <div class="listen-actions">
          <button type="button" class="btn primary" id="listen-check">提交答案</button>
          <span id="listen-score" class="listen-score"></span>
        </div>
      </div>
    </section>

    <aside class="listen-aside">
      <div class="panel">
        ${sectionHead({ eyebrow: 'HOW TO', title: '精听三步' })}
        <ol class="how-list">
          <li><span>01</span><div><strong>盲听一遍</strong><p>只抓场景、人物和数字，不暂停。</p></div></li>
          <li><span>02</span><div><strong>逐句听写</strong><p>听一句停一下，写下关键词，再对照原文。</p></div></li>
          <li><span>03</span><div><strong>跟读复述</strong><p>模仿语音语调，再用自己的话复述 3 句。</p></div></li>
        </ol>
      </div>
      <div class="panel">
        ${sectionHead({ eyebrow: 'PLATFORMS', title: '更多听力资源', desc: '站内训练之外，去原平台找真题与长音频。' })}
        ${platformCards(LISTENING_PLATFORMS)}
      </div>
    </aside>
  </div>`;
}

function essayScorerHtml() {
  return `<section class="panel essay-score-panel">
    ${sectionHead({
      eyebrow: 'ESSAY CHECK',
      title: '作文估分 · 只标加分点',
      desc: '本地规则估分：看长度、结构、论据线索、语言变化与规范。不判断立意对错，也不替代老师。',
    })}
    <div class="essay-form">
      <div class="essay-form-row">
        <input id="essay-title" type="text" maxlength="60" placeholder="标题（可选）" />
        <select id="essay-type">${ESSAY_TYPES.map((type) => `<option value="${type.id}">${type.name} · 约 ${type.target} ${type.lang === 'zh' ? '字' : '词'}</option>`).join('')}</select>
      </div>
      <textarea id="essay-text" rows="9" maxlength="5000" placeholder="把作文正文粘贴在这里。至少 300 字（英语至少 80 词）再估分，结果更有参考价值。"></textarea>
      <div class="essay-form-foot">
        <span id="essay-count">0 字</span>
        <button type="button" class="btn primary" id="essay-score">估分并标加分点 ${icon('arrowRight', 14)}</button>
      </div>
    </div>
    <div id="essay-result" class="essay-result" hidden></div>
  </section>`;
}

function essayResultHtml(result) {
  return `<div class="essay-result-head">
    <div class="essay-score-number">${result.total}<em>/100</em></div>
    <div><strong>${result.total >= 80 ? '语言与结构已经比较稳。' : result.total >= 65 ? '骨架在，但亮点还不够。' : '先把长度、段落和论据补起来。'}</strong><p>${result.length} ${result.type.lang === 'zh' ? '字' : '词'} · ${result.paragraphs} 段 · 目标约 ${result.target}</p></div>
  </div>
  <div class="essay-dims">${result.dimensions.map((dim) => `<div class="essay-dim"><span>${dim.name}</span><strong>${dim.score}<em>/${dim.max}</em></strong>${'<i style="width:' + Math.round((dim.score / dim.max) * 100) + '%"></i>'}</div>`).join('')}</div>
  <div class="essay-points">
    <div class="essay-bonus"><span class="mini-label">${icon('sparkles', 13)} 加分点</span><ul>${result.bonuses.length ? result.bonuses.map((item) => `<li>${icon('check', 13)}<span>${item}</span></li>`).join('') : '<li>先把字数、段落和具体论据补起来，再谈亮点。</li>'}</ul></div>
    <div class="essay-fix"><span class="mini-label">${icon('alert', 13)} 先补这些</span><ul>${result.warnings.map((item) => `<li>${item}</li>`).join('')}</ul></div>
  </div>
  <p class="essay-disclaimer">${result.disclaimer}</p>`;
}

function writingHtml() {
  return `${essayScorerHtml()}
  <section class="panel writing-main">
    ${sectionHead({
      eyebrow: 'ESSAY MATERIALS',
      title: '素材卡：角度比句子更重要',
      desc: '下面是原创素材卡，不复制平台原文；点开平台入口，换一个角度再记一条。',
    })}
    <div class="material-filters">
      <button type="button" class="material-filter active" data-theme="全部">全部</button>
      ${[...new Set(ESSAY_MATERIALS.map((item) => item.theme))].map((theme) => `<button type="button" class="material-filter" data-theme="${theme}">${theme}</button>`).join('')}
    </div>
    <div class="material-grid">
      ${ESSAY_MATERIALS.map(
        (item) => `<article class="material-card" data-material-theme="${item.theme}">
          <div class="material-top"><span class="material-theme">${item.theme}</span><span>${item.source}</span></div>
          <h3>${item.title}</h3>
          <p class="material-angle"><strong>角度</strong>${item.angle}</p>
          <p class="material-evidence">${item.evidence}</p>
          <blockquote>${item.sentence}</blockquote>
          <div class="material-prompts"><span>适用</span>${item.prompts.map((prompt) => `<i>${prompt}</i>`).join('')}</div>
        </article>`,
      ).join('')}
    </div>
    <div class="material-empty" id="material-empty" hidden>这个主题暂时没有素材卡，换一个看看。</div>
  </section>

  <section class="panel">
    ${sectionHead({ eyebrow: 'SOURCES', title: '去哪里继续找', desc: '素材平台是起点，不是可以直接照抄的答案。' })}
    ${platformCards(ESSAY_SOURCES)}
    <div class="writing-method">
      <div><span>01</span><strong>先读观点</strong><p>这篇材料在争论什么？它的反方是什么？</p></div>
      <div><span>02</span><strong>再压缩成 3 句</strong><p>事实、判断、边界各一句，不抄原句。</p></div>
      <div><span>03</span><strong>最后换题使用</strong><p>同一素材至少套进 2 个不同题目，才算真的会用。</p></div>
    </div>
  </section>`;
}

function scienceHtml(params) {
  const subject = params.subject || '全部';
  const subjects = ['全部', '物理', '化学', '生物'];
  const list = subject === '全部' ? EXPERIMENTS : EXPERIMENTS.filter((item) => item.subject === subject);
  return `<section class="panel">
    ${sectionHead({
      eyebrow: 'LAB & DEMO',
      title: '先懂原理，再做观察',
      desc: '实验现象与操作规范只能辅助理解，不能替代学校的实验操作与安全训练。',
    })}
    <div class="safety-note">${icon('alert', 16)}<div><strong>安全第一</strong><span>涉及加热、强酸强碱、有毒气体或明火的实验，只查看资料或教师演示，不自行模仿。学校实验室必须在教师指导下操作。</span></div></div>
    <div class="material-filters">
      ${subjects.map((item) => `<button type="button" class="material-filter ${item === subject ? 'active' : ''}" data-exp-subject="${item}">${item}</button>`).join('')}
    </div>
    <div class="experiment-grid">
      ${list
        .map(
          (item) => `<article class="experiment-card" data-subject="${item.subject}">
            <div class="experiment-top"><span class="exp-subject">${item.subject}</span><span class="exp-label">实验</span></div>
            <h3>${item.title}</h3>
            <div class="experiment-block"><span>原理</span><p>${item.principle}</p></div>
            <div class="experiment-block"><span>安全</span><p>${item.safety}</p></div>
            <div class="experiment-focus">${icon('target', 13)} 观察重点：${item.focus}</div>
            <div class="experiment-actions">
              ${cardLink('https://www.kepu.net.cn/', '去科普博览查原理', 'small')}
            </div>
          </article>`,
        )
        .join('')}
    </div>
  </section>

  <section class="panel">
    ${sectionHead({ eyebrow: 'SCIENCE SOURCES', title: '科普与展馆', desc: '查原理、看展品、再做一道题，才算闭环。' })}
    ${platformCards(SCIENCE_SOURCES)}
    <div class="science-task">${icon('flask', 16)}<p><strong>看完一个实验后：</strong>合上资料，写下「自变量—因变量—控制变量—最可能的误差」。写不出来，就再看一遍关键步骤。</p></div>
  </section>`;
}

function videoHtml(params) {
  const subjects = ['全部', '编程', '数学', '语文', '英语', '物理', '化学', '生物', '历史', '地理', '政治'];
  const subject = subjects.includes(params.vsubject) ? params.vsubject : '全部';
  const level = VIDEO_LEVELS.some((item) => item.id === params.vlevel) ? params.vlevel : '全部';
  const list = VIDEO_CREATORS.filter((creator) => {
    const subjectOk = subject === '全部' || creator.subjects.some((id) => subjectLabel(id) === subject);
    const levelOk = level === '全部' || creator.levels.includes(level);
    return subjectOk && levelOk;
  });
  return `<section class="panel video-library">
    ${sectionHead({
      eyebrow: 'VIDEO MENTORS',
      title: '按科目与层级找 UP 主',
      desc: '层级是按常见内容难度做的学习建议，不代表 UP 主官方定位；链接打开 B 站搜索，优先看最新/合集。',
    })}
    <div class="video-level-guide">
      ${VIDEO_LEVELS.map(
        (item) => `<div class="level-guide ${item.color}"><span>${item.id}</span><strong>${item.caption}</strong></div>`,
      ).join('')}
    </div>
    <div class="material-filters">
      ${subjects.map((item) => `<button type="button" class="material-filter ${item === subject ? 'active' : ''}" data-vsubject="${item}">${item}</button>`).join('')}
    </div>
    <div class="material-filters">
      <button type="button" class="material-filter ${level === '全部' ? 'active' : ''}" data-vlevel="全部">全部层级</button>
      ${VIDEO_LEVELS.map((item) => `<button type="button" class="material-filter ${item.id === level ? 'active' : ''}" data-vlevel="${item.id}">${item.id}</button>`).join('')}
    </div>
    <div class="creator-grid">
      ${list
        .map(
          (creator) => `<a class="creator-card" href="${creatorUrl(creator)}" target="_blank" rel="noopener noreferrer">
            <div class="creator-top"><span class="creator-avatar">${creator.name.slice(0, 1)}</span><span class="creator-subject">${creator.subjects.map(subjectLabel).join(' / ')}</span></div>
            <h3>${creator.name}</h3>
            <p>${creator.focus}</p>
            <div class="creator-levels">${creator.levels.map((item) => `<span class="level-badge level-${item}">${item}</span>`).join('')}</div>
            <span class="creator-link">在 B 站找 TA ${icon('external', 13)}</span>
          </a>`,
        )
        .join('')}
    </div>
    ${list.length ? '' : `<div class="material-empty">这个筛选下暂时没有收录，换一个科目或层级。</div>`}
    <div class="video-routing">
      <div><span>01</span><strong>从错题进入</strong><p>训练场答错后，会按题目知识点推荐对应 UP 主的讲解搜索。</p></div>
      <div><span>02</span><strong>从模块进入</strong><p>学习地图的模块详情里，也会出现该知识点的视频入口。</p></div>
      <div><span>03</span><strong>先做后看</strong><p>先写出自己的卡点，再看视频；看完关掉视频复述一遍。</p></div>
    </div>
  </section>`;
}

function challengeHtml(params) {
  const domains = ['全部', ...new Set(CHALLENGE_QUESTIONS.map((item) => item.domain))];
  const subject = domains.includes(params.challengeSubject) ? params.challengeSubject : '全部';
  const list = subject === '全部' ? CHALLENGE_QUESTIONS : CHALLENGE_QUESTIONS.filter((item) => item.domain === subject);
  return `<section class="panel challenge-panel">
    ${sectionHead({
      eyebrow: 'FINAL QUESTIONS',
      title: '压轴题：先写第一步，再看解析',
      desc: '这里放高考压轴难度的综合题；ZJU 题来自题库，其余为标注清楚的压轴仿真。不要求全做，先拿前两问。',
    })}
    <div class="material-filters">
      ${domains.map((item) => `<button type="button" class="material-filter ${item === subject ? 'active' : ''}" data-challenge-subject="${item}">${item}</button>`).join('')}
    </div>
    <div class="challenge-grid">
      ${list
        .map(
          (item, index) => `<article class="challenge-card">
            <div class="challenge-top"><span class="challenge-domain">${item.domain}</span><span class="challenge-level">压轴 ${String(index + 1).padStart(2, '0')}</span></div>
            <h3>${escapeHtml(item.title)}</h3>
            <p class="challenge-stem">${mathHtml(item.stem)}</p>
            ${(() => {
              const images = Array.isArray(item.images) ? item.images : (item.image ? [item.image] : []);
              if (!images.length) return '';
              return `<div class="challenge-figures">${images.map((image) => `<img class="challenge-figure" src="${escapeAttr(image)}" alt="题目配图" loading="lazy" />`).join('')}</div>`;
            })()}
            <div class="challenge-options">${item.options.map((option, optionIndex) => `<span><i>${String.fromCharCode(65 + optionIndex)}</i>${mathHtml(option)}</span>`).join('')}</div>
            <details class="challenge-details">
              <summary>先自己做，再展开解析</summary>
              <div class="challenge-solution">
                <p><strong>答案：</strong>${String.fromCharCode(65 + item.answer)}</p>
                <p>${mathHtml(item.explain)}</p>
                <div class="challenge-tags">${item.tags.map((tag) => `<i>${tag}</i>`).join('')}</div>
                <p class="challenge-pitfall">${icon('alert', 13)} ${escapeHtml(item.pitfall)}</p>
                <p class="challenge-source">${escapeHtml(item.source)}</p>
              </div>
            </details>
          </article>`,
        )
        .join('')}
    </div>
    ${list.length ? '' : '<div class="material-empty">这个学科暂时没有压轴题。</div>'}
  </section>`;
}

function html(ctx) {
  const params = ctx.route?.params || {};
  const tab = TABS.some((item) => item.id === params.tab) ? params.tab : 'listening';
  return `<div class="explore-view">
    <section class="page-intro explore-intro">
      <div>
        <div class="eyebrow">EXPLORE · 拓展学习</div>
        <h1>把世界接进学习里。<span class="ink-accent">听、读、看、做。</span></h1>
        <p>站内练基本功，站外找真实材料与视频讲解。所有外链都直接跳到原平台，不搬运受版权保护的音频、文章和课程。</p>
      </div>
      <div class="explore-stats">
        <div><strong>${LISTENING_SETS.length}</strong><span>组精听</span></div>
        <div><strong>${ESSAY_MATERIALS.length}</strong><span>张素材卡</span></div>
        <div><strong>${EXPERIMENTS.length}</strong><span>个实验</span></div>
        <div><strong>${VIDEO_CREATORS.length}</strong><span>位 UP 主</span></div>
        <div><strong>${CHALLENGE_QUESTIONS.length}</strong><span>道压轴</span></div>
      </div>
    </section>
    ${tabsHtml(tab)}
    <div class="explore-content">
      ${tab === 'listening' ? listeningHtml(params) : tab === 'writing' ? writingHtml() : tab === 'science' ? scienceHtml(params) : tab === 'video' ? videoHtml(params) : challengeHtml(params)}
    </div>
  </div>`;
}

function mount(root, ctx) {
  root.querySelectorAll('[data-explore-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      ctx.navigate('explore', { tab: button.dataset.exploreTab });
    });
  });

  const setButton = root.querySelector('[data-listen-set]');
  if (setButton) {
    root.querySelectorAll('[data-listen-set]').forEach((button) => {
      button.addEventListener('click', () => ctx.navigate('explore', { tab: 'listening', set: button.dataset.listenSet }));
    });
  }

  // Listening player -------------------------------------------------------
  const player = root.querySelector('#listen-player');
  if (player) {
    const set = LISTENING_SETS.find((item) => item.id === (ctx.route?.params?.set || LISTENING_SETS[0].id)) || LISTENING_SETS[0];
    const playBtn = root.querySelector('#listen-play');
    const status = root.querySelector('#listen-status');
    const transcript = root.querySelector('#listen-transcript');
    const transcriptToggle = root.querySelector('#listen-transcript-toggle');
    const rateSelect = root.querySelector('#listen-rate');
    const wave = root.querySelector('#listen-wave');
    const synth = window.speechSynthesis;
    let rate = 0.9;
    let playing = false;
    let currentLine = -1;

    const paint = () => {
      const active = playing;
      playBtn.innerHTML = active ? icon('stop', 18) : icon('play', 19);
      playBtn.setAttribute('aria-label', active ? '停止听力' : '播放听力');
      player.classList.toggle('playing', active);
      if (wave) wave.classList.toggle('active', active);
      root.querySelectorAll('.transcript-line').forEach((node, index) => node.classList.toggle('active', index === currentLine));
      if (!active && status) status.textContent = currentLine >= 0 ? '已暂停，再点一次从头播放' : '点击播放，先不看原文';
    };

    const stop = () => {
      if (synth) synth.cancel();
      playing = false;
      currentLine = -1;
      paint();
    };

    const speakLine = (index) => {
      if (!synth || index >= set.lines.length) {
        playing = false;
        currentLine = -1;
        if (status) status.textContent = '播放结束，完成下面的题目。';
        paint();
        return;
      }
      currentLine = index;
      paint();
      const line = set.lines[index];
      const utterance = new SpeechSynthesisUtterance(line.text);
      utterance.lang = 'en-US';
      utterance.rate = rate;
      const voices = synth.getVoices();
      const voice = voices.find((item) => /^en(-|_)/i.test(item.lang)) || voices.find((item) => item.lang.startsWith('en'));
      if (voice) utterance.voice = voice;
      utterance.onend = () => {
        if (!playing) return;
        setTimeout(() => {
          if (playing) speakLine(index + 1);
        }, 260);
      };
      utterance.onerror = () => {
        playing = false;
        if (status) status.textContent = '浏览器朗读失败，请先看原文跟读。';
        paint();
      };
      if (status) status.textContent = `正在播放 ${index + 1} / ${set.lines.length}`;
      synth.speak(utterance);
    };

    playBtn?.addEventListener('click', () => {
      if (!synth) {
        if (status) status.textContent = '当前浏览器不支持语音朗读，请用原文跟读。';
        return;
      }
      if (playing) {
        stop();
        return;
      }
      synth.cancel();
      playing = true;
      currentLine = -1;
      paint();
      speakLine(0);
    });

    transcriptToggle?.addEventListener('click', () => {
      const isHidden = transcript?.hasAttribute('hidden');
      if (isHidden) {
        transcript?.removeAttribute('hidden');
        transcriptToggle.innerHTML = `${icon('book', 14)} 隐藏原文`;
      } else {
        transcript?.setAttribute('hidden', '');
        transcriptToggle.innerHTML = `${icon('book', 14)} 显示原文`;
      }
    });

    rateSelect?.addEventListener('change', () => {
      rate = Number(rateSelect.value) || 0.9;
    });

    // Questions -------------------------------------------------------------
    const answers = new Array(set.questions.length).fill(null);
    root.querySelectorAll('.listen-q').forEach((qNode) => {
      const qIndex = Number(qNode.dataset.q);
      qNode.querySelectorAll('.listen-option').forEach((option) => {
        option.addEventListener('click', () => {
          qNode.querySelectorAll('.listen-option').forEach((item) => item.classList.toggle('selected', item === option));
          answers[qIndex] = Number(option.dataset.option);
        });
      });
    });

    root.querySelector('#listen-check')?.addEventListener('click', () => {
      if (answers.some((answer) => answer === null)) {
        if (status) status.textContent = '先把题目都选完，再提交。';
        return;
      }
      let correct = 0;
      set.questions.forEach((question, qIndex) => {
        const qNode = root.querySelector(`.listen-q[data-q="${qIndex}"]`);
        const isCorrect = answers[qIndex] === question.answer;
        if (isCorrect) correct += 1;
        qNode.querySelectorAll('.listen-option').forEach((option) => {
          const value = Number(option.dataset.option);
          option.classList.toggle('correct', value === question.answer);
          option.classList.toggle('wrong', value === answers[qIndex] && !isCorrect);
          option.disabled = true;
        });
        const explain = qNode.querySelector('.listen-explain');
        if (explain) explain.removeAttribute('hidden');
      });
      const score = root.querySelector('#listen-score');
      if (score) score.textContent = `${correct} / ${set.questions.length} 正确`;
      if (transcript) transcript.removeAttribute('hidden');
      if (transcriptToggle) transcriptToggle.innerHTML = `${icon('book', 14)} 隐藏原文`;
    });

    paint();
    ctx.addCleanup(() => {
      if (synth) synth.cancel();
    });
  }

  // Essay scoring -----------------------------------------------------------
  const essayText = root.querySelector('#essay-text');
  const essayTitle = root.querySelector('#essay-title');
  const essayType = root.querySelector('#essay-type');
  const essayCount = root.querySelector('#essay-count');
  const essayResult = root.querySelector('#essay-result');
  const updateEssayCount = () => {
    if (!essayText || !essayCount) return;
    const type = ESSAY_TYPES.find((item) => item.id === essayType?.value) || ESSAY_TYPES[0];
    const value = essayText.value;
    const count = type.lang === 'zh' ? (value.match(/[\u4e00-\u9fa5]/g) || []).length : (value.match(/[A-Za-z]+(?:['’-][A-Za-z]+)?/g) || []).length;
    essayCount.textContent = `${count} ${type.lang === 'zh' ? '字' : '词'}`;
  };
  essayText?.addEventListener('input', updateEssayCount);
  essayType?.addEventListener('change', updateEssayCount);
  updateEssayCount();
  root.querySelector('#essay-score')?.addEventListener('click', () => {
    const text = essayText?.value.trim() || '';
    if (text.length < 10) {
      ctx.toast('先把作文正文粘贴进来。', 'error');
      return;
    }
    const result = analyzeEssay({
      text,
      title: essayTitle?.value || '',
      type: essayType?.value || 'argument',
    });
    if (essayResult) {
      essayResult.hidden = false;
      essayResult.innerHTML = essayResultHtml(result);
    }
  });

  // Essay filters -----------------------------------------------------------
  root.querySelectorAll('[data-theme]').forEach((filter) => {
    filter.addEventListener('click', () => {
      root.querySelectorAll('[data-theme]').forEach((item) => item.classList.toggle('active', item === filter));
      const theme = filter.dataset.theme;
      let visible = 0;
      root.querySelectorAll('[data-material-theme]').forEach((card) => {
        const show = theme === '全部' || card.dataset.materialTheme === theme;
        card.hidden = !show;
        if (show) visible += 1;
      });
      const empty = root.querySelector('#material-empty');
      if (empty) empty.hidden = visible > 0;
    });
  });

  // Science filters ---------------------------------------------------------
  root.querySelectorAll('[data-exp-subject]').forEach((filter) => {
    filter.addEventListener('click', () => {
      ctx.navigate('explore', { tab: 'science', subject: filter.dataset.expSubject });
    });
  });

  // Challenge filters -------------------------------------------------------
  root.querySelectorAll('[data-challenge-subject]').forEach((filter) => {
    filter.addEventListener('click', () => {
      ctx.navigate('explore', { tab: 'challenge', challengeSubject: filter.dataset.challengeSubject });
    });
  });

  // Video filters -----------------------------------------------------------
  root.querySelectorAll('[data-vsubject]').forEach((filter) => {
    filter.addEventListener('click', () => {
      ctx.navigate('explore', {
        tab: 'video',
        vsubject: filter.dataset.vsubject,
        vlevel: ctx.route?.params?.vlevel || '全部',
      });
    });
  });
  root.querySelectorAll('[data-vlevel]').forEach((filter) => {
    filter.addEventListener('click', () => {
      ctx.navigate('explore', {
        tab: 'video',
        vsubject: ctx.route?.params?.vsubject || '全部',
        vlevel: filter.dataset.vlevel,
      });
    });
  });

  // If the user landed without a set, make sure the first set is playable.
  if (root.querySelector('#listen-play') && !ctx.route?.params?.set) {
    // The first set is rendered by default; nothing else to do.
  }
}

export default { html, mount };
