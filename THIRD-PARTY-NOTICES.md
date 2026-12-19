# Third-party notices · 第三方说明

拾阶 Stepwise 的应用代码以 [MIT License](LICENSE) 发布。以下第三方内容保留各自的原许可与署名；发布二进制安装包或二次分发时，请一并保留本说明。

## Runtime and UI dependencies

| 组件 | 用途 | 许可 |
| --- | --- | --- |
| [KaTeX](https://katex.org/) | 在训练场、复习卡片中渲染数学与化学公式 | MIT |
| [Electron](https://www.electronjs.org/) | Windows 桌面壳（安装包内） | MIT |
| [Capacitor](https://capacitorjs.com/) | Android / iOS 原生壳 | MIT |
| [Playwright](https://playwright.dev/) | 本地 UI 测试（开发依赖，不打包进应用） | Apache-2.0 |
| [esbuild](https://esbuild.github.io/) | 本地资源打包（开发依赖） | MIT |

KaTeX 的字体以 base64 内联在 `public/css/katex-inline.css`，其来源为 KaTeX 发行包。

## Exam question data

高考真题数据来自开源数据集：

- [GAOKAO-Bench](https://github.com/OpenLMLab/GAOKAO-Bench)（Apache License 2.0）
- [GAOKAO-Bench-Updates](https://github.com/OpenLMLab/GAOKAO-Bench-Updates)（Apache License 2.0）

拾阶对原始数据做了结构化整理、网页展示适配、少量文字清洗与题图重绘；题目保留 `source` / `year` / `category` 字段。Apache-2.0 数据集“按现状”提供，不附带任何明示或暗示的保证。

题库里其余带有 `sourceType: 'style2026'` 或 `'original'` 的题目是拾阶自编的风格仿真题或基础练习，不是官方真题，也不代表任何考试机构的立场。高考真题的著作权归原权利人所有；若权利人认为某题目的展示方式不妥，请通过应用「个人与设置 → 反馈与建议」中的邮箱联系，我们会核实处理。

## Links and external materials

「拓展」里的英语听力原文、平台链接、Bilibili UP 主名称及视频搜索链接仅提供索引或外链；拾阶不托管受版权保护的第三方音频、视频、文章或课程全文。经典名句来自《论语》《荀子》《道德经》《礼记》等公版文献。

## Trademarks

「拾阶」「Stepwise」及界面图标为本项目的名称与视觉标识。第三方产品或平台名称仅用于指代对应服务。

