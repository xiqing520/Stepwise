export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeUrl(url) {
  const value = String(url || '').trim();
  if (value.startsWith('#/')) return value;
  if (/^https?:\/\//i.test(value)) return value;
  return '';
}

export function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, '&#96;');
}
