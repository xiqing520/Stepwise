export function isDesktop() {
  return typeof window !== 'undefined' && window.location.protocol === 'stepwise:';
}

export function isMobile() {
  if (typeof window === 'undefined') return false;
  const protocol = window.location.protocol;
  return window.location.hostname === 'localhost' && (protocol === 'https:' || protocol === 'capacitor:');
}

export function isStandalone() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.__STEPWISE_STANDALONE__) || window.location.protocol === 'file:' || isMobile();
}
