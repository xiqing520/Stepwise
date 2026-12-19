# 拾阶桌面端与跨平台打包

## 已产出

| 平台 | 产物 | 状态 |
| --- | --- | --- |
| Windows x64 | `dist/Stepwise-v0.9.3-win-x64.zip` | 可解压直接运行 |
| Web | `stepwise-standalone.html` | 单文件离线版 |
| Web | `dist/stepwise-share.zip` | 含服务端与静态资源的分享包 |
| 手机浏览器 | `dist/stepwise-mobile.html` | 单文件移动版，可直接在手机打开 |
| Android APK | `dist/Stepwise-v0.9.3-android.apk` | Debug 签名，可直接侧载；离线本地引擎，不含独立 3D 实验模块 |
| Android/iOS 源码 | `dist/stepwise-mobile-source.zip` | Capacitor 原生工程，Web 资源已同步到最新版，不含 `node_modules` |

Windows 包是未签名版本，首次运行可能出现 SmartScreen 提示；确认来源后选择“更多信息 → 仍要运行”。

## 本机无法直接产出的平台

| 平台 | 原因 | 需要的环境 |
| --- | --- | --- |
| Android AAB / 正式签名 APK | 未配置发布 keystore；当前 APK 为 debug 签名 | JDK 21、Android SDK 36、发布 keystore |
| iOS IPA | iOS 只能由 macOS + Xcode 构建与签名 | macOS、Xcode、Apple Developer 证书与描述文件 |
| macOS 签名包 | Electron 的 macOS 产物需要 macOS 工具链与 Apple 证书 | macOS、Xcode、Developer ID 证书、公证账号 |

Android APK 已用 JDK 21 + Android SDK 36 实际构建并 `apksigner verify` 通过；未配置发布 keystore，因此是 debug 签名，适合侧载测试。iOS `.ipa`、macOS 签名 `.dmg` 仍需对应 Apple 工具链，未伪造。

## Windows 重新构建

```bash
npm run build:3d
npm run build:desktop
```

构建脚本会先把白名单文件放到 `dist/desktop-app`，再用 Electron 45.2.2 生成 `dist/stepwise-v0.9.3-build/win-unpacked`。如果 electron-builder 的 7za 在当前机器上无法写压缩包，可在生成 `win-unpacked` 后手动压缩：

```powershell
Compress-Archive -Path "dist\stepwise-v0.9.3-build\win-unpacked\*" `
  -DestinationPath "dist\Stepwise-v0.9.3-win-x64.zip" -Force
```

## macOS 构建

在 macOS 上执行：

```bash
npm ci
npm run desktop:stage
npx electron-builder --mac --config electron-builder.mac.yml
```

未配置 Apple 证书时只能得到未签名包；对外分发需要 Developer ID 签名与 notarization。`electron-builder.mac.yml` 已配置 x64/arm64 的 dmg 与 zip 目标，但本机没有 macOS 工具链，未实际生成。

## Android 工程（已生成）

`mobile/android` 是 Capacitor 8 生成的原生 Gradle 工程，Web 资源来自根目录 `public/`，App ID 为 `cn.stepwise.learning`。

```bash
cd mobile
pnpm install
pnpm exec cap sync android
cd android
./gradlew assembleDebug
```

当前构建环境：`E:\Android\tools\jdk21\jdk-21.0.13.1+2`、`E:\Android\sdk`（platform-tools 36、platforms;android-36、build-tools;36.0.0）。

产物：`mobile/android/app/build/outputs/apk/debug/app-debug.apk`，已复制为 `dist/Stepwise-v0.9.3-android.apk`（约 5.8 MB，debug 签名，minSdk 24，targetSdk 36）。正式发布执行 `assembleRelease`，配置发布 keystore 后生成可上架 APK/AAB。

## iOS 工程（已生成）

`mobile/ios/App/App.xcodeproj` 已生成，使用 Swift Package Manager 管理 Capacitor 依赖。

```bash
cd mobile
pnpm install
pnpm exec cap sync ios
pnpm exec cap open ios
```

在 Xcode 中设置 Team、Bundle ID 与签名，再 Archive 导出 IPA。没有 Apple 开发者账号时只能做模拟器调试；本机不是 macOS，无法生成 IPA。

## 桌面端结构

- `desktop-main.cjs`：Electron 主进程、单实例锁、权限拒绝、`stepwise://` 协议
- `desktop-backend.mjs`：本机回环服务、启动令牌校验、静态文件白名单
- `desktop-runtime.cjs`：打包后的桌面运行时（由 esbuild 生成）
- `desktop-preload.cjs`：仅向渲染层暴露更新检查、下载和安装 IPC，不开放 Node 能力
- `scripts/build-desktop.mjs`：后端 bundle、文件白名单审计、Electron 打包

桌面端不携带 `.env`、密钥、账号凭据或远端模型配置；联网检索与导师能力仍受本机环境控制。


## 桌面更新安装

设置页调用 GitHub 公共 Releases API 检查版本，普通用户无需 GitHub 账号。Windows 桌面版的检查请求经最小化 preload 交给主进程的 Node 网络栈，避免浏览器跨域限制；「立即更新」经 `ipcMain.handle('stepwise:update-download')` 下载 `.zip`，校验 GitHub 提供的 sha256 摘要（若存在）与文件大小，解压到临时目录后由独立 PowerShell 进程等待本程序退出、复制更新文件并重新启动 `Stepwise.exe`。主进程只接受 `https://github.com/<owner>/<repo>/releases/download/...zip` 地址，渲染层不能调用任意脚本或任意可执行文件。此流程不替代代码签名；正式发行建议配置 Authenticode 签名，并保持 Release 资产和仓库权限受控。

Android 的「下载 APK」通过原生 `StepwiseUpdate.download(url)` 把 GitHub Release 的 APK 链接交给系统浏览器下载安装；iOS 与未提供专用安装包的平台打开 Release 页面由用户选择文件。
