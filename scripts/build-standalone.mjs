import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('.');
const outFile = path.join(root, 'stepwise-standalone.html');

const js = await build({
  entryPoints: [path.join(root, 'public/js/app.js')],
  bundle: true,
  write: false,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  legalComments: 'none',
  logLevel: 'silent',
  define: {
    'process.env.NODE_ENV': '"production"',
  },
});

const css = await build({
  entryPoints: [path.join(root, 'public/styles.css')],
  bundle: true,
  write: false,
  loader: { '.css': 'css' },
  minify: true,
  logLevel: 'silent',
});

const jsText = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const cssText = css.outputFiles[0].text;
const favicon = await readFile(path.join(root, 'public/assets/favicon.svg'));
const katexJs = (await readFile(path.join(root, 'public/vendor/katex/katex.min.js'), 'utf8')).replace(/<\/script/gi, '<\\/script');
const faviconUri = `data:image/svg+xml;base64,${favicon.toString('base64')}`;

let html = await readFile(path.join(root, 'public/index.html'), 'utf8');
// Replacement functions are required: the bundle contains "$&"/"$`" sequences
// that String.replace would otherwise treat as replacement patterns.
html = html
  .replace(/<title>.*?<\/title>/, () => '<title>拾阶 · 单文件离线版</title>')
  .replace(
    /<meta name="description"[\s\S]*?\/>/,
    () =>
      '<meta name="description" content="拾阶单文件离线版：编程 × AI Agent 与高中九科的渐进式学习工作台。无需服务器，双击即可打开。" />\n    <meta name="stepwise-standalone" content="true" />',
  )
  .replace(/<link rel="icon"[^>]*>/, () => `<link rel="icon" href="${faviconUri}" type="image/svg+xml" />`)
  .replace(/<link rel="manifest"[^>]*>/, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>/, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${cssText}</style>`)
  .replace(/<script src="\/vendor\/katex\/katex\.min\.js"><\/script>/, () => `<script>${katexJs}</script>`)
  .replace(
    /<script type="module" src="\/js\/app\.js"><\/script>/,
    () => `<script>window.__STEPWISE_STANDALONE__ = true;</script>\n    <script>${jsText}</script>`,
  );

await writeFile(outFile, html, 'utf8');
await mkdir(path.join(root, 'dist'), { recursive: true });
await writeFile(path.join(root, 'dist/stepwise-standalone.html'), html, 'utf8');

const kb = (Buffer.byteLength(html) / 1024).toFixed(1);
console.log(`Built ${outFile} (${kb} KB)`);
