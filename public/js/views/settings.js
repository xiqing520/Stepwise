import { STATS, SUBJECTS } from '../../data/curriculum.js';
import { icon, subjectGlyph } from '../icons.js';
import { escapeHtml } from '../escape.js';
import { searchWeb } from '../api.js';
import { isStandalone, isDesktop } from '../env.js';
import { TARGET_TIERS, tierOf } from '../../data/elite.js';
import { todayKey } from '../engine.js';
import { APP_VERSION } from '../version.js';
import { beginUpdate, checkForUpdate, detectPlatform, platformLabel } from '../updater.js';
import {
  exportData,
  importData,
  resetAll,
  state,
  updateProfile,
  updateSettings,
} from '../store.js';

const SEARCH_PROVIDERS = [
  { id: 'auto', name: '自动选择', hint: 'Bing 网页 → 百科 → 站内索引，按可用性回退' },
  { id: 'bingweb', name: 'Bing 网页', hint: '免 Key，优先使用' },
  { id: 'tavily', name: 'Tavily', hint: '服务端已配置时可用' },
  { id: 'serper', name: 'Serper', hint: '服务端已配置时可用' },
  { id: 'bing', name: 'Bing', hint: '服务端已配置时可用' },
  { id: 'searxng', name: 'SearXNG', hint: '服务端已配置时可用' },
  { id: 'jina', name: 'Jina Search', hint: '公开检索，可能限流' },
  { id: 'wikipedia', name: 'Wikipedia', hint: '仅百科条目' },
  { id: 'local', name: '仅站内索引', hint: '完全不联网' },
].filter(provider => !isDesktop() || ['auto', 'jina', 'wikipedia', 'local'].includes(provider.id));

function profileSection() {
  const p = state.profile;
  return `<section class="settings-section">
    <div class="settings-section-head"><span class="section-no">01</span><div><h2>学习画像</h2><p>决定每天推荐哪个节点、计划如何切分。</p></div></div>
    <div class="settings-body">
      <div class="settings-grid two">
        <label class="field"><span>称呼</span><input name="name" maxlength="20" value="${escapeHtml(p.name)}" placeholder="怎么称呼你" /></label>
        <label class="field"><span>目标日 <em>选填，用于倒计时</em></span><input name="examDate" type="date" value="${escapeHtml(p.examDate)}" /></label>
      </div>
      <div class="field">
        <span>主线重点</span>
        <div class="focus-options settings-focus">
          <label class="focus-option"><input type="radio" name="focus" value="both" ${p.focus === 'both' ? 'checked' : ''}/><span class="focus-card">${icon('layers', 18)}<strong>双线并行</strong><em>算法按两条线的完成度自动切换</em></span></label>
          <label class="focus-option"><input type="radio" name="focus" value="code" ${p.focus === 'code' ? 'checked' : ''}/><span class="focus-card">${icon('code', 18)}<strong>编程 × Agent</strong><em>优先推进 Python → Agent</em></span></label>
          <label class="focus-option"><input type="radio" name="focus" value="highschool" ${p.focus === 'highschool' ? 'checked' : ''}/><span class="focus-card">${icon('book', 18)}<strong>高中九科</strong><em>优先按学期锚点推进</em></span></label>
        </div>
      </div>
      <div class="settings-grid three">
        <label class="field"><span>目标强度</span><select name="targetTier">${TARGET_TIERS.map((tier) => `<option value="${tier.id}" ${(p.targetTier || '985') === tier.id ? 'selected' : ''}>${tier.name} · 参考 ${tier.score}+</option>`).join('')}</select><small>${tierOf(state).desc}</small></label>
        <label class="field"><span>年级</span><select name="grade"><option value="g1" ${p.grade === 'g1' ? 'selected' : ''}>高一</option><option value="g2" ${p.grade === 'g2' ? 'selected' : ''}>高二</option><option value="g3" ${p.grade === 'g3' ? 'selected' : ''}>高三</option></select><small>高中学习地图只展示此年级；编程路线不受影响。切换年级保留已有学习进度。</small></label>
        <label class="field"><span>学期</span><select name="term"><option value="a" ${p.term === 'a' ? 'selected' : ''}>上学期</option><option value="b" ${p.term === 'b' ? 'selected' : ''}>下学期</option></select></label>
      </div>
      <label class="field"><span>每天可学 <em id="daily-output">${p.dailyMinutes} 分钟</em></span><input name="dailyMinutes" type="range" min="30" max="180" step="15" value="${p.dailyMinutes}" /><small>「不积跬步，无以至千里。」—— 荀子《劝学》。985 建议 90 分钟以上；211 建议 60 分钟以上。</small></label>
      <div class="field">
        <span>高中关注科目 <em>至少选 2 科</em></span>
        <div class="subject-check-grid">
          ${SUBJECTS.map(
            (subject) => `<label class="subject-check" style="--subject:${subject.color};--subject-soft:${subject.soft}">
              <input type="checkbox" name="subjects" value="${subject.id}" ${p.subjects.includes(subject.id) ? 'checked' : ''}/>
              ${subjectGlyph(subject)}<span>${subject.name}</span><i>${icon('check', 12)}</i>
            </label>`,
          ).join('')}
        </div>
      </div>
    </div>
  </section>`;
}

function searchSection() {
  const s = state.settings.search;
  const selected = SEARCH_PROVIDERS.find((provider) => provider.id === s.provider) || SEARCH_PROVIDERS[0];
  return `<section class="settings-section">
    <div class="settings-section-head"><span class="section-no">02</span><div><h2>资料检索</h2><p>公开检索与站内索引按可用性回退，配置只在本机服务端。</p></div></div>
    <div class="settings-body">
      <div class="settings-grid three">
        <label class="field"><span>检索源</span><select name="searchProvider">${SEARCH_PROVIDERS.map((provider) => `<option value="${provider.id}" ${s.provider === provider.id ? 'selected' : ''}>${provider.name}</option>`).join('')}</select><small>${selected.hint}</small></label>
      </div>
      <div class="inline-actions">
        <button type="button" class="btn small ghost" id="test-search">${icon('search', 14)} 测试一次检索</button>
        <span class="test-result" id="test-search-result">用当前输入测试，不保存设置。</span>
      </div>
      <div class="settings-note">${icon('lock', 15)} ${isDesktop() ? '桌面版不包含任何私人密钥、模型参数或第三方平台水印。公开检索会发送你输入的关键词；断网时自动使用内置课程索引。' : '浏览器不保存任何接口信息；服务端是否启用某个检索源，由本机环境决定。返回结果会标注来源，引用可点击核验。'}</div>
    </div>
  </section>`;
}

function dataSection() {
  return `<section class="settings-section">
    <div class="settings-section-head"><span class="section-no">03</span><div><h2>数据与备份</h2><p>进度、笔记、对话都在本机。换电脑时用备份迁移。</p></div></div>
    <div class="settings-body">
      <div class="data-actions">
        <button type="button" class="btn ghost" id="export-data">${icon('download', 15)} 导出备份</button>
        <label class="btn ghost file-btn">${icon('upload', 15)} 导入备份<input type="file" id="import-data" accept="application/json,.json" hidden /></label>
        <button type="button" class="btn danger" id="reset-data">${icon('trash', 15)} 清空所有数据</button>
      </div>
      <p class="data-note">存储键：<code>stepwise.v1</code> · 课程节点 ${STATS.codeModules + STATS.highSchoolModules} 个 · 建议每两周导出一次。</p>
    </div>
  </section>`;
}

function updateSection() {
  return `<section class="update-card" aria-labelledby="update-title">
    <div class="update-head">
      <div>
        <span class="mini-label">UPDATES · 版本更新</span>
        <h2 id="update-title">保持最新版</h2>
        <p>当前 <code>v${APP_VERSION}</code> · ${platformLabel(detectPlatform())}</p>
      </div>
      <div class="update-actions">
        <button type="button" class="btn ghost" id="check-update">${icon('refresh', 15)} 检查更新</button>
        <button type="button" class="btn primary" id="install-update" hidden>${icon('download', 15)} 立即更新</button>
      </div>
    </div>
    <div class="update-status" id="update-status" role="status" aria-live="polite">从 GitHub Releases 检查并下载适用于当前设备的版本，无需 GitHub 账号。</div>
    <div class="update-detail" id="update-detail" hidden>
      <p id="update-summary"></p>
      <pre class="update-notes" id="update-notes" hidden></pre>
      <button type="button" class="text-link update-release-link" id="open-update-release">查看发布页 ${icon('arrowUpRight', 12)}</button>
    </div>
  </section>`;
}

function formatBytes(bytes) {
  const value = Number(bytes || 0);
  if (!value) return '';
  return value >= 1024 * 1024 ? `${(value / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(value / 1024))} KB`;
}

function supportSection() {
  return `<section class="support-card" aria-labelledby="support-title">
    <div class="support-copy">
      <span class="mini-label">SUPPORT · 自愿赞赏</span>
      <h2 id="support-title">为爱发电 · 感谢支持</h2>
      <div class="support-warning" role="note">
        <strong>此软件仅是为爱发电，感谢各位大大支持~</strong>
        <span>未有独立经济能力者请勿赞赏支持！！！</span>
      </div>
      <p class="support-lead">拾阶是一个靠热爱维护的免费学习工具。它不卖课，不设会员，也不会用赞赏解锁任何功能。</p>
      <p>如果你刚好用得上，也愿意请我喝杯咖啡，可以扫右侧赞赏码。但请先确认：</p>
      <ul class="support-boundaries">
        <li>你是有独立经济能力的成年人，这笔钱来自完全不影响正常生活的闲钱</li>
        <li>你没有借钱，没有省饭钱，没有动用学费、房租、生活费或家用</li>
        <li>你不是未成年人，也不是暂无独立收入的同行者</li>
        <li>你没有把“支持作者”当成必须完成的任务</li>
      </ul>
      <p class="support-emphasis"><strong>不赞赏，不影响使用。</strong>所有功能、题库和更新，对所有使用者一视同仁。</p>
      <p>不设最低金额，不设推荐档位，不提供付费特权，也不承诺任何付费回报。每一分都是心意；没有，也完全没关系。</p>
      <div class="support-feedback">
        <span class="mini-label">反馈与建议</span>
        <p><strong>如遇见 Bug，欢迎各位提出反馈及建议。各位的建议和反馈我都会一一查阅。</strong></p>
        <p>反馈时如果方便，请附上问题现象、复现步骤、截图，以及设备和版本信息，方便我更快定位。我会认真查看每一条反馈；如果暂时没能逐条回复，也请各位见谅。</p>
        <div class="support-channels">
          <span><em>反馈邮箱</em><a href="mailto:3758242147@qq.com">3758242147@qq.com</a></span>
          <span><em>反馈 QQ 群</em><strong>1131893050</strong></span>
        </div>
      </div>
      <div class="support-parent">
        <span class="mini-label">给家长</span>
        <p>拾阶是一个免费学习工具。<strong>赞赏不是购买课程、补课费，也不是必需支出</strong>，与孩子的功能使用、题库、更新及成绩都没有关系。</p>
        <p>是否赞赏，请由<strong>有独立经济能力的家长</strong>在完全自愿、量力而行、不影响家庭正常开支的前提下决定；<strong>未成年人请勿自行付款</strong>。</p>
        <p>如果发现孩子误付，请通过以下联系方式联系我，核实后退款。</p>
      </div>
      <p class="support-contact">反馈、误付或退款联系方式：<a href="mailto:3758242147@qq.com">3758242147@qq.com</a></p>
    </div>
    <figure class="support-qr">
      <img src="assets/support/wechat-pay.webp" width="210" height="255" alt="拾阶作者微信赞赏码" loading="lazy" decoding="async" />
      <figcaption>微信赞赏 · 完全自愿</figcaption>
    </figure>
  </section>`;
}

function html(ctx) {
  const standalone = isStandalone();
  return `<div class="settings-view">
    <section class="page-intro">
      <div>
        <div class="eyebrow">PROFILE & SETTINGS · 个人与设置</div>
        <h1>把工具调成适合你的样子。</h1>
        <p>${standalone ? '单文件离线版：路线、节奏与数据都在本地。修改学习画像会重新生成今天的计划。' : '路线、节奏与资料检索都在这里。修改学习画像会重新生成今天的计划。'}</p>
      </div>
      <div class="settings-version"><span class="brand-mark small">拾</span><div><strong>拾阶 v${APP_VERSION}${standalone ? ' · 单文件' : isDesktop() ? ' · 桌面版' : ''}</strong><span>Local-first · ${STATS.codeModules + STATS.highSchoolModules} 个学习节点</span></div></div>
    </section>

    <form id="settings-form" class="settings-form">
      ${profileSection()}
      ${
        standalone
          ? `<section class="standalone-banner">
              <span class="brand-mark small">单</span>
              <div><h3>这是单文件离线版</h3><p>学习地图、每日计划、训练场、错题本、笔记、备份和导师都可以直接使用；网页本身不需要 Node.js 或网络。</p><p>联网检索需要完整版（本机 Node 服务）。单文件版不会上传你的任何数据。</p></div>
            </section>`
          : searchSection()
      }
      <div class="settings-savebar">
        <span>${icon('sparkles', 15)} 修改后记得保存；学习进度不会被覆盖。</span>
        <button type="submit" class="btn primary">保存更改</button>
      </div>
    </form>

    ${dataSection()}
    ${updateSection()}

    <section class="settings-about">
      <div><span class="mini-label">ABOUT</span><h3>拾阶如何工作</h3><p>${standalone ? '课程数据、推荐、计划与错题都在浏览器本地计算；页面不请求外部服务。它不替你做作业，也不假装掌握你的真实水平——掌握度来自你完成的任务与答题记录。' : '课程数据是静态的，推荐与计划在浏览器本地计算；公开检索经由本机服务转发。它不替你做作业，也不假装掌握你的真实水平——掌握度来自你完成的任务与答题记录。'}</p></div>
      <div class="about-links"><button type="button" class="text-link" data-nav="tutor">和导师聊聊 ${icon('arrowRight', 13)}</button></div>
    </section>
    ${supportSection()}
  </div>`;
}

function currentFormValues(root) {
  const form = root.querySelector('#settings-form');
  const data = new FormData(form);
  return {
    data,
    profile: {
      name: String(data.get('name') || '').trim().slice(0, 20),
      focus: String(data.get('focus') || 'both'),
      grade: String(data.get('grade') || 'g1'),
      term: String(data.get('term') || 'a'),
      targetTier: String(data.get('targetTier') || '985'),
      dailyMinutes: Number(data.get('dailyMinutes')) || 60,
      examDate: String(data.get('examDate') || ''),
      subjects: data.getAll('subjects').map(String),
    },
    search: {
      provider: String(data.get('searchProvider') || 'auto'),
    },
  };
}

function mount(root, ctx) {
  const daily = root.querySelector('[name="dailyMinutes"]');
  const dailyOut = root.querySelector('#daily-output');
  daily?.addEventListener('input', () => {
    if (dailyOut) dailyOut.textContent = `${daily.value} 分钟`;
  });

  const targetSelect = root.querySelector('[name="targetTier"]');
  targetSelect?.addEventListener('change', () => {
    const tier = TARGET_TIERS.find((item) => item.id === targetSelect.value);
    if (tier && Number(daily?.value || 0) < tier.dailyMinutes) {
      daily.value = String(tier.dailyMinutes);
      if (dailyOut) dailyOut.textContent = `${tier.dailyMinutes} 分钟`;
    }
  });
  const providerSelect = root.querySelector('[name="searchProvider"]');
  providerSelect?.addEventListener('change', () => {
    const selected = SEARCH_PROVIDERS.find((provider) => provider.id === providerSelect.value);
    const hint = providerSelect.closest('.field')?.querySelector('small');
    if (selected && hint) hint.textContent = selected.hint;
  });

  root.querySelector('#settings-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = currentFormValues(root);
    if (values.profile.subjects.length < 2) {
      ctx.toast('至少保留 2 个高中科目。', 'error');
      return;
    }
    updateProfile(values.profile);
    if (!isStandalone()) updateSettings({ search: values.search });
    ctx.toast('设置已保存，学习地图已同步年级，原有进度保留。', 'success');
    ctx.refresh();
  });

  root.querySelector('#test-search')?.addEventListener('click', async () => {
    const values = currentFormValues(root);
    const output = root.querySelector('#test-search-result');
    output.innerHTML = '<span class="spinner small"></span> 正在检索…';
    try {
      const data = await searchWeb({
        query: 'Python 异步编程 入门',
        limit: 3,
        provider: values.search.provider,
      });
      output.textContent = `${data.results.length} 条结果 · ${data.provider === 'bingweb' ? 'Bing 网页' : data.provider}${data.degraded ? '（已降级）' : ''}`;
    } catch (error) {
      output.textContent = `搜索失败：${error.message}`;
    }
  });

  root.querySelector('#export-data')?.addEventListener('click', () => {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `stepwise-backup-${todayKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    ctx.toast('备份已导出。', 'success');
  });

  root.querySelector('#import-data')?.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importData(text);
      ctx.toast('备份已导入，正在刷新…', 'success');
      setTimeout(() => window.location.reload(), 700);
    } catch (error) {
      ctx.toast(`导入失败：${error.message}`, 'error');
    }
  });

  root.querySelector('#reset-data')?.addEventListener('click', () => {
    if (!window.confirm('确定清空所有学习进度、笔记、对话与设置？此操作不可恢复。建议先导出备份。')) return;
    resetAll();
    window.location.reload();
  });

  const checkUpdate = root.querySelector('#check-update');
  const installUpdate = root.querySelector('#install-update');
  const updateStatus = root.querySelector('#update-status');
  const updateDetail = root.querySelector('#update-detail');
  const updateSummary = root.querySelector('#update-summary');
  const updateNotes = root.querySelector('#update-notes');
  const updateRelease = root.querySelector('#open-update-release');
  let pendingRelease = null;

  const setUpdateStatus = (text, tone = '') => {
    if (!updateStatus) return;
    updateStatus.textContent = text;
    updateStatus.dataset.tone = tone;
  };

  checkUpdate?.addEventListener('click', async () => {
    pendingRelease = null;
    if (installUpdate) installUpdate.hidden = true;
    if (updateDetail) updateDetail.hidden = true;
    checkUpdate.disabled = true;
    setUpdateStatus('正在连接 GitHub 检查最新版本…', 'busy');
    try {
      const release = await checkForUpdate();
      pendingRelease = release;
      if (!release.available) {
        setUpdateStatus(`已是最新版本 · v${release.latest}`, 'ok');
        return;
      }
      setUpdateStatus(`发现新版本 v${release.latest}（当前 v${release.current}）`, 'found');
      if (updateSummary) {
        const size = release.asset ? formatBytes(release.asset.size) : '';
        updateSummary.textContent = release.hasPlatformAsset
          ? `将为${release.platformLabel}下载 ${release.asset.name}${size ? `（${size}）` : ''}`
          : `${release.platformLabel}暂无单独安装包，可前往 GitHub Release 页面选择对应文件。`;
      }
      if (updateNotes) {
        updateNotes.textContent = release.notes ? release.notes.slice(0, 1200) : '';
        updateNotes.hidden = !release.notes;
      }
      if (updateRelease) updateRelease.hidden = !release.releaseUrl;
      if (installUpdate) {
        const label = !release.asset
          ? '查看发布页'
          : release.platform === 'android'
            ? '下载 APK'
            : release.platform === 'ios'
              ? '前往下载'
              : release.platform === 'windows'
                ? '立即更新'
                : '下载新版';
        installUpdate.innerHTML = `${icon('download', 15)} ${label}`;
        installUpdate.hidden = false;
        installUpdate.disabled = false;
      }
      if (updateDetail) updateDetail.hidden = false;
    } catch (error) {
      setUpdateStatus(error?.message || '检查更新失败，请稍后再试', 'error');
    } finally {
      checkUpdate.disabled = false;
    }
  });

  updateRelease?.addEventListener('click', () => {
    if (!pendingRelease?.releaseUrl) return;
    window.open(pendingRelease.releaseUrl, '_blank', 'noopener,noreferrer');
  });

  installUpdate?.addEventListener('click', async () => {
    if (!pendingRelease?.available) return;
    installUpdate.disabled = true;
    setUpdateStatus(pendingRelease.platform === 'windows' ? '正在下载并校验更新包…' : '正在准备更新…', 'busy');
    try {
      const result = await beginUpdate(pendingRelease);
      if (result.mode === 'desktop-download') {
        setUpdateStatus('更新包已下载并校验，拾阶即将重启并完成安装…', 'ok');
      } else if (result.mode === 'android-download') {
        setUpdateStatus('已交给系统浏览器下载 APK，下载完成后点击安装即可。', 'ok');
      } else if (result.mode === 'release-page') {
        setUpdateStatus('已打开 GitHub Release 页面，请按设备选择对应版本下载。', 'ok');
      } else {
        setUpdateStatus('已开始下载新版，下载完成后打开即可。', 'ok');
      }
    } catch (error) {
      setUpdateStatus(`更新失败：${error?.message || '请稍后再试'}`, 'error');
      installUpdate.disabled = false;
    }
  });
}

export default { html, mount };
