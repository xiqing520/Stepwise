import { icon } from '../icons.js';

function html() {
  return `<div class="start-view">
    <div class="start-aura" aria-hidden="true"></div>
    <main class="start-center">
      <div class="start-art" aria-hidden="true">
        <span class="start-plate start-plate-a"></span>
        <span class="start-plate start-plate-b"></span>
        <img src="assets/logo-stepwise.svg" alt="" />
      </div>
      <h1 class="start-title">拾阶</h1>
      <div class="start-en">STEPWISE</div>
      <div class="start-actions">
        <button type="button" class="btn primary start-enter" data-start-enter>进入 ${icon('arrowRight', 14)}</button>
        <button type="button" class="start-link" data-start-map>学习地图</button>
      </div>
    </main>
    <footer class="start-foot">
      <section class="start-guide" aria-labelledby="start-guide-title">
        <div class="start-guide-head">
          <span class="start-guide-kicker">使用说明</span>
          <span class="start-guide-en">HOW TO USE</span>
        </div>
        <h2 class="start-guide-quote" id="start-guide-title">「九层之台，起于累土；千里之行，始于足下」<span>—— 《道德经》第六十四章</span></h2>
        <ol class="start-guide-list">
          <li><b>01</b><div><strong>先校准路线</strong><span>按年级、目标与每天时间生成计划</span></div></li>
          <li><b>02</b><div><strong>每天学一节</strong><span>先自测，再看讲解，最后复述</span></div></li>
          <li><b>03</b><div><strong>做一组题</strong><span>每组 5–10 题，错题自动进入错题本</span></div></li>
          <li><b>04</b><div><strong>按间隔回顾</strong><span>错题和学过的节点会回到复习回顾</span></div></li>
        </ol>
      </section>
      <p class="start-notice" role="note">
        <span class="start-notice-tag">注意</span>
        <span>本站内容仅供参考，不可代替校内系统性学习；遇到疑问，请以学校教材、教师讲解和官方考试说明为准</span>
      </p>
    </footer>
  </div>`;
}

function mount(root, ctx) {
  root.querySelector('[data-start-enter]')?.addEventListener('click', () => {
    ctx.navigate('dashboard');
    if (!ctx.state.onboarded) setTimeout(() => ctx.openOnboarding?.(), 280);
  });
  root.querySelector('[data-start-map]')?.addEventListener('click', () => {
    ctx.navigate('map');
  });
}

export default { html, mount };
