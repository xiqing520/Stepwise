import { buildCycle } from '../../data/cycle.js';
import { icon } from '../icons.js';
import { sectionHead } from '../components.js';
import { state } from '../store.js';
import { quote } from '../../data/quotes.js';

const TYPE_META = {
  learn: { label: '精学', icon: 'book', hint: '输入' },
  practice: { label: '练习', icon: 'practice', hint: '输出' },
  exam: { label: '周考', icon: 'target', hint: '检测' },
  repair: { label: '补弱', icon: 'rotate', hint: '回炉' },
  review: { label: '复盘', icon: 'layers', hint: '整理' },
  rest: { label: '休息', icon: 'calendar', hint: '恢复' },
};

function dayCard(day) {
  const meta = TYPE_META[day.type] || TYPE_META.learn;
  return `<article class="cycle-day ${day.type}">
    <div class="cycle-day-top"><span class="cycle-day-no">DAY ${String(day.day).padStart(2, '0')}</span><span class="cycle-type">${icon(meta.icon, 12)} ${meta.label}</span></div>
    <h3>${day.title}</h3>
    <p>${day.detail}</p>
    <div class="cycle-foot">
      <span>${day.minutes ? `${day.minutes} 分钟` : '不安排'}</span>
      ${
        day.type === 'exam'
          ? `<button type="button" class="text-link" data-cycle-paper="${day.paperId}">开始 ${icon('arrowRight', 12)}</button>`
          : day.moduleId
            ? `<button type="button" class="text-link" data-cycle-module="${day.moduleId}">看导航 ${icon('arrowRight', 12)}</button>`
            : `<span class="cycle-rest">${meta.hint}</span>`
      }
    </div>
  </article>`;
}

function html(ctx) {
  const cycle = buildCycle(state);
  return `<div class="cycle-view">
    <section class="page-intro">
      <div>
        <div class="eyebrow">7-DAY CYCLE · 滚动节奏</div>
        <h1><span class="ink-accent">「${quote('cycle').text}」</span></h1>
        <p class="quote-source">—— ${quote('cycle').source}</p>
        <p>${cycle.note}</p>
      </div>
      <div class="cycle-focus">
        <span class="mini-label">本周期主线</span>
        <strong>${cycle.module?.title || '先选节点'}</strong>
        <span>${cycle.weakest ? `补弱：${cycle.weakest.subject.name}` : '按当前进度推进'}</span>
      </div>
    </section>

    <section class="panel cycle-panel">
      ${sectionHead({ eyebrow: 'ROLLING WEEK', title: '一周怎么排', desc: '5 天推进 + 1 天检测/复盘 + 1 天恢复；没有日期压力，只有顺序。' })}
      <div class="cycle-grid">${cycle.days.map(dayCard).join('')}</div>
    </section>

    <section class="panel cycle-rules">
      ${sectionHead({ eyebrow: 'RULES', title: '这个循环只守三条', desc: '不追每天完美，追一个循环能闭合。' })}
      <div class="cycle-rule-grid">
        <div><span>01</span><strong>先做后看</strong><p>每天都先自己写/做，再打开资料或视频；不要用输入代替输出。</p></div>
        <div><span>02</span><strong>错题不过夜</strong><p>当天只标记，第二天重做；第 6 天集中复盘一次。</p></div>
        <div><span>03</span><strong>断了就重开</strong><p>不补打卡、不内疚；从第 1 天重新走，循环比连续更重要。</p></div>
      </div>
    </section>
  </div>`;
}

function mount(root, ctx) {
  root.querySelectorAll('[data-cycle-module]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate('guide', { module: button.dataset.cycleModule }));
  });
  root.querySelectorAll('[data-cycle-paper]').forEach((button) => {
    button.addEventListener('click', () => ctx.navigate('practice', { paper: button.dataset.cyclePaper }));
  });
}

export default { html, mount };
