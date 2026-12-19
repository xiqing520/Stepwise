import { escapeHtml } from './escape.js';

const MATH_RE = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;

function renderExpr(source, display) {
  const katex = globalThis.katex;
  if (katex && typeof katex.renderToString === 'function') {
    try {
      return katex.renderToString(source, {
        displayMode: display,
        throwOnError: false,
        strict: 'ignore',
        trust: false,
        output: 'html',
        maxSize: 20,
        maxExpand: 1200,
      });
    } catch (error) {
      // fall through to the plain-text formula
    }
  }
  return `<code class="math-fallback">${escapeHtml(source)}</code>`;
}

function plainText(value, breaks) {
  let html = escapeHtml(String(value ?? ''));
  if (breaks) html = html.replace(/\n/g, '<br>');
  return html;
}

export function mathHtml(value, { breaks = true } = {}) {
  const text = String(value ?? '').replace(/。\s*$/, '');
  if (!text.includes('$')) return plainText(text, breaks);
  let html = '';
  let last = 0;
  let match;
  MATH_RE.lastIndex = 0;
  while ((match = MATH_RE.exec(text))) {
    html += plainText(text.slice(last, match.index), breaks);
    html += renderExpr(match[1] ?? match[2], Boolean(match[1]));
    last = match.index + match[0].length;
  }
  html += plainText(text.slice(last), breaks);
  return html;
}

export function hasMath(value) {
  return typeof value === 'string' && value.includes('$');
}
