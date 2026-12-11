// Penyimpanan lokal untuk mode demo; sinkron antar-halaman & antar-tab.
const EVT = 'ppu-demo-change';
export function readDemo(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
export function writeDemo(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn('Penyimpanan demo penuh:', e); }
  window.dispatchEvent(new CustomEvent(EVT, { detail: key }));
}
export function onDemoChange(cb) {
  const h = () => cb();
  window.addEventListener(EVT, h);
  window.addEventListener('storage', h);
  return () => { window.removeEventListener(EVT, h); window.removeEventListener('storage', h); };
}
