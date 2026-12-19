const {
  app,
  BrowserWindow,
  protocol,
  session,
  shell,
  dialog,
  ipcMain,
  net,
} = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const fsp = fs.promises;
const os = require('node:os');
const crypto = require('node:crypto');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { execFile, spawn } = require('node:child_process');
const { promisify } = require('node:util');
const { startDesktopBackend } = require('./desktop-runtime.cjs');

const execFileAsync = promisify(execFile);

// A stable private origin keeps progress intact across launches and random backend ports.
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'stepwise',
    privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
  },
]);
app.setName('拾阶');
let backend;
let window;

if (process.env.STEPWISE_TEST_USER_DATA) app.setPath('userData', process.env.STEPWISE_TEST_USER_DATA);
if (process.env.STEPWISE_TEST_MODE === '1') {
  app.commandLine.appendSwitch('disable-gpu-sandbox');
  app.commandLine.appendSwitch('disable-gpu');
  const log = process.env.STEPWISE_TEST_LOG || path.join(os.tmpdir(), 'stepwise-test.log');
  process.on('uncaughtException', (error) => fs.appendFileSync(log, String(error.stack || error)));
}
function testLog(message) {
  if (process.env.STEPWISE_TEST_MODE !== '1') return;
  try {
    const log = process.env.STEPWISE_TEST_LOG || path.join(os.tmpdir(), 'stepwise-test.log');
    fs.appendFileSync(log, `${message}\n`);
  } catch {}
}

function psQuote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function isReleaseZipUrl(raw) {
  try {
    const url = new URL(raw);
    return (
      url.protocol === 'https:' &&
      url.hostname === 'github.com' &&
      /^\/[^/]+\/[^/]+\/releases\/download\//.test(url.pathname) &&
      /\.zip$/i.test(url.pathname)
    );
  } catch {
    return false;
  }
}

async function sha256File(file) {
  const hash = crypto.createHash('sha256');
  for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}

async function downloadAndApplyUpdate(event, payload) {
  if (!window || event.sender !== window.webContents) throw new Error('拒绝来自未知页面的更新请求');
  if (!app.isPackaged) throw new Error('安装更新只在打包后的桌面版中可用');
  const url = String(payload?.url || '');
  if (!isReleaseZipUrl(url)) throw new Error('更新地址不是受信任的 GitHub Release 安装包');

  const safeName = path
    .basename(String(payload?.filename || 'Stepwise-update.zip'))
    .replace(/[^A-Za-z0-9._-]/g, '_');
  const filename = /\.zip$/i.test(safeName) ? safeName : `${safeName}.zip`;
  const downloads = app.getPath('downloads');
  await fsp.mkdir(downloads, { recursive: true });
  const zipInDownloads = path.join(downloads, filename);

  let response;
  try {
    response = await net.fetch(url, { redirect: 'follow' });
  } catch {
    throw new Error('无法连接 GitHub 下载更新包，请检查网络后重试');
  }
  if (!response.ok || !response.body) throw new Error(`更新包下载失败（${response.status}）`);
  await pipeline(Readable.fromWeb(response.body), fs.createWriteStream(zipInDownloads));

  const expectedDigest = String(payload?.digest || '').toLowerCase();
  if (/^sha256:[0-9a-f]{64}$/.test(expectedDigest)) {
    const actual = await sha256File(zipInDownloads);
    if (actual !== expectedDigest.slice(7)) {
      await fsp.rm(zipInDownloads, { force: true });
      throw new Error('更新包校验失败，已取消安装');
    }
  }
  const expectedSize = Number(payload?.size || 0);
  if (expectedSize > 0 && fs.statSync(zipInDownloads).size !== expectedSize) {
    await fsp.rm(zipInDownloads, { force: true });
    throw new Error('更新包大小与发布信息不一致，已取消安装');
  }

  const workDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'stepwise-update-'));
  const zipPath = path.join(workDir, 'update.zip');
  const extractDir = path.join(workDir, 'extract');
  try {
    await fsp.rename(zipInDownloads, zipPath);
  } catch {
    await fsp.copyFile(zipInDownloads, zipPath);
    await fsp.rm(zipInDownloads, { force: true });
  }
  await fsp.mkdir(extractDir, { recursive: true });

  try {
    await execFileAsync(
      'powershell.exe',
      [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        `$ErrorActionPreference='Stop'; Expand-Archive -LiteralPath ${psQuote(zipPath)} -DestinationPath ${psQuote(extractDir)} -Force`,
      ],
      { windowsHide: true, timeout: 120000 },
    );
    await fsp.access(path.join(extractDir, 'Stepwise.exe'));
  } catch {
    await fsp.rm(workDir, { recursive: true, force: true });
    throw new Error('更新包内容无法解压或缺少 Stepwise.exe，已取消安装');
  }

  const appDir = path.dirname(app.getPath('exe'));
  const updateScript = path.join(workDir, 'apply-update.ps1');
  const script = [
    "$ErrorActionPreference = 'Stop'",
    'Start-Sleep -Milliseconds 900',
    `$processId = ${process.pid}`,
    `$target = ${psQuote(appDir)}`,
    `$source = ${psQuote(extractDir)}`,
    `$folder = ${psQuote(workDir)}`,
    'for ($i = 0; $i -lt 80; $i++) {',
    '  if (-not (Get-Process -Id $processId -ErrorAction SilentlyContinue)) { break }',
    '  Start-Sleep -Milliseconds 500',
    '}',
    'Start-Sleep -Milliseconds 800',
    "Copy-Item -Path (Join-Path $source '*') -Destination $target -Recurse -Force",
    "Start-Process -FilePath (Join-Path $target 'Stepwise.exe') -WorkingDirectory $target",
    'Remove-Item -LiteralPath $folder -Recurse -Force -ErrorAction SilentlyContinue',
  ].join('\r\n');
  await fsp.writeFile(updateScript, script, 'utf8');

  const updater = spawn(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', updateScript],
    { detached: true, stdio: 'ignore', windowsHide: true },
  );
  updater.unref();
  setTimeout(() => app.quit(), 1000);
  return { path: zipInDownloads, restarting: true };
}

// Sandboxed CI shells can block Chromium's profile lock; tests explicitly opt out.
const locked = process.env.STEPWISE_TEST_MODE === '1' ? true : app.requestSingleInstanceLock();
if (!locked) app.quit();
else {
  app.on('second-instance', () => {
    if (window) {
      if (window.isMinimized()) window.restore();
      window.focus();
    }
  });
  app.whenReady().then(async () => {
    testLog('electron ready');
    backend = await startDesktopBackend(path.join(app.getAppPath(), 'public'));
    testLog(`backend ready: ${backend.origin}`);
    ipcMain.handle('stepwise:update-check', async (_event, payload) => {
      const repository = String(payload?.repository || '');
      if (!/^[\w.-]+\/[\w.-]+$/.test(repository)) {
        return { ok: false, status: 0, error: 'BAD_REPOSITORY' };
      }
      const timeout = Math.min(Math.max(Number(payload?.timeout) || 15000, 1000), 60000);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeout);
      try {
        const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`, {
          headers: {
            Accept: 'application/vnd.github+json',
            'User-Agent': 'Stepwise-Desktop',
          },
          signal: controller.signal,
        });
        return {
          ok: response.ok,
          status: response.status,
          body: await response.text(),
        };
      } catch (error) {
        return { ok: false, status: 0, timeout: error?.name === 'AbortError' };
      } finally {
        clearTimeout(timer);
      }
    });
    ipcMain.handle('stepwise:update-download', downloadAndApplyUpdate);
    protocol.handle('stepwise', async (request) => {
      const url = new URL(request.url);
      if (url.hostname !== 'app') return new Response('Forbidden', { status: 403 });
      const target = new URL(backend.origin);
      target.pathname = url.pathname;
      target.search = url.search;
      const headers = { 'X-Stepwise-Session': backend.token };
      const contentType = request.headers.get('content-type');
      if (contentType) headers['Content-Type'] = contentType;
      try {
        const upstream = await fetch(target, {
          method: request.method,
          headers,
          ...(!['GET', 'HEAD'].includes(request.method)
            ? { body: Buffer.from(await request.arrayBuffer()) }
            : {}),
        });
        return new Response(upstream.body, { status: upstream.status, headers: upstream.headers });
      } catch {
        return new Response(JSON.stringify({ error: '本地服务暂不可用，请重新打开拾阶' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    });
    session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    window = new BrowserWindow({
      width: 1440,
      height: 960,
      minWidth: 900,
      minHeight: 650,
      title: '拾阶',
      backgroundColor: '#111715',
      autoHideMenuBar: true,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        webSecurity: true,
        devTools: !app.isPackaged,
        preload: path.join(__dirname, 'desktop-preload.cjs'),
      },
    });
    const openLink = (url) => {
      try {
        const parsed = new URL(url);
        if (['https:', 'http:'].includes(parsed.protocol) && !parsed.username && !parsed.password) {
          shell.openExternal(parsed.href).catch(() => {});
        }
      } catch {}
    };
    window.webContents.setWindowOpenHandler(({ url }) => {
      openLink(url);
      return { action: 'deny' };
    });
    window.webContents.on('will-navigate', (event, url) => {
      if (
        new URL(url).origin !== new URL('stepwise://app').origin ||
        !url.startsWith('stepwise://app/')
      ) {
        event.preventDefault();
        openLink(url);
      }
    });
    window.webContents.on('will-attach-webview', (event) => event.preventDefault());
    await window.loadURL('stepwise://app/index.html#/start');
    testLog('window loaded');
    window.on('closed', () => {
      window = null;
    });
  }).catch((error) => {
    testLog(`startup failed: ${error.stack || error}`);
    dialog.showErrorBox(
      '拾阶启动失败',
      '无法启动本地学习服务。请确认程序已完整解压，或重新下载后运行。',
    );
    app.quit();
  });
  app.on('window-all-closed', () => app.quit());
  app.on('before-quit', () => backend?.close());
}
