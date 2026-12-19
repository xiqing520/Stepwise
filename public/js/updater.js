import { isDesktop, isMobile, isStandalone } from './env.js';
import { APP_VERSION, UPDATE_REPOSITORY } from './version.js';

const PLATFORM_LABELS = {
  windows: 'Windows 桌面版',
  android: 'Android 版',
  ios: 'iOS 版',
  web: '网页版',
  standalone: '单文件版',
};

const ASSET_RULES = {
  windows: /(?:win|windows).*\.zip$/i,
  android: /\.apk$/i,
  ios: /\.ipa$/i,
  web: /(?:standalone|offline).*\.html?$/i,
  standalone: /(?:standalone|offline).*\.html?$/i,
};

export class UpdateError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'UpdateError';
    this.code = code;
  }
}

export function detectPlatform() {
  if (isDesktop()) return 'windows';
  if (isMobile()) {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    return /iPad|iPhone|iPod/i.test(ua) ? 'ios' : 'android';
  }
  if (isStandalone()) return 'standalone';
  return 'web';
}

export function platformLabel(platform = detectPlatform()) {
  return PLATFORM_LABELS[platform] || '当前设备';
}

export function parseVersion(value) {
  const match = String(value || '').trim().match(/^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?/i);
  return match ? [Number(match[1]), Number(match[2] || 0), Number(match[3] || 0)] : null;
}

export function compareVersions(left, right) {
  const a = parseVersion(left);
  const b = parseVersion(right);
  if (!a || !b) throw new UpdateError('BAD_VERSION', '版本号格式无法识别');
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1;
  }
  return 0;
}

export function selectUpdateAsset(assets, platform = detectPlatform()) {
  const rule = ASSET_RULES[platform];
  if (!rule || !Array.isArray(assets)) return null;
  const candidates = assets.filter((asset) => asset && typeof asset.name === 'string' && rule.test(asset.name));
  return candidates.find((asset) => /stepwise/i.test(asset.name)) || candidates[0] || null;
}

function normalizeAsset(asset) {
  return {
    name: String(asset.name || ''),
    size: Number(asset.size || 0),
    downloadUrl: String(asset.browser_download_url || asset.url || ''),
    digest: String(asset.digest || ''),
  };
}

export async function checkForUpdate(options = {}) {
  const repository = options.repository ?? UPDATE_REPOSITORY;
  const current = options.current ?? APP_VERSION;
  const platform = options.platform ?? detectPlatform();
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const endpoint = options.endpoint || `https://api.github.com/repos/${repository}/releases/latest`;
  const timeout = options.timeout ?? 15000;

  if (!/^[\w.-]+\/[\w.-]+$/.test(repository || '')) {
    throw new UpdateError('NOT_CONFIGURED', '更新服务尚未配置，请稍后再试');
  }
  if (typeof fetchImpl !== 'function') throw new UpdateError('NO_FETCH', '当前环境无法联网检查更新');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  let response;
  try {
    // The packaged desktop app asks its Node main process, which avoids
    // Chromium/CORS quirks on networks where GitHub is only reachable via Node.
    if (!options.fetchImpl && globalThis.stepwiseUpdater?.checkForUpdate) {
      const native = await globalThis.stepwiseUpdater.checkForUpdate(repository, timeout);
      if (!native || !native.status) {
        if (native?.timeout) throw Object.assign(new Error('timeout'), { name: 'AbortError' });
        throw new Error('native network error');
      }
      response = {
        ok: Boolean(native.ok),
        status: Number(native.status),
        json: async () => JSON.parse(native.body || '{}'),
      };
    } else {
      response = await fetchImpl(endpoint, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        signal: controller.signal,
      });
    }
  } catch (error) {
    if (error?.name === 'AbortError') throw new UpdateError('TIMEOUT', '连接 GitHub 更新服务超时，请检查网络后重试');
    throw new UpdateError('NETWORK', '暂时无法连接 GitHub 更新服务，请检查网络或稍后再试');
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 404) throw new UpdateError('NO_RELEASE', '这个仓库还没有公开发布的版本');
  if (response.status === 403 || response.status === 429) {
    throw new UpdateError('RATE_LIMIT', '更新服务暂时繁忙（GitHub 公共接口限流），请稍后再试');
  }
  if (!response.ok) throw new UpdateError('HTTP', `更新服务返回异常（${response.status}），请稍后再试`);

  let raw;
  try {
    raw = await response.json();
  } catch {
    throw new UpdateError('BAD_RESPONSE', '更新服务返回了无法识别的内容');
  }
  const tag = String(raw.tag_name || raw.name || '').trim();
  if (!parseVersion(tag)) throw new UpdateError('BAD_RESPONSE', '更新服务没有返回有效的版本号');
  const available = compareVersions(tag, current) > 0;
  const asset = selectUpdateAsset(raw.assets || [], platform);
  return {
    current,
    latest: tag.replace(/^v/i, ''),
    available,
    title: String(raw.name || tag),
    notes: String(raw.body || '').replace(/\r\n/g, '\n').trim(),
    publishedAt: raw.published_at || '',
    releaseUrl: String(raw.html_url || (repository ? `https://github.com/${repository}/releases` : '')),
    platform,
    platformLabel: platformLabel(platform),
    asset: asset ? normalizeAsset(asset) : null,
    hasPlatformAsset: Boolean(asset),
  };
}

function clickDownload(url, filename = '') {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  setTimeout(() => anchor.remove(), 1000);
}

export async function beginUpdate(release, platform = release?.platform || detectPlatform()) {
  if (!release?.available) throw new UpdateError('NO_UPDATE', '当前已经是最新版本');
  if (platform === 'ios' && release.releaseUrl) {
    clickDownload(release.releaseUrl);
    return { mode: 'release-page', url: release.releaseUrl };
  }
  if (!release.asset) {
    if (release.releaseUrl) {
      clickDownload(release.releaseUrl);
      return { mode: 'release-page', url: release.releaseUrl };
    }
    throw new UpdateError('NO_ASSET', '这个版本没有提供适用于当前设备的安装包');
  }
  const { downloadUrl, name } = release.asset;
  if (isDesktop() && window.stepwiseUpdater?.download) {
    const saved = await window.stepwiseUpdater.download(
      downloadUrl,
      name,
      release.asset.digest || '',
      release.asset.size || 0,
    );
    return { mode: 'desktop-download', path: saved?.path || '' };
  }
  if (isMobile() && platform === 'android' && window.StepwiseUpdate?.download) {
    window.StepwiseUpdate.download(downloadUrl);
    return { mode: 'android-download', name };
  }
  clickDownload(downloadUrl, name);
  return { mode: 'browser-download', name };
}
