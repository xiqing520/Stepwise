# 拾阶移动端工程

这里是 Capacitor 8 生成的 Android / iOS 原生壳，Web 内容来自仓库根目录的 `public/`。原生工程已经生成，可直接进入对应 IDE 构建。

## 重新同步 Web 内容

```bash
cd mobile
pnpm install
pnpm exec cap sync
```

`cap sync` 会重新复制 `../public` 到 Android/iOS 工程，并更新原生插件声明。

## Android

前提：JDK 17、Android SDK（设置 `ANDROID_HOME` 或 `ANDROID_SDK_ROOT`）、可用的 keystore。

```bash
cd mobile
pnpm install
pnpm exec cap sync android
cd android
./gradlew assembleDebug
```

产物：`mobile/android/app/build/outputs/apk/debug/app-debug.apk`。正式发布使用 `assembleRelease` 并配置签名。

当前 Windows 构建机没有 Java/Android SDK，因此本仓库没有预生成 APK；不伪造空包。

## iOS

前提：macOS、Xcode、Apple Developer 账号（真机与分发）。

```bash
cd mobile
pnpm install
pnpm exec cap sync ios
pnpm exec cap open ios
```

在 Xcode 中打开 `mobile/ios/App/App.xcodeproj`，设置 Team、Bundle ID 与签名，再 Archive 导出 IPA。

当前构建机不是 macOS，没有生成 IPA；不伪造签名产物。

## 配置

- App ID：`cn.stepwise.learning`
- App 名称：`拾阶`
- Web 目录：`../public`
- Android scheme：`https`

移动端不修改根目录 Web 代码；所有内容仍以根目录 `public/` 为准。
