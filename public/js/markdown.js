function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url) {
  const value = String(url || '').trim();
  if (value.startsWith('#/')) return value;
  if (/^https?:\/\//i.test(value)) return value;
  return '';
}

function inline(text) {
  const codes = [];
  let value = escapeHtml(text);
  value = value.replace(/`([^`]+)`/g, (_, code) => {
    codes.push(`<code>${code}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  value = value.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, url) => {
    const href = safeUrl(url);
    if (!href) return label;
    const external = /^https?:\/\//i.test(href);
    return `<a href="${href}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}${external ? '<span class="link-arrow">↗</span>' : ''}</a>`;
  });
  value = value.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  value = value.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,，。！？]|$)/g, '$1<em>$2</em>');
  value = value.replace(/\u0000(\d+)\u0000/g, (_, index) => codes[Number(index)] || '');
  return value;
}

export function renderMarkdown(source) {
  const lines = String(source || '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let paragraph = [];
  let list = null;
  let code = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    out.push(`<p>${paragraph.map(inline).join('<br>')}</p>`);
    paragraph = [];
  };
  const closeList = () => {
    if (!list) return;
    out.push(`</${list}>`);
    list = null;
  };
  const closeCode = () => {
    if (!code) return;
    const lang = code.lang ? `<span>${escapeHtml(code.lang)}</span>` : '<span>代码</span>';
    out.push(
      `<div class="code-block"><div class="code-head">${lang}<button type="button" class="copy-code">复制</button></div><pre><code>${escapeHtml(
        code.buffer.join('\n'),
      )}</code></pre></div>`,
    );
    code = null;
  };

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    if (code) {
      if (line.trim().startsWith('```')) closeCode();
      else code.buffer.push(raw);
      continue;
    }
    const fence = line.match(/^```(\w*)/);
    if (fence) {
      flushParagraph();
      closeList();
      code = { lang: fence[1] || '', buffer: [] };
      continue;
    }
    if (!line.trim()) {
      flushParagraph();
      closeList();
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = Math.min(4, Math.max(2, heading[1].length + 1));
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }
    if (/^---+$/.test(line.trim())) {
      flushParagraph();
      closeList();
      out.push('<hr>');
      continue;
    }
    const quote = line.match(/^>\s?(.*)$/);
    if (quote) {
      flushParagraph();
      closeList();
      out.push(`<blockquote>${inline(quote[1])}</blockquote>`);
      continue;
    }
    const ordered = line.match(/^\s*(\d+)\.\s+(.*)$/);
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (ordered || bullet) {
      flushParagraph();
      const type = ordered ? 'ol' : 'ul';
      if (list && list !== type) closeList();
      if (!list) {
        out.push(`<${type}>`);
        list = type;
      }
      out.push(`<li>${inline(ordered ? ordered[2] : bullet[1])}</li>`);
      continue;
    }
    if (list) closeList();
    paragraph.push(line);
  }
  flushParagraph();
  closeList();
  if (code) closeCode();
  return out.join('');
}
