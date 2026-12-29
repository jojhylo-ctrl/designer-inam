/* =====================================================================
   Inam Designer — محرك التحرير الاحترافي (منافسة Canva / Figma)
   ===================================================================== */
'use strict';

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const DEG = Math.PI / 180;
function setPath(obj, path, val) {
  const keys = path.split('.');
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) cur = cur[keys[i]];
  cur[keys[keys.length - 1]] = val;
}
function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function toast(msg, ic) {
  const t = $('#toast');
  t.innerHTML = (ic ? icon(ic) : '') + '<span>' + msg + '</span>';
  t.classList.remove('hidden');
  clearTimeout(t._tm);
  t._tm = setTimeout(() => t.classList.add('hidden'), 2000);
}

/* ---------- icons (SVG احترافي) ---------- */
const ICONS = {
  undo:'<path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  redo:'<path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
  zoomin:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/><path d="M11 8v6"/><path d="M8 11h6"/>',
  zoomout:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/><path d="M8 11h6"/>',
  fit:'<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>',
  copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  trash:'<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
  layers:'<path d="M12 2l10 5-10 5L2 7z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',
  sliders:'<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M1 14h6"/><path d="M9 8h6"/><path d="M17 16h6"/>',
  type:'<path d="M4 7V5h16v2"/><path d="M9 19h6"/><path d="M12 5v14"/>',
  layout:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
  star:'<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  heart:'<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  unlock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
  eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:'<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/>',
  chevron:'<path d="M6 9l6 6 6-6"/>',
  x:'<path d="M18 6L6 18"/><path d="M6 6l12 12"/>',
  help:'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  keyboard:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h12"/>',
  sparkle:'<path d="M12 3l1.9 4.9L19 9.8l-4.9 1.9L12 17l-1.9-4.3L5 9.8l5.1-1.9L12 3z"/><path d="M19 14l.7 1.8L21.5 16l-1.8.7L19 19l-.7-1.8L16.5 16l1.8-.7L19 14z"/>',
  zap:'<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/>',
  flag:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
  refresh:'<path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10"/><path d="M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  plus:'<path d="M12 5v14"/><path d="M5 12h14"/>',
  aleft:'<path d="M3 4v16"/><path d="M7 8h14"/><path d="M7 12h10"/><path d="M7 16h14"/>',
  acenter:'<path d="M12 4v16"/><path d="M7 8h10"/><path d="M8 12h8"/><path d="M7 16h10"/>',
  aright:'<path d="M21 4v16"/><path d="M7 8h12"/><path d="M9 12h8"/><path d="M7 16h12"/>',
  atop:'<path d="M4 3h16"/><path d="M8 7v14"/><path d="M12 7v10"/><path d="M16 7v14"/>',
  amid:'<path d="M12 3v16"/><path d="M8 7h8"/><path d="M8 12h8"/><path d="M8 17h8"/>',
  abottom:'<path d="M4 21h16"/><path d="M8 7v12"/><path d="M12 11v8"/><path d="M16 7v12"/>',
  dh:'<path d="M12 3v18"/><path d="M4 6h4"/><path d="M16 6h4"/><path d="M4 18h4"/><path d="M16 18h4"/>',
  dv:'<path d="M3 12h18"/><path d="M6 4v4"/><path d="M6 16v4"/><path d="M18 4v4"/><path d="M18 16v4"/>',
  group:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  ungroup:'<rect x="2.5" y="5" width="7" height="7" rx="1.5"/><rect x="14.5" y="12" width="7" height="7" rx="1.5"/>',
  check:'<path d="M20 6L9 17l-5-5"/>',
  palette:'<circle cx="12" cy="12" r="9"/><circle cx="7.5" cy="10.5" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16.5" cy="10.5" r="1.2"/><path d="M12 21a2 2 0 0 0 0-4c1 0 1.5-.8 1.5-1.5 0-.4-.2-.8-.5-1.1-.3-.3-.5-.7-.5-1.1 0-.7.7-1.5 1.5-1.5s1.5.8 1.5 1.5c0 .3.2.6.5.8.3.2.5.5.5.8 0 .7-.5 1.5-1.5 1.5z"/>',
  gradient:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 3 5-6"/>',
  pen:'<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/>',
  quote:'<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2-2-2H4c-1.25 0-2 .75-2 2v4c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M14 21c3 0 7-1 7-8V5c0-1.25-.757-2-2-2h-4c-1.25 0-2 .75-2 2v4c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/>',
  rotate:'<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
  fliph:'<path d="M12 3v18"/><path d="M8 8l-4 4 4 4"/><path d="M16 8l4 4-4 4"/>',
  flipv:'<path d="M3 12h18"/><path d="M8 8l4-4 4 4"/><path d="M8 16l4 4 4-4"/>',
  resize:'<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
  qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M18 18h3v3h-3z"/>',
  brush:'<path d="M9.06 11.9l8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/>',
  eraser:'<path d="M20 20H8L3.7 15.7a2 2 0 0 1 0-2.8L12.4 4.2a2 2 0 0 1 2.8 0l5.6 5.6a2 2 0 0 1 0 2.8L13 20"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15h6M9 11h2"/>',
  dropper:'<path d="m12 2 8.5 8.5a2.12 2.12 0 1 1-3 3L9 5"/><path d="m18 6-3-3"/><path d="M9 5 4.5 9.5 3 21l11.5-1.5L19 15"/>',
  ruler:'<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"/><path d="m7.5 10.5 2 2M10.5 7.5l2 2M13.5 4.5l2 2"/>',
};
function icon(name, cls = '') {
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}
function setIcon(id, name, cls = '') {
  const el = document.getElementById(id);
  if (el) el.innerHTML = icon(name, cls);
}
function setIconEl(el, name, cls = '') {
  if (el) el.innerHTML = icon(name, cls);
}

/* ---------- مكتبة الأيقونات (كعناصر تصميم) ---------- */
const ICON_LIB = [
  { name: 'قلب', style: 'fill', paths: ICONS.heart },
  { name: 'نجمة', style: 'fill', paths: ICONS.star },
  { name: 'علامة صح', style: 'stroke', paths: ICONS.check },
  { name: 'واي فاي', style: 'stroke', paths: '<path d="M5 12.55a11 11 0 0 1 14 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/>' },
  { name: 'جرس', style: 'stroke', paths: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>' },
  { name: 'سحابة', style: 'stroke', paths: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>' },
  { name: 'كاميرا', style: 'stroke', paths: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>' },
  { name: 'موسيقى', style: 'stroke', paths: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>' },
  { name: 'صاروخ', style: 'stroke', paths: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>' },
  { name: 'تاج', style: 'stroke', paths: '<path d="M2 18h20l-2-9-5 4-4-7-4 7-5-4-2 9z"/><path d="M2 21h20"/>' },
  { name: 'شمس', style: 'stroke', paths: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>' },
  { name: 'قمر', style: 'stroke', paths: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>' },
  { name: 'صاعقة', style: 'fill', paths: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>' },
  { name: 'علم', style: 'stroke', paths: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>' },
  { name: 'هدية', style: 'stroke', paths: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8"/><path d="M16.5 8a2.5 2.5 0 0 0 0-5C13 3 12 8 12 8"/>' },
  { name: 'قفل', style: 'stroke', paths: ICONS.lock },
  { name: 'بريد', style: 'stroke', paths: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>' },
  { name: 'هاتف', style: 'stroke', paths: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>' },
  { name: 'موقع', style: 'stroke', paths: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>' },
  { name: 'بحث', style: 'stroke', paths: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>' },
  { name: 'كيس تسوق', style: 'stroke', paths: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
  { name: 'سلة', style: 'stroke', paths: '<circle cx="9" cy="21" r="1.6"/><circle cx="20" cy="21" r="1.6"/><path d="M1 1h4l2.68 12.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>' },
  { name: 'عين', style: 'stroke', paths: ICONS.eye },
  { name: 'نار', style: 'fill', paths: '<path d="M12 2s5 4 5 9a5 5 0 0 1-10 0c0-1.6.6-2.8 1.4-3.8C9.4 9.2 12 6.5 12 2z"/><path d="M12 22a6 6 0 0 0 6-6c0-2-1-3.6-2.2-5 .2 1.2-.3 2.2-1.2 2.6.3-1.6-.4-3.2-1.8-4.1C13.6 9.9 12 11 12 13c-2.6 1.2-4.2 3.6-4.2 6a6 6 0 0 0 6 6z"/>' },
  { name: 'بريق', style: 'fill', paths: ICONS.sparkle },
  { name: 'ألماس', style: 'fill', paths: '<path d="M6 3h12l4 6-10 12L2 9l4-6z"/>' },
  { name: 'سهم لأعلى', style: 'stroke', paths: '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>' },
  { name: 'منزل', style: 'stroke', paths: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>' },
  { name: 'محادثة', style: 'stroke', paths: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>' },
  { name: 'تقويم', style: 'stroke', paths: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>' },
  { name: 'ساعة', style: 'stroke', paths: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
  { name: 'معلومات', style: 'stroke', paths: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>' },
  { name: 'نبض قلب', style: 'stroke', paths: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/><path d="M3.5 12h3l1.5-3 2.5 6 2-4 1 1h4"/>' },
  { name: 'شجرة', style: 'fill', paths: '<path d="M12 2L5 12h3l-4 6h14l-4-6h3L12 2z"/><path d="M12 18v5M9 23h6" stroke="#fff" stroke-width="1.6"/>' },
  { name: 'مصباح', style: 'stroke', paths: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.5.4.9 1 .9 1.6v.4h6.2v-.4c0-.6.4-1.2.9-1.6A7 7 0 0 0 12 2z"/>' },
  { name: 'كتاب', style: 'stroke', paths: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
  { name: 'كرة أرضية', style: 'stroke', paths: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>' },
  { name: 'جائزة', style: 'stroke', paths: '<circle cx="12" cy="8" r="6"/><path d="M8.5 13.5L7 22l5-3 5 3-1.5-8.5"/>' },
  { name: 'هدف', style: 'stroke', paths: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>' },
  { name: 'إعجاب', style: 'fill', paths: '<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.3a2 2 0 0 0 2-1.7l1.4-9a2 2 0 0 0-2-2.3H14z"/><path d="M7 11v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3z" fill="#fff"/>' },
  /* ===== مجموعة احترافية موسّعة ===== */
  { name: 'وردة', style: 'stroke', paths: '<circle cx="12" cy="14" r="4"/><path d="M12 10c0-3 2-6 0-8 2 0 4 1 4 4"/><path d="M12 10c0-3-2-6 0-8-2 0-4 1-4 4"/><path d="M12 18c-2 0-4-1-4-3 2 0 4 1 4 3z"/><path d="M12 18c2 0 4-1 4-3-2 0-4 1-4 3z"/><path d="M12 22v-4"/>' },
  { name: 'زهرة', style: 'stroke', paths: '<circle cx="12" cy="12" r="2.5"/><path d="M12 9.5a3 3 0 1 1 0-5 3 3 0 0 1 0 5z"/><path d="M12 19.5a3 3 0 1 1 0-5 3 3 0 0 1 0 5z"/><path d="M9.5 12a3 3 0 1 1-5 0 3 3 0 0 1 5 0z"/><path d="M19.5 12a3 3 0 1 1-5 0 3 3 0 0 1 5 0z"/>' },
  { name: 'شجرة نخيل', style: 'fill', paths: '<path d="M12 22v-6"/><path d="M12 16c-1-1-3-1-4 0 1-2 4-3 4 0z" fill="#1b1238" stroke="#1b1238" stroke-width="1.4"/><path d="M12 14c-4-2-8-1-9 1 3-1 6-1 9-1z"/><path d="M12 14c4-2 8-1 9 1-3-1-6-1-9-1z"/><path d="M12 13c-4-3-9-2-10 1 3-1 7-1 10-1z"/><path d="M12 13c4-3 9-2 10 1-3-1-7-1-10-1z"/>' },
  { name: 'تسمبل', style: 'fill', paths: '<path d="M12 2L9.5 8.5 3 9.5l4 4.2L6.5 21 12 17l5.5 4-1.5-7.3 4-4.2-6.5-1L12 2z"/>' },
  { name: 'بدر', style: 'fill', paths: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"/><path d="M12 2a10 10 0 0 1 0 20 8 8 0 0 0 0-20z" fill="#1b1238"/>' },
  { name: 'ريشة', style: 'stroke', paths: '<path d="M20 4C10 4 4 10 4 20"/><path d="M20 4c0 8-5 12-12 12L8 16"/><path d="M14 10l-6 6"/><path d="M16 8l-4 4"/>' },
  { name: 'ورقة شجر', style: 'stroke', paths: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6"/>' },
  { name: 'سيف', style: 'stroke', paths: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6 3 3-6 6z"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/>' },
  { name: 'درع', style: 'fill', paths: '<path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z"/><path d="M9 12l2 2 4-4" stroke="#1b1238" stroke-width="1.8" fill="none"/>' },
  { name: 'مرساة', style: 'stroke', paths: '<circle cx="12" cy="5" r="3"/><path d="M12 8v13M5 13c0-3 3-5 7-5s7 2 7 5"/><path d="M4 13h4M16 13h4"/>' },
  { name: 'سفينة', style: 'stroke', paths: '<path d="M3 18l1.5-5h15L21 18z"/><path d="M4 18c1 1.5 2 2 3 2s2-.5 3-2 2-2 3-2 2 .5 3 2 2-.5 3-2"/><path d="M12 13V3"/><path d="M12 5l4 2-1 3-4-1-4 1-1-3 4-2z"/>' },
  { name: 'طيارة', style: 'fill', paths: '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/>' },
  { name: 'موجة', style: 'stroke', paths: '<path d="M2 12c2.5-3 5-3 7.5 0s5 3 7.5 0 5-3 5 0"/><path d="M2 17c2.5-3 5-3 7.5 0s5 3 7.5 0 5-3 5 0"/><path d="M2 7c2.5-3 5-3 7.5 0s5 3 7.5 0 5-3 5 0"/>' },
  { name: 'قطرة', style: 'fill', paths: '<path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z"/>' },
  { name: 'ثلج', style: 'stroke', paths: '<path d="M12 2v20M4 6l16 12M20 6L4 18"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2M4 9l2 3-2 3M20 9l-2 3 2 3"/>' },
  { name: 'رعد', style: 'fill', paths: '<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/>' },
  { name: 'رياح', style: 'stroke', paths: '<path d="M3 8h10a2.5 2.5 0 1 0-2.5-2.5"/><path d="M3 12h14a3 3 0 1 1-3 3"/><path d="M3 16h8a2.5 2.5 0 1 1-2.5 2.5"/>' },
  { name: 'هرم', style: 'fill', paths: '<path d="M12 2L22 21H2L12 2z"/><path d="M12 2v19" stroke="#1b1238" stroke-width="1.4"/>' },
  { name: 'مكعب', style: 'stroke', paths: '<path d="M12 2l9 5v10l-9 5-9-5V7l9-5z"/><path d="M3 7l9 5 9-5M12 12v10"/>' },
  { name: 'كرة', style: 'stroke', paths: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>' },
  { name: 'مخروط', style: 'fill', paths: '<path d="M12 2L22 22H2L12 2z"/>' },
  { name: 'مخمس', style: 'fill', paths: '<path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z"/>' },
  { name: 'دوائر', style: 'stroke', paths: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>' },
  { name: 'مثلث متداخل', style: 'stroke', paths: '<path d="M12 3l9 16H3z"/><path d="M12 8l4.5 8H7.5z"/>' },
  { name: 'سحابة ثلج', style: 'stroke', paths: '<path d="M17 12a5 5 0 0 0-1-9 6 6 0 0 0-11 1 4 4 0 0 0 1 8h11a3 3 0 0 0 0-6z"/><path d="M9 17v3M13 17v3M17 18v2"/>' },
  { name: 'مظلة', style: 'stroke', paths: '<path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z"/><path d="M12 12v9M9 21h6"/>' },
  { name: 'شوك', style: 'stroke', paths: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>' },
  { name: 'حوت', style: 'fill', paths: '<path d="M3 11c0-4 4-7 9-7 6 0 11 3 12 8 1-1 3-2 3-4 0-3-2-5-5-5 1 3-1 5-4 6-2 1-3 3-3 5 0 3 2 5 5 5 4 0 6-3 6-7-1-5-6-9-12-7-3 0-6 2-6 5z"/><circle cx="7" cy="10" r="1.3" fill="#1b1238"/>' },
  { name: 'سمكة', style: 'fill', paths: '<path d="M2 12c3-5 10-6 14-4l4-2v12l-4-2c-4 2-11 1-14-4z"/><circle cx="6" cy="11" r="1" fill="#1b1238"/>' },
  { name: 'فراشة', style: 'fill', paths: '<path d="M12 12V4a2 2 0 0 1 4 0c2 1 3 3 3 6 0 2-2 3-5 3z" fill="#6c3caa"/><path d="M12 12V4a2 2 0 0 0-4 0c-2 1-3 3-3 6 0 2 2 3 5 3z" fill="#6c3caa"/><path d="M12 12v3c0 2 2 3 5 3 2-1 3-3 3-6 0-2-2-3-8-3z" fill="#d4af37"/><path d="M12 12v3c0 2-2 3-5 3-2-1-3-3-3-6 0-2 2-3 8-3z" fill="#d4af37"/><circle cx="12" cy="8" r="1.2" fill="#1b1238"/>' },
  { name: 'يعسوب', style: 'stroke', paths: '<path d="M8 12h8M9 8h6M9 16h6"/><path d="M12 5v14"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>' },
  { name: 'عصفور', style: 'fill', paths: '<path d="M16 7a3 3 0 1 0-3-3 3 3 0 0 0 3 3z"/><path d="M13 8c-3 0-6 3-6 7v3l4-2 1 3 4-2v-3c2-1 3-3 3-6-3 0-6 1-8 1z"/>' },
  { name: 'مسار', style: 'stroke', paths: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h6a3 3 0 0 1 3 3v6"/>' },
  { name: 'مفتاح', style: 'stroke', paths: '<circle cx="8" cy="8" r="4"/><path d="M11 11l8 8M16 16l2-2M14 14l2-2"/>' },
  { name: 'خريطة', style: 'stroke', paths: '<path d="M9 3L3 6v15l6-3 6 3 6-3V3l-6 3-6-3z"/><path d="M9 3v15M15 6v15"/>' },
  { name: 'علم معلومات', style: 'stroke', paths: '<path d="M3 3v18h18"/><rect x="7" y="11" width="3" height="6"/><rect x="12" y="7" width="3" height="10"/><rect x="17" y="13" width="3" height="4"/>' },
  { name: 'سحابة ممطرة', style: 'stroke', paths: '<path d="M18 11a6 6 0 0 0-1-12 7 7 0 0 0-13 1 5 5 0 0 0 1 10h12a4 4 0 0 0 1-8z"/><path d="M8 17v3M12 17v4M16 17v3"/>' },
  { name: 'أيقونة قصص', style: 'fill', paths: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2"/>' },
  { name: 'لايف', style: 'fill', paths: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5" fill="#fff"/>' },
  { name: 'فيلم', style: 'fill', paths: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M2 15h20M7 4v16M17 4v16" stroke="#1b1238" stroke-width="1.2"/>' },
  { name: 'موسيقى مفتوحة', style: 'stroke', paths: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M6 15V9a2 2 0 0 1 2-2"/>' },
  { name: 'ميكروفون', style: 'stroke', paths: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 19v3"/>' },
  { name: 'بث', style: 'fill', paths: '<circle cx="12" cy="12" r="3"/><path d="M6 6a9 9 0 0 0 0 12M18 6a9 9 0 0 1 0 12M3.5 8.5a13 13 0 0 0 0 7M20.5 8.5a13 13 0 0 1 0 7"/>' },
  { name: 'تاج ملكي', style: 'fill', paths: '<path d="M3 8l3 3 4-6 4 6 3-3 3 3-2 9H5L3 8z"/><rect x="5" y="17" width="14" height="3" rx="1"/>' },
  { name: 'بريق نجمة', style: 'fill', paths: '<path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/><path d="M19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/>' },
  { name: 'زهرة زنبق', style: 'stroke', paths: '<circle cx="12" cy="12" r="2"/><path d="M12 10c0-3 1-6 0-8-1 2-1 5 0 8z"/><path d="M12 10c0-3-1-6 0-8 1 2 1 5 0 8z"/><path d="M10 12c-3 0-6 1-8 0 2 1 5 1 8 0z"/><path d="M14 12c3 0 6 1 8 0-2 1-5 1-8 0z"/><path d="M12 14c0 3 1 6 0 8-1-2-1-5 0-8z"/><path d="M12 14c0 3-1 6 0 8 1-2 1-5 0-8z"/>' },
  { name: 'هلال', style: 'fill', paths: '<path d="M12 2a10 10 0 1 0 9 6 8 8 0 0 1-9-6z"/>' },
  { name: 'عملة', style: 'stroke', paths: '<ellipse cx="12" cy="12" rx="9" ry="6"/><path d="M3 12v6c0 1.7 4 3 9 3s9-1.3 9-3v-6"/><path d="M12 9v6"/>' },
  { name: 'حزام', style: 'stroke', paths: '<rect x="3" y="8" width="18" height="8" rx="2"/><rect x="10" y="10" width="4" height="4" rx="1"/><path d="M3 12h18"/>' },
  { name: 'طريق', style: 'stroke', paths: '<path d="M7 21l4-18M17 21l-4-18M7 21h10M7 3h10"/>' },
  { name: 'منارة', style: 'fill', paths: '<path d="M10 2h4l-1 5h-2z"/><path d="M9 7h6l1 5H8z"/><path d="M8 12h8l2 10H6z"/><rect x="10" y="16" width="4" height="3" rx="1" fill="#1b1238"/>' },
  { name: 'طاولة', style: 'stroke', paths: '<path d="M3 9h18M5 9v12M19 9v12M3 9l3-4h12l3 4"/>' },
  { name: 'كأس', style: 'fill', paths: '<path d="M6 3h12l-1 7a5 5 0 0 1-10 0z"/><path d="M6 5H4v2a3 3 0 0 0 3 3M18 5h2v2a3 3 0 0 1-3 3M8 15h8l-1 6H9z"/>' },
  { name: 'دعوة', style: 'fill', paths: '<path d="M5 4h14v16l-7-4-7 4z"/><path d="M5 4l7 4 7-4" stroke="#1b1238" stroke-width="1.4"/>' },
  { name: 'قلم ذهبي', style: 'stroke', paths: '<path d="M14 4l6 6L9 21H3v-6z"/><path d="M13 5l6 6"/>' },
  { name: 'لوحة', style: 'stroke', paths: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 9h4M7 13h8M7 17h5"/><circle cx="17" cy="7" r="1.5" fill="currentColor" stroke="none"/>' },
  { name: 'دمج', style: 'stroke', paths: '<path d="M9 4v8a3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V4"/><path d="M12 15v5"/><path d="M6 21h12"/>' },
  { name: 'مقارنة', style: 'stroke', paths: '<path d="M12 3v18M6 8l3 4-3 4M18 8l-3 4 3 4"/>' },
  { name: 'مستويات', style: 'stroke', paths: '<path d="M3 17l5-5 4 4 9-9"/><path d="M17 8h4v4"/>' },
  { name: 'قائمة تحقق', style: 'fill', paths: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12l3 3 7-7" stroke="#fff" stroke-width="2.2" fill="none"/>' },
  { name: 'غلاف', style: 'stroke', paths: '<path d="M4 4h7v16H4z"/><path d="M13 4h7v16h-7z"/><path d="M4 8h7M13 8h7"/>' },
  { name: 'ماسك', style: 'fill', paths: '<path d="M12 2l8 5v10l-8 5-8-5V7l8-5z"/><circle cx="9" cy="11" r="1.6" fill="#1b1238"/><circle cx="15" cy="11" r="1.6" fill="#1b1238"/>' },
  { name: 'تاجوير', style: 'fill', paths: '<path d="M12 1l3 6h6l-4.5 4 1.5 6L12 13l-6 4 1.5-6L3 7h6z"/>' },
  { name: 'وردة حمراء', style: 'fill', paths: '<circle cx="12" cy="13" r="5"/><circle cx="8" cy="10" r="4"/><circle cx="16" cy="10" r="4"/><circle cx="12" cy="9" r="3"/><path d="M12 18v5" stroke="#3a7d44" stroke-width="2"/>' },
  { name: 'شجرة تنوب', style: 'fill', paths: '<path d="M12 2L7 8h2l-3 4h2l-3 4h2l-3 4h10l-3-4h2l-3-4h2l-3-4h2z"/><path d="M12 22v-4" stroke="#3a7d44" stroke-width="2"/>' },
  { name: 'سلحفاة', style: 'fill', paths: '<path d="M12 4a6 6 0 0 1 6 6c0 4-3 8-6 10-3-2-6-6-6-10a6 6 0 0 1 6-6z"/><path d="M9 14l-3 3M15 14l3 3M9 9h6" stroke="#1b1238" stroke-width="1.3"/><path d="M10 4l-2-1M14 4l2-1" stroke="#3a7d44" stroke-width="1.6"/>' },
  { name: 'ببغاء', style: 'fill', paths: '<path d="M9 4c-3 1-4 4-4 7 0 4 3 8 7 8 3 0 4-2 4-4 0-2-1-3-2-4 2-1 3-3 3-5 0-3-2-5-6-4z"/><circle cx="11" cy="8" r="1" fill="#1b1238"/><path d="M13 7l4 1-1 2" stroke="#1b1238" stroke-width="1.4"/>' },
  { name: 'مجوهرات', style: 'fill', paths: '<path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18M9 3l-3 6 6 12 6-12-3-6" stroke="#1b1238" stroke-width="1.3" fill="none"/>' },
  { name: 'مفتاح ذهبي', style: 'fill', paths: '<circle cx="8" cy="8" r="5" fill="none" stroke="#d4af37" stroke-width="3"/><path d="M11 11l8 8M16 16l3-3M14 14l3-3" stroke="#d4af37" stroke-width="3"/>' },
  { name: 'خيول', style: 'fill', paths: '<path d="M4 18c0-3 2-5 2-8 0-2 1-3 3-4l3 2 3-1 3 3c2 0 4 2 4 5 0 3-2 5-4 5-1 0-2 0-3-1v3H4z"/><path d="M8 13l1-4" stroke="#1b1238" stroke-width="1.2"/>' },
  { name: 'كاميرا فيديو', style: 'fill', paths: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3z"/>' },
  { name: 'صورة', style: 'stroke', paths: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M3 17l5-4 4 3 4-4 5 5"/>' },
  { name: 'تعديل', style: 'stroke', paths: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>' },
  { name: 'قص ولصق', style: 'stroke', paths: '<path d="M6 4h10v16H6z"/><path d="M10 12h8M10 16h8M10 8h5"/><path d="M16 4l4 0M16 4l-4 4M16 4l4 4"/>' },
  { name: 'بوصلة', style: 'stroke', paths: '<circle cx="12" cy="12" r="10"/><path d="M15 9l-2 6-4 2 2-6z" fill="currentColor" stroke="none"/><path d="M9 15l2-6 4-2-2 6z" fill="currentColor" stroke="none" opacity="0.5"/>' },
  { name: 'استهداف', style: 'stroke', paths: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>' },
  { name: 'شبكة', style: 'stroke', paths: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>' },
  { name: 'لوحة مفاتيح', style: 'stroke', paths: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h0M10 10h0M14 10h0M18 10h0M7 14h10"/>' },
  { name: 'ماوس', style: 'stroke', paths: '<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/>' },
  { name: 'شاشة', style: 'stroke', paths: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>' },
  { name: 'سيرفر', style: 'stroke', paths: '<rect x="3" y="4" width="18" height="6" rx="1"/><rect x="3" y="14" width="18" height="6" rx="1"/><path d="M6 8h0M6 18h0"/>' },
  { name: 'رفاع', style: 'stroke', paths: '<path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-6h6v6"/>' },
  { name: 'علبة أدوات', style: 'fill', paths: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>' },
  { name: 'مفك', style: 'stroke', paths: '<path d="M14 7l3-3 3 3-3 3"/><path d="M11 10l-7 7v3h3l7-7"/>' },
  { name: 'مفتاح عربة', style: 'fill', paths: '<circle cx="10" cy="14" r="5"/><path d="M13 11l7-7v4l-7 7M13 11l2-2"/>' },
  { name: 'حصان', style: 'fill', paths: '<path d="M5 20c0-4 1-6 3-9 2-3 5-4 7-3 2 1 3 3 4 5 1 2 1 4 1 4h-2v-3h-4v-3h-4c-1 0-2 1-2 3v2z"/><path d="M9 8l1-3M13 9l-1-3" stroke="#1b1238" stroke-width="1.2"/>' },
  { name: 'برج', style: 'stroke', paths: '<path d="M7 21V8l5-5 5 5v13"/><path d="M7 21h10M10 11h4M10 15h4M10 19h4"/>' },
  { name: 'بناء', style: 'fill', paths: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h0M15 7h0M9 11h0M15 11h0M9 15h0M15 15h0" stroke="#1b1238" stroke-width="1.5"/>' },
  { name: 'عمارة', style: 'fill', paths: '<path d="M5 21V4h10v17z"/><path d="M15 21V8h4v13z"/><path d="M8 7h0M8 11h0M8 15h0M17 11h0M17 15h0" stroke="#1b1238" stroke-width="1.4"/>' },
  { name: 'خزان', style: 'stroke', paths: '<path d="M4 21V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v13"/><path d="M4 21h16M7 13h2M15 13h2"/>' },
  { name: 'غلاية', style: 'stroke', paths: '<path d="M9 2v6M15 2v6"/><rect x="4" y="8" width="16" height="13" rx="2"/><path d="M4 13h16"/>' },
  { name: 'طاقة', style: 'stroke', paths: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>' },
  { name: 'دوائر متكاملة', style: 'stroke', paths: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 22v-4M15 22v-4M2 9h4M2 15h4M22 9h-4M22 15h-4"/>' },
  { name: 'مروحة', style: 'stroke', paths: '<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 2-6 2-6s4 2 4 5c0-3-2-6-2-6s-4 2-4 5zM10 12c-4 0-6 2-6 2s2 4 5 4c-3 0-5-2-5-2s2-4 5-4zM14 12c0 4 2 6 2 6s-4-2-4-5c0 3 2 6 2 6s4-2 4-5z"/>' },
  { name: 'باندورة', style: 'fill', paths: '<path d="M4 21V10l8-6 8 6v11z"/><path d="M4 21h16M9 21v-6h6v6"/>' },
  { name: 'هليكوبتر', style: 'fill', paths: '<rect x="8" y="10" width="8" height="5" rx="1"/><path d="M3 12h5M16 12h5M9 10V7h6v3M12 15v6"/>' },
  { name: 'صاروخ فضائي', style: 'fill', paths: '<path d="M12 2c3 2 5 6 5 10l-2 4h-6l-2-4c0-4 2-8 5-10z"/><circle cx="12" cy="9" r="1.5" fill="#1b1238"/><path d="M9 16l-3 4 4-2M15 16l3 4-4-2" fill="#6c3caa"/>' },
  { name: 'نجم انفجار', style: 'fill', paths: '<path d="M12 2l2 8-2 1-2 5 2 1-1 5 5 1-1 5 5-1-1-5 2-1-2-5z"/>' },
  { name: 'قمر اصطناعي', style: 'fill', paths: '<path d="M6 12a6 6 0 1 1 12 0c0 3-2 5-4 6-2-1-4-3-4-6z"/><path d="M14 6l2-2 2 2M18 8l2 0" stroke="#6c3caa" stroke-width="1.5"/>' },

  /* ===== أيقونات ذهبية ثلاثية الأبعاد ===== */
  { name: 'نجمة ذهبية 3D', style: 'fill', gold3d: true, paths: '<path d="M12 2l2.6 6.8L22 9.5l-5.6 4.3L18 22l-6-4-6 4 1.6-8.2L2 9.5l7.4-.7z"/>' },
  { name: 'قلب ذهبي 3D', style: 'fill', gold3d: true, paths: '<path d="M12 21s-7-4.5-9.5-9C1 9 2.5 5.5 6 5.5c2 0 3.2 1.2 4 2.3.8-1.1 2-2.3 4-2.3 3.5 0 5 3.5 3.5 6.5C19 16.5 12 21 12 21z"/>' },
  { name: 'تاج ذهبي 3D', style: 'fill', gold3d: true, paths: '<path d="M3 9l2.5 2.5L12 4l6.5 7.5L21 9l-1.5 10H4.5L3 9z"/><rect x="4.5" y="19" width="15" height="2.5" rx="1"/>' },
  { name: 'ألماس ذهبي 3D', style: 'fill', gold3d: true, paths: '<path d="M6 3h12l4 6-10 12L2 9l4-6z"/><path d="M2 9h20M12 3l-4 6 4 12 4-12-4-6z"/>' },
  { name: 'بريق ذهبي 3D', style: 'fill', gold3d: true, paths: '<path d="M12 2l2.2 7.3L22 12l-7.8 2.7L12 22l-2.2-7.3L2 12l7.8-2.7z"/>' },
  { name: 'ميدالية ذهبية 3D', style: 'fill', gold3d: true, paths: '<circle cx="12" cy="15" r="6"/><path d="M9 3l3 5 3-5M12 12l1.5 3 3 .3-2.3 2 .6 3-2.8-1.5L9.2 18.3l.6-3-2.3-2 3-.3z"/>' },
  { name: 'كأس ذهبي 3D', style: 'fill', gold3d: true, paths: '<path d="M7 3h10l-1 7a4 4 0 0 1-8 0z"/><path d="M7 6H5v1a3 3 0 0 0 3 3M17 6h2v1a3 3 0 0 1-3 3M9 15h6l-1 5H10z"/>' },
  { name: 'وردة ذهبية 3D', style: 'fill', gold3d: true, paths: '<circle cx="12" cy="12" r="4"/><circle cx="7" cy="11" r="3"/><circle cx="17" cy="11" r="3"/><circle cx="12" cy="7" r="2.5"/><path d="M12 16v6"/>' },
  { name: 'نجمة سداسية ذهبية 3D', style: 'fill', gold3d: true, paths: '<path d="M12 2l3 6-3 1-3 5 3 1-1 5 5 1-1 5 5-1-1-5 3-1-3-5z"/>' },
  { name: 'درع ذهبي 3D', style: 'fill', gold3d: true, paths: '<path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z"/><path d="M9 12l2 2 4-4" stroke="#1b1238" stroke-width="1.8" fill="none"/>' },
  { name: 'سيف ذهبي 3D', style: 'fill', gold3d: true, paths: '<path d="M14 3l7 7-3 3-7-7zM5 13l-2 9 3-1 9-7-3 3-4-4z"/>' },
  { name: 'قمر ذهبي 3D', style: 'fill', gold3d: true, paths: '<path d="M12 2a10 10 0 1 0 9 6 8 8 0 0 1-9-6z"/>' },
  { name: 'شمس ذهبية 3D', style: 'fill', gold3d: true, paths: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v3M12 19.5v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1.5 12h3M19.5 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" stroke-width="2.2"/>' },
  { name: 'زهرة ذهبية 3D', style: 'fill', gold3d: true, paths: '<circle cx="12" cy="12" r="2.5"/><ellipse cx="12" cy="7" rx="3" ry="4.5"/><ellipse cx="17" cy="12" rx="3" ry="4.5" transform="rotate(72 17 12)"/><ellipse cx="12" cy="17" rx="3" ry="4.5"/><ellipse cx="7" cy="12" rx="3" ry="4.5" transform="rotate(-72 7 12)"/>' },
  { name: 'سهم ذهبي 3D', style: 'fill', gold3d: true, paths: '<path d="M12 2L4 13h6v9l8-11H12z"/>' },
  { name: 'كرة ذهبية 3D', style: 'fill', gold3d: true, paths: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" stroke="#1b1238" stroke-width="1.3" fill="none"/>' },
  { name: 'منارة ذهبية 3D', style: 'fill', gold3d: true, paths: '<path d="M10 2h4l-1 5h-2z"/><path d="M9 7h6l1 5H8z"/><path d="M8 12h8l2 10H6z"/>' },
  { name: 'سحابة ذهبية 3D', style: 'fill', gold3d: true, paths: '<path d="M18 12a5 5 0 0 0-1-9 6 6 0 0 0-11 1 4 4 0 0 0 1 8h11a3 3 0 0 0 0-6z"/>' },
  { name: 'صاعقة ذهبية 3D', style: 'fill', gold3d: true, paths: '<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/>' },
  { name: 'علامة مفضلة ذهبية 3D', style: 'fill', gold3d: true, paths: '<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.3a2 2 0 0 0 2-1.7l1.4-9a2 2 0 0 0-2-2.3H14z"/>' },
  { name: 'قفل ذهبي 3D', style: 'fill', gold3d: true, paths: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke-width="2.5" fill="none"/>' },
  { name: 'مفتاح ذهبي 3D', style: 'fill', gold3d: true, paths: '<circle cx="8" cy="8" r="4.5"/><path d="M11 11l8 8M16 16l2-2M14 14l2-2" stroke-width="2.5"/>' },
  { name: 'نجمة زيادة ذهبية 3D', style: 'fill', gold3d: true, paths: '<path d="M12 3l2 6h6l-5 4 2 6-5-4-5 4 2-6-5-4h6z"/>' },
];
const GOLD_GRAD_DEF = `<defs><linearGradient id="__GID__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".35" stop-color="#f0cf5a"/><stop offset=".6" stop-color="#d4af37"/><stop offset="1" stop-color="#a97d1a"/></linearGradient><linearGradient id="__GID__hi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d4"/><stop offset=".5" stop-color="#f5d97a"/><stop offset="1" stop-color="#d4af37"/></linearGradient><filter id="__GID__sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.2" flood-color="#5a3d0a" flood-opacity=".55"/></filter></defs>`;
function iconSvgMarkup(lib, color) {
  if (lib.gold3d) {
    const gid = 'g' + Math.random().toString(36).slice(2, 8);
    // paths without explicit fill inherit the group fill (gradient); dark details keep their own fill
    return `<svg viewBox="0 0 24 24">${GOLD_GRAD_DEF.replace(/__GID__/g, gid).replace(/__GID__hi/g, gid + 'h')}<g fill="url(#${gid})" filter="url(#${gid}sh)">${lib.paths}</g><g fill="url(#${gid}hi)" opacity=".5" transform="translate(0,-.7)">${lib.paths}</g></svg>`;
  }
  const st = lib.style === 'fill' ? `fill="${color}"` : `fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
  return `<svg viewBox="0 0 24 24" ${st}>${lib.paths}</svg>`;
}
function iconObjectSvg(lib) {
  if (lib.gold3d) {
    const gid = 'gobj';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${GOLD_GRAD_DEF.replace(/__GID__/g, gid).replace(/__GID__hi/g, gid + 'h')}<g fill="url(#${gid})" filter="url(#${gid}sh)">${lib.paths}</g></svg>`;
  }
  const st = lib.style === 'fill' ? `fill="__C__"` : `fill="none" stroke="__C__" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${st}>${lib.paths}</svg>`;
}

/* ---------- palette ---------- */
const PALETTE = [
  '#1f2430', '#ffffff', '#ff6b6b', '#ffa94d', '#ffd43b', '#a9e34b', '#69db7c',
  '#38d9a9', '#4dabf7', '#6d5ef0', '#9d5cff', '#d0bfff', '#f783ac', '#868e96',
  '#f1f3f5', '#dee2e6', '#f8f9fa', '#e64980', '#f06595', '#cc5de8', '#7048e8',
  '#15aabf', '#12b886', '#2f9e44', '#5c940d', '#e8590c', '#d6336c', '#0c8599'
];

/* ---------- state ---------- */
const KEY_STORE = 'inam-designer-v3';
const state = {
  canvas: { width: 1080, height: 1080, bg: '#ffffff', bgType: 'solid', pattern: 'none', patternColor: '#6d5ef0',
    gradient: { type: 'linear', angle: 45, stops: [{ color: '#6d5ef0', pos: 0 }, { color: '#9d5cff', pos: 1 }] } },
  pages: [],
  pageIdx: 0,
  selection: [],
  zoom: 1,
  panX: 0,
  panY: 0,
  spaceDown: false,
  marquee: null,
  clipboard: null,
  guides: [],
  showRulers: false,
};
let brushMode = false, brushColor = '#e53170', brushSize = 14, brushEraser = false, brushStroke = null;
let eyedropperMode = false;
function page() { return state.pages[state.pageIdx]; }
let history = [], hi = -1;

/* ---------- object factory ---------- */
const SHAPE_NAMES = { rect: 'مستطيل', rrect: 'مستطيل مدور', ellipse: 'دائرة', triangle: 'مثلث',
  diamond: 'معين', star: 'نجمة', heart: 'قلب', hexagon: 'سداسي', line: 'خط', arrow: 'سهم', blob: 'شكل انسيلي',
  octagon: 'ثماني', pentagon: 'خماسي', hexagram: 'نجمة سداسية', plus: 'علامة +', cross: 'صليب',
  speech: 'بالون حديث', lightning: 'صاعقة', ribbon: 'شريط', shield: 'درع', crown: 'تاج',
  drop: 'قطرة', trapezoid: 'شبه منحرف', parallelogram: 'متوازي الأضلاع', chevron: 'شفرون', flag: 'علم صغير',
  dashed: 'فاصل متقطع', dotted: 'فاصل منقط', wavy: 'فاصل متعرّج', doubleline: 'فاصل مزدوج', badge: 'شارة', pill: 'كبسولة', cloud: 'سحابة مزخرفة', frame: 'إطار مزخرف', butterfly: 'فراشة', flower: 'وردة', leaf: 'ورقة شجر', moon: 'هلال', sun: 'شمس', sparkle: 'لمعة' };
function shapeName(s) { return SHAPE_NAMES[s] || s; }
const SHAPE_ICON = { rect: 'grid', rrect: 'grid', ellipse: 'image', triangle: 'atop', diamond: 'acenter',
  star: 'star', heart: 'heart', hexagon: 'layout', blob: 'sparkle', line: 'abottom', arrow: 'aright',
  octagon: 'grid', pentagon: 'layout', hexagram: 'star', plus: 'acenter', cross: 'acenter',
  speech: 'abottom', lightning: 'zap', ribbon: 'abottom', shield: 'check', crown: 'star',
  drop: 'abottom', trapezoid: 'acenter', parallelogram: 'acenter', chevron: 'aright', flag: 'flag',
  dashed: 'abottom', dotted: 'abottom', wavy: 'abottom', doubleline: 'abottom', badge: 'check', pill: 'acenter', cloud: 'abottom', frame: 'layout', butterfly: 'sparkle', flower: 'sparkle', leaf: 'sparkle', moon: 'star', sun: 'star', sparkle: 'sparkle' };

function newShape(shape, x, y) {
  const isLine = shape === 'line' || shape === 'arrow' || shape === 'dashed' || shape === 'dotted' || shape === 'wavy' || shape === 'doubleline';
  return {
    id: uid(), type: 'shape', name: shapeName(shape), shape,
    x, y, width: 220, height: 160, rotation: 0, opacity: 1, locked: false, visible: true,
    flipH: false, flipV: false,
    radius: shape === 'rrect' ? 16 : 0, star: shape === 'star' ? 5 : 8,
    fill: {
      type: isLine ? 'none' : 'solid',
      color: isLine ? 'none' : '#6d5ef0',
      gradient: { type: 'linear', angle: 45, stops: [{ color: '#6d5ef0', pos: 0 }, { color: '#9d5cff', pos: 1 }] },
    },
    stroke: { enabled: isLine, color: isLine ? '#333333' : '#1f2430', width: isLine ? 10 : 0 },
    shadow: { enabled: false, color: '#000000', x: 0, y: 4, blur: 14, opacity: .25 },
  };
}
function newText(x, y, text, size, weight) {
  return {
    id: uid(), type: 'text', name: 'نص', text,
    x, y, width: 420, height: 0, rotation: 0, opacity: 1, locked: false, visible: true,
    flipH: false, flipV: false,
    fontFamily: 'Noto Naskh Arabic', fontSize: size, fontWeight: weight || 400,
    fontStyle: 'normal', color: '#16181f', align: 'right', lineHeight: 1.25,
    letterSpacing: 0, autoH: true,
    outline: { enabled: false, color: '#000000', width: 2 },
    shadow: { enabled: false, color: '#000000', x: 0, y: 4, blur: 12, opacity: .2 },
  };
}
function newImage(src, x, y, w, h, name) {
  return {
    id: uid(), type: 'image', name: name || 'صورة', src,
    x, y, width: w, height: h, rotation: 0, opacity: 1, locked: false, visible: true,
    flipH: false, flipV: false,
    fit: 'cover', radius: 12,
    stroke: { enabled: false, color: '#ffffff', width: 0 },
    shadow: { enabled: false, color: '#000000', x: 0, y: 8, blur: 20, opacity: .22 },
    filters: { brightness: 100, contrast: 100, saturate: 100, blur: 0, sepia: 0, grayscale: 0 },
  };
}
function newIcon(lib, x, y, color) {
  return {
    id: uid(), type: 'icon', name: lib.name, svg: iconObjectSvg(lib),
    x, y, width: 120, height: 120, rotation: 0, opacity: 1, locked: false, visible: true,
    flipH: false, flipV: false,
    fill: { type: 'solid', color: color || '#4a5266' },
    shadow: { enabled: false, color: '#000000', x: 0, y: 6, blur: 16, opacity: .2 },
  };
}

/* =====================================================================
   RENDERING
   ===================================================================== */
const cv = $('#cv');
const ctx = cv.getContext('2d');

function roundRectPath(c, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function buildGradient(c, ox, oy, ow, oh, g) {
  g = g || { type: 'linear', angle: 45, stops: [{ color: '#888', pos: 0 }, { color: '#bbb', pos: 1 }] };
  if (!g || g.type === 'linear') {
    const ang = ((g.angle || 45) - 90) * DEG;
    const cx = ox + ow / 2, cy = oy + oh / 2;
    const len = Math.max(Math.hypot(ow, oh), 1) / 2;
    const x0 = cx - Math.cos(ang) * len, y0 = cy - Math.sin(ang) * len;
    const x1 = cx + Math.cos(ang) * len, y1 = cy + Math.sin(ang) * len;
    const grad = c.createLinearGradient(x0, y0, x1, y1);
    (g.stops || []).forEach(s => grad.addColorStop(clamp(s.pos, 0, 1), s.color));
    return grad;
  }
  const grad = c.createRadialGradient(ox + ow / 2, oy + oh / 2, 0, ox + ow / 2, oy + oh / 2, Math.max(ow, oh) / 2);
  (g.stops || []).forEach(s => grad.addColorStop(clamp(s.pos, 0, 1), s.color));
  return grad;
}

function drawPattern(c, w, h, type, color) {
  c.save();
  c.strokeStyle = color; c.fillStyle = color;
  if (type === 'dots') {
    const step = 34;
    for (let x = step / 2; x < w; x += step) for (let y = step / 2; y < h; y += step) {
      c.beginPath(); c.arc(x, y, 2.2, 0, Math.PI * 2); c.fill();
    }
  } else if (type === 'grid') {
    c.lineWidth = 1.2;
    for (let x = 0; x <= w; x += 34) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y <= h; y += 34) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  } else if (type === 'stripes') {
    c.lineWidth = 16;
    for (let i = -h; i < w + h; i += 36) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke();
    }
  } else if (type === 'confetti') {
    const cols = ['#ff8906', '#e53170', '#6d5ef0', '#38d9a9', '#ffd43b'];
    let seed = 42; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    for (let i = 0; i < Math.max(40, w * h / 22000); i++) {
      c.save(); c.translate(rnd() * w, rnd() * h); c.rotate(rnd() * Math.PI);
      c.fillStyle = cols[i % cols.length]; c.globalAlpha = .55;
      c.fillRect(-7, -2.5, 14, 5); c.restore();
    }
  } else if (type === 'waves') {
    c.lineWidth = 3;
    for (let yy = 20; yy < h + 40; yy += 44) {
      c.beginPath();
      for (let xx = 0; xx <= w; xx += 8) c.lineTo(xx, yy + Math.sin(xx / 46) * 9);
      c.stroke();
    }
  } else if (type === 'diamonds') {
    const s = 46;
    for (let yy = 0; yy < h + s; yy += s) for (let xx = 0; xx < w + s; xx += s) {
      c.beginPath();
      c.moveTo(xx, yy - s / 3); c.lineTo(xx + s / 3, yy); c.lineTo(xx, yy + s / 3); c.lineTo(xx - s / 3, yy);
      c.closePath(); c.stroke();
    }
  } else if (type === 'hearts') {
    const s = 54;
    for (let yy = s / 2; yy < h + s; yy += s) for (let xx = s / 2; xx < w + s; xx += s) {
      const k = 9 / 30;
      c.beginPath();
      for (let t = 0; t <= Math.PI * 2 + .01; t += .25) {
        const px = xx + k * 16 * Math.pow(Math.sin(t), 3);
        const py = yy - k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        t === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
      }
      c.closePath(); c.fill();
    }
  }
  c.restore();
}

function shapePath(c, o) {
  const { x, y, w, h } = o;
  c.beginPath();
  switch (o.shape) {
    case 'rect': c.rect(x, y, w, h); break;
    case 'rrect': roundRectPath(c, x, y, w, h, o.radius || 0); break;
    case 'ellipse': c.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2); break;
    case 'triangle': c.moveTo(x + w / 2, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); break;
    case 'diamond': c.moveTo(x + w / 2, y); c.lineTo(x + w, y + h / 2); c.lineTo(x + w / 2, y + h); c.lineTo(x, y + h / 2); c.closePath(); break;
    case 'star': {
      const n = clamp(o.star || 5, 3, 12), r1 = Math.min(Math.abs(w), Math.abs(h)) / 2, r2 = r1 * .45;
      const cx = x + w / 2, cy = y + h / 2;
      for (let i = 0; i < n * 2; i++) {
        const r = i % 2 === 0 ? r1 : r2, a = -Math.PI / 2 + i * Math.PI / n;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
      }
      c.closePath(); break;
    }
    case 'heart': {
      const cx = x + w / 2, cy = y + h / 2, k = Math.min(Math.abs(w), Math.abs(h)) / 30;
      for (let t = 0; t <= Math.PI * 2 + .01; t += .05) {
        const px = cx + k * 16 * Math.pow(Math.sin(t), 3);
        const py = cy - k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        t === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
      }
      c.closePath(); break;
    }
    case 'hexagon': {
      const r = Math.min(Math.abs(w), Math.abs(h)) / 2, cx = x + w / 2, cy = y + h / 2;
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 3;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
      }
      c.closePath(); break;
    }
    case 'blob': {
      let seed = 0; for (const ch of o.id) seed = (seed * 31 + ch.charCodeAt(0)) % 997;
      const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
      const cx = x + w / 2, cy = y + h / 2, rx = Math.abs(w) / 2, ry = Math.abs(h) / 2;
      const pts = [];
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, rr = .72 + rnd() * .28;
        pts.push([cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr]);
      }
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], n = pts[(i + 1) % pts.length];
        const mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2;
        i === 0 ? c.moveTo(mx, my) : c.lineTo(mx, my);
        c.quadraticCurveTo(p[0], p[1], mx, my);
      }
      c.closePath(); break;
    }
    case 'line': c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); break;
    case 'arrow': {
      c.moveTo(x, y + h / 2); c.lineTo(x + w - h * .4, y + h / 2);
      c.lineTo(x + w - h * .1, y + h / 2 - h * .16);
      c.moveTo(x + w - h * .4, y + h / 2);
      c.lineTo(x + w - h * .1, y + h / 2 + h * .16);
      break;
    }
    case 'octagon': {
      const r8 = Math.min(Math.abs(w), Math.abs(h)) * .29, cx8 = x + w / 2, cy8 = y + h / 2;
      const p8 = [[cx8 - r8, y], [cx8 + r8, y], [x + w, cy8 - r8], [x + w, cy8 + r8], [cx8 + r8, y + h], [cx8 - r8, y + h], [x, cy8 + r8], [x, cy8 - r8]];
      p8.forEach((p, i) => i === 0 ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]));
      c.closePath(); break;
    }
    case 'pentagon': {
      const rp = Math.min(Math.abs(w), Math.abs(h)) / 2, cxp = x + w / 2, cyp = y + h / 2;
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
        const px = cxp + Math.cos(a) * rp, py = cyp + Math.sin(a) * rp;
        i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
      }
      c.closePath(); break;
    }
    case 'hexagram': {
      const rh = Math.min(Math.abs(w), Math.abs(h)) / 2, cxh = x + w / 2, cyh = y + h / 2;
      for (let k = 0; k < 2; k++) {
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI / 2 + k * Math.PI / 6 + i * Math.PI / 3;
          const px = cxh + Math.cos(a) * rh, py = cyh + Math.sin(a) * rh;
          i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
        }
        c.closePath();
      }
      break;
    }
    case 'plus': {
      const tw = Math.min(Math.abs(w), Math.abs(h)) / 3, cxp2 = x + w / 2, cyp2 = y + h / 2, bw2 = Math.max(8, Math.min(Math.abs(w), Math.abs(h)) * .12);
      c.moveTo(cxp2 - tw, cyp2 - bw2); c.lineTo(cxp2 + tw, cyp2 - bw2);
      c.lineTo(cxp2 + tw, cyp2 - bw2 + tw); c.lineTo(cxp2 + bw2, cyp2 - bw2 + tw);
      c.lineTo(cxp2 + bw2, cyp2 + tw); c.lineTo(cxp2 - bw2, cyp2 + tw);
      c.lineTo(cxp2 - bw2, cyp2 - bw2 + tw); c.lineTo(cxp2 - tw, cyp2 - bw2 + tw);
      c.closePath(); break;
    }
    case 'cross': {
      const tc = Math.min(Math.abs(w), Math.abs(h)) / 5, cxc = x + w / 2, cyc = y + h / 2, bw = Math.max(8, Math.min(Math.abs(w), Math.abs(h)) * .1);
      c.moveTo(cxc - bw, cyc - tc * 3); c.lineTo(cxc + bw, cyc - tc * 3); c.lineTo(cxc + bw, cyc - tc);
      c.lineTo(cxc + tc * 3, cyc - bw); c.lineTo(cxc + tc * 3, cyc + bw); c.lineTo(cxc + bw, cyc + tc);
      c.lineTo(cxc - bw, cyc + tc); c.lineTo(cxc - tc * 3, cyc + bw); c.lineTo(cxc - tc * 3, cyc - bw);
      c.closePath(); break;
    }
    case 'speech': {
      c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h - h * .25);
      c.lineTo(x + w * .7, y + h); c.lineTo(x + w * .45, y + h - h * .25); c.lineTo(x, y + h - h * .25);
      c.closePath(); break;
    }
    case 'lightning': {
      const lw = Math.min(Math.abs(w), Math.abs(h));
      c.moveTo(x + w * .58, y); c.lineTo(x + w * .25, y + lw * .55); c.lineTo(x + w * .48, y + lw * .55);
      c.lineTo(x + w * .4, y + lw); c.lineTo(x + w * .75, y + lw * .4); c.lineTo(x + w * .52, y + lw * .4);
      c.lineTo(x + w * .78, y); c.closePath(); break;
    }
    case 'ribbon': {
      c.moveTo(x + w * .1, y + h * .4); c.lineTo(x + w * .45, y);
      c.lineTo(x + w * .55, y); c.lineTo(x + w * .9, y + h * .4);
      c.lineTo(x + w * .75, y + h); c.lineTo(x + w * .6, y + h * .4);
      c.lineTo(x + w * .5, y + h * .4); c.lineTo(x + w * .35, y + h);
      c.lineTo(x + w * .2, y + h * .4); c.closePath(); break;
    }
    case 'shield': {
      c.moveTo(x + w / 2, y); c.lineTo(x + w, y + h * .18); c.lineTo(x + w, y + h * .5);
      c.lineTo(x + w / 2, y + h); c.lineTo(x, y + h * .5); c.lineTo(x, y + h * .18);
      c.closePath(); break;
    }
    case 'crown': {
      c.moveTo(x, y + h * .55); c.lineTo(x, y + h * .4); c.lineTo(x + w * .2, y + h * .65);
      c.lineTo(x + w * .35, y + h * .2); c.lineTo(x + w * .5, y + h * .6); c.lineTo(x + w * .65, y + h * .2);
      c.lineTo(x + w * .8, y + h * .65); c.lineTo(x + w, y + h * .4); c.lineTo(x + w, y + h * .55);
      c.closePath(); break;
    }
    case 'drop': {
      const cxd = x + w / 2, cyd = y + h * .35, rd = Math.min(Math.abs(w) / 2, Math.abs(h) * .42);
      c.moveTo(cxd, y); c.quadraticCurveTo(cxd + rd, y + h * .4, cxd, y + h * .6);
      c.quadraticCurveTo(cxd - rd, y + h * .4, cxd, y); c.closePath(); break;
    }
    case 'trapezoid': {
      const tw2 = Math.min(Math.abs(w), Math.abs(h)) * .2;
      c.moveTo(x + tw2, y); c.lineTo(x + w - tw2, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); break;
    }
    case 'parallelogram': {
      const tp = Math.min(Math.abs(w), Math.abs(h)) * .3;
      c.moveTo(x + tp, y); c.lineTo(x + w, y); c.lineTo(x + w - tp, y + h); c.lineTo(x, y + h); c.closePath(); break;
    }
    case 'chevron': {
      const tc2 = Math.min(Math.abs(w), Math.abs(h)) * .3, bw3 = Math.max(8, Math.min(Math.abs(w), Math.abs(h)) * .1);
      c.moveTo(x, y + h * .2); c.lineTo(x + w * .6, y + h * .2); c.lineTo(x + w, y + h / 2);
      c.lineTo(x + w * .6, y + h * .8); c.lineTo(x, y + h * .8);
      c.lineTo(x + bw3, y + h * .8); c.lineTo(x + w * .5, y + h / 2);
      c.lineTo(x + bw3, y + h * .2); c.closePath(); break;
    }
    case 'flag': {
      c.moveTo(x, y); c.lineTo(x, y + h); c.lineTo(x + w * .18, y + h);
      c.lineTo(x + w * .28, y + h * .82); c.lineTo(x + w, y + h * .5);
      c.lineTo(x + w * .28, y + h * .18); c.lineTo(x + w * .18, y); c.closePath(); break;
    }
    case 'dashed': {
      c.setLineDash([Math.max(6, Math.min(Math.abs(w), Math.abs(h)) * .14), Math.max(6, Math.min(Math.abs(w), Math.abs(h)) * .14)]);
      c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.setLineDash([]); break;
    }
    case 'dotted': {
      c.setLineDash([1, Math.max(4, Math.min(Math.abs(w), Math.abs(h)) * .1)]);
      c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.setLineDash([]); break;
    }
    case 'wavy': {
      c.moveTo(x, y + h / 2);
      for (let i = 0; i < 4; i++) {
        c.quadraticCurveTo(x + w * (i + .25), y + h * (i % 2 === 0 ? 0 : 1), x + w * (i + .5), y + h / 2);
      }
      break;
    }
    case 'doubleline': {
      const dl = Math.min(Math.abs(h) * .15, 8);
      c.moveTo(x, y + h / 2 - dl); c.lineTo(x + w, y + h / 2 - dl);
      c.moveTo(x, y + h / 2 + dl); c.lineTo(x + w, y + h / 2 + dl); break;
    }
    case 'badge': {
      const br = Math.min(Math.abs(h) / 2, 14);
      c.moveTo(x + br, y); c.lineTo(x + w - br, y); c.quadraticCurveTo(x + w, y, x + w, y + br);
      c.lineTo(x + w, y + h - br); c.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
      c.lineTo(x + br, y + h); c.quadraticCurveTo(x, y + h, x, y + h - br);
      c.lineTo(x, y + br); c.quadraticCurveTo(x, y, x + br, y); c.closePath(); break;
    }
    case 'pill': {
      const pr = Math.min(Math.abs(h) / 2, Math.abs(w) * .4);
      c.moveTo(x + pr, y); c.lineTo(x + w - pr, y); c.arc(x + w - pr, y + h / 2, pr, -Math.PI / 2, Math.PI / 2);
      c.lineTo(x + pr, y + h); c.arc(x + pr, y + h / 2, pr, Math.PI / 2, -Math.PI / 2); c.closePath(); break;
    }
    case 'cloud': {
      const cr = Math.min(Math.abs(w), Math.abs(h)) * .25, ccx = x + w / 2, ccy = y + h * .6;
      c.moveTo(x + w * .2, y + h * .7);
      c.arc(x + w * .3, ccy, cr, 0, Math.PI * 2);
      c.arc(x + w * .5, ccy - cr * .2, cr * 1.2, 0, Math.PI * 2);
      c.arc(x + w * .7, ccy, cr, 0, Math.PI * 2);
      c.closePath(); break;
    }
    case 'frame': {
      const fw = Math.min(Math.abs(w), Math.abs(h)) * .08;
      c.rect(x, y, w, h);
      c.rect(x + fw, y + fw, w - fw * 2, h - fw * 2);
      break;
    }
    case 'butterfly': {
      const cxb = x + w / 2, cyb = y + h / 2;
      // upper wings
      c.moveTo(cxb, cyb - h * .08);
      c.bezierCurveTo(x + w * .34, y - h * .06, x - w * .04, y + h * .02, x + w * .03, y + h * .3);
      c.bezierCurveTo(x + w * .08, y + h * .5, x + w * .36, y + h * .5, cxb, cyb + h * .02);
      c.moveTo(cxb, cyb - h * .08);
      c.bezierCurveTo(x + w * .66, y - h * .06, x + w * 1.04, y + h * .02, x + w * .97, y + h * .3);
      c.bezierCurveTo(x + w * .92, y + h * .5, x + w * .64, y + h * .5, cxb, cyb + h * .02);
      // lower wings
      c.moveTo(cxb, cyb + h * .04);
      c.bezierCurveTo(x + w * .3, y + h * .48, x + w * .04, y + h * .62, x + w * .12, y + h * .84);
      c.bezierCurveTo(x + w * .19, y + h * 1.02, x + w * .42, y + h * .92, cxb, cyb + h * .22);
      c.moveTo(cxb, cyb + h * .04);
      c.bezierCurveTo(x + w * .7, y + h * .48, x + w * .96, y + h * .62, x + w * .88, y + h * .84);
      c.bezierCurveTo(x + w * .81, y + h * 1.02, x + w * .58, y + h * .92, cxb, cyb + h * .22);
      // body + head
      c.moveTo(cxb + w * .035, cyb - h * .3);
      c.ellipse(cxb, cyb + h * .08, Math.max(2, w * .035), h * .34, 0, 0, Math.PI * 2);
      c.moveTo(cxb + w * .06, y + h * .1);
      c.arc(cxb, y + h * .1, Math.max(2, w * .06), 0, Math.PI * 2);
      break;
    }
    case 'flower': {
      const cxf = x + w / 2, cyf = y + h / 2, rf = Math.min(Math.abs(w), Math.abs(h)) / 2;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        const px = cxf + Math.cos(a) * rf * .55, py = cyf + Math.sin(a) * rf * .55;
        c.moveTo(px + rf * .45, py);
        c.ellipse(px, py, rf * .45, rf * .3, a, 0, Math.PI * 2);
      }
      c.moveTo(cxf + rf * .3, cyf);
      c.arc(cxf, cyf, rf * .3, 0, Math.PI * 2);
      break;
    }
    case 'leaf': {
      c.moveTo(x + w * .08, y + h * .92);
      c.bezierCurveTo(x + w * .05, y + h * .35, x + w * .45, y + h * .05, x + w * .95, y + h * .05);
      c.bezierCurveTo(x + w * .95, y + h * .6, x + w * .6, y + h * .95, x + w * .08, y + h * .92);
      c.closePath();
      break;
    }
    case 'moon': {
      const cxm = x + w / 2, cym = y + h / 2, rm = Math.min(Math.abs(w), Math.abs(h)) / 2;
      c.arc(cxm, cym, rm, Math.PI * .35, Math.PI * 1.65);
      c.bezierCurveTo(cxm + rm * .15, cym - rm * .55, cxm + rm * .15, cym + rm * .55, cxm + Math.cos(Math.PI * .35) * rm, cym + Math.sin(Math.PI * .35) * rm);
      c.closePath();
      break;
    }
    case 'sun': {
      const cxs = x + w / 2, cys = y + h / 2, rs = Math.min(Math.abs(w), Math.abs(h)) / 2;
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, a2 = a + Math.PI / 12;
        const px = cxs + Math.cos(a) * rs, py = cys + Math.sin(a) * rs;
        const qx = cxs + Math.cos(a2) * rs * .62, qy = cys + Math.sin(a2) * rs * .62;
        i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
        c.lineTo(qx, qy);
      }
      c.closePath();
      c.moveTo(cxs + rs * .42, cys);
      c.arc(cxs, cys, rs * .42, 0, Math.PI * 2);
      break;
    }
    case 'sparkle': {
      const cxk = x + w / 2, cyk = y + h / 2;
      c.moveTo(cxk, y);
      c.quadraticCurveTo(cxk + w * .07, cyk - h * .07, x + w, cyk);
      c.quadraticCurveTo(cxk + w * .07, cyk + h * .07, cxk, y + h);
      c.quadraticCurveTo(cxk - w * .07, cyk + h * .07, x, cyk);
      c.quadraticCurveTo(cxk - w * .07, cyk - h * .07, cxk, y);
      c.closePath();
      break;
    }
  }
}

function wrapText(c, text, maxW) {
  const out = [];
  const paras = String(text || '').split('\n');
  for (const para of paras) {
    if (c.measureText(para).width <= maxW) { out.push(para); continue; }
    const words = para.split(' ');
    let line = '';
    for (const wd of words) {
      const test = line ? line + ' ' + wd : wd;
      if (c.measureText(test).width > maxW && line) { out.push(line); line = wd; }
      else line = test;
    }
    out.push(line);
  }
  return out;
}
function recalcTextH(o) {
  ctx.font = `${o.fontStyle} ${o.fontWeight} ${o.fontSize}px ${o.fontFamily}`;
  const lines = wrapText(ctx, o.text, o.width);
  o.height = lines.length * o.fontSize * o.lineHeight + 4;
}

/* ---------- image cache (CORS-safe, with timeout) ---------- */
const imgCache = new Map();
function ensureImage(src, timeout = 120000) {
  if (imgCache.has(src)) return Promise.resolve(imgCache.get(src));
  return new Promise(res => {
    let done = false;
    const finish = v => { if (!done) { done = true; res(v); } };
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => { imgCache.set(src, im); render(); finish(im); };
    im.onerror = () => {
      const im2 = new Image();
      im2.onload = () => { imgCache.set(src, im2); render(); finish(im2); };
      im2.onerror = () => finish(null);
      im2.src = src;
    };
    im.src = src;
    setTimeout(() => finish(null), timeout);
  });
}

/* ---------- draw object ---------- */
function drawObjectBody(c, o, scale) {
  if (o.type === 'shape') {
    shapePath(c, o);
    if (o.shape === 'line' || o.shape === 'arrow') {
      c.strokeStyle = o.stroke.enabled ? o.stroke.color : (o.fill.color === 'none' ? '#333333' : o.fill.color);
      c.lineWidth = o.stroke.enabled ? o.stroke.width : 8;
      c.lineCap = 'round';
      c.stroke();
      return;
    }
    if (o.fill.type === 'gradient') c.fillStyle = buildGradient(c, o.x, o.y, o.width, o.height, o.fill.gradient);
    else c.fillStyle = o.fill.color === 'none' ? 'transparent' : o.fill.color;
    if (o.shadow.enabled) {
      c.shadowColor = o.shadow.color; c.shadowBlur = o.shadow.blur;
      c.shadowOffsetX = o.shadow.x; c.shadowOffsetY = o.shadow.y;
      c.globalAlpha *= o.shadow.opacity;
    }
    c.fill();
    if (o.shadow.enabled) { c.globalAlpha /= o.shadow.opacity; c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; }
    if (o.stroke.enabled && o.stroke.width > 0) {
      c.strokeStyle = o.stroke.color; c.lineWidth = o.stroke.width;
      c.stroke();
    }
  } else if (o.type === 'image') {
    const f = o.filters || {};
    const fstr = `brightness(${f.brightness || 100}%) contrast(${f.contrast || 100}%) saturate(${f.saturate || 100}%) blur(${f.blur || 0}px) sepia(${f.sepia || 0}%) grayscale(${f.grayscale || 0}%)`;
    c.save();
    if (fstr !== 'brightness(100%) contrast(100%) saturate(100%) blur(0px) sepia(0%) grayscale(0%)') c.filter = fstr;
    const maskShape = o.mask && o.mask !== 'none' ? o.mask : null;
    if (maskShape) { shapePath(c, { shape: maskShape, x: o.x, y: o.y, width: o.width, height: o.height, radius: o.radius || 0, star: 5 }); c.save(); c.clip(); }
    else if (o.radius > 0) { roundRectPath(c, o.x, o.y, o.width, o.height, o.radius); c.save(); c.clip(); }
    const img = imgCache.get(o.src);
    if (img && img.complete && img.naturalWidth) {
      const sx = img.naturalWidth / img.naturalHeight, sw = o.width / o.height;
      let dw, dh;
      if (o.fit === 'cover') { if (sx > sw) { dw = o.width; dh = o.width / sx; } else { dh = o.height; dw = o.height * sx; } }
      else { if (sx > sw) { dh = o.height; dw = o.height * sx; } else { dw = o.width; dh = o.width / sx; } }
      const cs = o.cropScale || 1;
      dw *= cs; dh *= cs;
      c.drawImage(img, o.x + (o.width - dw) / 2 + (o.cropX || 0) * o.width / 100, o.y + (o.height - dh) / 2 + (o.cropY || 0) * o.height / 100, dw, dh);
    } else {
      c.fillStyle = '#e8eaf0'; c.fillRect(o.x, o.y, o.width, o.height);
    }
    if (maskShape || o.radius > 0) c.restore();
    if (fstr !== 'brightness(100%) contrast(100%) saturate(100%) blur(0px) sepia(0%) grayscale(0%)') c.filter = 'none';
    c.restore();
    if (o.stroke.enabled && o.stroke.width > 0) {
      c.strokeStyle = o.stroke.color; c.lineWidth = o.stroke.width;
      o.radius > 0 ? roundRectPath(c, o.x, o.y, o.width, o.height, o.radius) : c.rect(o.x, o.y, o.width, o.height);
      c.stroke();
    }
  } else if (o.type === 'draw') {
    if (o.points && o.points.length) {
      c.save();
      c.strokeStyle = o.color; c.lineWidth = o.brushSize || 10;
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(o.points[0][0], o.points[0][1]);
      if (o.points.length === 1) c.lineTo(o.points[0][0] + .01, o.points[0][1] + .01);
      for (let i = 1; i < o.points.length; i++) c.lineTo(o.points[i][0], o.points[i][1]);
      c.stroke();
      c.restore();
    }
  } else if (o.type === 'draw') {
    html += `
    <div class="prop-group">
      <h4>الرسم الحر</h4>
      ${colorLine('color', 'لون الخط', o.color)}
      <div style="margin-bottom:0">${slider('brushSize', 'سمك الفرشاة', 1, 80, 1, o.brushSize || 10, 'px')}</div>
    </div>`;
  } else if (o.type === 'icon') {
    const color = o.fill.color === 'none' ? '#aab0c0' : o.fill.color;
    const svg = o.svg.split('__C__').join(color);
    const uri = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
    const img = imgCache.get(uri);
    if (img && img.complete && img.naturalWidth) {
      const s = Math.min(o.width, o.height) * .88;
      if (o.shadow.enabled) { c.shadowColor = o.shadow.color; c.shadowBlur = o.shadow.blur; c.shadowOffsetX = o.shadow.x; c.shadowOffsetY = o.shadow.y; c.globalAlpha *= o.shadow.opacity; }
      c.drawImage(img, o.x + (o.width - s) / 2, o.y + (o.height - s) / 2, s, s);
      if (o.shadow.enabled) { c.globalAlpha /= o.shadow.opacity; c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; }
    } else {
      c.fillStyle = 'rgba(150,155,170,.22)';
      roundRectPath(c, o.x, o.y, o.width, o.height, 10);
      c.fill();
    }
  } else if (o.type === 'text') {
    c.fillStyle = o.color;
    c.font = `${o.fontStyle} ${o.fontWeight} ${o.fontSize * (scale || 1)}px ${o.fontFamily}`;
    if ('letterSpacing' in c && o.letterSpacing) c.letterSpacing = o.letterSpacing + 'px';
    const lh = o.fontSize * o.lineHeight * (scale || 1);
    const lines = wrapText(c, o.text, o.width * (scale || 1));
    if (o.shadow.enabled) {
      c.shadowColor = o.shadow.color; c.shadowBlur = o.shadow.blur;
      c.shadowOffsetX = o.shadow.x; c.shadowOffsetY = o.shadow.y;
      c.globalAlpha *= o.shadow.opacity;
    }
    c.textAlign = o.align; c.textBaseline = 'middle';
    const xs = o.align === 'left' ? o.x : o.align === 'center' ? o.x + o.width / 2 : o.x + o.width;
    lines.forEach((ln, i) => {
      if (o.outline && o.outline.enabled && o.outline.width > 0) {
        c.strokeStyle = o.outline.color;
        c.lineWidth = o.outline.width * (scale || 1);
        c.lineJoin = 'round';
        c.strokeText(ln, xs, o.y + lh * (i + .5));
      }
      c.fillText(ln, xs, o.y + lh * (i + .5));
    });
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    if (o.shadow.enabled) { c.globalAlpha /= o.shadow.opacity; c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; }
  }
}
function drawObject(c, o, scale) {
  if (!o.visible) return;
  c.save();
  c.globalAlpha = (o.opacity ?? 1) * (scale === undefined ? 1 : scale);
  const cx = o.x + o.width / 2, cy = o.y + o.height / 2;
  if (o.rotation) { c.translate(cx, cy); c.rotate(o.rotation * DEG); c.translate(-cx, -cy); }
  if ((o.flipH || o.flipV) && o.type !== 'text') {
    c.translate(cx, cy); c.scale(o.flipH ? -1 : 1, o.flipV ? -1 : 1); c.translate(-cx, -cy);
  }
  if (o.type === 'group') {
    o.children.forEach(cid => {
      const co = page().objects.find(x => x.id === cid) || state.objects.find(x => x.id === cid);
      if (!co || !co.visible) return;
      c.save();
      c.globalAlpha = (o.opacity ?? 1) * (co.opacity ?? 1);
      if (co.rotation) {
        const ccx = co.x + co.width / 2, ccy = co.y + co.height / 2;
        c.translate(ccx, ccy); c.rotate(co.rotation * DEG); c.translate(-ccx, -ccy);
      }
      drawObjectBody(c, co, 1);
      c.restore();
    });
  } else {
    drawObjectBody(c, o, scale);
  }
  c.restore();
}

function renderScene(c, objects, w, h, bg) {
  if (!bg.transparent) {
    if (bg.type === 'gradient') c.fillStyle = buildGradient(c, 0, 0, w, h, bg.gradient);
    else c.fillStyle = bg.bg;
    c.fillRect(0, 0, w, h);
    if (bg.pattern && bg.pattern !== 'none') drawPattern(c, w, h, bg.pattern, bg.patternColor || '#00000022');
  }
  for (const o of objects) { if (!o.inGroup) drawObject(c, o); }
}

/* ---------- selection overlay ---------- */
function objBBox(o) { return { x: o.x, y: o.y, w: o.width, h: o.height }; }
function rotatePt(px, py, cx, cy, rot) {
  const dx = px - cx, dy = py - cy, a = rot * DEG;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
}
function handlePoints(o) {
  const { x, y, w, h } = o, cx = x + w / 2, cy = y + h / 2, rot = o.rotation || 0;
  const raw = [['nw', x, y], ['n', x + w / 2, y], ['ne', x + w, y], ['e', x + w, y + h / 2],
    ['se', x + w, y + h], ['s', x + w / 2, y + h], ['w', x, y + h / 2]];
  return raw.map(([k, px, py]) => ({ k, x: rotatePt(px, py, cx, cy, rot)[0], y: rotatePt(px, py, cx, cy, rot)[1] }));
}
function rotateHandlePos(o) {
  const hs = handlePoints(o);
  const top = hs.find(h => h.k === 'n');
  const cx = o.x + o.width / 2, cy = o.y + o.height / 2;
  const dx = top.x - cx, dy = top.y - cy;
  const len = Math.hypot(dx, dy) || 1;
  return { x: top.x + dx / len * (26 / state.zoom), y: top.y + dy / len * (26 / state.zoom) };
}

function render() {
  const r = cv.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  cv.width = Math.max(1, r.width * dpr);
  cv.height = Math.max(1, r.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, r.width, r.height);
  ctx.save();
  ctx.translate(state.panX, state.panY);
  ctx.scale(state.zoom, state.zoom);
  renderScene(ctx, state.objects, state.canvas.width, state.canvas.height, state.canvas);
  ctx.restore();

  const sx = x => (x + state.panX) * state.zoom;
  const sy = y => (y + state.panY) * state.zoom;
  if (state.marquee) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const m = state.marquee;
    ctx.fillStyle = 'rgba(109,94,240,.12)';
    ctx.fillRect(m.x0, m.y0, m.x1 - m.x0, m.y1 - m.y0);
    ctx.strokeStyle = '#6d5ef0'; ctx.lineWidth = 1.5;
    ctx.strokeRect(m.x0, m.y0, m.x1 - m.x0, m.y1 - m.y0);
    ctx.restore();
  }
  if (state.selection.length) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const id of state.selection) {
      const o = state.objects.find(x => x.id === id);
      if (!o || !o.visible) continue;
      if (o.type === 'group') {
        ctx.strokeStyle = '#6d5ef0'; ctx.lineWidth = 1.6; ctx.setLineDash([6, 4]);
        ctx.strokeRect(sx(o.x), sy(o.y), o.width * state.zoom, o.height * state.zoom);
        ctx.setLineDash([]);
        continue;
      }
      const hs = handlePoints(o);
      ctx.beginPath();
      hs.forEach((h, i) => i === 0 ? ctx.moveTo(sx(h.x), sy(h.y)) : ctx.lineTo(sx(h.x), sy(h.y)));
      ctx.closePath();
      ctx.strokeStyle = '#6d5ef0'; ctx.lineWidth = 1.6; ctx.stroke();
      const top = hs.find(h => h.k === 'n');
      const rh = rotateHandlePos(o);
      ctx.beginPath(); ctx.moveTo(sx(top.x), sy(top.y)); ctx.lineTo(sx(rh.x), sy(rh.y));
      ctx.strokeStyle = '#6d5ef0'; ctx.stroke();
      ctx.beginPath(); ctx.arc(sx(rh.x), sy(rh.y), 5, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill();
      ctx.strokeStyle = '#6d5ef0'; ctx.lineWidth = 2; ctx.stroke();
      hs.forEach(h => {
        ctx.beginPath();
        ctx.rect(sx(h.x) - 4.5, sy(h.y) - 4.5, 9, 9);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.strokeStyle = '#6d5ef0'; ctx.lineWidth = 1.8; ctx.stroke();
      });
    }
    ctx.restore();
  }
  if (state.guides.length || state.showRulers) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = '#e53170'; ctx.lineWidth = 1; ctx.setLineDash([5, 4]);
    for (const g of state.guides) {
      ctx.beginPath();
      if (g.axis === 'x') { ctx.moveTo(sx(g.pos), 0); ctx.lineTo(sx(g.pos), r.height); }
      else { ctx.moveTo(0, sy(g.pos)); ctx.lineTo(r.width, sy(g.pos)); }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    if (state.showRulers) {
      ctx.fillStyle = 'rgba(15,14,23,.82)';
      ctx.fillRect(0, 0, r.width, 20); ctx.fillRect(0, 0, 20, r.height);
      ctx.fillStyle = '#cbb8ff'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
      const step = state.zoom < .35 ? 200 : state.zoom < .8 ? 100 : 50;
      for (let v = 0; v <= state.canvas.width; v += step) {
        const X = sx(v); if (X < 20 || X > r.width) continue;
        ctx.fillRect(X, 14, 1, 6); ctx.fillText(String(v), X, 11);
      }
      for (let v = 0; v <= state.canvas.height; v += step) {
        const Y = sy(v); if (Y < 20 || Y > r.height) continue;
        ctx.fillRect(14, Y, 6, 1);
        ctx.save(); ctx.translate(10, Y); ctx.rotate(-Math.PI / 2); ctx.fillText(String(v), 0, 0); ctx.restore();
      }
    }
    ctx.restore();
  }
  $('#zoomVal').textContent = Math.round(state.zoom * 100) + '%';
  $('#zoomVal2').textContent = Math.round(state.zoom * 100) + '%';
}

/* =====================================================================
   GEOMETRY / HIT TESTING
   ===================================================================== */
function toCanvas(clientX, clientY) {
  const r = cv.getBoundingClientRect();
  return [(clientX - r.left - state.panX) / state.zoom, (clientY - r.top - state.panY) / state.zoom];
}
function inObj(px, py, o) {
  if (!o.visible || o.locked) return false;
  const b = objBBox(o);
  if (o.type === 'group') return px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h;
  if (o.type === 'ellipse') {
    const dx = (px - (b.x + b.w / 2)) / (b.w / 2), dy = (py - (b.y + b.h / 2)) / (b.h / 2);
    return dx * dx + dy * dy <= 1;
  }
  return px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h;
}
function hitObject(px, py) {
  for (let i = state.objects.length - 1; i >= 0; i--) {
    const o = state.objects[i];
    if (!o.visible || o.locked || o.inGroup) continue;
    if (o.type === 'group') {
      const childHit = o.children.some(cid => {
        const c = state.objects.find(x => x.id === cid);
        return c && inObj(px, py, c);
      });
      if (childHit || inObj(px, py, o)) return o;
      continue;
    }
    if (inObj(px, py, o)) return o;
  }
  return null;
}
function hitHandle(px, py) {
  if (state.selection.length !== 1) return null;
  const o = state.objects.find(x => x.id === state.selection[0]);
  if (!o || o.type === 'group' || o.locked) return null;
  const hs = handlePoints(o);
  for (const h of hs) {
    if (Math.hypot(h.x - px, h.y - py) < 10 / state.zoom) return { kind: 'resize', handle: h.k, obj: o };
  }
  const rh = rotateHandlePos(o);
  if (Math.hypot(rh.x - px, rh.y - py) < 12 / state.zoom) return { kind: 'rotate', obj: o };
  return null;
}

/* =====================================================================
   POINTER INTERACTION (mouse + touch + pen, pinch zoom)
   ===================================================================== */
let drag = null;
const activePtrs = new Map(); // pointerId -> {x,y}
let pinch = null;

function ptrPos(e) { return [e.clientX, e.clientY]; }
function startPan(x, y) {
  drag = { mode: 'pan', lastX: x, lastY: y };
  cv.classList.add('panning');
}
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId);
  activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (activePtrs.size >= 2) {
    const pts = [...activePtrs.values()];
    const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    const cx = (pts[0].x + pts[1].x) / 2, cy = (pts[0].y + pts[1].y) / 2;
    pinch = { d0: d, z0: state.zoom, cx, cy, pan0: { x: state.panX, y: state.panY } };
    drag = null;
    return;
  }
  if (state.spaceDown) { startPan(e.clientX, e.clientY); return; }
  const [px, py] = toCanvas(e.clientX, e.clientY);
  if (eyedropperMode) { eyedropperMode = false; cv.style.cursor = ''; pickColorAt(px, py); return; }
  if (brushMode) {
    const col = brushEraser ? (state.canvas.bgType === 'solid' ? state.canvas.bg : '#ffffff') : brushColor;
    brushStroke = { id: uid(), type: 'draw', name: brushEraser ? 'ممحاة' : 'رسم حر',
      x: px, y: py, width: 1, height: 1, rotation: 0, opacity: 1, locked: false, visible: true,
      flipH: false, flipV: false, color: col, brushSize: brushSize / Math.max(state.zoom, .2), points: [[px, py]] };
    state.objects.push(brushStroke);
    drag = { mode: 'brush' };
    render();
    return;
  }
  const h = hitHandle(px, py);
  if (h && h.kind === 'resize') {
    drag = { mode: 'resize', obj: h.obj, handle: h.handle,
      startBox: { x: h.obj.x, y: h.obj.y, w: h.obj.width, h: h.obj.height }, startRot: h.obj.rotation || 0 };
  } else if (h && h.kind === 'rotate') {
    drag = { mode: 'rotate', obj: h.obj, startRot: h.obj.rotation || 0 };
  } else {
    const hit = hitObject(px, py);
    if (hit) {
      if (state.selection.indexOf(hit.id) === -1) {
        if (e.shiftKey) state.selection.push(hit.id);
        else state.selection = [hit.id];
      } else if (e.shiftKey) {
        state.selection = state.selection.filter(id => id !== hit.id);
      }
      renderRight(); renderFloat();
      drag = { mode: 'move', startX: px, startY: py, snap: selSnap() };
    } else {
      if (!e.shiftKey) { state.selection = []; renderRight(); renderFloat(); }
      drag = { mode: 'marquee', x0: px, y0: py, x1: px, y1: py };
      state.marquee = { x0: px, y0: py, x1: px, y1: py };
    }
  }
  render();
});
function selSnap() {
  return state.selection.map(id => {
    const o = state.objects.find(x => x.id === id);
    if (!o) return null;
    const kids = o.type === 'group' ? o.children.map(cid => {
      const c = state.objects.find(x => x.id === cid);
      return c ? { id: cid, x: c.x, y: c.y, points: c.points ? c.points.map(q => [...q]) : null } : null;
    }).filter(Boolean) : [];
    return { id, x: o.x, y: o.y, points: o.points ? o.points.map(q => [...q]) : null, kids };
  }).filter(Boolean);
}
function applyMoveSnap(snapList, dx, dy) {
  snapList.forEach(sn => {
    const o = state.objects.find(x => x.id === sn.id);
    if (!o) return;
    o.x = sn.x + dx; o.y = sn.y + dy;
    if (sn.points && o.points) o.points = sn.points.map(q => [q[0] + dx, q[1] + dy]);
    (sn.kids || []).forEach(k => {
      const c = state.objects.find(x => x.id === k.id);
      if (!c) return;
      c.x = k.x + dx; c.y = k.y + dy;
      if (k.points && c.points) c.points = k.points.map(q => [q[0] + dx, q[1] + dy]);
    });
  });
}
cv.addEventListener('pointermove', e => {
  if (activePtrs.has(e.pointerId)) activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && activePtrs.size >= 2) {
    const pts = [...activePtrs.values()];
    const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    const cx = (pts[0].x + pts[1].x) / 2, cy = (pts[0].y + pts[1].y) / 2;
    const ratio = d / pinch.d0;
    const nz = clamp(pinch.z0 * ratio, 0.05, 4);
    const [pcx, pcy] = toCanvas(pinch.cx, pinch.cy);
    zoomAt(pcx, pcy, nz);
    state.panX = pinch.pan0.x + (cx - pinch.cx);
    state.panY = pinch.pan0.y + (cy - pinch.cy);
    render();
    return;
  }
  if (!drag) return;
  const [px, py] = toCanvas(e.clientX, e.clientY);
  if (drag.mode === 'brush' && brushStroke) {
    const last = brushStroke.points[brushStroke.points.length - 1];
    if (Math.hypot(px - last[0], py - last[1]) > 2 / state.zoom) {
      brushStroke.points.push([px, py]);
      const xs = brushStroke.points.map(q => q[0]), ys = brushStroke.points.map(q => q[1]);
      brushStroke.x = Math.min(...xs); brushStroke.y = Math.min(...ys);
      brushStroke.width = Math.max(1, Math.max(...xs) - brushStroke.x);
      brushStroke.height = Math.max(1, Math.max(...ys) - brushStroke.y);
      render();
    }
    return;
  }
  if (drag.mode === 'pan') {
    state.panX += e.clientX - drag.lastX;
    state.panY += e.clientY - drag.lastY;
    drag.lastX = e.clientX; drag.lastY = e.clientY;
  } else if (drag.mode === 'marquee') {
    drag.x1 = px; drag.y1 = py;
    state.marquee = { x0: drag.x0, y0: drag.y0, x1: px, y1: py };
  } else if (drag.mode === 'move') {
    let dx = px - drag.startX, dy = py - drag.startY;
    applyMoveSnap(drag.snap, dx, dy);
    // magnetic snap to canvas center/edges + other objects
    const sel = selObjects();
    if (sel.length && window.InamPro) {
      const b = unionBox(sel);
      const selIds = new Set(state.selection);
      const tx = [0, state.canvas.width / 2, state.canvas.width];
      const ty = [0, state.canvas.height / 2, state.canvas.height];
      state.objects.forEach(o => {
        if (selIds.has(o.id) || o.inGroup || !o.visible) return;
        tx.push(o.x, o.x + o.width / 2, o.x + o.width);
        ty.push(o.y, o.y + o.height / 2, o.y + o.height);
      });
      const adj = InamPro.snapAdjustment(b, tx, ty, 7 / state.zoom);
      if (adj.dx || adj.dy) { dx += adj.dx; dy += adj.dy; applyMoveSnap(drag.snap, dx, dy); }
      state.guides = [];
      if (adj.guideX !== null) state.guides.push({ axis: 'x', pos: adj.guideX });
      if (adj.guideY !== null) state.guides.push({ axis: 'y', pos: adj.guideY });
    }
  } else if (drag.mode === 'rotate') {
    const o = drag.obj;
    const cx = o.x + o.width / 2, cy = o.y + o.height / 2;
    let ang = Math.atan2(py - cy, px - cx) / DEG + 90;
    if (e.shiftKey) ang = Math.round(ang / 15) * 15;
    o.rotation = ang;
  } else if (drag.mode === 'resize') {
    resizeObject(drag, px, py, e.shiftKey);
  }
  render();
});
function endPtr(e) {
  activePtrs.delete(e.pointerId);
  if (activePtrs.size < 2) pinch = null;
  if (activePtrs.size === 0) {
    if (!drag) { cv.classList.remove('panning'); return; }
    if (drag.mode === 'marquee') {
      const m = state.marquee;
      const x0 = Math.min(m.x0, m.x1), y0 = Math.min(m.y0, m.y1);
      const x1 = Math.max(m.x0, m.x1), y1 = Math.max(m.y0, m.y1);
      if (Math.abs(x1 - x0) > 3 && Math.abs(y1 - y0) > 3) {
        state.selection = state.objects.filter(o => o.visible && !o.locked && !o.inGroup && o.type !== 'group'
          && o.x < x1 && o.x + o.width > x0 && o.y < y1 && o.y + o.height > y0).map(o => o.id);
        renderRight(); renderFloat();
      }
      state.marquee = null;
    }
    const wasBrush = drag.mode === 'brush';
    drag = null;
    state.guides = [];
    if (wasBrush && brushStroke) {
      if (brushStroke.points.length < 2) brushStroke.points.push([brushStroke.points[0][0] + .01, brushStroke.points[0][1] + .01]);
      state.selection = [brushStroke.id];
      brushStroke = null;
      renderRight(); renderFloat();
    }
    cv.classList.remove('panning');
    renderRight();
    pushHistory();
    render();
  }
}
cv.addEventListener('pointerup', endPtr);
cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('pointerleave', e => { if (activePtrs.has(e.pointerId) && drag && drag.mode === 'pan') endPtr(e); });
function resizeObject(d, px, py, keepRatio) {
  const o = d.obj, s = d.startBox;
  const rot = d.startRot * DEG;
  const dir = {
    x: ['e', 'ne', 'se'].includes(d.handle) ? 1 : ['w', 'nw', 'sw'].includes(d.handle) ? -1 : 0,
    y: ['s', 'se', 'sw'].includes(d.handle) ? 1 : ['n', 'nw', 'ne'].includes(d.handle) ? -1 : 0,
  };
  const anchorLocal = { x: dir.x > 0 ? 0 : dir.x < 0 ? s.w : s.w / 2,
                        y: dir.y > 0 ? 0 : dir.y < 0 ? s.h : s.h / 2 };
  const cx0 = s.x + s.w / 2, cy0 = s.y + s.h / 2;
  const [ax, ay] = rotatePt(anchorLocal.x, anchorLocal.y, cx0, cy0, d.startRot);
  const lx = px - ax, ly = py - ay;
  const cr = Math.cos(-rot), sr = Math.sin(-rot);
  const lxr = lx * cr - ly * sr, lys = lx * sr + ly * cr;
  let newW = dir.x === 0 ? s.w : Math.abs(lxr);
  let newH = dir.y === 0 ? s.h : Math.abs(lys);
  if (keepRatio && dir.x !== 0 && dir.y !== 0) {
    const ratio = s.w / s.h;
    if (newW / newH > ratio) newW = newH * ratio; else newH = newW / ratio;
  }
  newW = Math.max(5, newW); newH = Math.max(5, newH);
  const off = { x: dir.x < 0 ? -newW : 0, y: dir.y < 0 ? -newH : 0 };
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const wx = off.x * cos - off.y * sin, wy = off.x * sin + off.y * cos;
  o.x = ax + wx; o.y = ay + wy;
  o.width = newW; o.height = newH;
  if (o.type === 'text' && o.autoH) o.autoH = false;
  if (o.type === 'group') scaleGroupChildren(o, s);
}
function scaleGroupChildren(g, oldBox) {
  const sx = g.width / oldBox.w, sy = g.height / oldBox.h;
  g.children.forEach(cid => {
    const c = state.objects.find(x => x.id === cid);
    if (!c) return;
    c.x = g.x + (c.x - g.x) * sx;
    c.y = g.y + (c.y - g.y) * sy;
    c.width = Math.max(5, c.width * sx);
    c.height = Math.max(5, c.height * sy);
    if (c.type === 'text') c.fontSize = clamp(c.fontSize * Math.min(sx, sy), 6, 400);
  });
}
cv.addEventListener('wheel', e => {
  e.preventDefault();
  if (e.ctrlKey || e.metaKey) {
    const [px, py] = toCanvas(e.clientX, e.clientY);
    zoomAt(px, py, state.zoom * Math.exp(-e.deltaY * .01));
  } else {
    state.panX -= e.deltaX;
    state.panY -= e.deltaY;
    render();
  }
}, { passive: false });
function zoomAt(cx, cy, nz) {
  nz = clamp(nz, 0.05, 4);
  const k = nz / state.zoom;
  state.panX = cx - (cx - state.panX) * k;
  state.panY = cy - (cy - state.panY) * k;
  state.zoom = nz;
  render();
}

/* ---------- text editing ---------- */
let editing = null;
cv.addEventListener('dblclick', e => {
  const [px, py] = toCanvas(e.clientX, e.clientY);
  const hit = hitObject(px, py);
  if (hit && hit.type === 'text') startTextEdit(hit);
});
function startTextEdit(o) {
  if (editing) return;
  editing = o;
  const r = cv.getBoundingClientRect();
  const ta = document.createElement('textarea');
  ta.className = 'text-edit';
  ta.style.cssText = `position:fixed;z-index:250;border:2px solid #6d5ef0;border-radius:8px;
    background:transparent;outline:none;resize:none;overflow:hidden;padding:2px 6px;margin:0;
    font-family:${o.fontFamily};font-size:${o.fontSize * state.zoom}px;
    font-weight:${o.fontWeight};font-style:${o.fontStyle};color:${o.color};
    text-align:${o.align};line-height:${o.lineHeight};
    width:${Math.max(80, o.width * state.zoom)}px;`;
  ta.value = o.text;
  document.body.appendChild(ta);
  ta.style.height = (o.height * state.zoom || 44) + 'px';
  const cxs = r.left + (o.x + o.width / 2) * state.zoom + state.panX;
  const cys = r.top + (o.y + o.height / 2) * state.zoom + state.panY;
  ta.style.left = (cxs - ta.offsetWidth / 2) + 'px';
  ta.style.top = (cys - ta.offsetHeight / 2) + 'px';
  ta.style.transform = `rotate(${o.rotation || 0}deg)`;
  setTimeout(() => ta.focus(), 10);
  const orig = o.text;
  ta.addEventListener('input', () => {
    o.text = ta.value;
    if (o.autoH) recalcTextH(o);
    ta.style.height = 'auto';
    ta.style.height = (o.height * state.zoom) + 'px';
    render();
  });
  const commit = () => {
    if (editing !== o) return;
    editing = null;
    ta.remove();
    if (o.text !== orig) { pushHistory(); renderRight(); }
  };
  ta.addEventListener('blur', commit);
  ta.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { ta.value = orig; ta.blur(); }
    if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); ta.blur(); }
    ev.stopPropagation();
  });
  render();
}

/* =====================================================================
   KEYBOARD
   ===================================================================== */
window.addEventListener('keydown', e => {
  if (editing) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  const mod = e.ctrlKey || e.metaKey;
  if (e.code === 'Space') { state.spaceDown = true; cv.classList.add('space'); e.preventDefault(); return; }
  const k = e.key.toLowerCase();
  if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
  if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); redo(); return; }
  if (mod && k === 'c') { e.preventDefault(); copySel(); return; }
  if (mod && k === 'v') { e.preventDefault(); pasteSel(); return; }
  if (mod && k === 'd') { e.preventDefault(); duplicateSel(); return; }
  if (mod && k === 'a') { e.preventDefault(); selectAll(); return; }
  if (mod && k === 'g' && !e.shiftKey) { e.preventDefault(); groupSel(); return; }
  if (mod && k === 'g' && e.shiftKey) { e.preventDefault(); ungroupSel(); return; }
  if (mod && k === 's') { e.preventDefault(); doExport('png'); return; }
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSel(); return; }
  if (e.key === 'Escape') { state.selection = []; renderRight(); renderFloat(); render(); }
});
window.addEventListener('keyup', e => {
  if (e.code === 'Space') { state.spaceDown = false; cv.classList.remove('space'); }
});

/* =====================================================================
   HISTORY / STORAGE
   ===================================================================== */
function snap() { return JSON.stringify({ canvas: state.canvas, pages: state.pages, pageIdx: state.pageIdx }); }
function pushHistory() {
  const s = snap();
  if (history[hi] === s) return;
  history = history.slice(0, hi + 1);
  history.push(s);
  if (history.length > 60) history.shift();
  hi = history.length - 1;
  saveLocal();
}
function restore(str) {
  const d = JSON.parse(str);
  state.canvas = d.canvas;
  state.pages = d.pages;
  state.pageIdx = clamp(d.pageIdx || 0, 0, state.pages.length - 1);
  state.objects = state.pages[state.pageIdx].objects;
  state.selection = state.selection.filter(id => state.objects.some(o => o.id === id));
  renderLeft(); renderRight(); renderFloat(); render();
}
function undo() { if (hi > 0) { hi--; restore(history[hi]); toast('تم التراجع', 'undo'); } }
function redo() { if (hi < history.length - 1) { hi++; restore(history[hi]); toast('تم الإعادة', 'redo'); } }
function saveLocal() {
  try {
    localStorage.setItem(KEY_STORE, JSON.stringify({ canvas: state.canvas, pages: state.pages, pageIdx: state.pageIdx }));
    const el = $('#autosaveTag');
    if (el) el.textContent = '✓ حُفظ تلقائياً';
  } catch {}
}
function loadLocal() {
  try {
    const s = localStorage.getItem(KEY_STORE);
    if (s) {
      const d = JSON.parse(s);
      state.canvas = d.canvas;
      state.pages = d.pages;
      state.pageIdx = clamp(d.pageIdx || 0, 0, state.pages.length - 1);
      state.objects = state.pages[state.pageIdx].objects;
      return true;
    }
  } catch {}
  return false;
}

/* =====================================================================
   PAGES
   ===================================================================== */
function addPage() {
  const p = { id: uid(), name: 'صفحة ' + (state.pages.length + 1), objects: [] };
  state.pages.push(p);
  state.pageIdx = state.pages.length - 1;
  state.objects = p.objects;
  state.selection = [];
  renderLeft(); renderRight(); renderFloat(); zoomFit(); render(); pushHistory();
  toast('تم إضافة صفحة جديدة', 'plus');
}
function dupPage(id) {
  const i = state.pages.findIndex(p => p.id === id);
  if (i < 0) return;
  const src = state.pages[i];
  const idMap = {};
  const objs = src.objects.map(o => {
    const c = JSON.parse(JSON.stringify(o));
    c.id = uid(); idMap[o.id] = c.id;
    if (c.type === 'text' && c.autoH) recalcTextH(c);
    return c;
  });
  objs.forEach(c => {
    if (c.type === 'group') c.children = c.children.map(cid => idMap[cid] || cid);
    if (c.inGroup) c.inGroup = idMap[c.inGroup] || c.inGroup;
  });
  const p = { id: uid(), name: src.name + ' نسخة', objects: objs };
  state.pages.splice(i + 1, 0, p);
  state.pageIdx = i + 1;
  state.objects = p.objects;
  state.selection = [];
  renderLeft(); renderRight(); renderFloat(); zoomFit(); render(); pushHistory();
  toast('تم تكرار الصفحة', 'copy');
}
function delPage(id) {
  if (state.pages.length <= 1) { toast('يجب أن تبقى صفحة واحدة على الأقل', 'x'); return; }
  const i = state.pages.findIndex(p => p.id === id);
  if (i < 0) return;
  state.pages.splice(i, 1);
  if (state.pageIdx >= state.pages.length) state.pageIdx = state.pages.length - 1;
  state.objects = state.pages[state.pageIdx].objects;
  state.selection = [];
  renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
  toast('تم حذف الصفحة', 'trash');
}
function renamePage(id) {
  const p = state.pages.find(x => x.id === id);
  if (!p) return;
  const name = prompt('اسم الصفحة', p.name);
  if (name) { p.name = name.slice(0, 24); renderLeft(); pushHistory(); }
}
function switchPage(id) {
  const i = state.pages.findIndex(p => p.id === id);
  if (i < 0 || i === state.pageIdx) return;
  state.pageIdx = i;
  state.objects = state.pages[i].objects;
  state.selection = [];
  renderRight(); renderFloat(); zoomFit(); render(); pushHistory();
}

/* =====================================================================
   SELECTION OPERATIONS
   ===================================================================== */
function selObjects() { return state.selection.map(id => state.objects.find(o => o.id === id)).filter(Boolean); }
function deleteSel() {
  if (!state.selection.length) return;
  const ids = new Set(state.selection);
  selObjects().forEach(o => { if (o.type === 'group') o.children.forEach(c => ids.add(c)); });
  state.objects = state.objects.filter(o => !ids.has(o.id));
  state.objects.forEach(o => {
    if (o.type === 'group') o.children = o.children.filter(c => !ids.has(c));
  });
  state.selection = [];
  renderRight(); renderFloat(); render(); pushHistory();
}
function cloneRecursive(o, collect) {
  const c = JSON.parse(JSON.stringify(o));
  c.id = uid();
  delete c.inGroup;
  if (c.type === 'group') {
    const byId = {};
    state.objects.forEach(x => byId[x.id] = x);
    c.children = c.children.map(cid => {
      const src = byId[cid];
      if (src) {
        const cc = cloneRecursive(src, collect);
        cc.inGroup = c.id;
        if (collect) collect.push(cc);
        return cc.id;
      }
      return cid;
    });
  }
  return c;
}
function duplicateSel() {
  if (!state.selection.length) return;
  const extra = [];
  const clones = selObjects().map(o => {
    const c = cloneRecursive(o, extra);
    c.x += 24; c.y += 24;
    if (c.points) c.points = c.points.map(q => [q[0] + 24, q[1] + 24]);
    if (c.type === 'text' && c.autoH) recalcTextH(c);
    return c;
  });
  extra.forEach(c => { c.x += 24; c.y += 24; if (c.points) c.points = c.points.map(q => [q[0] + 24, q[1] + 24]); });
  state.objects.push(...extra, ...clones);
  state.selection = clones.map(c => c.id);
  renderRight(); renderFloat(); render(); pushHistory();
  toast('تم التكرار', 'copy');
}
function copySel() {
  const objs = selObjects().filter(o => o.type !== 'group');
  if (!objs.length) return;
  state.clipboard = JSON.parse(JSON.stringify(objs));
  state.clipboard.forEach(c => c.id = uid());
  toast('تم نسخ ' + objs.length + ' عنصر', 'copy');
}
function pasteSel() {
  if (!state.clipboard) return;
  const clones = state.clipboard.map(o => {
    const c = JSON.parse(JSON.stringify(o));
    c.id = uid(); c.x += 30; c.y += 30;
    if (c.type === 'text' && c.autoH) recalcTextH(c);
    return c;
  });
  state.objects.push(...clones);
  state.selection = clones.map(c => c.id);
  renderRight(); renderFloat(); render(); pushHistory();
  toast('تم اللصق', 'check');
}
function selectAll() {
  state.selection = state.objects.filter(o => !o.locked && o.visible && !o.inGroup).map(o => o.id);
  renderRight(); renderFloat(); render();
}
function groupSel() {
  const objs = selObjects().filter(o => o.type !== 'group');
  if (objs.length < 2) { toast('حدد عنصرين فأكثر للتجميع', 'group'); return; }
  const ids = objs.map(o => o.id);
  const x = Math.min(...objs.map(o => o.x)), y = Math.min(...objs.map(o => o.y));
  const w = Math.max(...objs.map(o => o.x + o.width)) - x;
  const h = Math.max(...objs.map(o => o.y + o.height)) - y;
  const g = { id: uid(), type: 'group', name: 'مجموعة', children: ids, x, y, width: w, height: h,
    rotation: 0, opacity: 1, locked: false, visible: true };
  objs.forEach(o => { o.inGroup = g.id; });
  state.objects.push(g);
  state.selection = [g.id];
  renderRight(); renderFloat(); render(); pushHistory();
  toast('تم التجميع', 'group');
}
function ungroupSel() {
  const groups = selObjects().filter(o => o.type === 'group');
  if (!groups.length) { toast('لا توجد مجموعات محددة', 'ungroup'); return; }
  groups.forEach(g => {
    g.children.forEach(cid => {
      const c = state.objects.find(o => o.id === cid);
      if (c) delete c.inGroup;
    });
    state.objects = state.objects.filter(o => o.id !== g.id);
  });
  state.selection = groups.flatMap(g => g.children);
  renderRight(); renderFloat(); render(); pushHistory();
  toast('تم فك التجميع', 'ungroup');
}
function alignSel(dir) {
  const objs = selObjects().filter(o => o.type !== 'group');
  if (objs.length < 2) return;
  const b = unionBox(objs);
  objs.forEach(o => {
    const ob = objBBox(o);
    if (dir === 'left') o.x = b.x;
    else if (dir === 'hcenter') o.x = b.x + (b.w - ob.w) / 2;
    else if (dir === 'right') o.x = b.x + b.w - ob.w;
    else if (dir === 'top') o.y = b.y;
    else if (dir === 'vcenter') o.y = b.y + (b.h - ob.h) / 2;
    else if (dir === 'bottom') o.y = b.y + b.h - ob.h;
  });
  render(); pushHistory();
}
function distribute(axis) {
  const objs = selObjects().filter(o => o.type !== 'group').sort((a, b) => a.x - b.x);
  if (objs.length < 3) return;
  if (axis === 'h') {
    const first = objs[0], last = objs[objs.length - 1];
    const total = (last.x + last.width) - first.x;
    const used = objs.reduce((s, o) => s + o.width, 0);
    const gap = (total - used) / (objs.length - 1);
    let cur = first.x;
    objs.forEach(o => { o.x = cur; cur += o.width + gap; });
  } else {
    const first = objs[0], last = objs[objs.length - 1];
    const total = (last.y + last.height) - first.y;
    const used = objs.reduce((s, o) => s + o.height, 0);
    const gap = (total - used) / (objs.length - 1);
    let cur = first.y;
    objs.forEach(o => { o.y = cur; cur += o.height + gap; });
  }
  render(); pushHistory();
}
function unionBox(objs) {
  let x = Infinity, y = Infinity, r = -Infinity, b = -Infinity;
  objs.forEach(o => {
    const ob = objBBox(o);
    x = Math.min(x, ob.x); y = Math.min(y, ob.y);
    r = Math.max(r, ob.x + ob.w); b = Math.max(b, ob.y + ob.h);
  });
  return { x, y, w: r - x, h: b - y };
}

/* =====================================================================
   EXPORT
   ===================================================================== */
function renderToCanvas(objects, scale, opts) {
  const W = state.canvas.width, H = state.canvas.height;
  const out = document.createElement('canvas');
  out.width = Math.round(W * scale); out.height = Math.round(H * scale);
  const c = out.getContext('2d');
  c.scale(scale, scale);
  const bg = (opts && opts.transparent) ? { ...state.canvas, transparent: true } : state.canvas;
  renderScene(c, objects, W, H, bg);
  return out;
}
function exportOpts() {
  return {
    scale: parseFloat($('#exportScale')?.value) || 1,
    transparent: !!$('#exportTransparent')?.checked,
    dpi: parseInt($('#exportDpi')?.value) || 300,
    bleed: !!$('#exportBleed')?.checked,
    quality: parseFloat($('#exportQuality')?.value) || .92,
  };
}
function downloadBlob(blob, name) {
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function downloadCanvas(out, name, mime) {
  out.toBlob(blob => downloadBlob(blob, name), mime, exportOpts().quality);
}
async function doExportPdf() {
  try {
    const o = exportOpts();
    toast('جارٍ تجهيز PDF للطباعة…', 'file');
    const pages = [];
    for (const pg of state.pages) {
      const out = renderToCanvas(pg.objects, o.scale);
      const blob = await new Promise(res => out.toBlob(res, 'image/jpeg', o.quality));
      if (!blob) throw new Error('jpeg');
      pages.push({
        jpeg: new Uint8Array(await blob.arrayBuffer()),
        imgW: out.width, imgH: out.height,
        wPx: state.canvas.width * o.scale, hPx: state.canvas.height * o.scale,
      });
    }
    // page size in points must reflect design px at chosen DPI:
    // render scale multiplies px, so effective dpi = dpi * scale keeps trim size true
    const pdf = InamPro.buildPdf(pages, { dpi: o.dpi * o.scale, bleedMm: o.bleed ? 3 : 0, cropMarks: o.bleed });
    downloadBlob(new Blob([pdf], { type: 'application/pdf' }), `Inam-Design-${Date.now()}.pdf`);
    toast('تم تصدير PDF (' + pages.length + ' صفحة' + (o.bleed ? ' + هوامش قص 3مم' : '') + ')', 'check');
  } catch (e) {
    toast('تعذّر تصدير PDF: صور خارجية تمنع الوصول — احذفها ثم حاول مجدداً', 'x');
  }
}
function doExport(format, onlySel) {
  try {
    const scale = parseFloat($('#exportScale').value) || 1;
    const W = state.canvas.width, H = state.canvas.height;
    const out = document.createElement('canvas');
    out.width = Math.round(W * scale); out.height = Math.round(H * scale);
    const c = out.getContext('2d');
    c.scale(scale, scale);
    const bgOpts = (format === 'png' && exportOpts().transparent) ? { ...state.canvas, transparent: true } : state.canvas;
    if (onlySel && state.selection.length) {
      const objs = selObjects().filter(o => o.type !== 'group');
      const b = unionBox(objs);
      renderScene(c, state.objects, W, H, bgOpts);
      c.save();
      c.beginPath();
      c.rect(b.x, b.y, b.w, b.h);
      c.clip();
      c.clearRect(b.x, b.y, b.w, b.h);
      objs.forEach(o => drawObject(c, o));
      c.restore();
      const crop = document.createElement('canvas');
      crop.width = Math.ceil(b.w * scale); crop.height = Math.ceil(b.h * scale);
      crop.getContext('2d').drawImage(out, b.x * scale, b.y * scale, b.w * scale, b.h * scale, 0, 0, crop.width, crop.height);
      out.width = crop.width; out.height = crop.height;
      const ctx2 = out.getContext('2d');
      ctx2.clearRect(0, 0, crop.width, crop.height);
      ctx2.drawImage(crop, 0, 0);
    } else {
      renderScene(c, state.objects, W, H, bgOpts);
    }
    downloadCanvas(out, `Inam-Design-${Date.now()}.${format === 'jpeg' ? 'jpg' : 'png'}`, format === 'jpeg' ? 'image/jpeg' : 'image/png');
    toast(format === 'png' && exportOpts().transparent ? 'تم التصدير بخلفية شفافة' : 'تم التصدير بنجاح', 'download');
  } catch (e) {
    toast('تعذّر التصدير: صور خارجية تمنع الوصول — احذفها ثم حاول مجدداً', 'x');
  }
}
function doExportAll() {
  const scale = parseFloat($('#exportScale').value) || 1;
  if (state.pages.length < 2) { doExport('png'); return; }
  toast('جارٍ تصدير ' + state.pages.length + ' صفحات...', 'download');
  state.pages.forEach((p, i) => {
    setTimeout(() => {
      try {
        const out = renderToCanvas(p.objects, scale);
        downloadCanvas(out, `Inam-Design-صفحة-${i + 1}-${Date.now()}.png`, 'image/png');
        if (i === state.pages.length - 1) toast('تم تصدير كل الصفحات', 'check');
      } catch { toast('تعذّر تصدير صفحة — صور خارجية', 'x'); }
    }, i * 500);
  });
}
async function copyImage() {
  try {
    const scale = parseFloat($('#exportScale').value) || 1;
    const out = renderToCanvas(state.objects, scale);
    out.toBlob(async blob => {
      if (!blob || !window.ClipboardItem) return;
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      toast('تم نسخ الصورة', 'check');
    }, 'image/png');
  } catch { toast('لم يتمكن المتصفح من النسخ — استخدم التصدير', 'x'); }
}

/* =====================================================================
   TEMPLATES (expanded library)
   ===================================================================== */
function T(id, name, w, h, bg, objs) { return { id, name, w, h, bg, objs }; }
const NO_SHADOW = { enabled: false, color: '#000', x: 0, y: 0, blur: 0, opacity: 0 };
const TEMPLATES = [
  T('poster', 'ملصق ترويجي', 800, 1100,
    { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: '#667eea', pos: 0 }, { color: '#764ba2', pos: 1 }] } }, [
      { type: 'shape', shape: 'ellipse', x: 420, y: 560, width: 460, height: 460, rotation: 0, opacity: .18,
        fill: { type: 'solid', color: '#ffffff' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'star', x: 520, y: 700, width: 160, height: 160, rotation: 15, opacity: .9,
        fill: { type: 'solid', color: '#ffd43b' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'عرض\nخاص', x: 90, y: 210, width: 620, fontFamily: 'Noto Naskh Arabic', fontSize: 110, fontWeight: 800,
        fontStyle: 'normal', color: '#ffffff', align: 'right', lineHeight: 1.1, letterSpacing: 2,
        shadow: { enabled: true, color: '#000000', x: 0, y: 6, blur: 24, opacity: .25 } },
      { type: 'text', text: 'خصم حتى 50%  •  تصاميم احترافية', x: 90, y: 560, width: 560, fontFamily: 'Noto Naskh Arabic', fontSize: 34, fontWeight: 700,
        fontStyle: 'normal', color: '#ffffff', align: 'right', lineHeight: 1.4, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 90, y: 650, width: 300, height: 86, rotation: 0,
        fill: { type: 'solid', color: '#ffd43b' }, stroke: { enabled: false }, radius: 43, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'اشترك الآن', x: 90, y: 672, width: 300, fontFamily: 'Noto Naskh Arabic', fontSize: 34, fontWeight: 800,
        fontStyle: 'normal', color: '#4a2f00', align: 'center', lineHeight: 1.2, shadow: { ...NO_SHADOW } },
    ]),
  T('instagram', 'منشور إنستغرام', 1080, 1080,
    { type: 'solid', bg: '#fdf6f0' }, [
      { type: 'shape', shape: 'ellipse', x: 590, y: 420, width: 520, height: 520, rotation: 0,
        fill: { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: '#ff9a9e', pos: 0 }, { color: '#fad0c4', pos: 1 }] } },
        stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 120, y: 140, width: 260, height: 260, rotation: -8,
        fill: { type: 'gradient', gradient: { type: 'linear', angle: 45, stops: [{ color: '#a18cd1', pos: 0 }, { color: '#fbc2eb', pos: 1 }] } },
        stroke: { enabled: false }, radius: 40, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'heart', x: 840, y: 150, width: 190, height: 180, rotation: 8,
        fill: { type: 'solid', color: '#ff6b6b' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'تصميمك\nيبدع', x: 100, y: 640, width: 880, fontFamily: 'Noto Naskh Arabic', fontSize: 100, fontWeight: 800,
        fontStyle: 'normal', color: '#2d1b4e', align: 'center', lineHeight: 1.15, letterSpacing: 3, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'باستخدام Inam Designer  •  ألوان ممتعة وتوازن مثالي', x: 100, y: 830, width: 880, fontFamily: 'Noto Naskh Arabic', fontSize: 30, fontWeight: 400,
        fontStyle: 'normal', color: '#8a7a9a', align: 'center', lineHeight: 1.4, shadow: { ...NO_SHADOW } },
    ]),
  T('slide', 'شريحة عرض', 1280, 720,
    { type: 'gradient', gradient: { type: 'linear', angle: 0, stops: [{ color: '#0f172a', pos: 0 }, { color: '#1e3a8a', pos: 1 }] } }, [
      { type: 'shape', shape: 'rrect', x: 980, y: 130, width: 230, height: 460, rotation: 8,
        fill: { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: '#22d3ee', pos: 0 }, { color: '#3b82f6', pos: 1 }] } },
        stroke: { enabled: false }, radius: 30, star: 5, shadow: { enabled: true, color: '#000000', x: 12, y: 12, blur: 40, opacity: .35 } },
      { type: 'shape', shape: 'star', x: 240, y: 120, width: 90, height: 90, rotation: 0,
        fill: { type: 'solid', color: '#fbbf24' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'نموذج شرائح احترافي', x: 90, y: 240, width: 800, fontFamily: 'Noto Naskh Arabic', fontSize: 64, fontWeight: 800,
        fontStyle: 'normal', color: '#ffffff', align: 'right', lineHeight: 1.3, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'عرض أفكارك بوضوح مع ألوان متناغمة وهياكل مرتبة تترك أثراً.', x: 90, y: 380, width: 760, fontFamily: 'Noto Naskh Arabic', fontSize: 30, fontWeight: 400,
        fontStyle: 'normal', color: '#cbd5e1', align: 'right', lineHeight: 1.6, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 90, y: 520, width: 220, height: 64, rotation: 0,
        fill: { type: 'solid', color: '#22d3ee' }, stroke: { enabled: false }, radius: 32, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'ابدأ الآن', x: 90, y: 538, width: 220, fontFamily: 'Noto Naskh Arabic', fontSize: 28, fontWeight: 800,
        fontStyle: 'normal', color: '#083344', align: 'center', lineHeight: 1.2, shadow: { ...NO_SHADOW } },
    ]),
  T('banner', 'بانر اجتماعي', 1200, 630,
    { type: 'solid', bg: '#fff4e6' }, [
      { type: 'shape', shape: 'ellipse', x: 860, y: -140, width: 480, height: 480, rotation: 0, opacity: .9,
        fill: { type: 'solid', color: '#ff9f1c' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'ellipse', x: 1010, y: 330, width: 320, height: 320, rotation: 0, opacity: .9,
        fill: { type: 'solid', color: '#ffb703' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'تخفيضات نهاية الموسم', x: 80, y: 190, width: 760, fontFamily: 'Noto Naskh Arabic', fontSize: 76, fontWeight: 800,
        fontStyle: 'normal', color: '#1f2937', align: 'right', lineHeight: 1.2, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'توصيل مجاني  •  دفع عند الاستلام  •  ضمان استرداد الأموال', x: 80, y: 330, width: 780, fontFamily: 'Noto Naskh Arabic', fontSize: 30, fontWeight: 400,
        fontStyle: 'normal', color: '#6b7280', align: 'right', lineHeight: 1.5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 80, y: 440, width: 260, height: 90, rotation: 0,
        fill: { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: '#ef4444', pos: 0 }, { color: '#f97316', pos: 1 }] } },
        stroke: { enabled: false }, radius: 45, star: 5, shadow: { enabled: true, color: '#000000', x: 0, y: 10, blur: 24, opacity: .25 } },
      { type: 'text', text: 'تسوق الآن ▶', x: 80, y: 468, width: 260, fontFamily: 'Noto Naskh Arabic', fontSize: 34, fontWeight: 800,
        fontStyle: 'normal', color: '#ffffff', align: 'center', lineHeight: 1.2, shadow: { ...NO_SHADOW } },
    ]),
  T('story', 'قصة إنستغرام', 1080, 1920,
    { type: 'gradient', gradient: { type: 'linear', angle: 160, stops: [{ color: '#f093fb', pos: 0 }, { color: '#f5576c', pos: 1 }] } }, [
      { type: 'shape', shape: 'ellipse', x: 240, y: 300, width: 600, height: 600, rotation: 0, opacity: .25,
        fill: { type: 'solid', color: '#ffffff' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'star', x: 760, y: 1100, width: 220, height: 220, rotation: -12, opacity: .9,
        fill: { type: 'solid', color: '#ffd43b' }, stroke: { enabled: false }, radius: 0, star: 6, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'إبداع\nبكل بساطة', x: 110, y: 780, width: 860, fontFamily: 'Noto Naskh Arabic', fontSize: 130, fontWeight: 800,
        fontStyle: 'normal', color: '#ffffff', align: 'center', lineHeight: 1.15, letterSpacing: 4,
        shadow: { enabled: true, color: '#000000', x: 0, y: 8, blur: 30, opacity: .2 } },
      { type: 'shape', shape: 'rrect', x: 340, y: 1400, width: 400, height: 100, rotation: 0,
        fill: { type: 'solid', color: '#ffffff' }, stroke: { enabled: false }, radius: 50, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'ابدأ تصميمك اليوم', x: 340, y: 1428, width: 400, fontFamily: 'Noto Naskh Arabic', fontSize: 40, fontWeight: 800,
        fontStyle: 'normal', color: '#f5576c', align: 'center', lineHeight: 1.2, shadow: { ...NO_SHADOW } },
    ]),
  T('logo', 'تصاميم شعار', 1080, 1080,
    { type: 'solid', bg: '#ffffff' }, [
      { type: 'shape', shape: 'ellipse', x: 390, y: 250, width: 300, height: 300, rotation: 0,
        fill: { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: '#6d5ef0', pos: 0 }, { color: '#9d5cff', pos: 1 }] } },
        stroke: { enabled: false }, radius: 0, star: 5, shadow: { enabled: true, color: '#6d5ef0', x: 0, y: 14, blur: 40, opacity: .25 } },
      { type: 'shape', shape: 'star', x: 470, y: 330, width: 140, height: 140, rotation: 0,
        fill: { type: 'solid', color: '#ffffff' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'Inam', x: 340, y: 640, width: 400, fontFamily: 'Noto Naskh Arabic', fontSize: 110, fontWeight: 800,
        fontStyle: 'normal', color: '#16181f', align: 'center', lineHeight: 1.1, letterSpacing: 2, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'DESIGN STUDIO', x: 340, y: 780, width: 400, fontFamily: 'Noto Naskh Arabic', fontSize: 30, fontWeight: 400,
        fontStyle: 'normal', color: '#9d5cff', align: 'center', lineHeight: 1.3, letterSpacing: 8, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 440, y: 860, width: 200, height: 6, rotation: 0,
        fill: { type: 'solid', color: '#e5e3ff' }, stroke: { enabled: false }, radius: 3, star: 5, shadow: { ...NO_SHADOW } },
    ]),
  T('invitation', 'دعوة احتفال', 800, 1100,
    { type: 'gradient', gradient: { type: 'linear', angle: 160, stops: [{ color: '#fcd5ce', pos: 0 }, { color: '#f8edeb', pos: 1 }] } }, [
      { type: 'shape', shape: 'star', x: 600, y: 110, width: 120, height: 120, rotation: 0,
        fill: { type: 'solid', color: '#e07a5f' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'heart', x: 80, y: 130, width: 110, height: 100, rotation: -10,
        fill: { type: 'solid', color: '#e07a5f' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'ندوة\nاحتفالية', x: 100, y: 330, width: 600, fontFamily: 'Amiri', fontSize: 96, fontWeight: 700,
        fontStyle: 'normal', color: '#7d5a50', align: 'center', lineHeight: 1.25, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 330, y: 560, width: 140, height: 4, rotation: 0,
        fill: { type: 'solid', color: '#e07a5f' }, stroke: { enabled: false }, radius: 2, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'بكل الفخر والتقدير\nنتشرف بحضوركم', x: 100, y: 620, width: 600, fontFamily: 'Amiri', fontSize: 36, fontWeight: 400,
        fontStyle: 'normal', color: '#8a6a5e', align: 'center', lineHeight: 1.9, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'التاريخ: ٢٠٢٦  •  المكان: قاعة الإبداع', x: 100, y: 820, width: 600, fontFamily: 'Cairo', fontSize: 30, fontWeight: 700,
        fontStyle: 'normal', color: '#7d5a50', align: 'center', lineHeight: 1.5, shadow: { ...NO_SHADOW } },
    ]),
  T('thankyou', 'بطاقة شكر', 800, 1100,
    { type: 'solid', bg: '#f7f4ef' }, [
      { type: 'shape', shape: 'ellipse', x: 300, y: 180, width: 200, height: 200, rotation: 0, opacity: .9,
        fill: { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: '#6d5ef0', pos: 0 }, { color: '#9d5cff', pos: 1 }] } },
        stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'star', x: 370, y: 240, width: 60, height: 60, rotation: 0,
        fill: { type: 'solid', color: '#ffffff' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'شكراً لك', x: 100, y: 480, width: 600, fontFamily: 'Amiri', fontSize: 110, fontWeight: 700,
        fontStyle: 'normal', color: '#3a3240', align: 'center', lineHeight: 1.2, letterSpacing: 2, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'مهما كانت الكلمات، فإن تقديرك يستحق كل الشكر والوفاء.', x: 140, y: 660, width: 520, fontFamily: 'Cairo', fontSize: 32, fontWeight: 400,
        fontStyle: 'normal', color: '#7a7184', align: 'center', lineHeight: 1.7, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 300, y: 830, width: 200, height: 64, rotation: 0,
        fill: { type: 'solid', color: '#6d5ef0' }, stroke: { enabled: false }, radius: 32, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'مع فائق التقدير', x: 300, y: 849, width: 200, fontFamily: 'Cairo', fontSize: 24, fontWeight: 700,
        fontStyle: 'normal', color: '#ffffff', align: 'center', lineHeight: 1.2, shadow: { ...NO_SHADOW } },
    ]),
  T('sale', 'عرض تجاري', 1080, 1350,
    { type: 'gradient', gradient: { type: 'linear', angle: 160, stops: [{ color: '#141e30', pos: 0 }, { color: '#243b55', pos: 1 }] } }, [
      { type: 'shape', shape: 'ellipse', x: 760, y: 720, width: 480, height: 480, rotation: 0, opacity: .14,
        fill: { type: 'solid', color: '#ffffff' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'star', x: 120, y: 150, width: 130, height: 130, rotation: 10,
        fill: { type: 'solid', color: '#ffd43b' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'عرض\nتجاري\nخاص', x: 120, y: 300, width: 840, fontFamily: 'Reem Kufi', fontSize: 130, fontWeight: 600,
        fontStyle: 'normal', color: '#ffffff', align: 'center', lineHeight: 1.15, shadow: { enabled: true, color: '#000', x: 0, y: 8, blur: 28, opacity: .3 } },
      { type: 'text', text: 'منتجات مختارة بعناية • أسعار استثنائية • توصيل سريع', x: 120, y: 780, width: 840, fontFamily: 'Cairo', fontSize: 34, fontWeight: 400,
        fontStyle: 'normal', color: '#cbd5e1', align: 'center', lineHeight: 1.6, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 340, y: 930, width: 400, height: 100, rotation: 0,
        fill: { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: '#ffd43b', pos: 0 }, { color: '#f97316', pos: 1 }] } },
        stroke: { enabled: false }, radius: 50, star: 5, shadow: { enabled: true, color: '#000', x: 0, y: 12, blur: 30, opacity: .3 } },
      { type: 'text', text: 'تسوّق الآن', x: 340, y: 959, width: 400, fontFamily: 'Reem Kufi', fontSize: 38, fontWeight: 600,
        fontStyle: 'normal', color: '#4a2f00', align: 'center', lineHeight: 1.2, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'العرض لفترة محدودة', x: 120, y: 1120, width: 840, fontFamily: 'Cairo', fontSize: 28, fontWeight: 700,
        fontStyle: 'normal', color: '#9d5cff', align: 'center', lineHeight: 1.5, shadow: { ...NO_SHADOW } },
    ]),
  T('pitch', 'عرض تقديمي 2', 1280, 720,
    { type: 'solid', bg: '#ffffff' }, [
      { type: 'shape', shape: 'ellipse', x: 880, y: -180, width: 520, height: 520, rotation: 0, opacity: .9,
        fill: { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: '#a18cd1', pos: 0 }, { color: '#fbc2eb', pos: 1 }] } },
        stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 1010, y: 330, width: 280, height: 280, rotation: 8,
        fill: { type: 'gradient', gradient: { type: 'linear', angle: 45, stops: [{ color: '#6d5ef0', pos: 0 }, { color: '#9d5cff', pos: 1 }] } },
        stroke: { enabled: false }, radius: 40, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'الخطة القادمة', x: 90, y: 210, width: 800, fontFamily: 'Cairo', fontSize: 72, fontWeight: 800,
        fontStyle: 'normal', color: '#16181f', align: 'right', lineHeight: 1.25, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'من الأفكار إلى الإنجاز: 三步 خطوة pragmatic نحو تحقيق الأهداف.', x: 90, y: 340, width: 760, fontFamily: 'Cairo', fontSize: 30, fontWeight: 400,
        fontStyle: 'normal', color: '#6b7280', align: 'right', lineHeight: 1.6, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 90, y: 480, width: 180, height: 60, rotation: 0,
        fill: { type: 'solid', color: '#16181f' }, stroke: { enabled: false }, radius: 30, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'اطلب العرض', x: 90, y: 499, width: 180, fontFamily: 'Cairo', fontSize: 24, fontWeight: 700,
        fontStyle: 'normal', color: '#ffffff', align: 'center', lineHeight: 1.2, shadow: { ...NO_SHADOW } },
    ]),
  T('adbanner', 'بانر إعلاني', 1200, 630,
    { type: 'gradient', gradient: { type: 'linear', angle: 0, stops: [{ color: '#ff5f6d', pos: 0 }, { color: '#ffc371', pos: 1 }] } }, [
      { type: 'shape', shape: 'ellipse', x: -120, y: 300, width: 380, height: 380, rotation: 0, opacity: .25,
        fill: { type: 'solid', color: '#ffffff' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'star', x: 980, y: 150, width: 120, height: 120, rotation: -10,
        fill: { type: 'solid', color: '#ffffff' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'اطلب الآن واحصل على الخصم', x: 80, y: 180, width: 900, fontFamily: 'Reem Kufi', fontSize: 66, fontWeight: 600,
        fontStyle: 'normal', color: '#ffffff', align: 'right', lineHeight: 1.25, shadow: { enabled: true, color: '#000', x: 0, y: 6, blur: 22, opacity: .25 } },
      { type: 'text', text: 'خدمة سريعة • جودة مضمونة • دعم متواصل', x: 80, y: 330, width: 900, fontFamily: 'Cairo', fontSize: 30, fontWeight: 400,
        fontStyle: 'normal', color: 'rgba(255,255,255,.95)', align: 'right', lineHeight: 1.5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 80, y: 420, width: 280, height: 90, rotation: 0,
        fill: { type: 'solid', color: '#16181f' }, stroke: { enabled: false }, radius: 45, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'ابدأ فوراً ▶', x: 80, y: 449, width: 280, fontFamily: 'Reem Kufi', fontSize: 32, fontWeight: 600,
        fontStyle: 'normal', color: '#ffffff', align: 'center', lineHeight: 1.2, shadow: { ...NO_SHADOW } },
    ]),
  T('story2', 'قصة ترويجية', 1080, 1920,
    { type: 'gradient', gradient: { type: 'linear', angle: 170, stops: [{ color: '#1a2980', pos: 0 }, { color: '#26d0ce', pos: 1 }] } }, [
      { type: 'shape', shape: 'ellipse', x: 700, y: 1300, width: 560, height: 560, rotation: 0, opacity: .2,
        fill: { type: 'solid', color: '#ffffff' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'star', x: 180, y: 300, width: 170, height: 170, rotation: 15,
        fill: { type: 'solid', color: '#ffd43b' }, stroke: { enabled: false }, radius: 0, star: 6, shadow: { ...NO_SHADOW } },
      { type: 'text', text: ' الجديد\nوصل أخيراً', x: 110, y: 560, width: 860, fontFamily: 'Reem Kufi', fontSize: 120, fontWeight: 600,
        fontStyle: 'normal', color: '#ffffff', align: 'center', lineHeight: 1.2, letterSpacing: 3,
        shadow: { enabled: true, color: '#000', x: 0, y: 10, blur: 34, opacity: .3 } },
      { type: 'shape', shape: 'rrect', x: 340, y: 900, width: 400, height: 96, rotation: 0,
        fill: { type: 'solid', color: '#ffffff' }, stroke: { enabled: false }, radius: 48, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'اطلع على التفاصيل', x: 340, y: 928, width: 400, fontFamily: 'Reem Kufi', fontSize: 34, fontWeight: 600,
        fontStyle: 'normal', color: '#1a2980', align: 'center', lineHeight: 1.2, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'Inam Designer • تصميمك يبدأ من هنا', x: 110, y: 1120, width: 860, fontFamily: 'Cairo', fontSize: 32, fontWeight: 400,
        fontStyle: 'normal', color: 'rgba(255,255,255,.92)', align: 'center', lineHeight: 1.6, shadow: { ...NO_SHADOW } },
    ]),
  T('bookcover', 'غلاف كتاب احترافي', 1080, 1620,
    { type: 'gradient', gradient: { type: 'linear', angle: 160, stops: [{ color: '#2b1055', pos: 0 }, { color: '#7597de', pos: 1 }] } }, [
      { type: 'shape', shape: 'rrect', x: 110, y: 180, width: 140, height: 140, rotation: -12,
        fill: { type: 'solid', color: '#d4af37' }, stroke: { enabled: false }, radius: 20, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'crown', x: 380, y: 360, width: 320, height: 200, rotation: 0,
        fill: { type: 'solid', color: '#d4af37' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'star', x: 250, y: 640, width: 90, height: 90, rotation: 0,
        fill: { type: 'solid', color: '#ffd43b' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'star', x: 740, y: 640, width: 90, height: 90, rotation: 15,
        fill: { type: 'solid', color: '#ffd43b' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'رحلة\nالإبداع', x: 110, y: 820, width: 860, fontFamily: 'Reem Kufi', fontSize: 150, fontWeight: 700,
        fontStyle: 'normal', color: '#ffffff', align: 'center', lineHeight: 1.15, letterSpacing: 4,
        shadow: { enabled: true, color: '#000', x: 0, y: 8, blur: 30, opacity: .3 } },
      { type: 'shape', shape: 'line', x: 360, y: 1080, width: 360, height: 4, rotation: 0,
        fill: { type: 'none' }, stroke: { enabled: true, color: '#d4af37', width: 4 }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'كاتب مميز  •  إصدار خاص', x: 110, y: 1130, width: 860, fontFamily: 'Cairo', fontSize: 40, fontWeight: 400,
        fontStyle: 'normal', color: 'rgba(255,255,255,.9)', align: 'center', lineHeight: 1.5, shadow: { ...NO_SHADOW } },
    ]),
  T('cardbiz', 'بطاقة أعمال فاخرة', 1050, 600,
    { type: 'solid', bg: '#1b1238' }, [
      { type: 'shape', shape: 'rrect', x: 60, y: 60, width: 930, height: 480, rotation: 0,
        fill: { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: '#241a4d', pos: 0 }, { color: '#3a2a6b', pos: 1 }] } },
        stroke: { enabled: true, color: '#d4af37', width: 2 }, radius: 36, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'diamond', x: 880, y: 90, width: 80, height: 80, rotation: 45,
        fill: { type: 'solid', color: '#d4af37' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'اسمك\nالمهني', x: 130, y: 150, width: 520, fontFamily: 'Reem Kufi', fontSize: 64, fontWeight: 800,
        fontStyle: 'normal', color: '#ffffff', align: 'right', lineHeight: 1.2, letterSpacing: 2, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'المسمى الوظيفي', x: 130, y: 320, width: 520, fontFamily: 'Cairo', fontSize: 32, fontWeight: 500,
        fontStyle: 'normal', color: '#d4af37', align: 'right', lineHeight: 1.4, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'line', x: 130, y: 390, width: 200, height: 3, rotation: 0,
        fill: { type: 'none' }, stroke: { enabled: true, color: '#d4af37', width: 3 }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'هاتف  •  بريد  •  موقع', x: 130, y: 430, width: 520, fontFamily: 'Cairo', fontSize: 26, fontWeight: 400,
        fontStyle: 'normal', color: 'rgba(255,255,255,.8)', align: 'right', lineHeight: 1.5, shadow: { ...NO_SHADOW } },
    ]),
  T('bannerpro', 'بانر إعلاني فاخر', 1200, 630,
    { type: 'gradient', gradient: { type: 'linear', angle: 90, stops: [{ color: '#d4af37', pos: 0 }, { color: '#b8860b', pos: 1 }] } }, [
      { type: 'shape', shape: 'rrect', x: 0, y: 0, width: 1200, height: 630, rotation: 0,
        fill: { type: 'solid', color: '#1b1238' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'star', x: 940, y: 130, width: 140, height: 140, rotation: 12,
        fill: { type: 'solid', color: '#d4af37' }, stroke: { enabled: false }, radius: 0, star: 6, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'heart', x: 1020, y: 380, width: 110, height: 100, rotation: -10,
        fill: { type: 'solid', color: '#f0cf5a' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 80, y: 180, width: 460, height: 90, rotation: -3,
        fill: { type: 'solid', color: '#ffffff' }, stroke: { enabled: false }, radius: 45, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'عرض استثنائي\nلا يعوّض', x: 80, y: 130, width: 620, fontFamily: 'Reem Kufi', fontSize: 92, fontWeight: 800,
        fontStyle: 'normal', color: '#ffffff', align: 'right', lineHeight: 1.1, letterSpacing: 2,
        shadow: { enabled: true, color: '#000', x: 0, y: 6, blur: 20, opacity: .3 } },
      { type: 'text', text: 'سارع بالحصول على منتجاتنا المميزة الآن', x: 80, y: 350, width: 700, fontFamily: 'Cairo', fontSize: 34, fontWeight: 400,
        fontStyle: 'normal', color: '#d4af37', align: 'right', lineHeight: 1.5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 80, y: 470, width: 300, height: 80, rotation: 0,
        fill: { type: 'gradient', gradient: { type: 'linear', angle: 45, stops: [{ color: '#fff', pos: 0 }, { color: '#f0cf5a', pos: 1 }] } },
        stroke: { enabled: false }, radius: 40, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'تسوّق الآن', x: 80, y: 495, width: 300, fontFamily: 'Reem Kufi', fontSize: 34, fontWeight: 700,
        fontStyle: 'normal', color: '#1b1238', align: 'center', lineHeight: 1.2, shadow: { ...NO_SHADOW } },
    ]),
  T('coupon', 'قسيمة ترويجية', 1080, 1080,
    { type: 'solid', bg: '#fdf6f0' }, [
      { type: 'shape', shape: 'rrect', x: 90, y: 130, width: 900, height: 820, rotation: 0,
        fill: { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: '#d4af37', pos: 0 }, { color: '#b8860b', pos: 1 }] } },
        stroke: { enabled: true, color: '#1b1238', width: 3 }, radius: 40, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'rrect', x: 90, y: 130, width: 900, height: 150, rotation: 0,
        fill: { type: 'solid', color: '#1b1238' }, stroke: { enabled: false }, radius: 40, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'ellipse', x: 470, y: 240, width: 40, height: 40, rotation: 0,
        fill: { type: 'solid', color: '#fdf6f0' }, stroke: { enabled: false }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'قسيمة خصم', x: 200, y: 175, width: 680, fontFamily: 'Reem Kufi', fontSize: 52, fontWeight: 700,
        fontStyle: 'normal', color: '#ffffff', align: 'center', lineHeight: 1.2, shadow: { ...NO_SHADOW } },
      { type: 'text', text: '50%', x: 240, y: 380, width: 600, fontFamily: 'Reem Kufi', fontSize: 200, fontWeight: 900,
        fontStyle: 'normal', color: '#1b1238', align: 'center', lineHeight: 1, letterSpacing: 2, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'خصم فوري على كل المشتريات', x: 200, y: 640, width: 680, fontFamily: 'Cairo', fontSize: 34, fontWeight: 600,
        fontStyle: 'normal', color: '#1b1238', align: 'center', lineHeight: 1.4, shadow: { ...NO_SHADOW } },
      { type: 'shape', shape: 'line', x: 340, y: 740, width: 400, height: 3, rotation: 0,
        fill: { type: 'none' }, stroke: { enabled: true, color: '#1b1238', width: 2 }, radius: 0, star: 5, shadow: { ...NO_SHADOW } },
      { type: 'text', text: 'استخدم الكود: INAM50', x: 200, y: 770, width: 680, fontFamily: 'Cairo', fontSize: 30, fontWeight: 700,
        fontStyle: 'normal', color: '#1b1238', align: 'center', lineHeight: 1.4, shadow: { ...NO_SHADOW } },
    ]),
];
/* ---------- template builders + expanded library ---------- */
const _gr = (a, b, angle = 135) => ({ type: 'linear', angle, stops: [{ color: a, pos: 0 }, { color: b, pos: 1 }] });
const _bgG = (a, b, angle = 135) => ({ type: 'gradient', gradient: _gr(a, b, angle) });
const _bgS = bg => ({ type: 'solid', bg });
const _sh = (shape, x, y, width, height, fill, o = {}) => ({
  type: 'shape', shape, x, y, width, height, rotation: o.r || 0, opacity: o.op ?? 1,
  fill: typeof fill === 'string' ? { type: 'solid', color: fill } : { type: 'gradient', gradient: fill },
  stroke: o.stroke || { enabled: false }, radius: o.rad || 0, star: o.star || 5,
  shadow: o.shadow || { ...NO_SHADOW },
});
const _tx = (text, x, y, width, fontSize, color, o = {}) => ({
  type: 'text', text, x, y, width, fontFamily: o.font || 'Cairo', fontSize,
  fontWeight: o.w || 700, fontStyle: 'normal', color, align: o.align || 'center',
  lineHeight: o.lh || 1.3, letterSpacing: o.ls || 0,
  shadow: o.shadow || { ...NO_SHADOW }, ...(o.outline ? { outline: o.outline } : {}),
});
const _btn = (x, y, w, label, bg, fg) => [
  _sh('rrect', x, y, w, 86, bg, { rad: 43 }),
  _tx(label, x, y + 24, w, 34, fg, { w: 800 }),
];
const _bfly = (x, y, w, h, c1 = '#ff8906', c2 = '#e53170', r = 0) => _sh('butterfly', x, y, w, h, _gr(c1, c2), { r });
const _soft = { enabled: true, color: '#000000', x: 0, y: 10, blur: 30, opacity: .22 };
const TEMPLATE_CATS = {
  poster: 'إعلانات وعروض', instagram: 'سوشيال ميديا', slide: 'أعمال', banner: 'إعلانات وعروض',
  story: 'ستوري وريلز', logo: 'أعمال', invitation: 'دعوات ومناسبات', thankyou: 'دعوات ومناسبات',
  sale: 'إعلانات وعروض', pitch: 'أعمال', adbanner: 'إعلانات وعروض', story2: 'ستوري وريلز',
  bookcover: 'كراسات وكتب', cardbiz: 'أعمال', bannerpro: 'إعلانات وعروض', coupon: 'إعلانات وعروض',
};
TEMPLATES.forEach(t => { t.cat = TEMPLATE_CATS[t.id] || 'عام'; });
const TC = (id, name, cat, w, h, bg, objs) => { const t = T(id, name, w, h, bg, objs); t.cat = cat; return t; };

TEMPLATES.push(
  /* ===== سوشيال ميديا ===== */
  TC('ig-quote', 'اقتباس ملهم', 'سوشيال ميديا', 1080, 1080, _bgG('#0f0e17', '#2b1055', 150), [
    _sh('ellipse', 640, -180, 620, 620, '#e53170', { op: .22 }),
    _sh('ellipse', -220, 700, 520, 520, '#ff8906', { op: .18 }),
    _bfly(800, 120, 170, 140),
    _tx('“', 440, 190, 200, 150, '#ff8906', { font: 'Amiri', w: 700 }),
    _tx('الإبداع يبدأ\nبخطوة صغيرة\nكل يوم', 140, 360, 800, 92, '#ffffff', { font: 'Amiri', w: 700, lh: 1.35 }),
    _sh('rrect', 465, 790, 150, 6, _gr('#ff8906', '#e53170'), { rad: 3 }),
    _tx('@2ask4  •  Designer Inam', 240, 840, 600, 32, '#cbb8ff', { w: 600 }),
  ]),
  TC('ig-product', 'إطلاق منتج', 'سوشيال ميديا', 1080, 1080, _bgS('#fff7ed'), [
    _sh('ellipse', 560, 240, 640, 640, _gr('#ff8906', '#e53170')),
    _sh('rrect', 640, 360, 300, 400, '#ffffff', { rad: 36, r: -6, shadow: _soft }),
    _bfly(700, 450, 180, 150),
    _tx('جديد', 90, 150, 260, 40, '#ffffff', { w: 800 }),
    _sh('pill', 90, 140, 260, 76, '#0f0e17'),
    _tx('جديد كلياً', 90, 160, 260, 36, '#ffffff', { w: 800 }),
    _tx('منتجنا\nالأحدث', 80, 300, 520, 96, '#0f0e17', { align: 'right', w: 900, lh: 1.15 }),
    _tx('جودة تليق بذوقك\nوتفاصيل مدروسة بعناية', 80, 560, 480, 36, '#6b5a4a', { align: 'right', w: 500, lh: 1.6 }),
    ..._btn(80, 760, 320, 'اطلبه الآن', _gr('#ff8906', '#e53170'), '#ffffff'),
    _tx('توصيل سريع • دفع عند الاستلام', 80, 890, 500, 28, '#9a8a7a', { align: 'right', w: 600 }),
  ]),
  TC('ig-tips', 'نصائح سريعة', 'سوشيال ميديا', 1080, 1350, _bgS('#f4f1fc'), [
    _sh('rrect', 0, 0, 1080, 300, _bgG('#0f0e17', '#3a2a6b').gradient),
    _bfly(850, 60, 160, 130),
    _tx('٣ نصائح ذهبية', 90, 80, 700, 78, '#ffffff', { align: 'right', w: 900 }),
    _tx('لتصميم يلفت الانتباه من أول نظرة', 90, 185, 700, 34, '#cbb8ff', { align: 'right', w: 500 }),
    ...[0, 1, 2].flatMap(i => {
      const y = 380 + i * 290, cols = ['#ff8906', '#e53170', '#6d5ef0'];
      const heads = ['اختر ألواناً متناغمة', 'اترك مساحة للتنفس', 'اجعل العنوان بطل التصميم'];
      const subs = ['لونان أو ثلاثة تكفي لصنع هوية قوية', 'الفراغ الذكي يبرز أهم عناصر التصميم', 'خط عريض وواضح يقرأ بثانية واحدة'];
      return [
        _sh('rrect', 90, y, 900, 240, '#ffffff', { rad: 32, shadow: _soft }),
        _sh('ellipse', 850, y + 45, 110, 110, cols[i]),
        _tx(String(i + 1), 850, y + 72, 110, 52, '#ffffff', { w: 900 }),
        _tx(heads[i], 150, y + 55, 660, 44, '#16181f', { align: 'right', w: 800 }),
        _tx(subs[i], 150, y + 130, 660, 32, '#7c8395', { align: 'right', w: 500 }),
      ];
    }),
    _tx('احفظ المنشور وشاركه مع مصمم يحتاجه', 190, 1260, 700, 30, '#6d5ef0', { w: 700 }),
  ]),
  TC('testimonial', 'آراء عملائنا', 'سوشيال ميديا', 1080, 1080, _bgG('#fdf6f0', '#ffe3ec', 140), [
    _tx('★★★★★', 340, 130, 400, 64, '#f5a623', { w: 900 }),
    _tx('ماذا قالوا عنا؟', 240, 230, 600, 72, '#2d1b4e', { w: 900 }),
    _sh('rrect', 140, 380, 800, 420, '#ffffff', { rad: 40, shadow: _soft }),
    _bfly(790, 400, 120, 100),
    _tx('«تعامل راقٍ وتصميم فاق توقعاتي،\nسرعة بالإنجاز وذوق رفيع بالتفاصيل»', 200, 480, 680, 44, '#3a3240', { font: 'Amiri', w: 700, lh: 1.7 }),
    _sh('ellipse', 490, 690, 100, 100, _gr('#ff8906', '#e53170')),
    _tx('ع', 490, 712, 100, 48, '#ffffff', { w: 900 }),
    _tx('عميلة سعيدة', 390, 830, 300, 34, '#2d1b4e', { w: 800 }),
    _tx('Designer Inam • تصميم يليق بك', 290, 950, 500, 30, '#9a7b8f', { w: 600 }),
  ]),
  /* ===== ستوري وريلز ===== */
  TC('reel-cover', 'غلاف ريلز', 'ستوري وريلز', 1080, 1920, _bgG('#0f0e17', '#4a0e2e', 165), [
    _sh('ellipse', 560, 180, 700, 700, '#e53170', { op: .25 }),
    _sh('ellipse', -260, 1250, 640, 640, '#ff8906', { op: .2 }),
    _bfly(390, 330, 300, 240),
    _tx('سرّ التصميم\nالاحترافي', 110, 700, 860, 124, '#ffffff', { w: 900, lh: 1.2, shadow: _soft }),
    _sh('pill', 340, 1080, 400, 84, _gr('#ff8906', '#e53170')),
    _tx('شاهد للنهاية', 340, 1102, 400, 38, '#ffffff', { w: 800 }),
    _sh('ellipse', 465, 1330, 150, 150, '#ffffff', { op: .16 }),
    _sh('triangle', 515, 1370, 70, 70, '#ffffff', { r: 90 }),
    _tx('@2ask4', 390, 1620, 300, 40, '#ffb3c8', { w: 700 }),
  ]),
  TC('story-sale', 'ستوري تخفيضات', 'ستوري وريلز', 1080, 1920, _bgG('#ff8906', '#e53170', 160), [
    _sh('star', 760, 220, 240, 240, '#ffffff', { op: .25, star: 12, r: 15 }),
    _sh('star', 90, 1450, 200, 200, '#ffffff', { op: .2, star: 12, r: -10 }),
    _tx('تخفيضات', 110, 420, 860, 150, '#ffffff', { w: 900, shadow: _soft }),
    _tx('70%', 190, 610, 700, 280, '#ffffff', { w: 900, shadow: _soft }),
    _tx('على جميع التصاميم', 240, 940, 600, 56, '#fff3e0', { w: 800 }),
    _sh('rrect', 290, 1120, 500, 110, '#0f0e17', { rad: 55 }),
    _tx('اليوم فقط!', 290, 1150, 500, 46, '#ffd43b', { w: 900 }),
    _tx('اسحب للأعلى للطلب ↑', 290, 1560, 500, 42, '#ffffff', { w: 800 }),
    _bfly(460, 1660, 160, 130, '#ffffff', '#ffe3ec'),
  ]),
  /* ===== يوتيوب ===== */
  TC('yt-thumb', 'صورة مصغرة يوتيوب', 'يوتيوب', 1280, 720, _bgG('#0f0e17', '#2b1055', 120), [
    _sh('ellipse', 880, -160, 560, 560, '#e53170', { op: .3 }),
    _bfly(950, 300, 260, 210),
    _sh('pill', 70, 60, 300, 72, '#e53170'),
    _tx('درس جديد', 70, 78, 300, 36, '#ffffff', { w: 900 }),
    _tx('صمّم مثل\nالمحترفين!', 60, 190, 760, 118, '#ffffff', { align: 'right', w: 900, lh: 1.15, shadow: _soft }),
    _tx('من الصفر حتى الاحتراف', 60, 500, 700, 48, '#ffd43b', { align: 'right', w: 800 }),
    _sh('ellipse', 90, 590, 90, 90, '#ff0000'),
    _sh('triangle', 122, 615, 40, 40, '#ffffff', { r: 90 }),
    _tx('Inam Designer', 200, 615, 420, 38, '#ffffff', { align: 'left', w: 800 }),
  ]),
  TC('yt-banner', 'بانر قناة يوتيوب', 'يوتيوب', 2560, 1440, _bgG('#0f0e17', '#3a2a6b', 140), [
    _sh('ellipse', 1850, -300, 900, 900, '#e53170', { op: .22 }),
    _sh('ellipse', -300, 950, 800, 800, '#ff8906', { op: .16 }),
    _bfly(1080, 300, 400, 320),
    _tx('Inam Designer', 680, 680, 1200, 150, '#ffffff', { w: 900, ls: 2 }),
    _tx('تصميم تطبيقات • مواقع • كراسات • فيديوهات', 580, 880, 1400, 58, '#ffb3c8', { w: 700 }),
    _sh('rrect', 1130, 1010, 300, 8, _gr('#ff8906', '#e53170'), { rad: 4 }),
    _tx('فيديو جديد كل أسبوع — اشترك وفعّل الجرس', 780, 1080, 1000, 44, '#cbb8ff', { w: 600 }),
  ]),
  /* ===== كراسات وكتب ===== */
  TC('notebook-math', 'كراسة رياضيات', 'كراسات وكتب', 1240, 1754, _bgG('#0b3d5c', '#12809c', 150), [
    _sh('ellipse', 820, -220, 640, 640, '#ffffff', { op: .1 }),
    _tx('∑  π  √  ∞  ÷  ×', 170, 150, 900, 72, '#a8e6f0', { w: 800, ls: 6 }),
    _sh('rrect', 270, 420, 700, 700, '#ffffff', { op: .08, rad: 48 }),
    _tx('كراسة\nالرياضيات', 220, 560, 800, 150, '#ffffff', { w: 900, lh: 1.25, shadow: _soft }),
    _sh('rrect', 470, 960, 300, 8, '#ffd43b', { rad: 4 }),
    _tx('للصف ............', 370, 1030, 500, 48, '#d8f4fa', { w: 700 }),
    _sh('rrect', 320, 1250, 600, 200, '#ffffff', { rad: 28 }),
    _tx('الاسم: ............................', 370, 1300, 500, 42, '#0b3d5c', { w: 700 }),
    _tx('المدرسة: ............................', 370, 1370, 500, 42, '#0b3d5c', { w: 700 }),
    _bfly(950, 1480, 180, 150, '#ffd43b', '#ff8906'),
    _tx('Designer Inam', 420, 1600, 400, 36, '#a8e6f0', { w: 700 }),
  ]),
  TC('notebook-arabic', 'كراسة لغة عربية', 'كراسات وكتب', 1240, 1754, _bgS('#fdf8ee'), [
    _sh('frame', 60, 60, 1120, 1634, '#c9a227'),
    _sh('frame', 95, 95, 1050, 1564, '#e5cf8a'),
    _tx('بسم الله الرحمن الرحيم', 320, 190, 600, 46, '#8a6d1f', { font: 'Amiri', w: 700 }),
    _bfly(520, 320, 200, 160, '#c9a227', '#e53170'),
    _tx('كراسة\nاللغة العربية', 220, 580, 800, 140, '#3d2c07', { font: 'Amiri', w: 700, lh: 1.3 }),
    _tx('قراءة • كتابة • إملاء • خط', 320, 960, 600, 44, '#8a6d1f', { w: 700 }),
    _sh('rrect', 320, 1120, 600, 210, '#ffffff', { rad: 24, stroke: { enabled: true, color: '#e5cf8a', width: 3 } }),
    _tx('الاسم: ............................', 370, 1170, 500, 42, '#3d2c07', { w: 700 }),
    _tx('الصف: ............................', 370, 1245, 500, 42, '#3d2c07', { w: 700 }),
    _tx('✿  ✿  ✿', 470, 1460, 300, 48, '#c9a227', { w: 700 }),
    _tx('Designer Inam', 420, 1560, 400, 34, '#b09a5a', { w: 600 }),
  ]),
  TC('notebook-kids', 'كراسة أطفال فراشات', 'كراسات وكتب', 1240, 1754, _bgG('#ffe3ec', '#fff3d6', 150), [
    _bfly(120, 140, 260, 210, '#ff8906', '#e53170', -12),
    _bfly(860, 220, 220, 180, '#6d5ef0', '#38d9a9', 12),
    _bfly(880, 1250, 240, 195, '#e53170', '#9d5cff', 8),
    _sh('star', 170, 1250, 130, 130, '#ffd43b', { star: 5, r: 12 }),
    _sh('heart', 180, 700, 120, 110, '#ff6b9d', { r: -10 }),
    _tx('كراستي\nالجميلة', 220, 480, 800, 160, '#7b2d5b', { w: 900, lh: 1.25 }),
    _tx('أتعلم وألعب وأبدع كل يوم', 270, 880, 700, 50, '#a04a7a', { w: 700 }),
    _sh('rrect', 320, 1080, 600, 190, '#ffffff', { rad: 36, shadow: _soft }),
    _tx('اسمي: ............................', 370, 1145, 500, 46, '#7b2d5b', { w: 800 }),
    _tx('Designer Inam 🦋', 420, 1560, 400, 38, '#a04a7a', { w: 700 }),
  ]),
  TC('planner', 'مخطط أسبوعي', 'كراسات وكتب', 1240, 1754, _bgS('#ffffff'), [
    _sh('rrect', 0, 0, 1240, 280, _bgG('#0f0e17', '#3a2a6b').gradient),
    _bfly(980, 55, 170, 140),
    _tx('مخططي الأسبوعي', 90, 70, 760, 84, '#ffffff', { align: 'right', w: 900 }),
    _tx('نظّم أسبوعك وحقق أهدافك خطوة بخطوة', 90, 180, 760, 36, '#cbb8ff', { align: 'right', w: 500 }),
    ...['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].flatMap((d, i) => {
      const y = 340 + i * 185, cols = ['#ff8906', '#e53170', '#6d5ef0', '#12b886', '#4dabf7', '#f5a623', '#9d5cff'];
      return [
        _sh('rrect', 90, y, 1060, 155, '#f8f6ff', { rad: 24 }),
        _sh('rrect', 920, y, 230, 155, cols[i], { rad: 24 }),
        _tx(d, 920, y + 52, 230, 44, '#ffffff', { w: 900 }),
        _tx('☐  ..............................', 140, y + 30, 720, 38, '#b9b0d8', { align: 'right', w: 600 }),
        _tx('☐  ..............................', 140, y + 88, 720, 38, '#b9b0d8', { align: 'right', w: 600 }),
      ];
    }),
    _tx('هدف الأسبوع: ................................................', 190, 1660, 860, 40, '#3a2a6b', { w: 800 }),
  ]),
  TC('ebook', 'غلاف كتاب إلكتروني', 'كراسات وكتب', 1080, 1620, _bgG('#12071f', '#4a0e2e', 160), [
    _sh('ellipse', 620, -200, 700, 700, '#e53170', { op: .25 }),
    _bfly(400, 220, 280, 225),
    _tx('فنّ التصميم\nبالهاتف', 140, 560, 800, 128, '#ffffff', { w: 900, lh: 1.25, shadow: _soft }),
    _sh('rrect', 465, 920, 150, 7, _gr('#ff8906', '#e53170'), { rad: 4 }),
    _tx('دليلك العملي لتصاميم احترافية\nمن أول فكرة حتى النشر', 190, 980, 700, 42, '#ffb3c8', { w: 600, lh: 1.6 }),
    _sh('pill', 365, 1220, 350, 84, _gr('#ff8906', '#e53170')),
    _tx('إصدار 2026', 365, 1242, 350, 38, '#ffffff', { w: 800 }),
    _tx('Designer Inam', 340, 1420, 400, 44, '#ffffff', { w: 800, ls: 2 }),
  ]),
  /* ===== أعمال ===== */
  TC('cv', 'سيرة ذاتية عصرية', 'أعمال', 1240, 1754, _bgS('#ffffff'), [
    _sh('rrect', 0, 0, 1240, 420, _bgG('#0f0e17', '#3a2a6b').gradient),
    _bfly(60, 60, 150, 125),
    _tx('اسمك الكامل', 90, 90, 800, 88, '#ffffff', { align: 'right', w: 900 }),
    _tx('مصممة جرافيك احترافية', 90, 210, 800, 46, '#ffb3c8', { align: 'right', w: 700 }),
    _tx('بريد • هاتف • مدينة • رابط أعمالك', 90, 300, 800, 34, '#cbb8ff', { align: 'right', w: 500 }),
    _tx('نبذة عني', 90, 500, 500, 52, '#0f0e17', { align: 'right', w: 900 }),
    _sh('rrect', 1030, 580, 120, 7, _gr('#ff8906', '#e53170'), { rad: 4 }),
    _tx('مصممة شغوفة بالتفاصيل، أحوّل الأفكار إلى تصاميم بصرية مؤثرة للعلامات التجارية والسوشيال ميديا والمطبوعات.', 90, 620, 1060, 38, '#4a5062', { align: 'right', w: 500, lh: 1.8 }),
    _tx('الخبرة العملية', 90, 850, 500, 52, '#0f0e17', { align: 'right', w: 900 }),
    _sh('rrect', 1030, 930, 120, 7, _gr('#ff8906', '#e53170'), { rad: 4 }),
    _tx('• مصممة مستقلة — هويات بصرية ومنشورات\n• تصميم كراسات تعليمية وفيديوهات تسويقية\n• إدارة حسابات سوشيال ميديا وتصميم محتواها', 90, 970, 1060, 38, '#4a5062', { align: 'right', w: 500, lh: 1.9 }),
    _tx('المهارات', 90, 1260, 500, 52, '#0f0e17', { align: 'right', w: 900 }),
    ...['هوية بصرية', 'سوشيال ميديا', 'كراسات', 'فيديو', 'مواقع'].flatMap((s, i) => [
      _sh('pill', 950 - i * 215, 1370, 195, 76, i % 2 ? '#ffe3ec' : '#fff0e0'),
      _tx(s, 950 - i * 215, 1392, 195, 32, i % 2 ? '#c2255c' : '#d9480f', { w: 800 }),
    ]),
    _tx('التعليم والشهادات: ................................................', 90, 1540, 1060, 38, '#4a5062', { align: 'right', w: 600 }),
  ]),
  TC('certificate', 'شهادة تقدير', 'أعمال', 1600, 1131, _bgS('#fffdf5'), [
    _sh('frame', 45, 45, 1510, 1041, '#c9a227'),
    _sh('frame', 75, 75, 1450, 981, '#e5cf8a'),
    _bfly(720, 110, 160, 130, '#c9a227', '#e53170'),
    _tx('شهادة تقدير', 500, 270, 600, 96, '#3d2c07', { font: 'Amiri', w: 700 }),
    _tx('تتقدم إدارة .................... بخالص الشكر والتقدير إلى', 400, 430, 800, 40, '#8a6d1f', { w: 600 }),
    _tx('الاسم الكريم', 500, 510, 600, 76, '#0f0e17', { font: 'Amiri', w: 700 }),
    _sh('rrect', 650, 640, 300, 5, '#c9a227', { rad: 3 }),
    _tx('تقديراً لجهودها المتميزة وإبداعها الراقي، مع أطيب التمنيات بدوام التوفيق والنجاح', 300, 690, 1000, 40, '#6b5a2a', { w: 500, lh: 1.7 }),
    _tx('التوقيع: ....................', 1050, 920, 420, 38, '#3d2c07', { w: 700 }),
    _tx('التاريخ: ....................', 150, 920, 420, 38, '#3d2c07', { w: 700 }),
    _sh('star', 760, 880, 80, 80, '#c9a227', { star: 12 }),
  ]),
  TC('flyer-services', 'فلاير خدمات تصميم', 'أعمال', 800, 1100, _bgG('#0f0e17', '#2b1055', 155), [
    _bfly(560, 70, 170, 140),
    _tx('خدمات\nالتصميم', 70, 90, 500, 92, '#ffffff', { align: 'right', w: 900, lh: 1.15 }),
    _tx('Designer Inam', 70, 320, 500, 40, '#ffb3c8', { align: 'right', w: 800, ls: 1 }),
    ...['تصميم تطبيقات ومواقع', 'هويات بصرية وشعارات', 'كراسات تعليمية', 'فيديوهات وسوشيال ميديا'].flatMap((s, i) => [
      _sh('ellipse', 640, 450 + i * 120, 56, 56, _gr('#ff8906', '#e53170')),
      _tx('✓', 640, 462 + i * 120, 56, 34, '#ffffff', { w: 900 }),
      _tx(s, 110, 458 + i * 120, 500, 40, '#ffffff', { align: 'right', w: 700 }),
    ]),
    ..._btn(230, 960, 340, 'اطلب تصميمك', _gr('#ff8906', '#e53170'), '#ffffff'),
  ]),
  TC('price-list', 'قائمة أسعار', 'أعمال', 800, 1100, _bgS('#ffffff'), [
    _sh('rrect', 0, 0, 800, 220, _bgG('#ff8906', '#e53170').gradient),
    _bfly(600, 35, 140, 115, '#ffffff', '#ffe3ec'),
    _tx('قائمة الأسعار', 70, 55, 500, 72, '#ffffff', { align: 'right', w: 900 }),
    _tx('خدمات احترافية بأسعار مناسبة', 70, 150, 500, 32, '#ffe3ec', { align: 'right', w: 600 }),
    ...[['تصميم شعار', 'ابتداءً من ٥٠'], ['منشور سوشيال ميديا', 'ابتداءً من ١٥'], ['كراسة كاملة', 'ابتداءً من ٨٠'], ['فيديو قصير', 'ابتداءً من ٤٠'], ['هوية بصرية متكاملة', 'ابتداءً من ١٥٠']].flatMap((r, i) => [
      _sh('rrect', 70, 290 + i * 140, 660, 110, i % 2 ? '#fff7ed' : '#fdf2f8', { rad: 24 }),
      _tx(r[0], 300, 322 + i * 140, 400, 38, '#16181f', { align: 'right', w: 800 }),
      _tx(r[1], 100, 322 + i * 140, 240, 32, '#e53170', { align: 'left', w: 800 }),
    ]),
    _tx('للطلب راسلونا خاص • Designer Inam', 150, 1010, 500, 30, '#9a8a7a', { w: 700 }),
  ]),
  /* ===== دعوات ومناسبات ===== */
  TC('wedding', 'دعوة زفاف', 'دعوات ومناسبات', 800, 1100, _bgS('#fffaf5'), [
    _sh('frame', 35, 35, 730, 1030, '#d4af37'),
    _bfly(320, 90, 160, 130, '#d4af37', '#e53170'),
    _tx('بكل الحب والفرح', 200, 280, 400, 40, '#b08a3e', { font: 'Amiri', w: 700 }),
    _tx('أحمد  ♥  سارة', 100, 360, 600, 84, '#3d2c07', { font: 'Amiri', w: 700 }),
    _tx('يتشرفان بدعوتكم لحضور حفل زفافهما', 150, 500, 500, 38, '#8a6d1f', { w: 600, lh: 1.7 }),
    _sh('rrect', 330, 620, 140, 5, '#d4af37', { rad: 3 }),
    _tx('يوم الجمعة • الساعة السابعة مساءً\nقاعة الاحتفالات الكبرى', 150, 670, 500, 40, '#3d2c07', { w: 700, lh: 1.8 }),
    _tx('حضوركم يسعدنا ويشرفنا', 200, 880, 400, 36, '#b08a3e', { font: 'Amiri', w: 700 }),
  ]),
  TC('birthday', 'عيد ميلاد', 'دعوات ومناسبات', 1080, 1080, _bgG('#6d5ef0', '#e53170', 145), [
    _sh('ellipse', 120, 120, 180, 230, '#ffd43b', { r: -10 }),
    _sh('ellipse', 780, 90, 190, 240, '#38d9a9', { r: 10 }),
    _sh('ellipse', 830, 700, 160, 205, '#ff8906', { r: 8 }),
    _sh('star', 150, 760, 110, 110, '#ffffff', { op: .8, star: 5, r: 15 }),
    _tx('عيد ميلاد\nسعيد!', 240, 330, 600, 120, '#ffffff', { w: 900, lh: 1.2, shadow: _soft }),
    _tx('كل عام وأنت بخير وسعادة', 290, 640, 500, 44, '#ffe3ec', { w: 700 }),
    _sh('rrect', 340, 760, 400, 90, '#ffffff', { rad: 45 }),
    _tx('🎂  احتفل معنا', 340, 784, 400, 38, '#6d5ef0', { w: 900 }),
  ]),
  TC('graduation', 'حفل تخرج', 'دعوات ومناسبات', 1080, 1350, _bgG('#0f0e17', '#1e3a5f', 155), [
    _sh('star', 120, 140, 90, 90, '#ffd43b', { star: 5 }),
    _sh('star', 870, 220, 70, 70, '#ffd43b', { star: 5, r: 20 }),
    _bfly(450, 180, 180, 145, '#ffd43b', '#ff8906'),
    _tx('مبارك\nالتخرج!', 190, 420, 700, 130, '#ffffff', { w: 900, lh: 1.2, shadow: _soft }),
    _tx('ثمرة جهد وسهر، وبداية طريق جديد مليء بالنجاح', 190, 760, 700, 42, '#cbd5e1', { w: 600, lh: 1.7 }),
    _sh('pill', 340, 950, 400, 88, _gr('#d4af37', '#f5d76e')),
    _tx('دفعة 2026 🎓', 340, 972, 400, 40, '#3d2c07', { w: 900 }),
    _tx('Designer Inam', 390, 1180, 300, 34, '#8fb8dd', { w: 700 }),
  ]),
  TC('baby', 'مولود جديد', 'دعوات ومناسبات', 1080, 1080, _bgG('#e3f2fd', '#fce4ec', 140), [
    _bfly(760, 110, 190, 155, '#4dabf7', '#f783ac', 10),
    _sh('cloud', 110, 140, 260, 150, '#ffffff'),
    _sh('cloud', 700, 760, 280, 160, '#ffffff'),
    _tx('أهلاً بالمولود\nالجديد', 240, 330, 600, 104, '#5b7a99', { w: 900, lh: 1.25 }),
    _tx('بارك الله لكم فيه وجعله من الصالحين', 240, 620, 600, 40, '#8aa5bd', { w: 600 }),
    _sh('pill', 365, 740, 350, 84, '#ffffff', { shadow: _soft }),
    _tx('👶  مبارك', 365, 762, 350, 40, '#e53170', { w: 900 }),
  ]),
  /* ===== رمضان وأعياد ===== */
  TC('ramadan', 'رمضان كريم', 'رمضان وأعياد', 1080, 1350, _bgG('#071a2e', '#0d3b4c', 160), [
    _sh('moon', 640, 130, 300, 300, _gr('#ffd43b', '#f5a623')),
    _sh('star', 220, 200, 70, 70, '#ffe9a8', { star: 5 }),
    _sh('star', 380, 340, 46, 46, '#ffffff', { star: 5, op: .8 }),
    _sh('star', 150, 480, 40, 40, '#ffe9a8', { star: 5, op: .7 }),
    _tx('رمضان كريم', 190, 560, 700, 130, '#ffffff', { font: 'Amiri', w: 700, shadow: _soft }),
    _tx('أعاده الله عليكم بالخير والبركة\nوتقبل الله صيامكم وقيامكم', 190, 760, 700, 44, '#bfe8f5', { w: 600, lh: 1.8 }),
    _sh('rrect', 465, 980, 150, 6, '#ffd43b', { rad: 3 }),
    _tx('Designer Inam 🌙', 340, 1060, 400, 38, '#ffe9a8', { w: 700 }),
  ]),
  TC('eid', 'عيد مبارك', 'رمضان وأعياد', 1080, 1080, _bgG('#fdf6e3', '#ffe8cc', 140), [
    _sh('frame', 40, 40, 1000, 1000, '#c9a227'),
    _sh('moon', 440, 120, 200, 200, _gr('#d4af37', '#f5d76e')),
    _tx('عيد مبارك', 240, 390, 600, 120, '#7a5a12', { font: 'Amiri', w: 700 }),
    _tx('كل عام وأنتم بخير\nتقبل الله منا ومنكم صالح الأعمال', 240, 560, 600, 46, '#a07d2c', { w: 600, lh: 1.8 }),
    _bfly(460, 790, 160, 130, '#d4af37', '#e53170'),
    _tx('Designer Inam', 390, 960, 300, 34, '#b09a5a', { w: 700 }),
  ]),
  TC('backtoschool', 'العودة للمدارس', 'رمضان وأعياد', 1080, 1350, _bgG('#4dabf7', '#6d5ef0', 150), [
    _sh('ellipse', -180, 950, 560, 560, '#ffffff', { op: .15 }),
    _bfly(780, 110, 190, 155, '#ffd43b', '#ff8906', 10),
    _tx('العودة\nإلى المدارس', 110, 200, 700, 120, '#ffffff', { align: 'right', w: 900, lh: 1.2, shadow: _soft }),
    _tx('كراسات وأدوات مدرسية بتصاميم مبهجة', 110, 520, 760, 44, '#e3f2fd', { align: 'right', w: 700 }),
    ...[['كراسات مخصصة بالاسم', '#ffd43b'], ['حقائب وأدوات', '#ff6b9d'], ['عروض بداية العام', '#38d9a9']].flatMap((r, i) => [
      _sh('rrect', 110, 660 + i * 160, 860, 125, '#ffffff', { rad: 28, shadow: _soft }),
      _sh('ellipse', 840, 685 + i * 160, 76, 76, r[1]),
      _tx('✓', 840, 700 + i * 160, 76, 42, '#ffffff', { w: 900 }),
      _tx(r[0], 170, 698 + i * 160, 620, 44, '#1e3a5f', { align: 'right', w: 800 }),
    ]),
    ..._btn(370, 1180, 340, 'اطلب الآن', '#ffffff', '#6d5ef0'),
  ]),
  /* ===== مطاعم وخدمات ===== */
  TC('menu', 'منيو مطعم', 'مطاعم وخدمات', 800, 1100, _bgS('#1a120b'), [
    _sh('frame', 30, 30, 740, 1040, '#c9a227'),
    _tx('🍽', 330, 70, 140, 80, '#ffffff', { w: 400 }),
    _tx('مطعم الذوق الرفيع', 150, 190, 500, 64, '#f5d76e', { font: 'Amiri', w: 700 }),
    _tx('قائمة الطعام', 250, 290, 300, 40, '#e8dcc0', { w: 700, ls: 2 }),
    ...[['مشويات مشكلة', '٢٥'], ['بيتزا خاصة', '١٨'], ['سلطة الشيف', '١٠'], ['عصير طبيعي', '٧'], ['حلوى اليوم', '٩']].flatMap((r, i) => [
      _tx(r[0], 320, 410 + i * 115, 380, 42, '#ffffff', { align: 'right', w: 700 }),
      _tx('................', 210, 410 + i * 115, 220, 36, '#8a7a5a', { w: 400 }),
      _tx(r[1], 90, 410 + i * 115, 110, 44, '#f5d76e', { w: 900 }),
    ]),
    _tx('أهلاً وسهلاً بكم • توصيل متوفر', 200, 1000, 400, 32, '#cbb98a', { w: 600 }),
  ]),
  TC('restaurant-offer', 'عرض مطعم', 'مطاعم وخدمات', 1080, 1080, _bgG('#2b0a0a', '#7a1f1f', 150), [
    _sh('ellipse', 600, 420, 620, 620, '#f5a623', { op: .9 }),
    _tx('🍔', 700, 540, 320, 260, '#ffffff', { w: 400 }),
    _sh('pill', 80, 110, 300, 80, '#ffd43b'),
    _tx('عرض اليوم', 80, 130, 300, 40, '#7a1f1f', { w: 900 }),
    _tx('وجبة\nتشبعك\nوتسعدك', 80, 260, 520, 104, '#ffffff', { align: 'right', w: 900, lh: 1.15, shadow: _soft }),
    _tx('برجر + بطاطا + مشروب', 80, 640, 520, 42, '#ffd9a8', { align: 'right', w: 700 }),
    ..._btn(80, 760, 340, 'اطلب الآن', '#ffd43b', '#7a1f1f'),
    _tx('توصيل سريع لباب بيتك', 80, 890, 520, 32, '#f0c9c9', { align: 'right', w: 600 }),
  ]),
  TC('beauty', 'صالون تجميل', 'مطاعم وخدمات', 1080, 1350, _bgG('#fdf2f8', '#ffe3ec', 145), [
    _bfly(800, 90, 190, 155, '#e53170', '#9d5cff', 10),
    _tx('صالون', 110, 130, 600, 64, '#c2255c', { align: 'right', w: 700, ls: 4 }),
    _tx('لمسة جمال', 110, 215, 700, 110, '#7b2d5b', { align: 'right', w: 900 }),
    _tx('عناية متكاملة بشعرك وبشرتك بأيدي خبيرات', 110, 370, 760, 40, '#a04a7a', { align: 'right', w: 600, lh: 1.6 }),
    ...['قص وصبغ شعر', 'مكياج مناسبات', 'عناية بالبشرة', 'أظافر وبديكير'].flatMap((s, i) => [
      _sh('rrect', 110, 560 + i * 150, 860, 120, '#ffffff', { rad: 28, shadow: _soft }),
      _tx('✿', 850, 592 + i * 150, 80, 52, '#e53170', { w: 700 }),
      _tx(s, 170, 595 + i * 150, 620, 44, '#7b2d5b', { align: 'right', w: 800 }),
    ]),
    ..._btn(370, 1190, 340, 'احجزي موعدك', _gr('#e53170', '#9d5cff'), '#ffffff'),
  ]),
  TC('fitness', 'تمرين اليوم', 'مطاعم وخدمات', 1080, 1350, _bgG('#0a1f14', '#14532d', 155), [
    _sh('lightning', 820, 90, 140, 190, '#a3e635'),
    _tx('تمرين اليوم', 110, 120, 700, 96, '#ffffff', { align: 'right', w: 900 }),
    _tx('٣٠ دقيقة فقط • بدون معدات', 110, 250, 700, 42, '#bbf7d0', { align: 'right', w: 700 }),
    ...[['إحماء وتمدد', '٥ دقائق'], ['سكوات', '٣ × ١٥'], ['ضغط', '٣ × ١٢'], ['بلانك', '٦٠ ثانية'], ['تهدئة وتنفس', '٥ دقائق']].flatMap((r, i) => [
      _sh('rrect', 110, 400 + i * 155, 860, 125, '#ffffff', { op: .1, rad: 26 }),
      _tx(r[0], 350, 438 + i * 155, 560, 46, '#ffffff', { align: 'right', w: 800 }),
      _tx(r[1], 150, 438 + i * 155, 220, 40, '#a3e635', { align: 'left', w: 800 }),
    ]),
    _tx('صحتك أمانة • ابدأ اليوم 💪', 290, 1220, 500, 40, '#bbf7d0', { w: 800 }),
  ]),
  TC('realestate', 'عقار للبيع', 'مطاعم وخدمات', 1080, 1080, _bgG('#0c2d48', '#145da0', 145), [
    _sh('rrect', 90, 90, 900, 430, '#ffffff', { op: .12, rad: 36 }),
    _tx('🏠', 390, 180, 300, 240, '#ffffff', { w: 400 }),
    _sh('pill', 740, 130, 250, 76, '#ffd43b'),
    _tx('للبيع', 740, 148, 250, 40, '#7a5a12', { w: 900 }),
    _tx('شقة أحلامك بانتظارك', 140, 580, 800, 76, '#ffffff', { w: 900 }),
    _tx('٣ غرف • صالة واسعة • إطلالة جميلة • موقع مميز', 140, 690, 800, 40, '#bfe3ff', { w: 600 }),
    ..._btn(370, 800, 340, 'احجز معاينة', '#ffd43b', '#0c2d48'),
    _tx('للتواصل: ....................', 340, 950, 400, 36, '#bfe3ff', { w: 700 }),
  ]),
  /* ===== إعلانات وعروض ===== */
  TC('flash-sale', 'تخفيضات كبرى', 'إعلانات وعروض', 1080, 1350, _bgG('#e53170', '#ff8906', 150), [
    _sh('star', 790, 120, 200, 200, '#ffffff', { op: .3, star: 12, r: 12 }),
    _sh('star', 90, 1050, 170, 170, '#ffffff', { op: .25, star: 12, r: -12 }),
    _tx('تخفيضات كبرى', 140, 220, 800, 110, '#ffffff', { w: 900, shadow: _soft }),
    _tx('حتى 70%', 190, 380, 700, 190, '#ffffff', { w: 900, shadow: _soft }),
    _tx('على تشكيلة مختارة من التصاميم والخدمات', 190, 620, 700, 44, '#fff3e0', { w: 700, lh: 1.6 }),
    _sh('rrect', 290, 800, 500, 120, '#0f0e17', { rad: 60 }),
    _tx('لفترة محدودة ⏰', 290, 838, 500, 48, '#ffd43b', { w: 900 }),
    ..._btn(370, 1010, 340, 'تسوّق الآن', '#ffffff', '#e53170'),
  ]),
  TC('new-arrival', 'وصل حديثاً', 'إعلانات وعروض', 1080, 1080, _bgS('#0f0e17'), [
    _sh('ellipse', 580, 300, 640, 640, _gr('#ff8906', '#e53170')),
    _bfly(700, 480, 260, 210, '#ffffff', '#ffe3ec'),
    _tx('وصل', 80, 180, 500, 130, '#ffffff', { align: 'right', w: 900 }),
    _tx('حديثاً', 80, 330, 500, 130, '#ff8906', { align: 'right', w: 900 }),
    _tx('تشكيلة جديدة بتصاميم عصرية\nتلفت كل الأنظار', 80, 520, 520, 40, '#cbb8ff', { align: 'right', w: 600, lh: 1.7 }),
    ..._btn(80, 720, 320, 'اكتشف الآن', _gr('#ff8906', '#e53170'), '#ffffff'),
    _tx('Designer Inam', 80, 890, 400, 34, '#8a7ab8', { align: 'right', w: 700 }),
  ]),
);

/* ===== Round 2: educational notebooks, diaries, book covers, kids, coloring ===== */
const _ln = (x, y, w, color = '#d9d3ea', sw = 3) => _sh('line', x, y, w, 4, '#ffffff', { stroke: { enabled: true, color, width: sw } });
const _rows = (x, y, w, n, gap, color) => Array.from({ length: n }, (_, i) => _ln(x, y + i * gap, w, color));
const _outline = (shape, x, y, w, h, o = {}) => _sh(shape, x, y, w, h, '#ffffff', { ...o, stroke: { enabled: true, color: '#111111', width: o.sw || 7 } });
const _nameField = (y, color = '#6b5a8a') => [
  _tx('الاسم:', 860, y, 200, 40, color, { align: 'right', w: 800 }),
  _ln(180, y + 52, 640, '#b9aede', 4),
  _tx('الصف:', 860, y + 90, 200, 40, color, { align: 'right', w: 800 }),
  _ln(180, y + 142, 640, '#b9aede', 4),
];
const _coverBand = (title, sub, c1, c2, deco) => [
  _sh('ellipse', 780, -260, 720, 720, '#ffffff', { op: .16 }),
  _sh('ellipse', -300, 1250, 700, 700, '#ffffff', { op: .13 }),
  ...deco,
  _sh('rrect', 120, 620, 1000, 430, '#ffffff', { rad: 44, shadow: _soft }),
  _tx(title, 170, 700, 900, 104, '#221645', { w: 900, lh: 1.25 }),
  _sh('rrect', 520, 920, 200, 8, _gr(c1, c2), { rad: 4 }),
  _tx(sub, 220, 955, 800, 40, '#7a6a9a', { w: 600 }),
  ..._nameField(1250, '#ffffff'),
  _tx('Inam Designer 🦋', 420, 1620, 400, 34, '#ffffff', { w: 700 }),
];
const _wsHead = (title, sub, c1, c2) => [
  _sh('rrect', 0, 0, 1240, 300, _gr(c1, c2), {}),
  _bfly(1010, 55, 170, 140, '#ffffff', '#ffe3ec'),
  _tx(title, 90, 70, 820, 80, '#ffffff', { align: 'right', w: 900 }),
  _tx(sub, 90, 180, 820, 38, '#ffffff', { align: 'right', w: 600 }),
  _tx('الاسم: ..............................     التاريخ: ..................', 120, 335, 1000, 36, '#6b5a8a', { align: 'right', w: 700 }),
];
TEMPLATES.push(
  /* ----- كراسات تعليمية ----- */
  TC('edu-math', 'كراسة رياضيات', 'كراسات تعليمية', 1240, 1754, _bgG('#2563eb', '#06b6d4', 150),
    _coverBand('كراسة\nالرياضيات', 'أرقام • جمع وطرح • مسائل ممتعة', '#2563eb', '#06b6d4', [
      _tx('123', 90, 150, 420, 130, '#ffffff', { w: 900 }), _tx('+ − × ÷', 90, 310, 420, 84, '#bae6fd', { w: 900 }),
      _sh('star', 930, 300, 180, 180, '#ffd43b', { star: 5, r: 12 }), _sh('ellipse', 140, 1450, 130, 130, '#ffd43b', { op: .9 }),
    ])),
  TC('edu-arabic', 'كراسة اللغة العربية', 'كراسات تعليمية', 1240, 1754, _bgG('#7c2d12', '#d97706', 150),
    _coverBand('كراسة\nاللغة العربية', 'حروف • كلمات • قراءة وكتابة', '#d97706', '#f59e0b', [
      _tx('أ ب ت', 90, 140, 500, 140, '#ffffff', { font: 'Amiri', w: 700 }), _tx('ث ج ح خ', 90, 320, 500, 96, '#fde68a', { font: 'Amiri', w: 700 }),
      _bfly(900, 260, 220, 180, '#ffd43b', '#fff7ed'),
    ])),
  TC('edu-english', 'كراسة اللغة الإنجليزية', 'كراسات تعليمية', 1240, 1754, _bgG('#6d28d9', '#db2777', 150),
    _coverBand('كراسة\nEnglish', 'Letters • Words • Fun Writing', '#6d28d9', '#db2777', [
      _tx('Aa Bb', 90, 140, 560, 140, '#ffffff', { w: 900 }), _tx('Cc Dd Ee', 90, 320, 560, 84, '#fbcfe8', { w: 900 }),
      _sh('heart', 930, 280, 170, 160, '#ffd43b', { r: 8 }),
    ])),
  TC('edu-science', 'كراسة العلوم', 'كراسات تعليمية', 1240, 1754, _bgG('#065f46', '#10b981', 150),
    _coverBand('كراسة\nالعلوم', 'اكتشف • جرّب • تعلّم', '#065f46', '#10b981', [
      _sh('sun', 110, 140, 220, 220, '#ffd43b'), _sh('leaf', 880, 220, 230, 230, '#a7f3d0', { r: -15 }),
      _tx('؟', 480, 180, 280, 220, '#ffffff', { w: 900 }),
    ])),
  TC('edu-kids-cover', 'كراسة أطفال تعليمية', 'كراسات تعليمية', 1240, 1754, _bgG('#ff8906', '#e53170', 150),
    _coverBand('كراستي\nالأولى', 'حروف وأرقام وألوان لأبطال صغار', '#ff8906', '#e53170', [
      _bfly(90, 130, 300, 240), _sh('star', 900, 160, 200, 200, '#ffd43b', { star: 5, r: 10 }),
      _sh('cloud', 420, 300, 340, 200, '#ffffff', { op: .92 }), _tx('أ ١ A', 420, 350, 340, 84, '#e53170', { w: 900 }),
    ])),
  /* ----- مذكرات ومخططات ----- */
  TC('diary-cover', 'غلاف دفتر مذكرات', 'مذكرات ومخططات', 1240, 1754, _bgG('#2b1055', '#e53170', 160), [
    _sh('moon', 880, 140, 240, 240, '#ffd43b'), _sh('star', 150, 200, 90, 90, '#ffffff', { star: 4 }),
    _sh('star', 330, 420, 60, 60, '#ffffff', { star: 4 }), _sh('star', 980, 560, 70, 70, '#ffffff', { star: 4 }),
    _bfly(470, 430, 300, 240),
    _tx('مذكراتي', 170, 760, 900, 150, '#ffffff', { font: 'Amiri', w: 700 }),
    _tx('أفكار وأحلام ولحظات لا تُنسى', 220, 960, 800, 42, '#fbcfe8', { w: 600 }),
    _sh('rrect', 520, 1060, 200, 8, _gr('#ff8906', '#ffd43b'), { rad: 4 }),
    _tx('٢٠٢٦', 470, 1150, 300, 64, '#ffd43b', { w: 900 }),
    _tx('هذا الدفتر يخص: ..............................', 220, 1450, 800, 40, '#ffffff', { w: 700 }),
  ]),
  TC('diary-daily', 'صفحة مذكرات يومية', 'مذكرات ومخططات', 1240, 1754, _bgS('#fffaf2'), [
    _tx('يومياتي', 90, 70, 600, 84, '#e53170', { align: 'right', font: 'Amiri', w: 700 }),
    _bfly(980, 60, 180, 145),
    _tx('اليوم: ....................    التاريخ: ....................', 120, 200, 1000, 38, '#8a6a7a', { align: 'right', w: 700 }),
    _sh('rrect', 90, 290, 1060, 150, '#ffe3ec', { rad: 28 }),
    _tx('مزاجي اليوم:   😊   🙂   😐   😔   😴', 140, 335, 960, 48, '#7a2a4a', { w: 800 }),
    _tx('أجمل ما حدث اليوم', 90, 500, 700, 48, '#221645', { align: 'right', w: 900 }),
    ..._rows(110, 640, 1020, 4, 92, '#e8c8d8'),
    _tx('أفكاري وخواطري', 90, 1050, 700, 48, '#221645', { align: 'right', w: 900 }),
    ..._rows(110, 1190, 1020, 4, 92, '#e8c8d8'),
    _sh('rrect', 90, 1580, 1060, 110, '#fff0d6', { rad: 24 }),
    _tx('أنا ممتنة اليوم لـ: ................................................', 140, 1612, 960, 40, '#8a5a12', { align: 'right', w: 700 }),
  ]),
  TC('planner-monthly', 'مخطط شهري', 'مذكرات ومخططات', 1754, 1240, _bgS('#f7f4fc'), [
    _tx('مخططي الشهري', 90, 55, 800, 76, '#221645', { align: 'right', w: 900 }),
    _tx('شهر: ....................   سنة: ....................', 950, 80, 720, 40, '#7a6a9a', { align: 'right', w: 700 }),
    ...['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map((d, i) =>
      _tx(d, 90 + i * 228, 180, 210, 36, '#ffffff', { w: 800 })),
    ...Array.from({ length: 7 }, (_, i) => _sh('rrect', 90 + i * 228, 165, 210, 72, i % 2 ? '#e53170' : '#6d5ef0', { rad: 16 })),
    ...['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map((d, i) =>
      _tx(d, 90 + i * 228, 180, 210, 36, '#ffffff', { w: 800 })),
    ...Array.from({ length: 35 }, (_, i) =>
      _sh('rrect', 90 + (i % 7) * 228, 265 + Math.floor(i / 7) * 175, 210, 158, '#ffffff', { rad: 14, stroke: { enabled: true, color: '#ddd3f2', width: 3 } })),
    ...Array.from({ length: 31 }, (_, i) =>
      _tx(String(i + 1), 265 + (i % 7) * 228, 278 + Math.floor(i / 7) * 175, 50, 30, '#b9aede', { w: 800 })),
    _tx('هدف الشهر: ........................................................................................................', 90, 1165, 1400, 38, '#6b5a8a', { align: 'right', w: 700 }),
  ]),
  TC('todo-list', 'قائمة مهام', 'مذكرات ومخططات', 1240, 1754, _bgS('#ffffff'), [
    _sh('rrect', 0, 0, 1240, 260, _gr('#ff8906', '#e53170'), {}),
    _tx('قائمة مهامي', 90, 65, 800, 88, '#ffffff', { align: 'right', w: 900 }),
    _tx('خطط • أنجز • احتفل 🎉', 90, 175, 800, 38, '#ffe3ec', { align: 'right', w: 600 }),
    _bfly(980, 45, 190, 155, '#ffffff', '#ffd43b'),
    ...Array.from({ length: 12 }, (_, i) => [
      _sh('rrect', 1040, 360 + i * 108, 62, 62, '#ffffff', { rad: 14, stroke: { enabled: true, color: '#e53170', width: 5 } }),
      _ln(120, 412 + i * 108, 860, '#e3dcf5', 4),
    ]).flat(),
    _sh('rrect', 90, 1680, 1060, 8, _gr('#ff8906', '#e53170'), { rad: 4 }),
  ]),
  TC('habit-tracker', 'متتبع عادات', 'مذكرات ومخططات', 1754, 1240, _bgS('#fffaf2'), [
    _tx('متتبع عاداتي', 90, 55, 800, 76, '#221645', { align: 'right', w: 900 }),
    _tx('شهر: ....................', 1250, 80, 420, 42, '#7a6a9a', { align: 'right', w: 700 }),
    _sh('rrect', 90, 180, 1574, 76, '#221645', { rad: 18 }),
    _tx('العادة', 1330, 198, 300, 38, '#ffd43b', { w: 900 }),
    ...Array.from({ length: 31 }, (_, i) => _tx(String(i + 1), 90 + i * 40, 202, 40, 28, '#ffffff', { w: 700 })),
    ...['قراءة 📖', 'رياضة 🏃', 'ماء 💧', 'تصميم 🎨', 'لغة إنجليزية 🔤', 'نوم مبكر 🌙', 'امتنان 🤍', 'دراسة ✏️'].flatMap((h, r) => [
      _sh('rrect', 90, 280 + r * 108, 1574, 92, r % 2 ? '#ffffff' : '#fdf0f5', { rad: 16, stroke: { enabled: true, color: '#f0dce6', width: 2 } }),
      _tx(h, 1330, 305 + r * 108, 300, 36, '#3a2440', { align: 'right', w: 800 }),
      ...Array.from({ length: 31 }, (_, i) =>
        _sh('ellipse', 98 + i * 40, 306 + r * 108, 30, 30, '#ffffff', { stroke: { enabled: true, color: '#d8c8e8', width: 3 } })),
    ]),
    _tx('لوّن الدائرة كل يوم تنجز فيه العادة — استمرارية صغيرة تصنع فرقاً كبيراً 🦋', 177, 1175, 1400, 36, '#8a6a7a', { w: 700 }),
  ]),
  /* ----- أغلفة كتب ----- */
  TC('book-novel', 'غلاف رواية', 'أغلفة كتب', 1200, 1800, _bgG('#0f0e17', '#3b1155', 165), [
    _sh('moon', 820, 130, 230, 230, '#f5d76e'), _sh('star', 160, 220, 70, 70, '#ffffff', { star: 4 }),
    _sh('star', 420, 130, 50, 50, '#ffffff', { star: 4 }), _sh('star', 250, 480, 46, 46, '#ffffff', { star: 4 }),
    _bfly(430, 430, 340, 270, '#ff8906', '#e53170'),
    _tx('حين تطير\nالفراشات', 150, 820, 900, 128, '#ffffff', { font: 'Amiri', w: 700, lh: 1.3 }),
    _sh('rrect', 500, 1200, 200, 6, '#d4af37', { rad: 3 }),
    _tx('رواية', 450, 1250, 300, 52, '#d4af37', { w: 800, ls: 6 }),
    _tx('اسم المؤلفة', 350, 1520, 500, 56, '#e8dcff', { font: 'Amiri', w: 700 }),
    _tx('دار النشر', 450, 1660, 300, 34, '#9a8ab8', { w: 600 }),
  ]),
  TC('book-kids', 'غلاف كتاب أطفال', 'أغلفة كتب', 1200, 1800, _bgG('#38bdf8', '#a5f3fc', 160), [
    _sh('sun', 90, 100, 240, 240, '#ffd43b'), _sh('cloud', 700, 140, 380, 220, '#ffffff'),
    _sh('cloud', 120, 430, 300, 180, '#ffffff', { op: .95 }),
    _bfly(400, 480, 400, 320),
    _sh('ellipse', -200, 1420, 900, 620, '#4ade80'), _sh('ellipse', 560, 1480, 900, 620, '#22c55e'),
    _sh('flower', 180, 1450, 130, 130, '#f783ac'), _sh('flower', 900, 1520, 110, 110, '#ffd43b'),
    _tx('مغامرات\nالفراشة لولو', 150, 920, 900, 124, '#123a5c', { w: 900, lh: 1.25 }),
    _sh('pill', 400, 1280, 400, 84, '#e53170'),
    _tx('قصة قبل النوم', 400, 1302, 400, 40, '#ffffff', { w: 800 }),
    _tx('تأليف: إنعام', 400, 1660, 400, 44, '#ffffff', { w: 900 }),
  ]),
  TC('book-cook', 'غلاف كتاب طبخ', 'أغلفة كتب', 1200, 1800, _bgS('#fff7ed'), [
    _sh('ellipse', 700, -220, 720, 720, '#ffedd5'), _sh('ellipse', -260, 1350, 640, 640, '#ffe4e6'),
    _sh('ellipse', 350, 300, 500, 500, '#ffffff', { shadow: _soft }),
    _sh('ellipse', 420, 370, 360, 360, _gr('#ff8906', '#e53170')),
    _tx('🍰', 500, 460, 200, 170, '#ffffff', { w: 400 }),
    _tx('حلويات\nمن القلب', 150, 920, 900, 128, '#431407', { font: 'Amiri', w: 700, lh: 1.3 }),
    _tx('وصفات سهلة ولذيذة لكل المناسبات', 200, 1280, 800, 42, '#9a6a4a', { w: 600 }),
    _sh('pill', 420, 1400, 360, 80, '#e53170'),
    _tx('أكثر من ١٠٠ وصفة', 420, 1420, 360, 36, '#ffffff', { w: 800 }),
    _tx('إعداد: إنعام', 400, 1620, 400, 46, '#431407', { w: 900 }),
  ]),
  TC('book-edu', 'غلاف كتاب تعليمي', 'أغلفة كتب', 1200, 1800, _bgG('#1e3a8a', '#0ea5e9', 150), [
    _sh('rrect', 90, 90, 1020, 1620, '#ffffff', { op: .08, rad: 36, stroke: { enabled: true, color: '#ffffff', width: 3 } }),
    _sh('pill', 430, 190, 340, 80, '#ffd43b'),
    _tx('المنهج الجديد', 430, 210, 340, 38, '#7a4a00', { w: 900 }),
    _tx('أساسيات\nالرياضيات', 150, 420, 900, 132, '#ffffff', { w: 900, lh: 1.25 }),
    _tx('للمرحلة الابتدائية', 300, 770, 600, 52, '#bae6fd', { w: 700 }),
    _tx('١  ٢  ٣  +  −  =', 200, 960, 800, 92, '#ffd43b', { w: 900 }),
    _sh('rrect', 300, 1180, 600, 120, '#ffffff', { rad: 28 }),
    _tx('شرح مبسط • تمارين • اختبارات', 300, 1220, 600, 40, '#1e3a8a', { w: 900 }),
    _tx('إعداد الأستاذة إنعام', 300, 1500, 600, 48, '#ffffff', { w: 800 }),
    _bfly(500, 1590, 200, 160, '#ffd43b', '#ffffff'),
  ]),
  /* ----- أطفال وحروف ----- */
  TC('ws-arabic-letters', 'ورقة حروف عربية', 'أطفال وحروف', 1240, 1754, _bgS('#ffffff'), [
    ..._wsHead('حروفي العربية', 'تتبّع الحرف ثم اكتبه بنفسك ✏️', '#d97706', '#f59e0b'),
    ...[['أ', 'أسد 🦁'], ['ب', 'بطة 🦆'], ['ت', 'تفاح 🍎'], ['ث', 'ثعلب 🦊'], ['ج', 'جمل 🐪'], ['ح', 'حصان 🐴']].flatMap(([ch, word], i) => {
      const y = 470 + i * 205;
      return [
        _sh('rrect', 90, y, 1060, 175, i % 2 ? '#fff7ed' : '#fef3c7', { rad: 26 }),
        _sh('ellipse', 970, y + 22, 132, 132, '#d97706'),
        _tx(ch, 970, y + 38, 132, 84, '#ffffff', { font: 'Amiri', w: 700 }),
        _tx(word, 640, y + 55, 300, 52, '#7c2d12', { align: 'right', w: 900 }),
        _tx(ch + '   ' + ch + '   ' + ch, 130, y + 40, 460, 92, '#d8c8a8', { font: 'Amiri', w: 700 }),
        _ln(130, y + 145, 460, '#e8d8b8', 3),
      ];
    }),
    _tx('أحسنت يا بطل! ⭐⭐⭐', 320, 1720, 600, 40, '#d97706', { w: 900 }),
  ]),
  TC('ws-numbers', 'ورقة أرقام وأعداد', 'أطفال وحروف', 1240, 1754, _bgS('#ffffff'), [
    ..._wsHead('أرقامي الجميلة', 'عدّ النجوم واكتب الرقم ⭐', '#2563eb', '#06b6d4'),
    ...Array.from({ length: 10 }, (_, i) => {
      const x = 90 + (i % 2) * 545, y = 470 + Math.floor(i / 2) * 245;
      return [
        _sh('rrect', x, y, 515, 215, i % 2 ? '#eff6ff' : '#ecfeff', { rad: 26 }),
        _tx(String(i + 1), x + 360, y + 35, 130, 110, '#2563eb', { w: 900 }),
        _tx('★'.repeat(Math.min(i + 1, 5)) + (i >= 5 ? '\n' + '★'.repeat(i - 4) : ''), x + 30, y + 45, 310, 52, '#f5a623', { w: 900, lh: 1.2 }),
      ];
    }).flat(),
    _tx('عدّ بصوت عالٍ من ١ إلى ١٠ 🎵', 320, 1720, 600, 40, '#2563eb', { w: 900 }),
  ]),
  TC('ws-shapes-colors', 'أشكال وألوان', 'أطفال وحروف', 1240, 1754, _bgS('#ffffff'), [
    ..._wsHead('الأشكال والألوان', 'تعرّف على الشكل ولوّنه بلونه 🎨', '#db2777', '#f97316'),
    ...[['ellipse', 'دائرة', '#ef4444', 'أحمر'], ['rect', 'مربع', '#3b82f6', 'أزرق'], ['triangle', 'مثلث', '#22c55e', 'أخضر'],
        ['star', 'نجمة', '#f5a623', 'ذهبي'], ['heart', 'قلب', '#ec4899', 'وردي'], ['diamond', 'معين', '#8b5cf6', 'بنفسجي']]
      .flatMap(([shape, name, col, cname], i) => {
        const x = 90 + (i % 2) * 545, y = 470 + Math.floor(i / 2) * 400;
        return [
          _sh('rrect', x, y, 515, 365, '#fdf4ff', { rad: 30 }),
          _sh(shape, x + 165, y + 45, 185, 185, col),
          _tx(name + ' • ' + cname, x + 40, y + 265, 435, 52, '#3a2440', { w: 900 }),
        ];
      }),
    _tx('ما شكلك المفضل؟ ارسمه هنا 👇', 270, 1700, 700, 42, '#db2777', { w: 900 }),
  ]),
  TC('ws-animals', 'حيواناتي الأليفة', 'أطفال وحروف', 1240, 1754, _bgS('#f0fdf4'), [
    ..._wsHead('حيواناتي الأليفة', 'اقرأ الاسم وقلّد صوت الحيوان 🐾', '#059669', '#84cc16'),
    ...[['🦁', 'أسد', 'ملك الغابة'], ['🐘', 'فيل', 'خرطوم طويل'], ['🦋', 'فراشة', 'أجنحة ملوّنة'], ['🐰', 'أرنب', 'يقفز بسرعة'], ['🦆', 'بطة', 'تسبح في الماء'], ['🐴', 'حصان', 'يجري في الحقل']]
      .flatMap(([emo, name, desc], i) => {
        const x = 90 + (i % 2) * 545, y = 470 + Math.floor(i / 2) * 400;
        return [
          _sh('rrect', x, y, 515, 365, '#ffffff', { rad: 30, shadow: _soft }),
          _tx(emo, x + 145, y + 35, 225, 175, '#000000', { w: 400 }),
          _tx(name, x + 40, y + 235, 435, 62, '#065f46', { w: 900 }),
          _tx(desc, x + 40, y + 305, 435, 36, '#7a9a8a', { w: 600 }),
        ];
      }),
    _tx('أي حيوان تحب أكثر؟ 💚', 320, 1700, 600, 42, '#059669', { w: 900 }),
  ]),
  TC('en-tracing', 'تتبع الحروف الإنجليزية', 'أطفال وحروف', 1240, 1754, _bgS('#ffffff'), [
    ..._wsHead('English Letters', 'Trace the letters Aa – Ff ✏️', '#6d28d9', '#db2777'),
    ...[['A', 'a', 'Apple 🍎'], ['B', 'b', 'Butterfly 🦋'], ['C', 'c', 'Cat 🐱'], ['D', 'd', 'Dog 🐶'], ['E', 'e', 'Elephant 🐘'], ['F', 'f', 'Fish 🐠']]
      .flatMap(([U, l, word], i) => {
        const y = 470 + i * 205;
        return [
          _sh('rrect', 90, y, 1060, 175, i % 2 ? '#fdf4ff' : '#f5f3ff', { rad: 26 }),
          _sh('ellipse', 90, y + 22, 132, 132, '#6d28d9'),
          _tx(U + l, 90, y + 55, 132, 62, '#ffffff', { w: 900 }),
          _tx(word, 260, y + 58, 330, 46, '#4c1d95', { align: 'left', w: 800 }),
          _tx((U + l + '   ').repeat(3).trim(), 640, y + 42, 470, 88, '#d8ccf0', { align: 'left', w: 900 }),
          _ln(640, y + 148, 470, '#e3dcf5', 3),
        ];
      }),
    _tx('Great job! ⭐⭐⭐', 320, 1720, 600, 44, '#6d28d9', { w: 900 }),
  ]),
  TC('en-alphabet', 'لوحة الحروف الإنجليزية', 'أطفال وحروف', 1754, 1240, _bgG('#312e81', '#7c3aed', 140), [
    _tx('Alphabet Chart', 377, 55, 1000, 92, '#ffffff', { w: 900 }),
    _tx('لوحة الحروف الإنجليزية من A إلى Z', 477, 165, 800, 42, '#ddd6fe', { w: 700 }),
    _bfly(90, 60, 200, 160), _bfly(1470, 60, 200, 160),
    ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').flatMap((ch, i) => {
      const cols = ['#ff8906', '#e53170', '#06b6d4', '#84cc16', '#f5a623', '#8b5cf6'];
      const x = 90 + (i % 7) * 228, y = 280 + Math.floor(i / 7) * 225;
      return [
        _sh('rrect', x, y, 205, 200, '#ffffff', { rad: 28 }),
        _tx(ch + ch.toLowerCase(), x + 10, y + 42, 185, 88, cols[i % 6], { w: 900 }),
      ];
    }),
    _tx('Sing the ABC song 🎵', 577, 1150, 600, 44, '#ffd43b', { w: 900 }),
  ]),
  TC('en-phonics', 'كلمات إنجليزية مصورة', 'أطفال وحروف', 1240, 1754, _bgS('#fffbeb'), [
    ..._wsHead('My First Words', 'كلماتي الإنجليزية الأولى 🔤', '#d97706', '#e53170'),
    ...[['🍎', 'Apple', 'تفاحة'], ['🦋', 'Butterfly', 'فراشة'], ['🌞', 'Sun', 'شمس'], ['🌙', 'Moon', 'قمر'], ['⭐', 'Star', 'نجمة'], ['🌸', 'Flower', 'وردة']]
      .flatMap(([emo, en, ar], i) => {
        const x = 90 + (i % 2) * 545, y = 470 + Math.floor(i / 2) * 400;
        return [
          _sh('rrect', x, y, 515, 365, '#ffffff', { rad: 30, shadow: _soft }),
          _tx(emo, x + 145, y + 30, 225, 165, '#000000', { w: 400 }),
          _tx(en, x + 40, y + 225, 435, 62, '#92400e', { w: 900 }),
          _tx(ar, x + 40, y + 300, 435, 40, '#b45309', { w: 700 }),
        ];
      }),
    _tx('Say it out loud! 🗣️', 320, 1700, 600, 44, '#d97706', { w: 900 }),
  ]),
  /* ----- رسوم تلوين ----- */
  TC('color-butterfly', 'تلوين فراشة كبيرة', 'رسوم تلوين', 1240, 1754, _bgS('#ffffff'), [
    _tx('لوّن الفراشة 🦋', 220, 80, 800, 84, '#111111', { w: 900 }),
    _tx('استخدم ألوانك المفضلة واجعلها تطير!', 220, 195, 800, 40, '#555555', { w: 600 }),
    _outline('butterfly', 170, 380, 900, 760, { sw: 9 }),
    _outline('ellipse', 250, 520, 170, 170), _outline('ellipse', 820, 520, 170, 170),
    _outline('ellipse', 330, 830, 130, 130), _outline('ellipse', 780, 830, 130, 130),
    _outline('flower', 120, 1280, 240, 240), _outline('flower', 880, 1280, 240, 240),
    _outline('sun', 90, 300, 190, 190), _outline('cloud', 880, 300, 280, 180),
    _outline('heart', 540, 1350, 160, 150),
    _tx('الاسم: ..............................', 320, 1620, 600, 42, '#333333', { w: 700 }),
  ]),
  TC('color-flower', 'تلوين وردة وحديقة', 'رسوم تلوين', 1240, 1754, _bgS('#ffffff'), [
    _tx('لوّن الحديقة 🌸', 220, 80, 800, 84, '#111111', { w: 900 }),
    _tx('وردة كبيرة تنتظر ألوانك الجميلة', 220, 195, 800, 40, '#555555', { w: 600 }),
    _outline('flower', 320, 330, 600, 600, { sw: 9 }),
    _outline('ellipse', 520, 530, 200, 200),
    _outline('leaf', 250, 1000, 300, 300, { r: -25 }), _outline('leaf', 700, 1000, 300, 300, { r: 25 }),
    _ln(610, 930, 20, '#111111', 8),
    _outline('butterfly', 120, 380, 260, 220), _outline('butterfly', 870, 380, 260, 220),
    _outline('sun', 950, 90, 200, 200), _outline('cloud', 90, 110, 300, 190),
    _outline('flower', 140, 1330, 200, 200), _outline('flower', 900, 1330, 200, 200),
    _tx('الاسم: ..............................', 320, 1620, 600, 42, '#333333', { w: 700 }),
  ]),
  TC('color-animals', 'تلوين حيوانات لطيفة', 'رسوم تلوين', 1240, 1754, _bgS('#ffffff'), [
    _tx('لوّن الحيوانات 🐾', 220, 80, 800, 84, '#111111', { w: 900 }),
    _tx('أصدقاؤنا اللطيفون يحبون الألوان', 220, 195, 800, 40, '#555555', { w: 600 }),
    _outline('butterfly', 420, 320, 400, 340, { sw: 8 }),
    _outline('heart', 130, 420, 220, 210), _outline('star', 900, 420, 220, 220, { star: 5 }),
    _outline('cloud', 120, 800, 380, 240), _outline('sun', 880, 800, 240, 240),
    _outline('flower', 480, 830, 280, 280),
    _outline('moon', 150, 1200, 240, 240), _outline('leaf', 850, 1200, 260, 260, { r: 20 }),
    _outline('sparkle', 520, 1250, 200, 200),
    _tx('الاسم: ..............................', 320, 1620, 600, 42, '#333333', { w: 700 }),
  ]),
  TC('color-mandala', 'تلوين ماندالا', 'رسوم تلوين', 1240, 1754, _bgS('#ffffff'), [
    _tx('ماندالا للتلوين 🌀', 220, 80, 800, 84, '#111111', { w: 900 }),
    _tx('لوّن بهدوء واستمتع بالتفاصيل', 220, 195, 800, 40, '#555555', { w: 600 }),
    _outline('ellipse', 220, 420, 800, 800, { sw: 8 }),
    _outline('ellipse', 320, 520, 600, 600), _outline('ellipse', 420, 620, 400, 400),
    _outline('flower', 470, 670, 300, 300, { sw: 7 }),
    _outline('ellipse', 570, 770, 100, 100),
    ...Array.from({ length: 8 }, (_, i) => {
      const a = i * Math.PI / 4;
      return _outline('ellipse', 620 + Math.cos(a) * 330 - 55, 820 + Math.sin(a) * 330 - 55, 110, 110);
    }),
    ...Array.from({ length: 8 }, (_, i) => {
      const a = i * Math.PI / 4 + Math.PI / 8;
      return _outline('star', 620 + Math.cos(a) * 250 - 45, 820 + Math.sin(a) * 250 - 45, 90, 90, { star: 5 });
    }),
    _outline('butterfly', 110, 1350, 240, 200), _outline('butterfly', 890, 1350, 240, 200),
    _tx('الاسم: ..............................', 320, 1620, 600, 42, '#333333', { w: 700 }),
  ]),
);

const TEMPLATE_CATEGORIES = ['الكل', ...new Set(TEMPLATES.map(t => t.cat || 'عام'))];

function loadTemplate(t) {
  state.canvas = {
    width: t.w, height: t.h,
    bg: t.bg.bg || '#ffffff',
    bgType: t.bg.type === 'gradient' ? 'gradient' : 'solid',
    pattern: 'none',
    patternColor: '#6d5ef0',
    gradient: t.bg.gradient || { type: 'linear', angle: 45, stops: [{ color: '#6d5ef0', pos: 0 }, { color: '#9d5cff', pos: 1 }] },
  };
  const objs = t.objs.map(o => Object.assign({ id: uid(), locked: false, visible: true, rotation: 0, opacity: 1, flipH: false, flipV: false }, o));
  objs.forEach(o => { if (o.type === 'text' && o.autoH !== false) recalcTextH(o); });
  state.pages = [{ id: uid(), name: t.name, objects: objs }];
  state.pageIdx = 0;
  state.objects = objs;
  state.selection = [];
  zoomFit();
  renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
  recordRecentTemplate(t.id);
  toast('تم فتح القالب: ' + t.name, 'layout');
}

/* =====================================================================
   PROMPT GENERATION (API مجانية — pollinations.ai)
   ===================================================================== */
const PRO = {
  gallery: (window.INAM_GALLERY || []),
  uploaded: [],
  apiPhotos: [],
  quote: null,
  palette: null,
  paletteBase: '#6d5ef0',
  paletteMode: 'متمم',
  copied: [],
  words: [],
  gen: [],
  genState: { prompt: '', style: 'مائي', ratio: 'غلاف كتاب', model: 'sana', lighting: 'ناعم', layout: 'عادي', palette: 'ذهبي أبيض', quality: 'احترافي' },
};

/* =====================================================================
   AI ASSISTANT — ذكاء اصطناعي ذكي (GPT / Gemini / Muse محلي)
   يفهم طلبك ويكتب الـ prompt الاحترافي للتصميم تلقائياً
   ===================================================================== */
const AI_KEYS_KEY = 'inam-ai-keys';
const AI_SETTINGS_KEY = 'inam-ai-settings';
const AI = {
  keys: { openai: '', gemini: '' },
  settings: { provider: 'local', active: true },
  load() {
    try {
      const k = JSON.parse(localStorage.getItem(AI_KEYS_KEY) || '{}');
      this.keys.openai = k.openai || '';
      this.keys.gemini = k.gemini || '';
    } catch {}
    try {
      const st = JSON.parse(localStorage.getItem(AI_SETTINGS_KEY) || '{}');
      this.settings.provider = st.provider || 'local';
      this.settings.active = st.active !== false;
    } catch {}
  },
  saveKeys() { localStorage.setItem(AI_KEYS_KEY, JSON.stringify(this.keys)); },
  saveSettings() { localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(this.settings)); },
  hasProvider() {
    if (this.settings.provider === 'openai' && this.keys.openai) return true;
    if (this.settings.provider === 'gemini' && this.keys.gemini) return true;
    return true; // local always available
  },
};
AI.load();

/* ---------- محرك الذكاء المحلي الذكي (Muse-like) ---------- */
function localAIWrite(request, style, layout, palette) {
  // محرك ذكي محلي يفهم الطلب ويبني prompt احترافي مفصل
  const subject = request.trim();
  const styleKw = GEN_STYLE_KW[style] || GEN_STYLE_KW['مائي'];
  let layoutKw = '';
  if (layout === 'أمامي وخلفي') layoutKw = 'book cover design, front and back views side by side, open book spread layout, symmetrical balanced composition, professional cover artwork, clear central subject';
  else if (layout === 'غلاف كتاب') layoutKw = 'book cover design, vertical portrait composition, large central subject, elegant balanced layout, professional cover artwork, clear focal point';
  else if (layout === 'بانر') layoutKw = 'wide banner design, horizontal composition, balanced wide layout, professional, clear focal point';
  else if (layout === 'قصة') layoutKw = 'vertical full height story layout, tall composition, professional, clear focal point';
  else layoutKw = 'centered balanced composition, clear focal point, professional design, harmonious framing';
  let paletteKw = '';
  if (palette === 'ذهبي أبيض') paletteKw = 'gold and white color palette, elegant luxurious tones, golden accents, clean bright background, harmonious';
  else if (palette === 'بنفسجي غامق') paletteKw = 'deep purple and gold color palette, luxurious royal elegant tones, rich harmonious colors';
  else if (palette === 'ألوان زاهية') paletteKw = 'vibrant bright colorful palette, energetic, lively, harmonious saturated colors';
  else if (palette === 'ألوان باردة') paletteKw = 'cool calming color palette, soft blues and pastel tones, serene, harmonious';
  else if (palette === 'ألوان دافئة') paletteKw = 'warm earthy color palette, cozy inviting tones, rich harmonious colors';
  return `${styleKw}, ${subject}, ${layoutKw}, ${paletteKw}, soft diffused lighting, gentle shadows, balanced exposure, masterpiece, best quality, ultra detailed, professional composition, high resolution, sharp, polished, 4k, intricate detail, no people, no hands, no text, no watermark, no signature, no blurry, no distorted, no ugly`;
}

/* ---------- طلب GPT (OpenAI) ---------- */
async function aiAskOpenAI(request, style, layout, palette) {
  const key = AI.keys.openai;
  if (!key) throw new Error('لم تضف مفتاح OpenAI');
  const sys = 'You are a professional AI art prompt engineer. The user gives you a design request in Arabic or English. You translate and expand it into a single, highly detailed, professional English prompt for an AI image generator (Stable Diffusion / Flux style). Output ONLY the English prompt, no explanations, no quotes. Use rich art terminology: style, composition, lighting, color palette, quality. Keep it under 60 words.';
  const userMsg = `Design request: "${request}"
Art style: ${style}
Layout: ${layout}
Palette: ${palette}

Write the professional English image prompt:`;
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: sys },
        { role: 'user', content: userMsg },
      ],
      temperature: 0.8,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error('OpenAI: ' + (err.slice(0, 80)));
  }
  const data = await res.json();
  return data.choices[0].message.content.trim();
}

/* ---------- طلب Gemini (Google) ---------- */
async function aiAskGemini(request, style, layout, palette) {
  const key = AI.keys.gemini;
  if (!key) throw new Error('لم تضف مفتاح Gemini');
  const sys = 'You are a professional AI art prompt engineer. Convert the user design request into a single detailed professional English prompt for an AI image generator. Output ONLY the English prompt, no explanations. Under 60 words.';
  const userMsg = `Design request: "${request}". Style: ${style}. Layout: ${layout}. Palette: ${palette}. Write the English image prompt:`;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: sys + '\n\n' + userMsg }] }],
      generationConfig: { temperature: 0.8, maxOutputTokens: 200 },
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error('Gemini: ' + (err.slice(0, 80)));
  }
  const data = await res.json();
  return data.candidates[0].content.parts[0].text.trim();
}

/* ---------- الذكاء الذكي: يكتب الـ prompt الاحترافي ---------- */
async function aiWritePrompt(request) {
  const g = PRO.genState;
  if (AI.settings.provider === 'openai' && AI.keys.openai) {
    return await aiAskOpenAI(request, g.style, g.layout, g.palette);
  }
  if (AI.settings.provider === 'gemini' && AI.keys.gemini) {
    return await aiAskGemini(request, g.style, g.layout, g.palette);
  }
  // محلي ذكي
  return localAIWrite(request, g.style, g.layout, g.palette);
}

/* ---------- الذكاء الذكي: يكتب نص التصميم (المحتوى) ---------- */
async function aiWriteCopy(request) {
  const key = AI.keys.openai;
  if (key) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a professional copywriter. Write short, punchy Arabic design text/captions based on the request. Output 4 short lines, no numbering, no quotes.' },
          { role: 'user', content: request },
        ],
        temperature: 0.9,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      return data.choices[0].message.content.trim().split('\n').filter(x => x.trim()).slice(0, 4);
    }
  }
  // محلي
  const samples = [
    `${request} — إبداع بلا حدود`,
    `${request}: حيث يلتقي الفن بالاحتراف`,
    `اختر ${request} وابنِ ثقة من أول نظرة`,
    `${request}: تفاصيل صغيرة، أثر كبير`,
  ];
  return samples;
}

/* ---------- تبديل لوحة التوليد على الهاتف ---------- */
function toggleGenPanel() {
  const isOpen = $('#left').classList.contains('open');
  if (!isOpen) {
    leftTab = 'generate';
    renderLeft();
    openMobilePanel('left');
  } else {
    closeMobilePanels();
  }
}

/* ---------- الذكاء يكتب الـ prompt ويولّد التصميم ---------- */
async function aiWrite() {
  const ta = $('#genPrompt');
  const request = (ta && ta.value) || PRO.genState.prompt;
  if (!request || request.trim().length < 3) { toast('اكتب ما تريده أولاً ليفهمه الذكاء', 'x'); return; }
  const st = $('#genStatusTxt');
  const badge = $('#apiBadge');
  if (st) st.textContent = 'الذكاء يفكر ويكتب الـ prompt...';
  badge.className = 'api-badge busy'; $('#apiBadgeTxt').textContent = 'ذكاء اصطناعي';
  try {
    const prompt = await aiWritePrompt(request);
    PRO.genState.prompt = prompt;
    if (ta) ta.value = prompt;
    if (st) st.textContent = 'تم كتابة الـ prompt الاحترافي بواسطة الذكاء — اضغط ولّد';
    toast('كتب الذكاء الـ prompt الاحترافي', 'sparkle');
    // عرض الـ prompt الناتج
    const results = $('#genResults');
    if (results) results.innerHTML = `<div class="ai-out"><div class="ai-out-label">${icon('sparkle', 'ic-sm')} الـ prompt الذي كتبه الذكاء:</div><div class="ai-out-text">${escapeHtml(prompt)}</div><button class="btn btn-primary" data-action="ai-gen" style="margin-top:10px;width:100%">${icon('image', 'ic-sm')} ولّد بالـ prompt الذكي</button></div>`;
  } catch (e) {
    toast('تعذّر الذكاء: ' + e.message, 'x');
    if (st) st.textContent = 'اكتب الوصف واضغط توليد';
  }
}
async function aiCopy() {
  const ta = $('#genPrompt');
  const request = (ta && ta.value) || PRO.genState.prompt;
  if (!request || request.trim().length < 3) { toast('اكتب طلبك أولاً', 'x'); return; }
  const st = $('#genStatusTxt');
  if (st) st.textContent = 'الذكاء يكتب نصوص التصميم...';
  try {
    const lines = await aiWriteCopy(request);
    PRO.copied = lines;
    if (leftTab !== 'pro') { leftTab = 'pro'; renderLeft(); }
    if (window.innerWidth < 768) { closeMobilePanels(); openMobilePanel('left'); }
    renderPro();
    if (st) st.textContent = 'تم كتابة نصوص التصميم بواسطة الذكاء — اضغط + لإضافة النص إلى التصميم';
    toast('كتب الذكاء نصوص التصميم', 'sparkle');
  } catch (e) {
    toast('تعذّر الذكاء: ' + e.message, 'x');
    if (st) st.textContent = 'اكتب الوصف واضغط توليد';
  }
}
// زر توليد بالـ prompt الذكي
document.addEventListener('click', e => {
  const ag = e.target.closest('[data-action="ai-gen"]');
  if (ag) { generateGallery(PRO.genState.prompt); }
});

/* ---------- إعدادات الذكاء ---------- */
function openAISettings() {
  $('#aiModal').classList.remove('hidden');
  $('#aiOpenai').value = AI.keys.openai;
  $('#aiGemini').value = AI.keys.gemini;
  $$('#aiModal [data-ai-provider]').forEach(b => b.classList.toggle('active', b.dataset.aiProvider === AI.settings.provider));
}
function applyAISettings() {
  AI.keys.openai = $('#aiOpenai').value.trim();
  AI.keys.gemini = $('#aiGemini').value.trim();
  AI.saveKeys();
  AI.saveSettings();
  toast('تم تحديث إعدادات الذكاء', 'check');
}
document.addEventListener('click', e => {
  const pv = e.target.closest('[data-ai-provider]');
  if (pv) {
    AI.settings.provider = pv.dataset.aiProvider;
    $$('#aiModal [data-ai-provider]').forEach(b => b.classList.remove('active'));
    pv.classList.add('active');
    AI.saveSettings();
  }
});

const GEN_STYLE_KW = {
  'مائي': 'exquisite watercolor illustration, soft flowing washes, delicate brushwork, artistic, elegant, gallery quality',
  'واقعي': 'hyper realistic professional photography, ultra sharp, 8k detail, natural depth of field, cinematic',
  'فني': 'fine digital art, painterly illustration, rich saturated colors, detailed, museum quality artwork',
  'رسومي': 'clean flat vector illustration, modern minimalist design, crisp professional, flat design aesthetic',
  'رسمة': 'detailed hand drawn ink illustration, fine line art, elegant sketch, artistic, intricate detail',
  'كارتون': 'professional stylized cartoon illustration, vibrant, appealing, clean shapes, high detail, charming',
  'ثلاثي الأبعاد': 'high quality 3D render, octane render, soft global lighting, cinematic depth, ultra detailed',
  'فوتوغرافي': 'professional studio product photography, soft box lighting, sharp focus, realistic, high detail',
  'فينتاج': 'vintage retro illustration, nostalgic warm tones, classic artistic style, detailed, atmospheric',
};
const GEN_RATIO = {
  'مربّع': [1024, 1024], 'عريض': [1344, 768], 'طولي': [768, 1344], '4:3': [1280, 960],
  'غلاف كتاب': [1024, 1536], 'أمامي وخلفي': [1600, 900], 'بانر': [1440, 720], 'قصة': [768, 1344],
};
const GEN_LIGHTING_KW = {
  'ناعم': 'soft diffused lighting, gentle shadows, balanced exposure',
  'درامي': 'dramatic lighting, strong contrast, moody, cinematic lighting',
  'مشرق': 'bright vivid lighting, vibrant, well-lit, energetic',
  'دافئ': 'warm golden lighting, cozy atmosphere, soft warm tones',
  'طبيعي': 'natural daylight, realistic ambient lighting',
};
const GEN_QUALITY = 'masterpiece, best quality, ultra detailed, professional composition, high resolution, sharp, polished, 4k';
const GEN_NEG = 'low quality, blurry, distorted, deformed, ugly, messy, text, watermark, signature, jpeg artifacts';
const GEN_EXAMPLES = [
  'غلاف كتاب أمامي وخلفي مرسوم عليه فراشات بألوان مائية',
  'غلاف كتاب خيالي مرسوم عليه فراشات ملونة وأسلاك ذهبية',
  'صورة لقطة حيوان أليف لطيف بخلفية ضبابية',
  'تصميم شعار لمشروع قهوة احترافي بأسلوب مائي',
  'بانر دعائي لعطلة نهاية الأسبوع بألوان زاهية',
  'صورة منتج لزجاجة عطر فاخرة بإضاءة استوديو',
  'رسم توضيحي لحديقة زهور ملونة بأسلوب مائي',
  'غلاف ألبوم موسيقي بأسلوب فني جريء',
  'بطاقة معايدة عيد ميلاد بفراشات وزهور',
  'تصميم شعار لمشروع نحل بأسلوب رسومي',
];

/* ---------- محرك بناء prompt احترافي ذكي جداً ---------- */
function buildPrompt(raw) {
  const s = PRO.genState;
  const subject = raw.trim();
  const style = GEN_STYLE_KW[s.style] || GEN_STYLE_KW['مائي'];
  const lighting = GEN_LIGHTING_KW[s.lighting] || GEN_LIGHTING_KW['ناعم'];

  // تكوين احترافي مفصل حسب النوع
  let layout = '';
  if (s.layout === 'أمامي وخلفي') {
    layout = 'book cover design, front and back views side by side, open book spread layout, symmetrical balanced composition, professional cover artwork, clear central subject';
  } else if (s.layout === 'غلاف كتاب') {
    layout = 'book cover design, vertical portrait composition, large central subject, elegant balanced layout, professional cover artwork, clear focal point';
  } else if (s.layout === 'بانر') {
    layout = 'wide banner design, horizontal composition, balanced wide layout, professional, clear focal point';
  } else if (s.layout === 'قصة') {
    layout = 'vertical full height story layout, tall composition, professional, clear focal point';
  } else {
    layout = 'centered balanced composition, clear focal point, professional design, harmonious framing';
  }

  // ألوان مفصلة
  let palette = '';
  if (s.palette === 'ذهبي أبيض') {
    palette = 'gold and white color palette, elegant luxurious tones, golden accents, clean bright background, harmonious';
  } else if (s.palette === 'بنفسجي غامق') {
    palette = 'deep purple and gold color palette, luxurious royal elegant tones, rich harmonious colors';
  } else if (s.palette === 'ألوان زاهية') {
    palette = 'vibrant bright colorful palette, energetic, lively, harmonious saturated colors';
  } else if (s.palette === 'ألوان باردة') {
    palette = 'cool calming color palette, soft blues and pastel tones, serene, harmonious';
  } else if (s.palette === 'ألوان دافئة') {
    palette = 'warm earthy color palette, cozy inviting tones, rich harmonious colors';
  }

  // مستوى الذكاء / الجودة
  const qual = s.quality === 'فائق'
    ? 'masterpiece, best quality, ultra detailed, extremely high resolution, professional, refined, polished, 4k, intricate detail'
    : s.quality === 'احترافي'
    ? 'masterpiece, best quality, highly detailed, professional, sharp, polished, high resolution'
    : 'high quality, detailed, clean, professional';

  // نص النفي (كجزء من الوصف، لأن negative paid)
  const avoid = 'no people, no hands, no text, no watermark, no signature, no blurry, no distorted, no ugly';

  // تجميع مرتب: الأسلوب أولاً ثم الموضوع ثم التكوين ثم الألوان ثم الإضاءة ثم الجودة ثم النفي
  return [style, subject, layout, palette, lighting, qual, avoid].filter(Boolean).join(', ');
}
function pollUrl(prompt, w, h, seed, model) {
  const full = buildPrompt(prompt);
  const m = (model && model !== 'flux' && model !== 'turbo') ? model : 'sana';
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(full)}?width=${w}&height=${h}&nologo=true&seed=${seed || uid()}&model=${m}`;
}
const GEN_MIN_INTERVAL = 46000; // 1 صورة كل 45 ثانية (حد Pollinations المجاني)
let genLastTs = 0;
function genWait() {
  const wait = GEN_MIN_INTERVAL - (Date.now() - genLastTs);
  return wait > 0 ? wait : 0;
}
async function generateGallery(prompt) {
  if (!prompt || prompt.trim().length < 3) { toast('اكتب وصفاً لما تريد توليده', 'x'); return; }
  if (PRO.genQueue > 0) { toast('جارٍ توليد صور سابقة... انتظر', 'x'); return; }
  const badge = $('#apiBadge');
  badge.className = 'api-badge busy'; $('#apiBadgeTxt').textContent = 'توليد ذكي';
  PRO.gen = [];
  PRO.genQueue = 1;
  renderGen();
  const { ratio, model } = PRO.genState;
  const [w, h] = GEN_RATIO[ratio] || GEN_RATIO['غلاف كتاب'];
  for (let i = 0; i < 4; i++) {
    const item = { id: uid(), url: null, status: 'loading' };
    PRO.gen.push(item);
    renderGen();
    const wait = genWait();
    if (wait > 0) {
      const idx = i;
      $('#genStatusTxt') && ($('#genStatusTxt').textContent = 'انتظار الحد المسموح... ' + Math.round(wait / 1000) + ' ثانية');
      await new Promise(r => setTimeout(r, wait));
    }
    const url = pollUrl(prompt.trim(), w, h, uid() + i, model);
    genLastTs = Date.now();
    const img = await ensureImage(url, 240000);
    item.url = url;
    item.status = img ? 'done' : 'error';
    renderGen();
    if (img) { badge.className = 'api-badge on'; $('#apiBadgeTxt').textContent = 'API متصل'; }
  }
  PRO.genQueue = 0;
  if (!PRO.gen.some(g => g.status === 'done')) toast('تعذّر التوليد — حاول لاحقاً أو بوصف آخر', 'x');
}
async function generateDesign(prompt) {
  if (!prompt || prompt.trim().length < 3) { toast('اكتب وصفاً للتصميم الذي تريده', 'x'); return; }
  if (PRO.genQueue > 0) { toast('جارٍ توليد صور سابقة... انتظر', 'x'); return; }
  const badge = $('#apiBadge');
  badge.className = 'api-badge busy'; $('#apiBadgeTxt').textContent = 'توليد تصميم';
  toast('جارٍ توليد تصميم احترافي بذكاء...', 'sparkle');
  const s = PRO.genState;
  const wait = genWait();
  if (wait > 0) await new Promise(r => setTimeout(r, wait));
  const [w, h] = (s.layout === 'أمامي وخلفي') ? [1600, 900] : [1080, 1080];
  const url = pollUrl(prompt.trim() + ', professional design background, no text, elegant, clean', w, h, uid(), s.model);
  genLastTs = Date.now();
  const img = await ensureImage(url, 240000);
  badge.className = 'api-badge on'; $('#apiBadgeTxt').textContent = 'API متصل';
  if (!img) { toast('تعذّر توليد التصميم — حاول لاحقاً', 'x'); return; }

  const canvasW = (s.layout === 'أمامي وخلفي') ? 1600 : 1080;
  const canvasH = (s.layout === 'أمامي وخلفي') ? 900 : 1080;
  state.canvas = { width: canvasW, height: canvasH, bg: '#ffffff', bgType: 'solid', pattern: 'none', patternColor: '#d4af37',
    gradient: { type: 'linear', angle: 45, stops: [{ color: '#d4af37', pos: 0 }, { color: '#9d5cff', pos: 1 }] } };
  const bg = newImage(url, 0, 0, canvasW, canvasH, 'خلفية مولدة');
  state.objects = [bg];
  if (s.layout === 'أمامي وخلفي') {
    const line = newShape('rect', canvasW / 2 - 3, 0, 6, canvasH);
    line.fill = { type: 'solid', color: '#ffffff' }; line.shadow = { ...NO_SHADOW };
    const lbl1 = newText(60, 40, 'الوجه الأمامي', 36, 800);
    lbl1.align = 'center'; lbl1.fontFamily = 'Cairo'; lbl1.color = '#ffffff'; recalcTextH(lbl1);
    const lbl2 = newText(canvasW / 2 + 60, 40, 'الوجه الخلفي', 36, 800);
    lbl2.align = 'center'; lbl2.fontFamily = 'Cairo'; lbl2.color = '#ffffff'; recalcTextH(lbl2);
    state.objects.push(line, lbl1, lbl2);
  }
  const title = (prompt.trim() || 'تصميم احترافي').slice(0, 30);
  const t = newText(canvasW / 2 - 220, canvasH / 2 - 60, title, 80, 800);
  t.align = 'center'; t.fontFamily = 'Amiri'; t.color = '#ffffff';
  t.shadow = { enabled: true, color: '#000000', x: 0, y: 8, blur: 30, opacity: .5 };
  recalcTextH(t);
  const sub = newText(canvasW / 2 - 220, canvasH / 2 + 20, 'تم إنشاؤه بواسطة Inam Designer', 30, 700);
  sub.align = 'center'; sub.fontFamily = 'Cairo'; sub.color = 'rgba(255,255,255,.94)';
  sub.shadow = { enabled: true, color: '#000000', x: 0, y: 4, blur: 16, opacity: .4 };
  recalcTextH(sub);
  const circle = newShape('ellipse', canvasW - 260, canvasH * .15, 240, 240);
  circle.fill = { type: 'solid', color: '#ffffff' }; circle.opacity = .14; circle.shadow = { ...NO_SHADOW };
  const star = newShape('star', 100, canvasH * .62, 120, 120);
  star.fill = { type: 'solid', color: '#d4af37' }; star.rotation = 12; star.shadow = { ...NO_SHADOW };
  const btn = newShape('rrect', canvasW / 2 - 150, canvasH * .72, 300, 80);
  btn.fill = { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: '#d4af37', pos: 0 }, { color: '#f0cf5a', pos: 1 }] } };
  btn.radius = 40; btn.shadow = { enabled: true, color: '#000000', x: 0, y: 10, blur: 26, opacity: .35 };
  const btnT = newText(canvasW / 2 - 150, canvasH * .72 + 21, 'اكتشف المزيد', 30, 800);
  btnT.align = 'center'; btnT.fontFamily = 'Cairo'; btnT.color = '#3a2a00'; recalcTextH(btnT);
  state.objects.push(circle, star, btn, btnT, sub, t);
  state.pages = [{ id: uid(), name: 'تصميم مولّد', objects: state.objects }];
  state.pageIdx = 0;
  state.selection = [];
  zoomFit(); renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
  toast('تم توليد تصميم كامل احترافي', 'sparkle');
}

/* =====================================================================
   PRO SERVICES (خدمات احترافية)
   ===================================================================== */
const PICSUM_NATURE = [1015, 1018, 1019, 1036, 1043, 1059, 1062, 1074, 1080, 1067, 1037, 1038];
const PICSUM_CITY = [1069, 1084, 1067, 1039, 1066, 1071, 1044, 1059];
function fetchApiPhotos(cat) {
  setApiStatus('busy', 'اتصال بالـ API');
  const imgs = [];
  if (cat === 'عشوائي') {
    for (let i = 0; i < 6; i++) imgs.push(`https://picsum.photos/seed/${uid()}${i}/640/480`);
  } else {
    const ids = cat === 'طبيعة' ? PICSUM_NATURE : PICSUM_CITY;
    for (let i = 0; i < 6; i++) imgs.push(`https://picsum.photos/id/${ids[Math.floor(Math.random() * ids.length)]}/640/480`);
  }
  PRO.apiPhotos = imgs.map((url, i) => ({ id: uid(), url, name: cat === 'عشوائي' ? 'صورة ' + (i + 1) : cat }));
  renderPro();
  const st = $('#apiStatus');
  if (st) { st.className = 'service-status'; $('#apiStatusTxt').textContent = 'جارٍ جلب الصور من الـ API...'; }
  Promise.all(PRO.apiPhotos.map(p => ensureImage(p.url))).then(() => {
    setApiStatus('on', 'API متصل');
    renderPro();
  }).catch(() => setApiStatus('off', 'خدمات محلية'));
}
const QUOTES = [
  { q: 'الإبداع لا يعرف حدوداً، وكل فكرة عظيمة بدأت برسم على لوحة بيضاء.', a: 'Inam Designer' },
  { q: 'التصميم الجيد هو الذي يختفي، ويترك الرسالة تتحدث عن نفسها.', a: 'مبدأ تصميمي' },
  { q: 'البسيط هو الأصعب: لأنك تجرّد الفكرة حتى تبقى جوهرها.', a: 'مبدأ تصميمي' },
  { q: 'الألوان تتكلم، والخطوط تهمس، والتوازن هو من يجمعها في حوار.', a: 'مبدأ تصميمي' },
  { q: 'كل تفصيل صغير يساهم في الصورة الكاملة، فلا تهمل ما يبدو بسيطاً.', a: 'مبدأ تصميمي' },
  { q: 'الإتقان ليس مرحلة أخيرة، بل أسلوب يظهر في كل خطوة.', a: 'مبدأ تصميمي' },
];
async function fetchQuote() {
  setApiStatus('busy', 'اتصال بالـ API');
  try {
    const res = await fetch('https://api.quotable.io/random', { signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const d = await res.json();
      PRO.quote = { q: d.content, a: d.author };
    } else throw 0;
  } catch {
    PRO.quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    setApiStatus('off', 'خدمات محلية');
  }
  renderPro();
}
function hexToHsl(hex) {
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  const r = parseInt(hex.slice(0, 2), 16) / 255, g = parseInt(hex.slice(2, 4), 16) / 255, b = parseInt(hex.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > .5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h * 360, s, l];
}
function hslToHex(h, s, l) {
  h = (((h % 360) + 360) % 360) / 360;
  let r, g, b;
  if (s === 0) { r = g = b = l; }
  else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < .5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3); g = hue2rgb(p, q, h); b = hue2rgb(p, q, h - 1 / 3);
  }
  return '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
}
function generatePalette() {
  const [h, s, l] = hexToHsl(PRO.paletteBase);
  let cols = [];
  if (PRO.paletteMode === 'متمم') {
    cols = [hslToHex(h, clamp(s, .35, .9), .5), hslToHex(h + 180, clamp(s, .35, .9), .5),
      hslToHex(h, clamp(s * .7, .2, .85), .85), hslToHex(h + 180, clamp(s * .7, .2, .85), .85),
      hslToHex(h, clamp(s * .5, .15, .7), .65)];
  } else if (PRO.paletteMode === 'متناظر') {
    cols = [hslToHex(h, clamp(s, .35, .9), .5), hslToHex(h + 30, clamp(s, .35, .9), .55),
      hslToHex(h - 30, clamp(s, .35, .9), .55), hslToHex(h + 60, clamp(s * .8, .25, .85), .8),
      hslToHex(h - 60, clamp(s * .8, .25, .85), .8)];
  } else if (PRO.paletteMode === 'ثلاثي') {
    cols = [hslToHex(h, clamp(s, .35, .9), .5), hslToHex(h + 120, clamp(s, .35, .9), .55),
      hslToHex(h + 240, clamp(s, .35, .9), .5), hslToHex(h, clamp(s, .25, .8), .85),
      hslToHex(h + 120, clamp(s, .25, .8), .85)];
  } else {
    cols = [hslToHex(h, clamp(s, .4, .95), .35), hslToHex(h, clamp(s, .4, .95), .5),
      hslToHex(h, clamp(s, .4, .95), .65), hslToHex(h, clamp(s * .8, .3, .8), .8),
      hslToHex(h, clamp(s * .5, .2, .6), .92)];
  }
  PRO.palette = cols;
  renderPro();
}
function applyPaletteColor(hex) {
  const sel = selObjects();
  if (!sel.length) { state.canvas.bg = hex; state.canvas.bgType = 'solid'; }
  else {
    const o = sel[0];
    if (o.type === 'shape' || o.type === 'image' || o.type === 'icon') {
      o.fill = o.fill || { type: 'solid', color: '#888' };
      o.fill.type = 'solid'; o.fill.color = hex;
    } else if (o.type === 'text') { o.color = hex; }
  }
  render(); renderRight(); pushHistory();
  toast('تم تطبيق اللون ' + hex, 'palette');
}
function extractPaletteFromSelection() {
  const sel = selObjects();
  if (!sel.length || sel[0].type !== 'image') { toast('حدد صورة لاستخراج ألوانها', 'palette'); return; }
  const img = imgCache.get(sel[0].src);
  if (!img || !img.naturalWidth) { toast('الصورة لم تنتهِ من التحميل', 'palette'); return; }
  const sc = 48;
  const c = document.createElement('canvas');
  c.width = sc; c.height = sc;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0, sc, sc);
  let data;
  try { data = x.getImageData(0, 0, sc, sc).data; }
  catch { toast('لا يمكن تحليل هذه الصورة (أمن المتصفح)', 'palette'); return; }
  const buckets = {};
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const key = `${data[i] >> 4},${data[i + 1] >> 4},${data[i + 2] >> 4}`;
    buckets[key] = (buckets[key] || 0) + 1;
  }
  const sorted = Object.entries(buckets).sort((a, b) => b[1] - a[1]).slice(0, 8);
  PRO.palette = sorted.map(([k]) => {
    const [r, g, b] = k.split(',').map(v => Math.round((parseInt(v) + .5) * 16));
    return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
  });
  renderPro();
  toast('تم استخراج ألوان الصورة', 'palette');
}
const GRADIENTS = [
  ['أزرق عميق', '#667eea', '#764ba2', 135],
  ['وردي ناعم', '#ff9a9e', '#fecfef', 120],
  ['أرجواني متوهج', '#8e54e9', '#4776e6', 135],
  ['بحرية', '#2193b0', '#6dd5ed', 135],
  ['غيوم ليلية', '#0f2027', '#2c5364', 135],
  ['برتقالي دافئ', '#f12711', '#f5af19', 120],
  ['أخضر منعش', '#11998e', '#38ef7d', 120],
  ['وردي ذهبي', '#ee9ca7', '#ffdde1', 120],
  ['بنفسجي غامق', '#5f2c82', '#49a09d', 135],
  ['شمس الصباح', '#ff512f', '#f09819', 120],
  ['فراشة إنعام', '#ff8906', '#e53170', 135],
  ['وردي بنفسجي', '#e53170', '#9d5cff', 135],
  ['ذهبي وردي', '#d4af37', '#e53170', 120],
  ['سماء صافية', '#4dabf7', '#38d9a9', 135],
  ['لافندر', '#a18cd1', '#fbc2eb', 120],
  ['مرجاني', '#ff6b6b', '#ffa94d', 120],
  ['زمردي', '#0ba360', '#3cba92', 135],
  ['كحلي وردي', '#0f0e17', '#e53170', 150],
  ['خوخ كريمي', '#ffecd2', '#fcb69f', 120],
  ['عنبي', '#5f2c82', '#e53170', 140],
  ['فيروزي', '#11998e', '#38d9a9', 120],
  ['شمسي', '#ffd43b', '#ff8906', 120],
  ['فضي أنيق', '#e8eaf0', '#aab0c0', 135],
  ['شوكولاتة', '#7f5539', '#b08968', 135],
];
function applyGradient(g) {
  const sel = selObjects();
  if (!sel.length) {
    state.canvas.bgType = 'gradient';
    state.canvas.gradient = { type: 'linear', angle: g[3], stops: [{ color: g[1], pos: 0 }, { color: g[2], pos: 1 }] };
  } else {
    const o = sel[0];
    if (o.type === 'shape' || o.type === 'image' || o.type === 'icon') {
      o.fill.type = 'gradient';
      o.fill.gradient = { type: 'linear', angle: g[3], stops: [{ color: g[1], pos: 0 }, { color: g[2], pos: 1 }] };
    }
  }
  render(); renderRight(); pushHistory();
  toast('تم تطبيق التدرّج: ' + g[0], 'gradient');
}

/* =====================================================================
   DESIGN LIBRARY ADDITIONS — palettes, backgrounds, text effects, stickers
   ===================================================================== */
const PALETTE_PRESETS = [
  ['فراشة إنعام', ['#ff8906', '#e53170', '#0f0e17', '#ffb3c8', '#fff3e0']],
  ['ذهبي فاخر', ['#d4af37', '#f5d76e', '#1b1238', '#fff6d4', '#8a6d1f']],
  ['بنفسجي ملكي', ['#6d5ef0', '#9d5cff', '#2b1055', '#d0bfff', '#f4f1fc']],
  ['وردي ناعم', ['#f783ac', '#fbc2eb', '#7b2d5b', '#ffe3ec', '#fffaf5']],
  ['بحري هادئ', ['#12809c', '#38d9a9', '#0b3d5c', '#a8e6f0', '#e6f7fb']],
  ['طبيعة خضراء', ['#2f9e44', '#a9e34b', '#14532d', '#d3f9d8', '#f4fbf0']],
  ['غروب دافئ', ['#f97316', '#ef4444', '#7a1f1f', '#ffd9a8', '#fff7ed']],
  ['ليلي أنيق', ['#0f172a', '#1e3a8a', '#22d3ee', '#cbd5e1', '#f8fafc']],
  ['باستيل حالم', ['#a18cd1', '#fbc2eb', '#ff9a9e', '#fad0c4', '#fdf6f0']],
  ['أرضي طبيعي', ['#b08968', '#7f5539', '#3d2c07', '#e6ccb2', '#fdf8ee']],
];
const BG_PRESETS = [
  ['غروب الفراشة', 'gradient', '#ff8906', '#e53170', 135, 'none'],
  ['ليل بنفسجي', 'gradient', '#0f0e17', '#3a2a6b', 150, 'none'],
  ['وردي حالم', 'gradient', '#fbc2eb', '#a18cd1', 135, 'none'],
  ['بحر عميق', 'gradient', '#0b3d5c', '#12809c', 150, 'none'],
  ['ذهبي ملكي', 'gradient', '#1b1238', '#4a3510', 140, 'none'],
  ['نعناع منعش', 'gradient', '#11998e', '#38ef7d', 120, 'none'],
  ['خوخي ناعم', 'solid', '#fdf6f0', null, 0, 'none'],
  ['أبيض نقي', 'solid', '#ffffff', null, 0, 'none'],
  ['أسود فاخر', 'solid', '#111116', null, 0, 'none'],
  ['نقاط وردية', 'solid', '#fff5f8', null, 0, 'dots'],
  ['شبكة هادئة', 'solid', '#f8f9ff', null, 0, 'grid'],
  ['خطوط ذهبية', 'solid', '#fffdf5', null, 0, 'stripes'],
  ['قصاصات احتفالية', 'solid', '#fff8e6', null, 0, 'confetti'],
  ['موجات بحرية', 'gradient', '#e3f2fd', '#bbdefb', 140, 'waves'],
  ['معينات أنيقة', 'solid', '#f4f1fc', null, 0, 'diamonds'],
  ['قلوب رومانسية', 'solid', '#fff0f5', null, 0, 'hearts'],
];
const TEXT_EFFECTS = [
  ['نيون وردي', { color: '#ffffff', outline: { enabled: true, color: '#e53170', width: 3 }, shadow: { enabled: true, color: '#e53170', x: 0, y: 0, blur: 26, opacity: .95 } }],
  ['نيون سماوي', { color: '#ffffff', outline: { enabled: true, color: '#22d3ee', width: 3 }, shadow: { enabled: true, color: '#22d3ee', x: 0, y: 0, blur: 26, opacity: .95 } }],
  ['ذهبي فاخر', { color: '#d4af37', outline: { enabled: true, color: '#7a5a12', width: 2 }, shadow: { enabled: true, color: '#5a3d0a', x: 0, y: 5, blur: 14, opacity: .55 } }],
  ['حدود جريئة', { color: '#ffffff', outline: { enabled: true, color: '#16181f', width: 8 }, shadow: { enabled: false, color: '#000', x: 0, y: 0, blur: 0, opacity: 0 } }],
  ['ظل ثلاثي', { color: '#ffffff', outline: { enabled: false, color: '#000', width: 0 }, shadow: { enabled: true, color: '#0f0e17', x: 7, y: 7, blur: 0, opacity: .85 } }],
  ['ظل ناعم', { color: '#16181f', outline: { enabled: false, color: '#000', width: 0 }, shadow: { enabled: true, color: '#000000', x: 0, y: 8, blur: 22, opacity: .3 } }],
  ['أبيض متوهج', { color: '#ffffff', outline: { enabled: false, color: '#000', width: 0 }, shadow: { enabled: true, color: '#ffffff', x: 0, y: 0, blur: 24, opacity: .9 } }],
  ['وردي حلوى', { color: '#ff6b9d', outline: { enabled: true, color: '#ffffff', width: 5 }, shadow: { enabled: true, color: '#e53170', x: 0, y: 6, blur: 16, opacity: .45 } }],
];
const STICKERS = [
  ['butterfly', 'فراشة برتقالية', '#ff8906', '#e53170'],
  ['butterfly', 'فراشة بنفسجية', '#6d5ef0', '#38d9a9'],
  ['butterfly', 'فراشة ذهبية', '#d4af37', '#f5d76e'],
  ['heart', 'قلب وردي', '#ff6b9d', '#e53170'],
  ['star', 'نجمة ذهبية', '#ffd43b', '#f5a623'],
  ['flower', 'وردة', '#f783ac', '#e53170'],
  ['leaf', 'ورقة شجر', '#2f9e44', '#a9e34b'],
  ['moon', 'هلال', '#ffd43b', '#f5a623'],
  ['sun', 'شمس', '#ffd43b', '#ff8906'],
  ['sparkle', 'لمعة', '#9d5cff', '#e53170'],
  ['badge', 'شارة عرض', '#e53170', '#ff8906'],
  ['speech', 'بالون كلام', '#4dabf7', '#6d5ef0'],
  ['crown', 'تاج', '#d4af37', '#f5d76e'],
  ['lightning', 'صاعقة', '#ffd43b', '#ff8906'],
  ['cloud', 'سحابة', '#a8e6f0', '#4dabf7'],
  ['ribbon', 'شريط', '#e53170', '#9d5cff'],
];
function applyBgPreset(i) {
  const p = BG_PRESETS[i]; if (!p) return;
  state.canvas.bgType = p[1] === 'gradient' ? 'gradient' : 'solid';
  state.canvas.bg = p[2];
  if (p[1] === 'gradient') state.canvas.gradient = { type: 'linear', angle: p[4], stops: [{ color: p[2], pos: 0 }, { color: p[3], pos: 1 }] };
  state.canvas.pattern = p[5] || 'none';
  state.canvas.patternColor = p[1] === 'gradient' ? 'rgba(255,255,255,.35)' : '#e5317033';
  render(); renderRight(); pushHistory();
  toast('تم تطبيق الخلفية: ' + p[0], 'gradient');
}
function applyPalettePreset(i) {
  const p = PALETTE_PRESETS[i]; if (!p) return;
  const sel = selObjects();
  if (sel.length) {
    sel.forEach((o, k) => {
      const col = p[1][k % p[1].length];
      if (o.type === 'text') o.color = col;
      else if (o.fill) { o.fill.type = 'solid'; o.fill.color = col; }
    });
    render(); renderRight(); pushHistory();
    toast('تم تطبيق لوحة: ' + p[0], 'palette');
  } else {
    state.canvas.bgType = 'solid';
    state.canvas.bg = p[1][4];
    state.canvas.patternColor = p[1][0] + '33';
    render(); renderRight(); pushHistory();
    toast('لوحة «' + p[0] + '» — طُبّق لون الخلفية، حدّد عناصر لتلوينها', 'palette');
  }
}
function applyTextEffect(i) {
  const fx = TEXT_EFFECTS[i]; if (!fx) return;
  const sel = selObjects().filter(o => o.type === 'text');
  if (sel.length) {
    sel.forEach(o => {
      o.color = fx[1].color;
      o.outline = { ...fx[1].outline };
      o.shadow = { ...fx[1].shadow };
    });
    render(); renderRight(); pushHistory();
    toast('تم تطبيق تأثير: ' + fx[0], 'sparkle');
  } else {
    const o = newText(state.canvas.width / 2 - 260, state.canvas.height / 2 - 50, 'نص بتأثير ' + fx[0], 64, 900);
    o.width = 520; o.align = 'center';
    o.color = fx[1].color;
    o.outline = { ...fx[1].outline };
    o.shadow = { ...fx[1].shadow };
    recalcTextH(o);
    state.objects.push(o);
    state.selection = [o.id];
    renderRight(); renderFloat(); render(); pushHistory();
    toast('أُنشئ نص بتأثير: ' + fx[0], 'sparkle');
  }
}
function addSticker(i) {
  const s = STICKERS[i]; if (!s) return;
  const o = newShape(s[0], state.canvas.width / 2 - 110, state.canvas.height / 2 - 90);
  o.name = s[1];
  o.width = 220; o.height = s[0] === 'butterfly' ? 180 : 200;
  o.fill = { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: s[2], pos: 0 }, { color: s[3], pos: 1 }] } };
  o.stroke = { enabled: false, color: '#1f2430', width: 0 };
  o.shadow = { enabled: true, color: '#000000', x: 0, y: 8, blur: 20, opacity: .22 };
  state.objects.push(o);
  state.selection = [o.id];
  renderRight(); renderFloat(); render(); pushHistory();
  toast('تمت إضافة: ' + s[1], 'sparkle');
}

const LETTER_COLORS = ['#e53170', '#ff8906', '#6d5ef0', '#06b6d4', '#22c55e', '#f5a623'];
function addLetterPreset(ch) {
  const o = newText(state.canvas.width / 2 - 90, state.canvas.height / 2 - 90, ch, 170, 900);
  o.width = 180; o.align = 'center';
  o.color = LETTER_COLORS[(ch.codePointAt(0) || 0) % LETTER_COLORS.length];
  recalcTextH(o);
  state.objects.push(o);
  state.selection = [o.id];
  renderRight(); renderFloat(); render(); pushHistory();
  toast('تمت إضافة: ' + ch, 'type');
}

const AD_TEMPLATES = [
  t => `${t}: لأن الجودة تتكلم بنفسها`,
  t => `جدّد تجاربك مع ${t} — عرض لا يُعوّض`,
  t => `${t}: بساطته تكمن في احترافيته`,
  t => `اختر ${t} وابنِ ثقة من أول نظرة`,
  t => `${t} — حيث يلتقي الإبداع بالاحتراف`,
  t => `لا تنتظر: ${t} يبدأ من هنا`,
  t => `${t}: تفاصيل صغيرة، أثر كبير`,
  t => `الاحتراف يبدأ باختيار ${t}`,
];
const AD_SUBJECTS = ['Inam Designer', 'التصميم الذكي', 'العلامات التجارية', 'العروض الترويجية', 'المتاجر الإلكترونية', 'الهويات البصرية'];
function generateCopy() {
  PRO.copied = AD_TEMPLATES.map(f => f(AD_SUBJECTS[Math.floor(Math.random() * AD_SUBJECTS.length)]));
  renderPro();
}
async function fetchWords() {
  setApiStatus('busy', 'اتصال بالـ API');
  try {
    const words = ['design', 'creative', 'inspiration', 'art', 'brand'];
    const res = await fetch('https://api.datamuse.com/words?ml=' + words.join('+') + '&max=12', { signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const data = await res.json();
      PRO.words = data.map(w => w.word).filter(w => w && w.length < 14).slice(0, 10);
      if (!PRO.words.length) throw 0;
    } else throw 0;
    setApiStatus('on', 'API متصل');
  } catch {
    PRO.words = ['إبداع', 'إلهام', 'توازن', 'بساطة', 'جودة', 'تميز', 'تألق', 'انسجام'];
    setApiStatus('off', 'خدمات محلية');
  }
  renderPro();
}
function addWordAsText(w) {
  const o = newText(state.canvas.width / 2 - 150, state.canvas.height / 2 - 30, w, 54, 800);
  o.align = 'center';
  recalcTextH(o);
  state.objects.push(o);
  state.selection = [o.id];
  renderRight(); renderFloat(); render(); pushHistory();
  toast('تم إضافة: ' + w, 'type');
}
function addQuoteAsText() {
  if (!PRO.quote) return;
  const o = newText(state.canvas.width / 2 - 280, state.canvas.height / 2 - 40, PRO.quote.q, 38, 700);
  o.align = 'center';
  recalcTextH(o);
  state.objects.push(o);
  state.selection = [o.id];
  renderRight(); renderFloat(); render(); pushHistory();
  toast('تم إضافة الاقتباس', 'quote');
}
function setApiStatus(s, txt) {
  const badge = $('#apiBadge');
  badge.className = 'api-badge ' + (s === 'on' ? 'on' : s === 'busy' ? 'busy' : '');
  $('#apiBadgeTxt').textContent = txt;
}

/* =====================================================================
   FONTS (خطوط عربية فخمة)
   ===================================================================== */
function initFonts() {
  try {
    const style = document.createElement('style');
    style.textContent = window.INAM_FONT_CSS || '';
    document.head.appendChild(style);
  } catch {}
  (window.INAM_FONT_LIST || []).forEach(f => {
    (f.weights || [400]).forEach(w => {
      try { document.fonts.load(`${w} 32px '${f.family}'`, 'أ ب ج'); } catch {}
    });
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => render()).catch(() => render());
  }
}
function fontOptions(selected) {
  const sys = ['Tahoma', 'Arial', 'Helvetica', 'Verdana', 'Segoe UI', 'Trebuchet MS', 'Georgia', 'Garamond', 'Times New Roman', 'Palatino Linotype', 'Courier New', 'Impact', 'Arial Black', 'Brush Script MT', 'Snell Roundhand', 'Comic Sans MS'];
  let opts = sys.map(f => `<option value="${f}" ${selected === f ? 'selected' : ''}>${f}</option>`).join('');
  (window.INAM_FONT_LIST || []).forEach(f => {
    const badge = f.luxury ? '❋ فخم ★ ' : '★ ';
    opts += `<option value="${f.family}" ${selected === f.family ? 'selected' : ''}>${badge}${f.label} — ${f.family}</option>`;
  });
  return opts;
}

/* ---------- لوحة الخطوط المخصصة ---------- */
function renderFontsBody() {
  const sel = (state.selection && state.selection[0]) ? state.objects.find(o => o.id === state.selection[0]) : null;
  const isTextSel = sel && sel.type === 'text';
  const arabic = (window.INAM_FONT_LIST || []);
  const sys = ['Tahoma', 'Arial', 'Helvetica', 'Segoe UI', 'Trebuchet MS', 'Georgia', 'Garamond', 'Times New Roman', 'Courier New', 'Impact'];

  const card = (fam, label, luxury, famLabel) => `
    <button class="font-card ${luxury ? 'luxury' : ''} ${isTextSel && sel.fontFamily === fam ? 'active' : ''}" data-font="${fam}">
      <span class="font-preview" style="font-family:'${fam}',sans-serif">التصميم الفاخر</span>
      <span class="font-meta">${label}${luxury ? ' <i class="gold-tag">فخم</i>' : ''}<i class="font-family">${famLabel}</i></span>
    </button>`;

  let html = `<div class="sec-title">خطوط عربية فخمة <span class="hint">${arabic.length} خطوط مدمجة</span></div>
    <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-bottom:12px">اختر أي خط لتطبيقه. إذا كان هناك نص محدد سيُطبّق الخط عليه، وإذا لم يكن هناك نص سيُنشأ نص جديد بهذا الخط.</p>
    <div class="font-grid">${arabic.map(f => card(f.family, f.label, f.luxury, f.family)).join('')}</div>`;

  html += `<div class="sec-title" style="margin-top:22px">خطوط النظام</div>
    <div class="font-grid">${sys.map(f => card(f, f, false, f)).join('')}</div>`;

  if (isTextSel) {
    html += `<div class="font-status ok">✓ النص المحدد حالياً بخط: <b>${isTextSel.fontFamily}</b></div>`;
  } else {
    html += `<div class="font-status">ℹ حدد نصاً على اللوحة لتطبيق الخط عليه، أو اضغط على أي خط لإنشاء نص جديد به.</div>`;
  }
  return html;
}
function applyFontChoice(fam) {
  const sel = (state.selection && state.selection[0]) ? state.objects.find(o => o.id === state.selection[0]) : null;
  if (sel && sel.type === 'text') {
    sel.fontFamily = fam;
    recalcTextH(sel);
    pushHistory(); renderRight(); renderFloat(); render();
    toast(`تم تغيير خط النص المحدد إلى ${fam}`, 'check');
  } else {
    const o = newText(state.canvas.width / 2 - 210, state.canvas.height / 2 - 40, 'نص بخط جديد', 48, 700);
    o.fontFamily = fam;
    recalcTextH(o);
    state.objects.push(o);
    state.selection = [o.id];
    renderRight(); renderFloat(); render(); pushHistory();
    toast(`تم إنشاء نص جديد بخط ${fam}`, 'sparkle');
  }
}

/* =====================================================================
   PANELS
   ===================================================================== */
let leftTab = 'templates', rightTab = 'props';
let tplCat = 'الكل', tplQuery = '', elemQuery = '', iconQuery = '';

/* ---------- pages strip ---------- */
function renderPagesStrip() {
  return `<div class="pages-strip">
    <div class="ps-head"><b>الصفحات (${state.pages.length})</b>
      <button class="ps-add" data-page-act="add" title="إضافة صفحة">${icon('plus', 'ic-sm')}</button></div>
    <div class="ps-list">${state.pages.map(p => `
      <div class="ps-chip ${p.id === state.pages[state.pageIdx].id ? 'active' : ''}" data-page-id="${p.id}" title="${escapeHtml(p.name)} — انقر للانتقال · انقر مزدوج للتعديل">
        <canvas data-pthumb="${p.id}" style="height:54px"></canvas>
        <span class="ps-name">${escapeHtml(p.name)}</span>
        <button class="ps-act" data-page-act="dup" title="تكرار">${icon('copy', 'ic-sm')}</button>
        <button class="ps-act" data-page-act="del" title="حذف">${icon('trash', 'ic-sm')}</button>
      </div>`).join('')}</div>
  </div>`;
}
function renderPageThumbs() {
  $$('#leftContent [data-pthumb]').forEach(el => {
    const id = el.dataset.pthumb;
    const p = state.pages.find(x => x.id === id);
    if (!p) return;
    const w = 80, h = Math.round(54 * state.canvas.width / state.canvas.height);
    const dpr = window.devicePixelRatio || 1;
    el.width = w * dpr; el.height = h * dpr;
    const x = el.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.scale(w / state.canvas.width, h / state.canvas.height);
    renderScene(x, p.objects, state.canvas.width, state.canvas.height, state.canvas);
  });
}

/* ---------- left ---------- */
function renderLeft() {
  const c = $('#leftContent');
  let strip = renderPagesStrip();
  let body = '';
  if (leftTab === 'templates') {
    const q = tplQuery.trim();
    const favs = loadFavTemplates(), recents = loadRecentTemplates();
    let pool = TEMPLATES;
    if (tplCat === 'المفضلة ⭐') pool = TEMPLATES.filter(t => favs.includes(t.id));
    else if (tplCat === 'الأخيرة 🕘') pool = recents.map(id => TEMPLATES.find(t => t.id === id)).filter(Boolean);
    const list = pool.filter(t => (tplCat === 'الكل' || tplCat === 'المفضلة ⭐' || tplCat === 'الأخيرة 🕘' || t.cat === tplCat) && (!q || t.name.includes(q) || (t.cat || '').includes(q)));
    body = `<div class="welcome-card">
        <div class="welcome-bfly">🦋</div>
        <div><b>أهلاً بك في Inam Designer</b>
        <p>${TEMPLATES.length} قالباً احترافياً جاهزاً — اختر قالباً وعدّله على ذوقك، أو ابدأ من الصفر.</p></div>
      </div>
      <input type="search" id="tplSearch" class="lib-search" placeholder="🔍 ابحث عن قالب… مثال: كراسة، زفاف، يوتيوب" value="${escapeHtml(tplQuery)}">
      <div class="cat-chips">${['المفضلة ⭐', 'الأخيرة 🕘', ...TEMPLATE_CATEGORIES].map(cat =>
        `<button class="cat-chip ${tplCat === cat ? 'active' : ''}" data-tplcat="${cat}">${cat}</button>`).join('')}</div>
      <div class="sec-title">قوالب جاهزة <span class="hint">${list.length} من ${TEMPLATES.length} قالباً</span></div>` +
      (list.length ? list.map(t =>
      `<button class="tpl-card" data-template="${t.id}">
        <span class="fav-star ${favs.includes(t.id) ? 'on' : ''}" data-fav="${t.id}" title="إضافة للمفضلة">${favs.includes(t.id) ? '★' : '☆'}</span>
        <canvas data-thumb="${t.id}" style="height:${Math.round(200 * t.h / t.w)}px"></canvas>
        <div class="tpl-meta"><span>${t.name}</span><span>${t.w}×${t.h}</span></div>
        <div class="tpl-cat">${t.cat || ''}</div>
      </button>`).join('') : '<div class="layers-empty"><div>لا توجد قوالب مطابقة لبحثك</div></div>');
  } else if (leftTab === 'elements') {
    const allShapes = ['butterfly', 'flower', 'leaf', 'moon', 'sun', 'sparkle', 'rect', 'rrect', 'ellipse', 'triangle', 'diamond', 'star', 'heart', 'hexagon', 'blob', 'octagon', 'pentagon', 'hexagram', 'plus', 'cross', 'speech', 'lightning', 'ribbon', 'shield', 'crown', 'drop', 'trapezoid', 'parallelogram', 'chevron', 'flag', 'dashed', 'dotted', 'wavy', 'doubleline', 'badge', 'pill', 'cloud', 'frame', 'line', 'arrow'];
    const shapes = allShapes.filter(s => !elemQuery.trim() || shapeName(s).includes(elemQuery.trim()));
    const bk = loadBrandKit();
    body = `<input type="search" id="elemSearch" class="lib-search" placeholder="🔍 ابحث عن عنصر… مثال: فراشة، قلب، نجمة" value="${escapeHtml(elemQuery)}">
      <div class="sec-title">أدوات احترافية ✨</div>
      <div class="tool-grid">
        <button class="tool-btn ${brushMode ? 'on' : ''}" data-action="brush-toggle">${icon('brush', 'ic-lg')}<span>رسم حر</span></button>
        <button class="tool-btn" data-action="qr-open">${icon('qr', 'ic-lg')}<span>رمز QR</span></button>
        <button class="tool-btn" data-action="eyedropper">${icon('dropper', 'ic-lg')}<span>قطّارة لون</span></button>
        <button class="tool-btn ${state.showRulers ? 'on' : ''}" data-action="rulers-toggle">${icon('ruler', 'ic-lg')}<span>مساطر</span></button>
      </div>
      <div class="sec-title" style="margin-top:18px">هوية علامتي 🦋</div>
      <div class="brand-kit">
        <div class="brand-colors">${bk.colors.map(c => `<button class="brand-dot" data-brand-color="${c}" style="background:${c}" title="تطبيق ${c}"></button>`).join('') || '<span class="brand-empty">لا ألوان محفوظة بعد</span>'}
          <label class="brand-add" title="إضافة لون للهوية">＋<input type="color" id="brandColorIn" value="#e53170"></label>
        </div>
        <div class="in" style="margin:8px 0"><label>خط الهوية</label><select id="brandFontSel">${fontOptions(bk.font || 'Noto Naskh Arabic')}</select></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn" style="flex:1" id="brandSave">${icon('check', 'ic-sm')} حفظ الهوية</button>
          <button class="btn btn-primary" style="flex:1" id="brandApply">${icon('sparkle', 'ic-sm')} تطبيق بضغطة</button>
        </div>
        <label class="btn" style="width:100%;margin-top:8px">${icon('upload', 'ic-sm')} ${bk.logo ? 'تغيير الشعار' : 'رفع شعار العلامة'}<input type="file" id="brandLogoIn" accept="image/*" class="hidden"></label>
        ${bk.logo ? `<button class="btn" style="width:100%;margin-top:8px" id="brandAddLogo">${icon('image', 'ic-sm')} إضافة الشعار للتصميم</button>` : ''}
        <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-top:8px">احفظ ألوانك وخطك وشعارك مرة واحدة، وطبّقها على أي تصميم بضغطة. تُحفظ على جهازك.</p>
      </div>
      <div class="sec-title" style="margin-top:18px">ملصقات ملوّنة جاهزة 🦋</div>
      <div class="sticker-grid">${STICKERS.map((s, i) =>
        `<button class="sticker-btn" data-sticker="${i}" title="إضافة ${s[1]}"><span class="sticker-dot" style="background:linear-gradient(135deg,${s[2]},${s[3]})"></span><span>${s[1]}</span></button>`).join('')}</div>
      <div class="sec-title" style="margin-top:20px">خلفيات جاهزة</div>
      <div class="bg-grid">${BG_PRESETS.map((p, i) =>
        `<button class="bg-chip" data-bg-preset="${i}" title="${p[0]}" style="background:${p[1] === 'gradient' ? `linear-gradient(${p[4]}deg,${p[2]},${p[3]})` : p[2]}"><span>${p[0]}</span></button>`).join('')}</div>
      <div class="sec-title" style="margin-top:20px">لوحات ألوان احترافية</div>
      <div class="palette-list">${PALETTE_PRESETS.map((p, i) =>
        `<button class="palette-row" data-palette-preset="${i}" title="تطبيق لوحة ${p[0]}"><span class="palette-name">${p[0]}</span><span class="palette-dots">${p[1].map(col => `<i style="background:${col}"></i>`).join('')}</span></button>`).join('')}</div>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-top:8px">حدّد عناصر على اللوحة ثم اضغط لوحة لتلوينها، أو اضغط دون تحديد لتغيير الخلفية.</p>
      <div class="sec-title" style="margin-top:20px">أشكال أساسية</div>
      <div class="elem-grid">${shapes.map(s =>
        `<button class="elem-btn" data-shape="${s}">${icon(SHAPE_ICON[s], 'ic-lg')}<span>${shapeName(s)}</span></button>`).join('')}</div>
      <div class="sec-title" style="margin-top:20px">حروف وأرقام للأطفال 🔤</div>
      <div class="letter-grid">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(ch => `<button class="letter-btn" data-letter="${ch}" title="إضافة حرف ${ch}">${ch}${ch.toLowerCase()}</button>`).join('')}</div>
      <div class="letter-grid" style="margin-top:6px">${'0123456789'.split('').map(ch => `<button class="letter-btn num" data-letter="${ch}" title="إضافة رقم ${ch}">${ch}</button>`).join('')}</div>
      <div class="letter-grid" style="margin-top:6px">${'أبتثجحخدذرزسشصضطظعغفقكلمنهوية'.split('').map(ch => `<button class="letter-btn ar" data-letter="${ch}" title="إضافة حرف ${ch}">${ch}</button>`).join('')}</div>
      <div class="sec-title" style="margin-top:20px">أنماط النص</div>
      <button class="text-preset" data-text="heading">${icon('type')} عنوان كبير</button>
      <button class="text-preset" data-text="subheading">${icon('type')} عنوان ثانوي</button>
      <button class="text-preset" data-text="logo">${icon('type')} شعار العلامة</button>
      <button class="text-preset" data-text="body">${icon('type')} نص فقرة</button>
      <button class="text-preset" data-text="quote">${icon('quote')} اقتباس</button>
      <button class="text-preset" data-text="button">${icon('pen')} زر دعائي</button>
      <button class="text-preset" data-text="tagline">${icon('pen')} عبارة معبّرة</button>
      <button class="text-preset" data-text="callout">${icon('pen')} دعوة للعمل</button>`;
  } else if (leftTab === 'icons') {
    const iconList = ICON_LIB.map((lib, i) => [lib, i]).filter(([lib]) => !iconQuery.trim() || lib.name.includes(iconQuery.trim()));
    body = `<input type="search" id="iconSearch" class="lib-search" placeholder="🔍 ابحث عن أيقونة…" value="${escapeHtml(iconQuery)}">
      <div class="sec-title">مكتبة الأيقونات <span class="hint">${iconList.length} من ${ICON_LIB.length} أيقونةً</span></div>
      <div class="icon-grid">${iconList.map(([lib, i]) =>
        `<button class="icon-btn" data-icon="${i}" title="إضافة ${lib.name}">${iconSvgMarkup(lib, 'currentColor')}</button>`).join('')}</div>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-top:12px">أضف أيقونة إلى لوحتك، ثم غيّر لونها وحجمها ودورانها وظلّها من لوحة الخصائص.</p>`;
  } else if (leftTab === 'generate') {
    body = renderGenBody();
  } else if (leftTab === 'uploads') {
    body = `<div class="sec-title">رفع صورك</div>
      <label class="upload-zone" for="fileInput">${icon('upload', 'ic-xl')}<span>ارفع صورة من جهازك</span></label>
      <input type="file" id="fileInput" accept="image/*" multiple class="hidden">
      ${PRO.uploaded.length ? `<div class="sec-title" style="margin-top:8px">صورك المرفعة (${PRO.uploaded.length})</div>
      <div class="img-grid">${PRO.uploaded.map(s =>
        `<div class="img-cell" data-uploaded="${s.id}"><img src="${s.src}"><div class="add-ov">${icon('plus')} إضافة</div></div>`).join('')}</div>` : ''}
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-top:12px">الصور المرفعة تحفظ في ذاكرة التطبيق ويمكنك إضافة أي عدد منها إلى التصاميم.</p>`;
  } else if (leftTab === 'text') {
    body = `<div class="sec-title">أضف نصاً جديداً</div>
      <button class="text-preset" data-text="heading" style="font-size:22px">${icon('type')} عنوان كبير</button>
      <button class="text-preset" data-text="subheading" style="font-size:18px">${icon('type')} عنوان ثانوي</button>
      <button class="text-preset" data-text="logo" style="font-size:18px">${icon('type')} شعار العلامة</button>
      <button class="text-preset" data-text="section" style="font-size:17px">${icon('type')} عنوان قسم</button>
      <button class="text-preset" data-text="body">${icon('type')} نص فقرة</button>
      <button class="text-preset" data-text="quote">${icon('quote')} اقتباس</button>
      <button class="text-preset" data-text="button">${icon('pen')} زر دعائي</button>
      <button class="text-preset" data-text="tagline" style="font-size:15px">${icon('pen')} عبارة معبّرة</button>
      <button class="text-preset" data-text="callout" style="font-size:15px">${icon('pen')} دعوة للعمل</button>
      <button class="text-preset" data-text="price">${icon('pen')} سعر</button>
      <button class="text-preset" data-text="caption" style="font-size:13px">${icon('pen')} وصف مختصر</button>
      <div class="sec-title" style="margin-top:18px">✨ تأثيرات نص احترافية</div>
      <div class="fx-grid">${TEXT_EFFECTS.map((fx, i) =>
        `<button class="fx-btn" data-text-effect="${i}">${fx[0]}</button>`).join('')}</div>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-top:8px">حدّد نصاً لتطبيق التأثير عليه، أو اضغط التأثير لإنشاء نص جديد به.</p>
      <div class="sec-title" style="margin-top:14px">🔤 تصفّح الخطوط واختر منها</div>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-bottom:10px">اذهب لتبويب «خطوط» لاختيار أي خط عربي فخم أو خط نظامي وتطبيقه مباشرة.</p>`;
  } else if (leftTab === 'fonts') {
    body = renderFontsBody();
  } else if (leftTab === 'pro') {
    body = renderProBody();
  } else if (leftTab === 'projects') {
    body = renderProjectsBody();
  }
  c.innerHTML = strip + body;
  renderPageThumbs();
  if (leftTab === 'templates') {
    $$('#leftContent [data-thumb]').forEach(el => {
      const t = TEMPLATES.find(x => x.id === el.dataset.thumb);
      if (t) renderThumb(el, t);
    });
  }
  [['tplSearch', v => tplQuery = v], ['elemSearch', v => elemQuery = v], ['iconSearch', v => iconQuery = v]].forEach(([id, set]) => {
    const inp = document.getElementById(id);
    if (inp) inp.addEventListener('input', () => {
      set(inp.value);
      const pos = inp.selectionStart;
      renderLeft();
      const again = document.getElementById(id);
      if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch {} }
    });
  });
  if (leftTab === 'generate') wireGen();
  if (leftTab === 'pro') wirePro();
  if (leftTab === 'elements') wireBrandKit();
}

/* ---------- pro panel wiring ---------- */
function wirePro() {
  const c = $('#leftContent');
  const baseHex = $('#paletteBaseHex');
  if (baseHex) baseHex.addEventListener('change', () => {
    let v = baseHex.value.trim();
    if (/^#?[0-9a-f]{6}$/i.test(v)) {
      PRO.paletteBase = (v.startsWith('#') ? v : '#' + v).toLowerCase();
      const dot = c.querySelector('[data-pro-base] .dot');
      if (dot) dot.style.background = PRO.paletteBase;
      renderLeft();
    }
  });
  const pm = $('#paletteMode');
  if (pm) pm.addEventListener('change', e => { PRO.paletteMode = e.target.value; });
  c.querySelectorAll('[data-pro-base]').forEach(btn => {
    btn.addEventListener('click', () => {
      openColorPop(btn, PRO.paletteBase, col => {
        PRO.paletteBase = col === 'none' ? PRO.paletteBase : col;
        renderLeft();
      });
    });
  });
  c.querySelectorAll('[data-apply-color]').forEach(chip => {
    chip.addEventListener('click', () => applyPaletteColor(chip.dataset.applyColor));
  });
  c.querySelectorAll('[data-word]').forEach(chip => {
    chip.addEventListener('click', () => addWordAsText(chip.dataset.word));
  });
  c.querySelectorAll('[data-copy-line]').forEach(btn => {
    btn.addEventListener('click', () => {
      const txt = PRO.copied[+btn.dataset.copyLine];
      if (txt) {
        const o = newText(state.canvas.width / 2 - 210, state.canvas.height / 2 - 40, txt, 34, 700);
        recalcTextH(o);
        state.objects.push(o);
        state.selection = [o.id];
        renderRight(); renderFloat(); render(); pushHistory();
        toast('تم إضافة النص', 'type');
      }
    });
  });
}

/* ---------- generate panel ---------- */
function renderGenBody() {
  const g = PRO.genState;
  return `
    <div class="service-card">
      <h4>${icon('sparkle')} ولّد بوصفك (ذكي احترافي)</h4>
      <span class="api-tag">API مجانية · pollinations.ai</span>
      <p class="desc">اكتب ما تريده — صورة أو تصميم — وسيولده الذكاء الاصطناعي باحترافية. استخدم الخيارات لضبط الأسلوب والإضاءة والتكوين والألوان.</p>
      <textarea class="gen-area" id="genPrompt" placeholder="مثال: غلاف كتاب أمامي وخلفي مرسوم عليه فراشات بألوان مائية...">${escapeHtml(g.prompt)}</textarea>
      <div class="gen-row">
        <div class="in"><label>النمط الفني</label>
          <select id="genStyle">${Object.keys(GEN_STYLE_KW).map(s => `<option ${g.style === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
        <div class="in"><label>الإضاءة</label>
          <select id="genLighting">${Object.keys(GEN_LIGHTING_KW).map(s => `<option ${g.lighting === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      </div>
      <div class="gen-row" style="margin-top:8px">
        <div class="in"><label>التكوين</label>
          <select id="genLayout">
            ${['عادي', 'أمامي وخلفي', 'غلاف كتاب', 'بانر', 'قصة'].map(s => `<option ${g.layout === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select></div>
        <div class="in"><label>النسبة</label>
          <select id="genRatio">${Object.keys(GEN_RATIO).map(s => `<option ${g.ratio === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      </div>
      <div class="gen-row" style="margin-top:8px">
        <div class="in"><label>ألوان اللوحة</label>
          <select id="genPalette">
            ${['ذهبي أبيض', 'بنفسجي غامق', 'ألوان زاهية', 'ألوان باردة', 'ألوان دافئة'].map(s => `<option ${g.palette === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select></div>
        <div class="in"><label>الموديل الذكي</label>
          <select id="genModel">
            <option value="sana" ${g.model === 'sana' ? 'selected' : ''}>sana — الذكاء المتقدم</option>
          </select></div>
      </div>
      <div class="gen-row" style="margin-top:8px">
        <div class="in"><label>مستوى الذكاء</label>
          <select id="genQuality">
            <option value="فائق" ${g.quality === 'فائق' ? 'selected' : ''}>فائق — دقة عالية جداً</option>
            <option value="احترافي" ${g.quality === 'احترافي' ? 'selected' : ''}>احترافي</option>
            <option value="سريع" ${g.quality === 'سريع' ? 'selected' : ''}>سريع</option>
          </select></div>
      </div>
      <div class="gen-actions">
        <button class="btn btn-primary" data-action="ai-write">${icon('sparkle', 'ic-sm')} الذكاء يكتب الـ prompt</button>
        <button class="btn" data-gen="images">${icon('image', 'ic-sm')} ولّد 4 صور</button>
      </div>
      <div class="gen-actions" style="margin-top:8px">
        <button class="btn" data-action="ai-copy">${icon('pen', 'ic-sm')} الذكاء يكتب نصوص التصميم</button>
        <button class="btn" data-gen="design">${icon('layout', 'ic-sm')} ولّد تصميم</button>
      </div>
      <div class="gen-examples">${GEN_EXAMPLES.map(ex => `<button class="gen-ex" data-example="${escapeHtml(ex)}">${ex}</button>`).join('')}</div>
      <div class="gen-status ${PRO.gen.length ? 'busy' : ''}" id="genStatus"><span class="dot"></span><span id="genStatusTxt">اكتب الوصف واضغط توليد</span></div>
    </div>
    <div class="service-card">
      <h4>${icon('image')} النتائج</h4>
      <div id="genResults">${genResultsHtml()}</div>
    </div>`;
}
function genResultsHtml() {
  if (!PRO.gen.length) return '<span style="font-size:11.5px;color:var(--mut)">ستظهر الصور هنا بعد التوليد</span>';
  return `<div class="img-grid">${PRO.gen.map(g =>
    `<div class="img-cell ${g.status === 'done' ? '' : 'loading'}" data-genimg="${g.id}">
      ${g.status === 'done' && g.url ? `<img src="${g.url}">` : ''}
      <span class="img-name">${g.status === 'done' ? 'مولّد' : 'جارٍ...'}</span>
      <div class="add-ov">${icon('plus')} إضافة</div>
    </div>`).join('')}</div>`;
}
function wireGen() {
  const ta = $('#genPrompt');
  if (ta) {
    ta.addEventListener('input', () => { PRO.genState.prompt = ta.value; });
  }
  const st = $('#genStyle'); if (st) st.addEventListener('change', e => PRO.genState.style = e.target.value);
  const li = $('#genLighting'); if (li) li.addEventListener('change', e => PRO.genState.lighting = e.target.value);
  const lo = $('#genLayout'); if (lo) lo.addEventListener('change', e => PRO.genState.layout = e.target.value);
  const ra = $('#genRatio'); if (ra) ra.addEventListener('change', e => PRO.genState.ratio = e.target.value);
  const pa = $('#genPalette'); if (pa) pa.addEventListener('change', e => PRO.genState.palette = e.target.value);
  const mo = $('#genModel'); if (mo) mo.addEventListener('change', e => PRO.genState.model = e.target.value);
  const qu = $('#genQuality'); if (qu) qu.addEventListener('change', e => PRO.genState.quality = e.target.value);
}

/* ---------- pro panel ---------- */
function renderProBody() {
  const c = $('#leftContent');
  return `
    <div class="sec-title">خدمات احترافية <span class="hint">API مجانية</span></div>

    <div class="service-card">
      <h4>${icon('image')} صور احترافية عبر الـ API</h4>
      <span class="api-tag">مجانية · لا يلزم مفتاح</span>
      <p class="desc">استورد صوراً فوتوغرافية احترافية عشوائياً من خدمة <b>picsum.photos</b> العالمية، وأضف أي صورة إلى لوحتك بنقرة.</p>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn btn-primary" data-pro="photos" data-cat="عشوائي">${icon('refresh', 'ic-sm')} صور عشوائية</button>
        <button class="btn" data-pro="photos" data-cat="طبيعة">طبيعة</button>
        <button class="btn" data-pro="photos" data-cat="مدن">مدن</button>
      </div>
      <div style="margin-top:12px">${apiPhotosHtml()}</div>
      <div class="service-status ${PRO.apiPhotos.length ? 'ok' : ''}" id="apiStatus"><span class="dot"></span><span id="apiStatusTxt">اضغط لجلب صور احترافية</span></div>
    </div>

    <div class="service-card">
      <h4>${icon('image')} مكتبة الصور المولدة</h4>
      <span class="api-tag local">${(window.INAM_GALLERY||[]).length} صور احترافية مدمجة</span>
      <p class="desc">صور AI عالية الجودة للفراشات المائية وصور علامة «Inam Designer» مع فراشات ذهبية، جاهزة للاستخدام في التصاميم دون اتصال بالإنترنت.</p>
      <div class="img-grid">${PRO.gallery.map(s =>
        `<div class="img-cell" data-gallery="${s.id}"><img src="${s.src}"><span class="img-name">${s.name}</span><div class="add-ov">${icon('plus')} إضافة</div></div>`).join('')}</div>
    </div>

    <div class="service-card">
      <h4>${icon('palette')} ألوان متناغمة</h4>
      <span class="api-tag local">خوارزمية احترافية</span>
      <p class="desc">اختر لوناً أساسياً ونمطاً، لتوليد مزيج ألوان احترافي، ثم انقر اللون لتطبيقه.</p>
      <div class="color-line"><label>اللون الأساسي</label>
        <button class="swatch-btn" data-pro-base style="overflow:hidden"><span class="dot" style="background:${PRO.paletteBase};position:absolute;inset:3px;border-radius:7px"></span></button>
        <input type="text" class="hex-in" id="paletteBaseHex" value="${PRO.paletteBase.replace('#', '')}" style="width:88px">
      </div>
      <div class="prop-row" style="margin-bottom:0">
        <div class="in"><label>النمط</label>
          <select id="paletteMode">
            ${['متمم', 'متناظر', 'ثلاثي', 'أحادي'].map(m => `<option ${PRO.paletteMode === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select></div>
        <button class="btn btn-primary" data-pro="palette" style="flex:0 0 auto">${icon('refresh', 'ic-sm')} توليد</button>
      </div>
      <div class="chip-wrap" id="paletteOut">${PRO.palette ? PRO.palette.map(c =>
        `<div class="chip" data-apply-color="${c}" style="background:${c}" data-hex="${c}"></div>`).join('') : '<span style="font-size:11.5px;color:var(--mut)">اضغط «توليـد» لإنشاء مزيج ألوان</span>'}</div>
      <button class="btn" data-pro="extract" style="margin-top:12px;width:100%">${icon('palette', 'ic-sm')} استخراج ألوان الصورة المحددة</button>
    </div>

    <div class="service-card">
      <h4>${icon('gradient')} تدرّجات احترافية</h4>
      <span class="api-tag local">24 تدرّجاً جاهزاً</span>
      <p class="desc">انقر أي تدرّج لتطبيقه: على العنصر المحدد، أو كخلفية لللوحة.</p>
      <div class="grad-grid">${GRADIENTS.map((g, i) =>
        `<button class="grad-chip" data-gradient="${i}" style="background:linear-gradient(${g[3]}deg,${g[1]},${g[2]})">${g[0]}</button>`).join('')}</div>
    </div>

    <div class="service-card">
      <h4>${icon('quote')} اقتباسات احترافية</h4>
      <span class="api-tag">API مجانية مع مكتبة محلية</span>
      <p class="desc">اجلب اقتباساً احترافياً وأضفه كنص بنقرة واحدة.</p>
      <button class="btn btn-primary" data-pro="quote" style="width:100%">${icon('refresh', 'ic-sm')} اجلب اقتباساً</button>
      <div id="quoteOut">${quoteHtml()}</div>
    </div>

    <div class="service-card">
      <h4>${icon('sparkle')} أفكار كلمات إبداعية</h4>
      <span class="api-tag">API مجانية · datamuse.io</span>
      <p class="desc">ولد أفكار كلمات احترافية ملهمة، وأضف أي كلمة كنص.</p>
      <button class="btn btn-primary" data-pro="words" style="width:100%">${icon('refresh', 'ic-sm')} توليد أفكار</button>
      <div class="chip-wrap" id="wordsOut">${PRO.words.length ? PRO.words.map(w =>
        `<div class="chip" data-word="${escapeHtml(w)}" style="background:#f1f0fa;color:#5a4fd0;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;height:auto;padding:8px 12px;border-radius:9px;cursor:pointer;width:auto" data-hex="">${w}</div>`).join('') : '<span style="font-size:11.5px;color:var(--mut)">اضغط لتوليد أفكار إبداعية</span>'}</div>
    </div>

    <div class="service-card">
      <h4>${icon('pen')} نصوص دعائية احترافية</h4>
      <span class="api-tag local">مولّد احترافي</span>
      <p class="desc">ولد عبارات دعائية جاهزة للاستخدام، وأضف أي عبارة كنص.</p>
      <button class="btn btn-primary" data-pro="copy" style="width:100%">${icon('sparkle', 'ic-sm')} توليد نصوص دعائية</button>
      <div id="copyOut">${copyHtml()}</div>
    </div>`;
}
function apiPhotosHtml() {
  if (!PRO.apiPhotos.length) return '<span style="font-size:11.5px;color:var(--mut)">ستظهر الصور هنا بعد الجلب</span>';
  return `<div class="img-grid">${PRO.apiPhotos.map(p =>
    `<div class="img-cell ${imgCache.has(p.url) ? '' : 'loading'}" data-apiphoto="${p.id}">
      ${imgCache.has(p.url) ? `<img src="${p.url}">` : ''}<span class="img-name">${p.name}</span>
      <div class="add-ov">${icon('plus')} إضافة</div>
    </div>`).join('')}</div>`;
}
function quoteHtml() {
  if (!PRO.quote) return '<span style="font-size:11.5px;color:var(--mut)">لا يوجد اقتباس حالياً</span>';
  return `<div class="quote-card"><div class="q">${escapeHtml(PRO.quote.q)}</div><div class="a">— ${escapeHtml(PRO.quote.a)}</div>
    <button class="btn btn-primary" data-add-quote style="margin-top:10px;width:100%">${icon('type', 'ic-sm')} إضافة كنص</button></div>`;
}
function copyHtml() {
  if (!PRO.copied.length) return '<span style="font-size:11.5px;color:var(--mut)">اضغط لتوليد عبارات دعائية</span>';
  return PRO.copied.map((t, i) =>
    `<div class="copy-line">${icon('pen', 'ic-sm')}<span>${escapeHtml(t)}</span><button data-copy-line="${i}" title="إضافة كنص">${icon('plus')}</button></div>`).join('');
}

function renderPro() {
  if (leftTab === 'pro') renderLeft();
}

/* ---------- projects panel ---------- */
function renderProjectsBody() {
  let projs = [];
  try { projs = JSON.parse(localStorage.getItem(KEY_PROJECTS) || '[]'); } catch {}
  const cards = projs.length ? projs.map((p, i) => `
    <div class="tpl-card" data-project="${i}" style="cursor:pointer">
      <img src="${p.thumb}" style="width:100%;display:block;border-radius:10px;background:#fff" alt="">
      <div class="tpl-meta"><span>${escapeHtml(p.name)}</span><span>${new Date(p.ts).toLocaleDateString('ar-EG')}</span></div>
      <div style="display:flex;gap:6px;margin-top:8px">
        <button class="btn" style="flex:1;font-size:11px" data-project-open="${i}">${icon('image', 'ic-sm')} فتح</button>
        <button class="btn btn-danger" style="font-size:11px" data-project-del="${i}">${icon('trash', 'ic-sm')}</button>
      </div>
    </div>`).join('') : '<div class="layers-empty">' + icon('copy', 'ic-xl') + '<div>لا توجد مصنفات محفوظة</div><div style="font-size:11.5px;color:var(--mut);margin-top:6px">احفظ التصميم الحالي لتعود إليه لاحقاً</div></div>';
  return `
    <div class="sec-title">مصنفاتي <span class="hint">${projs.length} مصنف</span></div>
    <button class="btn btn-primary" data-action="save-project" style="width:100%;margin-bottom:16px;min-height:50px">${icon('plus', 'ic-lg')} حفظ التصميم الحالي</button>
    ${cards}
    <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-top:12px">المصنفات تُحفظ على جهازك ويمكنك فتحها في أي وقت. الحد الأقصى 20 مصنفاً.</p>`;
}
document.addEventListener('click', e => {
  const po = e.target.closest('[data-project-open]');
  if (po) { loadProject(+po.dataset.projectOpen); return; }
  const pd = e.target.closest('[data-project-del]');
  if (pd) { deleteProject(+pd.dataset.projectDel); return; }
  const pj = e.target.closest('[data-project]');
  if (pj && !e.target.closest('button')) { loadProject(+pj.dataset.project); }
});
function renderGen() {
  if (leftTab === 'generate') {
    const results = $('#genResults');
    if (results) results.innerHTML = genResultsHtml();
    const st = $('#genStatus');
    const txt = $('#genStatusTxt');
    const busy = PRO.gen.some(g => g.status === 'loading');
    st.className = 'gen-status ' + (busy ? 'busy' : '');
    if (txt) txt.textContent = busy ? 'جارٍ التوليد...' : (PRO.gen.some(g => g.status === 'done') ? 'تم التوليد — انقر «إضافة»' : 'اكتب الوصف واضغط توليد');
  }
}
function renderThumb(el, t) {
  const w = el.clientWidth || 160;  const h = Math.round(t.h * w / t.w);
  const dpr = window.devicePixelRatio || 1;
  el.width = w * dpr; el.height = h * dpr;
  const x = el.getContext('2d');
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.scale(w / t.w, h / t.h);
  renderScene(x, t.objs, t.w, t.h, t.bg);
}
function addTextPreset(kind) {
  let txt = 'نص هنا', size = 36, weight = 400;
  if (kind === 'heading') { txt = 'عنوانك هنا'; size = 72; weight = 800; }
  else if (kind === 'subheading') { txt = 'عنوان ثانوي'; size = 48; weight = 700; }
  else if (kind === 'body') { txt = 'اكتب فقرة النص هنا، ويمكنك تعديل طولها وأسلوبها كما تريد.'; size = 26; }
  else if (kind === 'quote') { txt = '"اقتباس مميز يترك أثراً"'; size = 34; weight = 700; }
  else if (kind === 'button') { txt = 'ابدأ الآن'; size = 30; weight = 800; }
  else if (kind === 'logo') { txt = 'علامتك التجارية'; size = 60; weight = 900; }
  else if (kind === 'tagline') { txt = 'عبارة معبّرة عن علامتك'; size = 38; weight = 600; }
  else if (kind === 'section') { txt = 'قسم العنوان'; size = 44; weight = 800; }
  else if (kind === 'price') { txt = 'السعر'; size = 56; weight = 900; }
  else if (kind === 'caption') { txt = 'وصف مختصر'; size = 22; weight = 600; }
  else if (kind === 'callout') { txt = 'انضم إلينا اليوم'; size = 34; weight = 800; }
  const o = newText(state.canvas.width / 2 - 210, state.canvas.height / 2 - 40, txt, size, weight);
  if (kind === 'button' || kind === 'callout') { o.width = 260; o.align = 'center'; }
  recalcTextH(o);
  state.objects.push(o);
  state.selection = [o.id];
  renderRight(); renderFloat(); render(); pushHistory();
}
function addShapeToCanvas(shape) {
  const o = newShape(shape, state.canvas.width / 2 - 110, state.canvas.height / 2 - 80);
  state.objects.push(o);
  state.selection = [o.id];
  renderRight(); renderFloat(); render(); pushHistory();
}
function addIconToCanvas(idx) {
  const lib = ICON_LIB[idx];
  if (!lib) return;
  const o = newIcon(lib, state.canvas.width / 2 - 60, state.canvas.height / 2 - 60);
  state.objects.push(o);
  state.selection = [o.id];
  const uri = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(o.svg.split('__C__').join(o.fill.color))));
  ensureImage(uri);
  renderRight(); renderFloat(); render(); pushHistory();
}
function addImageToCanvas(src, name, w0, h0) {
  ensureImage(src).then(img => {
    const ratio = (img && img.naturalWidth) ? img.naturalWidth / img.naturalHeight : 4 / 3;
    let w = Math.min(state.canvas.width * .6, w0 || 480);
    let h = w / ratio;
    if (h > state.canvas.height * .7) { h = state.canvas.height * .7; w = h * ratio; }
    const o = newImage(src, state.canvas.width / 2 - w / 2, state.canvas.height / 2 - h / 2, Math.round(w), Math.round(h), name);
    state.objects.push(o);
    state.selection = [o.id];
    renderRight(); renderFloat(); render(); pushHistory();
  });
}

/* ---------- right ---------- */
function renderRight() {
  const c = $('#rightContent');
  if (rightTab === 'layers') { renderLayers(c); return; }
  const sel = selObjects();
  if (!sel.length) { renderCanvasProps(c); return; }
  if (sel.length > 1) { renderMultiProps(c, sel); return; }
  renderObjProps(c, sel[0]);
}

function colorLine(path, label, color) {
  return `<div class="color-line">
    <label>${label}</label>
    <button class="swatch-btn" data-color-path="${path}" title="اختيار لون">
      <span class="dot" style="background:${color === 'none' ? 'transparent' : color}"></span>
    </button>
    <input type="text" class="hex-in" data-hex-path="${path}" value="${(color || '').replace('#', '')}">
  </div>`;
}
function bindColorLines(container, target) {
  container.querySelectorAll('[data-color-path]').forEach(btn => {
    btn.addEventListener('click', () => {
      const path = btn.dataset.colorPath;
      openColorPop(btn, getPath(target, path), col => {
        setPath(target, path, col);
        render(); renderRight();
        pushHistory();
      });
    });
  });
  container.querySelectorAll('[data-hex-path]').forEach(inp => {
    inp.addEventListener('change', () => {
      let v = inp.value.trim();
      if (/^#?[0-9a-f]{6}$/i.test(v)) {
        if (!v.startsWith('#')) v = '#' + v;
        setPath(target, inp.dataset.hexPath, v.toLowerCase());
        render(); renderRight(); pushHistory();
      } else renderRight();
    });
  });
}
function slider(path, label, min, max, step, value, suffix = '') {
  const pct = ((value - min) / (max - min) * 100).toFixed(1);
  return `<div class="in"><label>${label}</label><input type="range" data-path="${path}" min="${min}" max="${max}" step="${step}" value="${value}" style="--p:${pct}%"><div class="rval" data-readout="${path}">${Math.round(value * 100) / 100}${suffix}</div></div>`;
}
function bindPaths(container, target) {
  container.querySelectorAll('[data-path]').forEach(el => {
    if (el.dataset.path === '__op' || el.dataset.path === 'shadow.opacityPct') return;
    const path = el.dataset.path;
    const isNum = el.type === 'number' || el.type === 'range';
    el.addEventListener('input', () => {
      if (isNum && isNaN(parseFloat(el.value))) return;
      const v = isNum ? parseFloat(el.value) : el.type === 'checkbox' ? el.checked : el.value;
      setPath(target, path, v);
      if (el.type === 'range') {
        const pct = ((v - el.min) / (el.max - el.min) * 100).toFixed(1);
        el.style.setProperty('--p', pct + '%');
        const ro = container.querySelector(`[data-readout="${path}"]`);
        if (ro) ro.textContent = Math.round(v * 100) / 100;
      }
      if (target.type === 'text') {
        if (target.autoH && (path.startsWith('fontSize') || path.startsWith('text') || path.startsWith('fontWeight') || path.startsWith('fontFamily') || path.startsWith('fontStyle') || path.startsWith('width') || path === 'lineHeight')) {
          recalcTextH(target);
        }
        if (path === 'height') target.autoH = false;
      }
      render();
    });
    el.addEventListener('change', () => { renderRight(); pushHistory(); });
  });
}

function renderCanvasProps(c) {
  const bg = state.canvas;
  const isGrad = bg.bgType === 'gradient';
  c.innerHTML = `
    <div class="prop-group">
      <h4>لوحة التصميم</h4>
      <div class="prop-row">
        <div class="in"><label>العرض (px)</label><input type="number" data-path="width" value="${bg.width}"></div>
        <div class="in"><label>الارتفاع (px)</label><input type="number" data-path="height" value="${bg.height}"></div>
      </div>
      <div class="prop-row" style="margin-bottom:0">
        <div class="in"><label>حجم جاهز</label>
          <select id="presetSel">
            <option value="">— اختر —</option>
            <option value="1080x1080">إنستغرام مربع 1080×1080</option>
            <option value="1080x1920">قصة إنستغرام 1080×1920</option>
            <option value="1200x630">بانر اجتماعي 1200×630</option>
            <option value="1280x720">شريحة عرض 1280×720</option>
            <option value="800x1100">ملصق 800×1100</option>
            <option value="1240x874">A4 بطولي 1240×874</option>
            <option value="1920x1080">شاشة Full HD 1920×1080</option>
          </select></div>
      </div>
    </div>
    <div class="prop-group">
      <h4>الخلفية</h4>
      <div class="check-row"><input type="checkbox" id="bgGradToggle" ${isGrad ? 'checked' : ''}><label for="bgGradToggle">تدرّج لوني</label></div>
      ${colorLine('bg', 'لون الخلفية', isGrad ? bg.gradient.stops[0].color : bg.bg)}
      ${isGrad ? `
        <div class="grad-row">
          <div class="stop-chip"><button class="swatch-btn" data-color-path="gradient.stops.0.color"><span class="dot" style="background:${bg.gradient.stops[0].color}"></span></button></div>
          <div class="stop-chip"><button class="swatch-btn" data-color-path="gradient.stops.1.color"><span class="dot" style="background:${bg.gradient.stops[1].color}"></span></button></div>
        </div>
        <div style="margin-top:10px">${slider('gradient.angle', 'زاوية التدرّج', 0, 360, 1, bg.gradient.angle || 45, '°')}</div>` : ''}
      <div class="prop-row" style="margin-top:10px;margin-bottom:8px">
        <div class="in"><label>نمط الخلفية</label>
          <select id="patternSel">
            <option value="none" ${bg.pattern === 'none' ? 'selected' : ''}>بدون نمط</option>
            <option value="dots" ${bg.pattern === 'dots' ? 'selected' : ''}>نقاط</option>
            <option value="grid" ${bg.pattern === 'grid' ? 'selected' : ''}>شبكة</option>
            <option value="stripes" ${bg.pattern === 'stripes' ? 'selected' : ''}>خطوط مائلة</option>
            <option value="confetti" ${bg.pattern === 'confetti' ? 'selected' : ''}>قصاصات احتفالية</option>
            <option value="waves" ${bg.pattern === 'waves' ? 'selected' : ''}>موجات</option>
            <option value="diamonds" ${bg.pattern === 'diamonds' ? 'selected' : ''}>معينات</option>
            <option value="hearts" ${bg.pattern === 'hearts' ? 'selected' : ''}>قلوب</option>
          </select></div>
      </div>
      ${colorLine('patternColor', 'لون النمط', bg.patternColor)}
    </div>
    <div class="prop-group">
      <h4>أدوات اللوحة</h4>
      <button class="btn btn-primary" data-action="magic-resize" style="width:100%;margin-bottom:8px">${icon('resize', 'ic-sm')} تغيير حجم الملف</button>
      <div style="display:flex;gap:8px">
        <button class="btn" style="flex:1" data-action="rulers-toggle">${icon('ruler', 'ic-sm')} ${state.showRulers ? 'إخفاء المساطر' : 'المساطر والإرشاد'}</button>
        <button class="btn" style="flex:1" data-action="eyedropper">${icon('dropper', 'ic-sm')} قطّارة لون</button>
      </div>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-top:8px">عند سحب العناصر تلتصق مغناطيسياً بوسط اللوحة وحوافها وبقية العناصر مع خطوط إرشاد وردية.</p>
    </div>
    <div class="prop-group">
      <h4>معلومات</h4>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin:0">لا يوجد عنصر محدد. اختر عنصراً على اللوحة، أو ارسم مربعاً لتحديد أي منطقة، ثم عدّل الخصائص هنا. استخدم «ولّد» و«خدمات» في الجهة اليسرى للإنشاء الذكي.</p>
    </div>`;
  bindPaths(c, state.canvas);
  bindColorLines(c, state.canvas);
  $('#bgGradToggle').addEventListener('change', e => {
    state.canvas.bgType = e.target.checked ? 'gradient' : 'solid';
    render(); renderRight(); pushHistory();
  });
  $('#patternSel').addEventListener('change', e => {
    state.canvas.pattern = e.target.value;
    render(); renderRight(); pushHistory();
  });
  $('#presetSel').addEventListener('change', e => {
    if (!e.target.value) return;
    const [w, h] = e.target.value.split('x').map(Number);
    state.canvas.width = w; state.canvas.height = h;
    zoomFit(); render(); pushHistory();
  });
}

function renderObjProps(c, o) {
  let html = `
    <div class="prop-group">
      <h4>الوضع والحجم</h4>
      <div class="prop-row">
        <div class="in"><label>الإحداثي X</label><input type="number" data-path="x" value="${Math.round(o.x)}"></div>
        <div class="in"><label>الإحداثي Y</label><input type="number" data-path="y" value="${Math.round(o.y)}"></div>
      </div>
      <div class="prop-row">
        <div class="in"><label>العرض</label><input type="number" data-path="width" value="${Math.round(o.width)}"></div>
        <div class="in"><label>الارتفاع</label><input type="number" data-path="height" value="${Math.round(o.height)}"></div>
      </div>
      <div class="prop-row">
        <div class="in"><label>الدوران (°)</label><input type="number" data-path="rotation" value="${Math.round(o.rotation || 0)}"></div>
        <div class="in" style="flex:0 0 auto;flex-direction:row;gap:6px;align-items:flex-end">
          <button class="mini-btn" data-rot="-90" title="تدوير لليسار 90°">${icon('rotate', 'ic-sm')}</button>
          <button class="mini-btn" data-rot="90" title="تدوير لليمين 90°">${icon('rotate', 'ic-sm')}</button>
        </div>
      </div>
      <div style="margin-bottom:10px">${slider('__op', 'الشفافية', 0, 100, 1, Math.round((o.opacity ?? 1) * 100), '%')}</div>
      <div class="prop-row" style="margin-bottom:0">
        <button class="mini-btn" data-flip="h" title="عكس أفقي" style="${o.flipH ? 'background:#f0effe;color:var(--brand);border-color:var(--brand)' : ''}">${icon('fliph', 'ic-sm')}</button>
        <button class="mini-btn" data-flip="v" title="عكس عمودي" style="${o.flipV ? 'background:#f0effe;color:var(--brand);border-color:var(--brand)' : ''}">${icon('flipv', 'ic-sm')}</button>
      </div>
    </div>`;

  if (o.type === 'text') {
    html += `
    <div class="prop-group">
      <h4>النص</h4>
      <div class="in" style="margin-bottom:12px"><label>المحتوى</label><textarea data-path="text">${escapeHtml(o.text)}</textarea></div>
      <div class="prop-row">
        <div class="in"><label>الخط</label><select data-path="fontFamily">${fontOptions(o.fontFamily)}</select></div>
        <div class="in"><label>الحجم</label><input type="number" data-path="fontSize" value="${o.fontSize}" min="8" max="400"></div>
      </div>
      <div class="prop-row">
        <div class="in"><label>الوزن</label>
          <select data-path="fontWeight">
            <option value="400" ${o.fontWeight == 400 ? 'selected' : ''}>عادي 400</option>
            <option value="700" ${o.fontWeight == 700 ? 'selected' : ''}>غليظ 700</option>
            <option value="800" ${o.fontWeight == 800 ? 'selected' : ''}>غليظ جداً 800</option>
          </select></div>
        <div class="in"><label>الأسلوب</label>
          <select data-path="fontStyle">
            <option value="normal" ${o.fontStyle === 'normal' ? 'selected' : ''}>مستقيم</option>
            <option value="italic" ${o.fontStyle === 'italic' ? 'selected' : ''}>مائل</option>
          </select></div>
      </div>
      ${colorLine('color', 'لون النص', o.color)}
      <div class="prop-group" style="margin-top:4px;border:1px solid var(--line);border-radius:var(--r-lg);padding:12px;background:#fdfdff">
        <h4>تحديد النص (كانفا برو)</h4>
        <div class="check-row"><input type="checkbox" data-path="outline.enabled" ${o.outline.enabled ? 'checked' : ''}><label>إظهار التحديد</label></div>
        ${colorLine('outline.color', 'لون التحديد', o.outline.color)}
        <div style="margin-bottom:0">${slider('outline.width', 'سمك التحديد', 0, 20, 0.5, o.outline.width, 'px')}</div>
      </div>
      <div class="prop-row">
        <div class="in"><label>المحاذاة</label>
          <select data-path="align">
            <option value="right" ${o.align === 'right' ? 'selected' : ''}>يمين</option>
            <option value="center" ${o.align === 'center' ? 'selected' : ''}>وسط</option>
            <option value="left" ${o.align === 'left' ? 'selected' : ''}>يسار</option>
          </select></div>
      </div>
      <div style="margin-bottom:10px">${slider('lineHeight', 'ارتفاع السطر', 0.5, 3, 0.05, o.lineHeight)}</div>
      <div style="margin-bottom:0">${slider('letterSpacing', 'تباعد الحروف', -10, 40, 0.5, o.letterSpacing || 0, 'px')}</div>
    </div>`;
  } else if (o.type === 'shape') {
    html += `
    <div class="prop-group">
      <h4>التعبئة</h4>
      <div class="check-row"><input type="checkbox" id="fillGrad" ${o.fill.type === 'gradient' ? 'checked' : ''}><label for="fillGrad">تدرّج لوني</label></div>
      ${colorLine('fill.color', 'لون التعبئة', o.fill.type === 'gradient' ? (o.fill.gradient.stops[0] || {}).color : o.fill.color)}
      ${o.fill.type === 'gradient' ? `
        <div class="grad-row">
          <div class="stop-chip"><button class="swatch-btn" data-color-path="fill.gradient.stops.0.color"><span class="dot" style="background:${(o.fill.gradient.stops[0] || {}).color}"></span></button></div>
          <div class="stop-chip"><button class="swatch-btn" data-color-path="fill.gradient.stops.1.color"><span class="dot" style="background:${(o.fill.gradient.stops[1] || {}).color}"></span></button></div>
        </div>
        <div style="margin-top:10px">${slider('fill.gradient.angle', 'زاوية التدرّج', 0, 360, 1, o.fill.gradient.angle || 45, '°')}</div>` : ''}
      ${o.shape === 'star' ? `<div style="margin-top:10px">${slider('star', 'عدد الأطراف', 3, 12, 1, o.star || 5)}</div>` : ''}
      ${o.shape === 'rrect' ? `<div style="margin-top:10px;margin-bottom:0">${slider('radius', 'استدارة الزوايا', 0, 200, 1, o.radius || 0, 'px')}</div>` : ''}
    </div>
    <div class="prop-group">
      <h4>الحدود</h4>
      <div class="check-row"><input type="checkbox" data-path="stroke.enabled" ${o.stroke.enabled ? 'checked' : ''}><label>إظهار الحدود</label></div>
      ${colorLine('stroke.color', 'لون الحد', o.stroke.color)}
      <div style="margin-bottom:0">${slider('stroke.width', 'سمك الحد', 0, 60, 0.5, o.stroke.width, 'px')}</div>
    </div>`;
  } else if (o.type === 'image') {
    const fi = o.filters || {};
    html += `
    <div class="prop-group">
      <h4>الصورة</h4>
      <div class="prop-row">
        <div class="in"><label>الملء</label>
          <select data-path="fit">
            <option value="cover" ${o.fit === 'cover' ? 'selected' : ''}>ملء الإطار</option>
            <option value="contain" ${o.fit === 'contain' ? 'selected' : ''}>احتواء</option>
          </select></div>
      </div>
      <div style="margin-bottom:10px">${slider('radius', 'استدارة الزوايا', 0, 400, 1, o.radius || 0, 'px')}</div>
      <div class="in" style="margin-bottom:10px"><label>قناع إطار الصورة</label>
        <select data-path="mask">
          <option value="none" ${!o.mask || o.mask === 'none' ? 'selected' : ''}>بدون قناع</option>
          <option value="ellipse" ${o.mask === 'ellipse' ? 'selected' : ''}>دائرة / بيضاوي</option>
          <option value="heart" ${o.mask === 'heart' ? 'selected' : ''}>قلب</option>
          <option value="star" ${o.mask === 'star' ? 'selected' : ''}>نجمة</option>
          <option value="butterfly" ${o.mask === 'butterfly' ? 'selected' : ''}>فراشة 🦋</option>
          <option value="flower" ${o.mask === 'flower' ? 'selected' : ''}>وردة</option>
          <option value="hexagon" ${o.mask === 'hexagon' ? 'selected' : ''}>سداسي</option>
          <option value="blob" ${o.mask === 'blob' ? 'selected' : ''}>شكل انسيابي</option>
          <option value="shield" ${o.mask === 'shield' ? 'selected' : ''}>درع</option>
        </select></div>
      <div style="margin-bottom:10px">${slider('cropScale', 'قصّ / تقريب الصورة', 1, 3, 0.05, o.cropScale || 1, '×')}</div>
      <div style="margin-bottom:10px">${slider('cropX', 'إزاحة القص أفقياً', -50, 50, 1, o.cropX || 0, '%')}</div>
      <div style="margin-bottom:0">${slider('cropY', 'إزاحة القص عمودياً', -50, 50, 1, o.cropY || 0, '%')}</div>
    </div>
    <div class="prop-group">
      <h4>تأثيرات الصور (كانفا برو)</h4>
      <div style="margin-bottom:10px">${slider('filters.brightness', 'التعريف', 0, 200, 1, fi.brightness || 100, '%')}</div>
      <div style="margin-bottom:10px">${slider('filters.contrast', 'التباين', 0, 200, 1, fi.contrast || 100, '%')}</div>
      <div style="margin-bottom:10px">${slider('filters.saturate', 'التشبع', 0, 200, 1, fi.saturate || 100, '%')}</div>
      <div style="margin-bottom:10px">${slider('filters.blur', 'الضبابية', 0, 20, 0.5, fi.blur || 0, 'px')}</div>
      <div style="margin-bottom:10px">${slider('filters.sepia', 'اللون البني', 0, 100, 1, fi.sepia || 0, '%')}</div>
      <div style="margin-bottom:0">${slider('filters.grayscale', 'أبيض وأسود', 0, 100, 1, fi.grayscale || 0, '%')}</div>
      <div class="prop-row" style="margin-top:10px;margin-bottom:0">
        <button class="btn" style="flex:1" data-filter-preset="original">${icon('refresh', 'ic-sm')} أصلي</button>
        <button class="btn" style="flex:1" data-filter-preset="vivid">${icon('sparkle', 'ic-sm')} حيوي</button>
        <button class="btn" style="flex:1" data-filter-preset="mono">${icon('image', 'ic-sm')} أبيض</button>
      </div>
    </div>
    <div class="prop-group">
      <h4>إزالة الخلفية</h4>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-bottom:10px">احذف الخلفية الموحدة من الصورة تلقائياً واحتفظ بالموضوع.</p>
      <button class="btn btn-primary" data-action="bg-remove" style="width:100%">${icon('trash', 'ic-sm')} إزالة الخلفية</button>
    </div>
    <div class="prop-group">
      <h4>الحدود</h4>
      <div class="check-row"><input type="checkbox" data-path="stroke.enabled" ${o.stroke.enabled ? 'checked' : ''}><label>إظهار الحدود</label></div>
      ${colorLine('stroke.color', 'لون الحد', o.stroke.color)}
      <div style="margin-bottom:0">${slider('stroke.width', 'سمك الحد', 0, 60, 0.5, o.stroke.width, 'px')}</div>
    </div>`;
  } else if (o.type === 'icon') {
    html += `
    <div class="prop-group">
      <h4>الأيقونة</h4>
      ${colorLine('fill.color', 'لون الأيقونة', o.fill.color)}
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin:0">الأيقونة: ${escapeHtml(o.name)}. يمكنك تغيير لونها وتدويرها وعكسها وإعطائها ظلاً كأي عنصر آخر.</p>
    </div>`;
  }
  if (o.type !== 'text' && o.shadow) {
    html += `
    <div class="prop-group">
      <h4>الظل</h4>
      <div class="check-row"><input type="checkbox" data-path="shadow.enabled" ${o.shadow.enabled ? 'checked' : ''}><label>إضافة ظل</label></div>
      ${colorLine('shadow.color', 'لون الظل', o.shadow.color)}
      <div class="prop-row">${slider('shadow.x', 'إزاحة X', -100, 100, 0.5, o.shadow.x)}<div class="in"></div></div>
      <div class="prop-row">${slider('shadow.y', 'إزاحة Y', -100, 100, 0.5, o.shadow.y)}<div class="in"></div></div>
      <div class="prop-row" style="margin-bottom:10px">${slider('shadow.blur', 'الضبابية', 0, 100, 0.5, o.shadow.blur)}<div class="in"></div></div>
      <div style="margin-bottom:0">${slider('shadow.opacityPct', 'شفافية الظل', 0, 100, 1, Math.round(o.shadow.opacity * 100), '%')}</div>
    </div>`;
  }
  html += `
    <div class="prop-group" style="display:flex;gap:8px">
      <button class="btn" style="flex:1" data-action="duplicate">${icon('copy', 'ic-sm')} تكرار</button>
      <button class="btn btn-danger" style="flex:1" data-action="delete">${icon('trash', 'ic-sm')} حذف</button>
    </div>`;
  c.innerHTML = html;
  const opInput = c.querySelector('[data-path="__op"]');
  if (opInput) {
    const ro = c.querySelector('[data-readout="__op"]');
    opInput.addEventListener('input', () => {
      o.opacity = clamp(parseFloat(opInput.value) / 100, 0, 1);
      if (ro) ro.textContent = opInput.value + '%';
      render();
    });
    opInput.addEventListener('change', () => { renderRight(); pushHistory(); });
  }
  const shOp = c.querySelector('[data-path="shadow.opacityPct"]');
  if (shOp) {
    const ro = c.querySelector('[data-readout="shadow.opacityPct"]');
    shOp.addEventListener('input', () => {
      o.shadow.opacity = clamp(parseFloat(shOp.value) / 100, 0, 1);
      if (ro) ro.textContent = shOp.value + '%';
      render();
    });
    shOp.addEventListener('change', () => { renderRight(); pushHistory(); });
  }
  c.querySelectorAll('[data-rot]').forEach(btn => {
    btn.addEventListener('click', () => {
      o.rotation = ((o.rotation || 0) + parseFloat(btn.dataset.rot) + 360) % 360 - 0;
      render(); renderRight(); pushHistory();
    });
  });
  c.querySelectorAll('[data-flip]').forEach(btn => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.flip;
      o[f === 'h' ? 'flipH' : 'flipV'] = !o[f === 'h' ? 'flipH' : 'flipV'];
      render(); renderRight(); pushHistory();
    });
  });
  bindPaths(c, o);
  bindColorLines(c, o);
  const fg = $('#fillGrad');
  if (fg) fg.addEventListener('change', e => {
    o.fill.type = e.target.checked ? 'gradient' : 'solid';
    render(); renderRight(); pushHistory();
  });
}

function renderMultiProps(c, sel) {
  c.innerHTML = `
    <div class="prop-group">
      <h4>محاذاة (${sel.length} عناصر)</h4>
      <div class="align-grid">
        <button class="abtn" data-align="left" title="يسار">${icon('aleft')}</button>
        <button class="abtn" data-align="hcenter" title="وسط أفقي">${icon('acenter')}</button>
        <button class="abtn" data-align="right" title="يمين">${icon('aright')}</button>
        <button class="abtn" data-align="top" title="أعلى">${icon('atop')}</button>
        <button class="abtn" data-align="vcenter" title="وسط عمودي">${icon('amid')}</button>
        <button class="abtn" data-align="bottom" title="أسفل">${icon('abottom')}</button>
      </div>
    </div>
    <div class="prop-group">
      <h4>توزيع</h4>
      <div class="align-grid">
        <button class="btn" data-distribute="h">${icon('dh', 'ic-sm')} توزيع أفقي</button>
        <button class="btn" data-distribute="v">${icon('dv', 'ic-sm')} توزيع عمودي</button>
      </div>
    </div>
    <div class="prop-group" style="display:flex;flex-wrap:wrap;gap:8px">
      <button class="btn" style="flex:1" data-action="group">${icon('group', 'ic-sm')} تجميع</button>
      <button class="btn" style="flex:1" data-action="duplicate">${icon('copy', 'ic-sm')} تكرار</button>
      <button class="btn btn-danger" style="flex:1" data-action="delete">${icon('trash', 'ic-sm')} حذف</button>
    </div>`;
}

function renderLayers(c) {
  const objs = [...state.objects].filter(o => !o.inGroup).reverse();
  if (!objs.length) { c.innerHTML = `<div class="layers-empty">${icon('layers', 'ic-xl')}<div>لا توجد طبقات في هذه الصفحة</div></div>`; return; }
  c.innerHTML = `<div class="sec-title">الطبقات (${objs.length}) <span class="hint">الصفحة: ${escapeHtml(state.pages[state.pageIdx].name)}</span></div>` + objs.map(o => {
    const name = o.type === 'shape' ? shapeName(o.shape) : o.type === 'text' ? 'نص' : o.type === 'image' ? (o.name || 'صورة') : o.type === 'icon' ? 'أيقونة: ' + o.name : o.type === 'draw' ? (o.name || 'رسم حر') : 'مجموعة';
    const ic = o.type === 'shape' ? 'grid' : o.type === 'text' ? 'type' : o.type === 'image' ? 'image' : o.type === 'icon' ? 'star' : o.type === 'draw' ? 'brush' : 'group';
    return `<div class="layer-item ${state.selection.includes(o.id) ? 'sel' : ''}" data-layer-id="${o.id}" draggable="true">
      <span style="opacity:.55">${icon(ic, 'ic')}</span>
      <span class="lname">${escapeHtml(name)}</span>
      <span class="lic" data-layer-act="lock" title="قفل/فتح">${icon(o.locked ? 'lock' : 'unlock', 'ic-sm')}</span>
      <span class="lic ${!o.visible ? 'off' : ''}" data-layer-act="vis" title="إظهار/إخفاء">${icon(o.visible ? 'eye' : 'eyeoff', 'ic-sm')}</span>
      <span class="lic" data-layer-act="up" title="رفع">${icon('atop', 'ic-sm')}</span>
      <span class="lic" data-layer-act="down" title="خفض">${icon('abottom', 'ic-sm')}</span>
      <span class="lic" data-layer-act="dup" title="تكرار">${icon('copy', 'ic-sm')}</span>
      <span class="lic" data-layer-act="del" title="حذف">${icon('trash', 'ic-sm')}</span>
    </div>`;
  }).join('');
  let dragFromId = null;
  c.querySelectorAll('.layer-item').forEach(item => {
    item.addEventListener('click', e => {
      const actEl = e.target.closest('[data-layer-act]');
      const id = item.dataset.layerId;
      const o = state.objects.find(x => x.id === id);
      if (!o) return;
      if (actEl) {
        const a = actEl.dataset.layerAct;
        if (a === 'vis') o.visible = !o.visible;
        else if (a === 'lock') o.locked = !o.locked;
        else if (a === 'up') moveLayer(id, 1);
        else if (a === 'down') moveLayer(id, -1);
        else if (a === 'dup') {
          const extra = [];
          const c2 = cloneRecursive(o, extra);
          c2.x += 24; c2.y += 24;
          if (c2.points) c2.points = c2.points.map(q => [q[0] + 24, q[1] + 24]);
          extra.forEach(cc => { cc.x += 24; cc.y += 24; if (cc.points) cc.points = cc.points.map(q => [q[0] + 24, q[1] + 24]); });
          if (c2.type === 'text' && c2.autoH) recalcTextH(c2);
          state.objects.push(...extra, c2); state.selection = [c2.id];
        } else if (a === 'del') {
          if (o.type === 'group') {
            const kidIds = new Set([id, ...o.children]);
            state.objects = state.objects.filter(x => !kidIds.has(x.id));
            state.selection = state.selection.filter(sid => state.objects.some(x => x.id === sid));
          } else {
            state.objects = state.objects.filter(x => x.id !== id);
            state.selection = state.selection.filter(sid => sid !== id);
          }
        }
        render(); renderRight(); pushHistory();
      } else {
        if (!e.shiftKey) state.selection = [id];
        else state.selection = state.selection.includes(id) ? state.selection.filter(x => x !== id) : [...state.selection, id];
        render(); renderRight(); renderFloat();
      }
    });
    item.addEventListener('dragstart', () => { dragFromId = item.dataset.layerId; item.style.opacity = .5; });
    item.addEventListener('dragend', () => { item.style.opacity = ''; dragFromId = null; });
    item.addEventListener('dragover', e => e.preventDefault());
    item.addEventListener('drop', e => {
      e.preventDefault();
      const toId = item.dataset.layerId;
      if (!dragFromId || dragFromId === toId) return;
      const from = state.objects.findIndex(x => x.id === dragFromId);
      const to = state.objects.findIndex(x => x.id === toId);
      if (from < 0 || to < 0) return;
      const [moved] = state.objects.splice(from, 1);
      state.objects.splice(to, 0, moved);
      render(); renderRight(); pushHistory();
    });
  });
}
function moveLayer(id, dir) {
  const i = state.objects.findIndex(o => o.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= state.objects.length) return;
  [state.objects[i], state.objects[j]] = [state.objects[j], state.objects[i]];
  render();
}

/* ---------- floating toolbar ---------- */
function renderFloat() {
  const f = $('#floatTools');
  if (state.selection.length > 1) {
    f.classList.remove('hidden');
    f.innerHTML = `
      <button class="fbtn" data-align="left" title="يسار">${icon('aleft')}</button>
      <button class="fbtn" data-align="hcenter" title="وسط أفقي">${icon('acenter')}</button>
      <button class="fbtn" data-align="right" title="يمين">${icon('aright')}</button>
      <button class="fbtn" data-align="top" title="أعلى">${icon('atop')}</button>
      <button class="fbtn" data-align="vcenter" title="وسط عمودي">${icon('amid')}</button>
      <button class="fbtn" data-align="bottom" title="أسفل">${icon('abottom')}</button>
      <span class="fsep"></span>
      <button class="fbtn" data-distribute="h" title="توزيع أفقي">${icon('dh')}</button>
      <button class="fbtn" data-distribute="v" title="توزيع عمودي">${icon('dv')}</button>
      <span class="fsep"></span>
      <button class="fbtn" data-action="group" title="تجميع">${icon('group')}</button>
      <button class="fbtn" data-action="duplicate" title="تكرار">${icon('copy')}</button>
      <button class="fbtn" data-action="export-sel" title="تصدير المحدد">${icon('download')}</button>`;
  } else {
    f.classList.add('hidden');
    f.innerHTML = '';
  }
}

/* =====================================================================
   COLOR POPOVER
   ===================================================================== */
let popCallback = null;
function openColorPop(anchor, color, cb) {
  popCallback = cb;
  const pop = $('#colorPop');
  pop.innerHTML = `
    <div class="cp-grid">${PALETTE.map(col => `<div class="cp-cell" style="background:${col}" data-col="${col}"></div>`).join('')}</div>
    <div class="cp-row"><input type="color" class="cp-native" id="cpNative" value="${/^#[0-9a-f]{6}$/i.test(color || '') ? color : '#6d5ef0'}"><input type="text" class="cp-hex" placeholder="#RRGGBB" value="${(color || '').replace('#', '')}"><button class="btn" data-cp-ok>تطبيق</button></div>
    <button class="cp-none" data-col="none">بلا لون (شفاف)</button>`;
  pop.classList.remove('hidden');
  const r = anchor.getBoundingClientRect();
  pop.style.top = (r.bottom + 4) + 'px';
  pop.style.right = (window.innerWidth - r.right) + 'px';
  pop.style.left = 'auto';
  pop.style.bottom = 'auto';
  const apply = col => { pop.classList.add('hidden'); popCallback = null; cb(col); };
  const ok = () => {
    const inp = pop.querySelector('.cp-hex');
    let v = inp.value.trim(), col = 'none';
    if (/^#?[0-9a-f]{6}$/i.test(v)) col = (v.startsWith('#') ? v : '#' + v).toLowerCase();
    apply(col);
  };
  pop.addEventListener('click', e => {
    if (e.target.dataset.col !== undefined) apply(e.target.dataset.col);
    else if (e.target.hasAttribute('data-cp-ok')) ok();
  });
  const native = $('#cpNative');
  if (native) native.addEventListener('input', () => {
    const hex = $('#colorPop .cp-hex');
    if (hex) hex.value = native.value.replace('#', '');
  });
  if (native) native.addEventListener('change', () => apply(native.value.toLowerCase()));
  pop.querySelector('.cp-hex').addEventListener('keydown', e => {
    if (e.key === 'Enter') ok();
    if (e.key === 'Escape') { pop.classList.add('hidden'); popCallback = null; }
    e.stopPropagation();
  });
}
document.addEventListener('mousedown', e => {
  const pop = $('#colorPop');
  if (pop.classList.contains('hidden')) return;
  if (!pop.contains(e.target) && !e.target.closest('[data-color-path]') && !e.target.closest('[data-pro-base]')) {
    pop.classList.add('hidden'); popCallback = null;
  }
});

/* =====================================================================
   PRO TOOLS — brush, QR, eyedropper, favorites, brand kit
   ===================================================================== */
const KEY_FAV = 'inam-fav-templates', KEY_RECENT = 'inam-recent-templates', KEY_BRAND = 'inam-brand-kit';
function loadFavTemplates() { try { return JSON.parse(localStorage.getItem(KEY_FAV) || '[]'); } catch { return []; } }
function loadRecentTemplates() { try { return JSON.parse(localStorage.getItem(KEY_RECENT) || '[]'); } catch { return []; } }
function toggleFavTemplate(id) {
  let favs = loadFavTemplates();
  if (favs.includes(id)) { favs = favs.filter(x => x !== id); toast('أُزيل من المفضلة', 'star'); }
  else { favs.unshift(id); toast('أُضيف للمفضلة ⭐', 'star'); }
  try { localStorage.setItem(KEY_FAV, JSON.stringify(favs.slice(0, 60))); } catch {}
  renderLeft();
}
function recordRecentTemplate(id) {
  let r = loadRecentTemplates().filter(x => x !== id);
  r.unshift(id);
  try { localStorage.setItem(KEY_RECENT, JSON.stringify(r.slice(0, 12))); } catch {}
}
function toggleBrush(force) {
  brushMode = force !== undefined ? force : !brushMode;
  const bar = $('#brushBar');
  if (bar) bar.classList.toggle('hidden', !brushMode);
  cv.style.cursor = brushMode ? 'crosshair' : '';
  if (brushMode) { state.selection = []; renderRight(); renderFloat(); toast('وضع الرسم الحر: ارسم بإصبعك أو الفأرة على اللوحة', 'brush'); }
  if (leftTab === 'elements') renderLeft();
  render();
}
function startEyedropper() {
  if (window.EyeDropper) {
    new EyeDropper().open().then(r => applyPickedColor(r.sRGBHex)).catch(() => {});
    return;
  }
  eyedropperMode = true;
  cv.style.cursor = 'crosshair';
  toast('انقر أي نقطة على التصميم لالتقاط لونها', 'dropper');
}
function pickColorAt(px, py) {
  try {
    const out = renderToCanvas(state.objects, 1);
    const d = out.getContext('2d').getImageData(clamp(Math.round(px), 0, out.width - 1), clamp(Math.round(py), 0, out.height - 1), 1, 1).data;
    const hex = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
    applyPickedColor(hex);
  } catch { toast('تعذّر التقاط اللون — صور خارجية', 'x'); }
}
function applyPickedColor(hex) {
  const sel = selObjects();
  if (sel.length) {
    sel.forEach(o => {
      if (o.type === 'text' || o.type === 'draw') o.color = hex;
      else if (o.fill) { o.fill.type = 'solid'; o.fill.color = hex; }
    });
    toast('طُبّق اللون الملتقط ' + hex, 'dropper');
  } else {
    state.canvas.bgType = 'solid';
    state.canvas.bg = hex;
    toast('صار لون الخلفية ' + hex, 'dropper');
  }
  render(); renderRight(); pushHistory();
}
function openQrModal() {
  let m = $('#qrModal');
  if (!m) { m = document.createElement('div'); m.id = 'qrModal'; m.className = 'modal hidden'; document.body.appendChild(m); }
  m.innerHTML = `<div class="box">
    <button class="btn btn-icon close-x" data-qr-close>✕</button>
    <h3>${icon('qr')} إنشاء رمز QR</h3>
    <p class="size-note">أدخل رابط موقعك أو حسابك أو أي نص، وسيُنشأ رمز QR حقيقي يعمل دون إنترنت ويُضاف كعنصر للتصميم.</p>
    <div class="size-field" style="margin-bottom:12px"><label>الرابط أو النص</label>
      <input type="text" id="qrText" placeholder="https://…" value="https://jojhylo-ctrl.github.io/designer-inam/" dir="ltr" style="text-align:left"></div>
    <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px">
      <label style="font-weight:700">لون الرمز</label><input type="color" id="qrColor" value="#0f0e17">
      <label style="font-weight:700">الخلفية</label><input type="color" id="qrBg" value="#ffffff">
    </div>
    <div id="qrPreview" style="text-align:center;margin-bottom:12px"></div>
    <div style="display:flex;gap:10px">
      <button class="btn" style="flex:1" data-qr-close>إلغاء</button>
      <button class="btn btn-primary" style="flex:1.4" id="qrAdd">${icon('plus', 'ic-sm')} إضافة للتصميم</button>
    </div>
  </div>`;
  m.classList.remove('hidden');
  const drawPreview = () => {
    const txt = $('#qrText').value.trim();
    const pv = $('#qrPreview');
    if (!txt) { pv.innerHTML = ''; return; }
    try {
      const q = InamPro.qrMatrix(txt);
      const cell = 6, quiet = 2, dim = (q.size + quiet * 2) * cell;
      const c = document.createElement('canvas'); c.width = dim; c.height = dim;
      const x = c.getContext('2d');
      x.fillStyle = $('#qrBg').value; x.fillRect(0, 0, dim, dim);
      x.fillStyle = $('#qrColor').value;
      q.modules.forEach((row, yy) => row.forEach((v, xx) => { if (v) x.fillRect((xx + quiet) * cell, (yy + quiet) * cell, cell, cell); }));
      pv.innerHTML = '';
      c.style.cssText = 'width:168px;height:168px;border-radius:10px;border:1px solid var(--line)';
      pv.appendChild(c);
    } catch (e) { pv.innerHTML = '<p class="size-note">' + escapeHtml(e.message) + '</p>'; }
  };
  $('#qrText').addEventListener('input', drawPreview);
  $('#qrColor').addEventListener('input', drawPreview);
  $('#qrBg').addEventListener('input', drawPreview);
  drawPreview();
  m.querySelectorAll('[data-qr-close]').forEach(b => b.addEventListener('click', () => m.classList.add('hidden')));
  $('#qrAdd').addEventListener('click', () => {
    const txt = $('#qrText').value.trim();
    if (!txt) { toast('أدخل رابطاً أو نصاً أولاً', 'x'); return; }
    try {
      const q = InamPro.qrMatrix(txt);
      const cell = 24, quiet = 2, dim = (q.size + quiet * 2) * cell;
      const c = document.createElement('canvas'); c.width = dim; c.height = dim;
      const x = c.getContext('2d');
      x.fillStyle = $('#qrBg').value; x.fillRect(0, 0, dim, dim);
      x.fillStyle = $('#qrColor').value;
      q.modules.forEach((row, yy) => row.forEach((v, xx) => { if (v) x.fillRect((xx + quiet) * cell, (yy + quiet) * cell, cell, cell); }));
      const size = Math.min(state.canvas.width, state.canvas.height) * .34;
      const o = newImage(c.toDataURL('image/png'), state.canvas.width / 2 - size / 2, state.canvas.height / 2 - size / 2, size, size, 'رمز QR');
      o.radius = 0; o.fit = 'contain';
      ensureImage(o.src);
      state.objects.push(o);
      state.selection = [o.id];
      m.classList.add('hidden');
      renderRight(); renderFloat(); render(); pushHistory();
      toast('أُضيف رمز QR للتصميم', 'qr');
    } catch (e) { toast(e.message, 'x'); }
  });
}
function loadBrandKit() {
  try { return InamPro.normalizeBrandKit(JSON.parse(localStorage.getItem(KEY_BRAND) || 'null')); }
  catch { return { colors: [], font: '', logo: null }; }
}
function saveBrandKit(bk) {
  try { localStorage.setItem(KEY_BRAND, JSON.stringify(InamPro.normalizeBrandKit(bk))); } catch { toast('تعذّر حفظ الهوية — الشعار كبير جداً؟', 'x'); }
}
function wireBrandKit() {
  const bk = loadBrandKit();
  const colorIn = $('#brandColorIn');
  if (colorIn) colorIn.addEventListener('change', () => {
    const cur = loadBrandKit();
    if (!cur.colors.includes(colorIn.value.toLowerCase())) cur.colors.push(colorIn.value.toLowerCase());
    saveBrandKit(cur); renderLeft();
    toast('أُضيف لون لهوية علامتك', 'palette');
  });
  $$('#leftContent [data-brand-color]').forEach(b => b.addEventListener('click', () => applyPickedColor(b.dataset.brandColor)));
  const save = $('#brandSave');
  if (save) save.addEventListener('click', () => {
    const cur = loadBrandKit();
    cur.font = $('#brandFontSel')?.value || cur.font;
    if (!cur.colors.length) {
      const cols = [];
      state.objects.forEach(o => {
        const c = o.type === 'text' ? o.color : (o.fill && o.fill.type === 'solid' ? o.fill.color : null);
        if (c && /^#[0-9a-f]{6}$/i.test(c) && !cols.includes(c.toLowerCase())) cols.push(c.toLowerCase());
      });
      cur.colors = cols.slice(0, 5);
    }
    saveBrandKit(cur); renderLeft();
    toast('حُفظت هوية علامتك 🦋', 'check');
  });
  const apply = $('#brandApply');
  if (apply) apply.addEventListener('click', () => {
    const cur = loadBrandKit();
    if (!cur.colors.length && !cur.font) { toast('احفظ ألوانك وخطك أولاً', 'x'); return; }
    if (cur.colors.length) {
      state.canvas.bgType = 'solid';
      state.canvas.bg = cur.colors[cur.colors.length - 1];
      let k = 0;
      state.objects.forEach(o => {
        if (o.inGroup) return;
        if (o.type === 'text') { o.color = cur.colors[k++ % Math.max(1, cur.colors.length - 1)]; if (cur.font) { o.fontFamily = cur.font; if (o.autoH) recalcTextH(o); } }
        else if (o.fill && o.fill.type === 'solid') o.fill.color = cur.colors[k++ % cur.colors.length];
      });
    } else if (cur.font) {
      state.objects.forEach(o => { if (o.type === 'text') { o.fontFamily = cur.font; if (o.autoH) recalcTextH(o); } });
    }
    render(); renderRight(); pushHistory();
    toast('طُبّقت هوية علامتك على التصميم 🦋', 'sparkle');
  });
  const logoIn = $('#brandLogoIn');
  if (logoIn) logoIn.addEventListener('change', () => {
    const f = logoIn.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const im = new Image();
      im.onload = () => {
        const c = document.createElement('canvas');
        const sc = Math.min(1, 512 / Math.max(im.naturalWidth, im.naturalHeight));
        c.width = Math.round(im.naturalWidth * sc); c.height = Math.round(im.naturalHeight * sc);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        const cur = loadBrandKit();
        cur.logo = c.toDataURL('image/png');
        saveBrandKit(cur); renderLeft();
        toast('حُفظ شعار علامتك', 'check');
      };
      im.src = reader.result;
    };
    reader.readAsDataURL(f);
  });
  const addLogo = $('#brandAddLogo');
  if (addLogo) addLogo.addEventListener('click', () => {
    const cur = loadBrandKit();
    if (cur.logo) addImageToCanvas(cur.logo, 'شعار العلامة', 360, 360);
  });
}

/* =====================================================================
   ACTIONS
   ===================================================================== */
const ACTIONS = {
  undo, redo,
  'zoom-in': () => zoomAt(state.canvas.width / 2, state.canvas.height / 2, state.zoom * 1.2),
  'zoom-out': () => zoomAt(state.canvas.width / 2, state.canvas.height / 2, state.zoom / 1.2),
  'zoom-fit': () => zoomFit(),
  'new-design': () => {
    state.canvas = { width: 1080, height: 1080, bg: '#ffffff', bgType: 'solid', pattern: 'none', patternColor: '#d4af37',
      gradient: { type: 'linear', angle: 45, stops: [{ color: '#d4af37', pos: 0 }, { color: '#9d5cff', pos: 1 }] } };
    state.pages = [{ id: uid(), name: 'الصفحة 1', objects: [] }];
    state.pageIdx = 0;
    state.objects = state.pages[0].objects;
    state.selection = [];
    localStorage.removeItem(KEY_STORE);
    zoomFit(); renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
    toast('تصميم جديد جاهز', 'plus');
  },
  'export-png': () => doExport('png'),
  'export-jpeg': () => doExport('jpeg'),
  'export-sel': () => { if (state.selection.length) doExport('png', true); else toast('حدد عنصراً أولاً', 'x'); },
  'export-all': () => doExportAll(),
  'export-pdf': () => doExportPdf(),
  'brush-toggle': () => toggleBrush(),
  'qr-open': () => openQrModal(),
  'eyedropper': () => startEyedropper(),
  'rulers-toggle': () => { state.showRulers = !state.showRulers; render(); renderRight(); toast(state.showRulers ? 'المساطر ظاهرة' : 'المساطر مخفية', 'ruler'); },
  'copy-image': () => copyImage(),
  'help-toggle': () => $('#helpModal').classList.toggle('hidden'),
  'size-open': () => openSizeModal(),
  'size-close': () => $('#sizeModal').classList.add('hidden'),
  'size-apply': () => applySize(),
  'ai-settings': () => openAISettings(),
  'ai-close': () => $('#aiModal').classList.add('hidden'),
  'ai-save': () => applyAISettings(),
  'gen-toggle': () => toggleGenPanel(),
  'ai-gen': () => generateGallery(PRO.genState.prompt),
  'ai-write': () => aiWrite(),
  'ai-copy': () => aiCopy(),
  'bg-remove': () => removeBackground(),
  'magic-resize': () => openMagicResize(),
  'save-project': () => saveProject(),
  duplicate: () => duplicateSel(),
  delete: () => deleteSel(),
  group: () => groupSel(),
  ungroup: () => ungroupSel(),
};

/* ---------- تأثيرات الصور الجاهزة ---------- */
const FILTER_PRESETS = {
  original: { brightness: 100, contrast: 100, saturate: 100, blur: 0, sepia: 0, grayscale: 0 },
  vivid: { brightness: 110, contrast: 120, saturate: 150, blur: 0, sepia: 0, grayscale: 0 },
  mono: { brightness: 105, contrast: 115, saturate: 0, blur: 0, sepia: 0, grayscale: 100 },
  sepia: { brightness: 100, contrast: 100, saturate: 0, blur: 0, sepia: 80, grayscale: 0 },
  cool: { brightness: 100, contrast: 110, saturate: 120, blur: 0, sepia: 0, grayscale: 0 },
};
document.addEventListener('click', e => {
  const fp = e.target.closest('[data-filter-preset]');
  if (fp) {
    const sel = selObjects();
    if (sel.length !== 1 || sel[0].type !== 'image') { toast('حدد صورة واحدة لتطبيق التأثير', 'x'); return; }
    Object.assign(sel[0].filters, FILTER_PRESETS[fp.dataset.filterPreset]);
    render(); renderRight(); pushHistory();
    toast('تم تطبيق التأثير', 'sparkle');
  }
});

/* ---------- إزالة الخلفية (كانفا برو) ---------- */
async function removeBackground() {
  const sel = selObjects();
  if (sel.length !== 1 || sel[0].type !== 'image') { toast('حدد صورة واحدة لإزالة خلفيتها', 'x'); return; }
  const o = sel[0];
  const img = imgCache.get(o.src);
  if (!img || !img.naturalWidth) { toast('الصورة لم تنتهِ من التحميل', 'x'); return; }
  toast('جارٍ إزالة الخلفية...', 'trash');
  try {
    const sc = Math.min(400, img.naturalWidth, img.naturalHeight);
    const tc = document.createElement('canvas');
    tc.width = sc; tc.height = sc;
    const tctx = tc.getContext('2d');
    tctx.drawImage(img, 0, 0, sc, sc);
    const data = tctx.getImageData(0, 0, sc, sc);
    const px = data.data;
    // عين ألوان الخلفية من الزوايا
    const corners = [[0, 0], [sc - 1, 0], [0, sc - 1], [sc - 1, sc - 1]];
    const bgs = corners.map(([x, y]) => {
      const i = (y * sc + x) * 4;
      return [px[i], px[i + 1], px[i + 2]];
    });
    const thr = 40;
    for (let i = 0; i < px.length; i += 4) {
      let isBg = false;
      for (const [r, g, b] of bgs) {
        if (Math.abs(px[i] - r) < thr && Math.abs(px[i + 1] - g) < thr && Math.abs(px[i + 2] - b) < thr) {
          isBg = true; break;
        }
      }
      if (isBg) px[i + 3] = 0;
    }
    tctx.putImageData(data, 0, 0);
    const out = tc.toDataURL('image/png');
    o.src = out;
    imgCache.delete(o.src);
    await ensureImage(o.src);
    render(); renderRight(); pushHistory();
    toast('تم إزالة الخلفية', 'check');
  } catch {
    toast('تعذّرت إزالة الخلفية — الصورة قد لا تدعم ذلك', 'x');
  }
}

/* ---------- تغيير الحجم الذكي (كانفا برو) ---------- */
let resizeState = null;
function openMagicResize() {
  const targets = [
    { name: 'مربّع إنستغرام', w: 1080, h: 1080 },
    { name: 'منشور 4:5', w: 1080, h: 1350 },
    { name: 'قصة / ريلز', w: 1080, h: 1920 },
    { name: 'بانر اجتماعي', w: 1200, h: 630 },
    { name: 'يوتيوب مصغرة', w: 1280, h: 720 },
    { name: 'كراسة A4', w: 2480, h: 3508 },
    { name: 'غلاف كتاب 6×9', w: 1800, h: 2700 },
    { name: 'صفحة تلوين A4', w: 2480, h: 3508 },
  ];
  let m = $('#magicModal');
  if (!m) {
    m = document.createElement('div');
    m.id = 'magicModal';
    m.className = 'modal hidden';
    document.body.appendChild(m);
  }
  m.innerHTML = `<div class="box">
    <button class="btn btn-icon close-x" data-magic-close>✕</button>
    <h3>${icon('resize')} تغيير حجم الملف ذكياً</h3>
    <p class="size-note">حوّل تصميمك الحالي (${state.canvas.width}×${state.canvas.height}) إلى حجم جديد مع ملاءمة ذكية: يُكبَّر التصميم كاملاً بنسبة موحّدة ويُوسَّط على اللوحة الجديدة دون تشويه.</p>
    <div class="sec-title" style="margin:0 0 12px">اختر الحجم الجديد</div>
    <div class="size-presets">${targets.map((t, i) =>
      `<button class="size-preset" data-mtarget="${i}"><b>${t.name}</b>${t.w}×${t.h}px</button>`).join('')}</div>
    <button class="btn" data-action="size-open" style="width:100%;margin-bottom:8px">${icon('layout', 'ic-sm')} حجم مخصص يدوي (بيكسل / إنش / سم)</button>
    <button class="btn btn-primary" data-magic-close style="width:100%">إلغاء</button>
  </div>`;
  m.classList.remove('hidden');
  resizeState = targets;
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-magic-close]')) { $('#magicModal')?.classList.add('hidden'); return; }
  const mt = e.target.closest('[data-mtarget]');
  if (mt && resizeState) {
    const t = resizeState[+mt.dataset.mtarget];
    if (t) {
      applyResize(t.w, t.h, 'fit');
      resizeState = null;
      $('#magicModal')?.classList.add('hidden');
    }
  }
});

/* ---------- حفظ المصنفات (كانفا برو) ---------- */
const KEY_PROJECTS = 'inam-projects';
function saveProject() {
  try {
    const name = prompt('اسم المصنف', 'مصنف ' + (new Date().toLocaleDateString('ar-EG')));
    if (!name) return;
    const projs = JSON.parse(localStorage.getItem(KEY_PROJECTS) || '[]');
    if (projs.length >= 20) { toast('وصلت الحد الأقصى للمصنفات (20)', 'x'); return; }
    // مصغرة للعرض
    const tc = document.createElement('canvas');
    tc.width = 160; tc.height = Math.round(160 * state.canvas.height / state.canvas.width);
    const tctx = tc.getContext('2d');
    tctx.scale(160 / state.canvas.width, tc.height / state.canvas.height);
    renderScene(tctx, state.objects, state.canvas.width, state.canvas.height, state.canvas);
    projs.push({
      name, canvas: state.canvas, pages: state.pages, pageIdx: state.pageIdx,
      thumb: tc.toDataURL('image/png'), ts: Date.now(),
    });
    localStorage.setItem(KEY_PROJECTS, JSON.stringify(projs));
    toast('تم حفظ المصنف', 'check');
  } catch { toast('تعذّر حفظ المصنف', 'x'); }
}
function loadProject(idx) {
  try {
    const projs = JSON.parse(localStorage.getItem(KEY_PROJECTS) || '[]');
    const p = projs[idx];
    if (!p) return;
    state.canvas = p.canvas;
    state.pages = p.pages;
    state.pageIdx = clamp(p.pageIdx || 0, 0, state.pages.length - 1);
    state.objects = state.pages[state.pageIdx].objects;
    state.selection = [];
    localStorage.setItem(KEY_STORE, JSON.stringify({ canvas: p.canvas, pages: p.pages, pageIdx: state.pageIdx }));
    zoomFit(); renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
    toast('تم فتح المصنف', 'check');
  } catch { toast('تعذّر فتح المصنف', 'x'); }
}
function deleteProject(idx) {
  try {
    const projs = JSON.parse(localStorage.getItem(KEY_PROJECTS) || '[]');
    projs.splice(idx, 1);
    localStorage.setItem(KEY_PROJECTS, JSON.stringify(projs));
    renderProjects();
    toast('تم حذف المصنف', 'trash');
  } catch {}
}

/* =====================================================================
   MOBILE PANEL DRAGGERS
   ===================================================================== */
function openMobilePanel(which) {
  closeMobilePanels(true);
  const el = which === 'left' ? $('#left') : $('#right');
  el.classList.add('open');
  $('#backdrop').classList.remove('hidden');
}
function closeMobilePanels(silent) {
  $('#left').classList.remove('open');
  $('#right').classList.remove('open');
  $('#backdrop').classList.add('hidden');
}
document.addEventListener('click', e => {
  const p = e.target.closest('[data-panel]');
  if (p) {
    const which = p.dataset.panel;
    if ($('#left').classList.contains('open') && which === 'left') closeMobilePanels();
    else if ($('#right').classList.contains('open') && which === 'right') closeMobilePanels();
    else openMobilePanel(which);
    return;
  }
  if (e.target.id === 'backdrop') closeMobilePanels();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#left').classList.contains('open') || e.key === 'Escape' && $('#right').classList.contains('open')) {
    closeMobilePanels();
  }
});

/* ---------- تغيير حجم الملف (لوحة فقط / تكبير متناسق / ملاءمة ذكية) ---------- */
function applyResize(newW, newH, mode) {
  const oldW = state.canvas.width, oldH = state.canvas.height;
  if (mode !== 'canvas' && window.InamPro) {
    state.pages.forEach(pg => {
      pg.objects = InamPro.transformObjects(pg.objects, oldW, oldH, newW, newH, mode);
      pg.objects.forEach(o => { if (o.type === 'text' && o.autoH) recalcTextH(o); });
    });
    state.objects = state.pages[state.pageIdx].objects;
  }
  state.canvas.width = newW;
  state.canvas.height = newH;
  state.selection = [];
  zoomFit(); renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
  const label = mode === 'canvas' ? 'تغيّر حجم اللوحة فقط' : mode === 'fit' ? 'ملاءمة ذكية للتصميم' : 'تغيّر حجم التصميم كاملاً';
  toast(`${label}: ${newW}×${newH}px`, 'resize');
}

/* =====================================================================
   CUSTOM SIZE MODAL
   ===================================================================== */
let sizeUnit = 'px';
let sizeLocked = true;
const SIZE_PRESETS = [
  { g: 'كراسات وكتب ومذكرات', name: 'كراسة A4', w: 2480, h: 3508, note: '21×29.7 سم' },
  { g: 'كراسات وكتب ومذكرات', name: 'كراسة A5', w: 1748, h: 2480, note: '14.8×21 سم' },
  { g: 'كراسات وكتب ومذكرات', name: 'دفتر B5', w: 2079, h: 2953, note: '17.6×25 سم' },
  { g: 'كراسات وكتب ومذكرات', name: 'مذكرات A6', w: 1240, h: 1748, note: '10.5×14.8 سم' },
  { g: 'كراسات وكتب ومذكرات', name: 'غلاف كتاب 6×9 إنش', w: 1800, h: 2700, note: '6×9 بوصة' },
  { g: 'كراسات وكتب ومذكرات', name: 'غلاف كتاب 8×10 إنش', w: 2400, h: 3000, note: '8×10 بوصة' },
  { g: 'كراسات وكتب ومذكرات', name: 'غلاف 8.5×11 إنش', w: 2550, h: 3300, note: 'Letter' },
  { g: 'كراسات وكتب ومذكرات', name: 'صفحة تلوين A4', w: 2480, h: 3508, note: 'للطباعة' },
  { g: 'كراسات وكتب ومذكرات', name: 'ورقة عمل أطفال', w: 1240, h: 1754, note: 'A4 خفيفة' },
  { g: 'كراسات وكتب ومذكرات', name: 'بطاقة تعليمية', w: 1050, h: 600, note: '3.5×2 إنش' },
  { g: 'سوشيال ميديا', name: 'مربّع إنستغرام', w: 1080, h: 1080, note: '1:1' },
  { g: 'سوشيال ميديا', name: 'منشور 4:5', w: 1080, h: 1350, note: 'بورتريه' },
  { g: 'سوشيال ميديا', name: 'قصة / ريلز', w: 1080, h: 1920, note: '9:16' },
  { g: 'سوشيال ميديا', name: 'بانر اجتماعي', w: 1200, h: 630, note: 'روابط' },
  { g: 'سوشيال ميديا', name: 'يوتيوب مصغرة', w: 1280, h: 720, note: '16:9' },
  { g: 'سوشيال ميديا', name: 'غلاف فيسبوك', w: 1640, h: 924, note: 'غلاف' },
  { g: 'طباعة', name: 'A4 عرضية', w: 3508, h: 2480, note: '29.7×21 سم' },
  { g: 'طباعة', name: 'A3 طولية', w: 3508, h: 4961, note: '29.7×42 سم' },
  { g: 'طباعة', name: 'ملصق 11×17 إنش', w: 3300, h: 5100, note: '11×17 بوصة' },
];
function unitLabel(u) { return { px: 'px', in: 'إنش/بوصة', cm: 'سم', mm: 'ملم' }[u]; }
function openSizeModal() {
  $('#sizeModal').classList.remove('hidden');
  const w = Math.round(state.canvas.width), h = Math.round(state.canvas.height);
  $('#sizeW').value = w; $('#sizeH').value = h;
  $('#sizeW').dataset.base = w; $('#sizeH').dataset.base = h;
  $('#sizeUW').textContent = unitLabel(sizeUnit);
  $('#sizeUH').textContent = unitLabel(sizeUnit);
  $('#sizeLock').classList.toggle('off', !sizeLocked);
  $('#sizeLockIc').innerHTML = icon(sizeLocked ? 'lock' : 'unlock', 'ic-sm');
  $$('#sizeUnits .unit-opt').forEach(x => x.classList.toggle('active', x.dataset.unit === sizeUnit));
  const groups = [...new Set(SIZE_PRESETS.map(p => p.g))];
  $('#sizePresets').innerHTML = groups.map(g =>
    `<div class="size-group">${g}</div>` + SIZE_PRESETS.map((p, i) => p.g !== g ? '' :
      `<button class="size-preset" data-preset="${i}"><b>${p.name}</b>${p.w}×${p.h}px<span>${p.note}</span></button>`).join('')).join('');
  updateSizeLive();
}
function fmtNum(v) { return (Math.round(v * 100) / 100).toString(); }
function updateSizeLive() {
  const el = $('#sizeLive'); if (!el) return;
  const dpi = parseInt($('#sizeDpi')?.value) || 96;
  const wv = parseFloat($('#sizeW')?.value), hv = parseFloat($('#sizeH')?.value);
  if (!wv || !hv || wv < 0 || hv < 0) { el.textContent = 'أدخل العرض والارتفاع لترى الحجم المكافئ هنا'; return; }
  const wpx = unitToPx(wv, sizeUnit, dpi), hpx = unitToPx(hv, sizeUnit, dpi);
  el.innerHTML = `الحجم النهائي: <b>${wpx} × ${hpx} بيكسل</b> &nbsp;•&nbsp; ${fmtNum(wpx / dpi)} × ${fmtNum(hpx / dpi)} إنش/بوصة &nbsp;•&nbsp; ${fmtNum(wpx / dpi * 2.54)} × ${fmtNum(hpx / dpi * 2.54)} سم <span>(عند ${dpi} DPI)</span>`;
}
function pxToUnit(px, unit, dpi) {
  if (unit === 'px') return px;
  if (unit === 'in') return +(px / dpi).toFixed(2);
  if (unit === 'cm') return +(px / dpi * 2.54).toFixed(2);
  if (unit === 'mm') return +(px / dpi * 25.4).toFixed(1);
  return px;
}
function unitToPx(v, unit, dpi) {
  if (unit === 'px') return Math.round(v);
  if (unit === 'in') return Math.round(v * dpi);
  if (unit === 'cm') return Math.round(v / 2.54 * dpi);
  if (unit === 'mm') return Math.round(v / 25.4 * dpi);
  return Math.round(v);
}
function applySize() {
  const dpi = parseInt($('#sizeDpi').value) || 96;
  const wv = parseFloat($('#sizeW').value), hv = parseFloat($('#sizeH').value);
  if (!wv || wv < 1 || !hv || hv < 1) { toast('أدخل قيماً صحيحة للعرض والارتفاع', 'x'); return; }
  const wpx = unitToPx(wv, sizeUnit, dpi);
  const hpx = unitToPx(hv, sizeUnit, dpi);
  if (wpx < 10 || hpx < 10) { toast('الحجم صغير جداً', 'x'); return; }
  const mode = document.querySelector('input[name="resizeMode"]:checked')?.value || 'scale';
  applyResize(wpx, hpx, mode);
  $('#sizeModal').classList.add('hidden');
}
document.addEventListener('click', e => {
  const u = e.target.closest('[data-unit]');
  if (u) {
    sizeUnit = u.dataset.unit;
    $$('#sizeUnits .unit-opt').forEach(x => x.classList.remove('active'));
    u.classList.add('active');
    const dpi = parseInt($('#sizeDpi').value) || 96;
    const wpx = state.canvas.width, hpx = state.canvas.height;
    $('#sizeW').value = pxToUnit(wpx, sizeUnit, dpi);
    $('#sizeH').value = pxToUnit(hpx, sizeUnit, dpi);
    $('#sizeW').step = sizeUnit === 'px' ? '1' : '0.01';
    $('#sizeH').step = sizeUnit === 'px' ? '1' : '0.01';
    updateSizeLive();
    $('#sizeUW').textContent = unitLabel(sizeUnit);
    $('#sizeUH').textContent = unitLabel(sizeUnit);
    return;
  }
  if (e.target.closest('#sizeLock')) {
    sizeLocked = !sizeLocked;
    const btn = $('#sizeLock');
    btn.classList.toggle('off', !sizeLocked);
    $('#sizeLockIc').innerHTML = icon(sizeLocked ? 'lock' : 'unlock', 'ic-sm');
    const lbl = btn.lastChild;
    if (lbl && lbl.nodeType === 3) lbl.textContent = (sizeLocked ? ' نسبة العرض إلى الارتفاع موصولة' : ' نسبة العرض إلى الارتفاع مفصولة');
    return;
  }
  if (e.target.closest('#sizeSwap')) {
    const wEl = $('#sizeW'), hEl = $('#sizeH');
    [wEl.value, hEl.value] = [hEl.value, wEl.value];
    [wEl.dataset.base, hEl.dataset.base] = [hEl.dataset.base, wEl.dataset.base];
    updateSizeLive();
    return;
  }
  const pr = e.target.closest('[data-preset]');
  if (pr) {
    const p = SIZE_PRESETS[+pr.dataset.preset];
    if (p) {
      $('#sizeW').value = p.w; $('#sizeH').value = p.h;
      sizeUnit = 'px';
      $$('#sizeUnits .unit-opt').forEach(x => x.classList.remove('active'));
      $$('#sizeUnits .unit-opt')[0].classList.add('active');
      $('#sizeUW').textContent = 'px'; $('#sizeUH').textContent = 'px';
      updateSizeLive();
    }
  }
});
document.addEventListener('input', e => {
  const dpi = parseInt($('#sizeDpi')?.value) || 96;
  if (e.target.id === 'sizeDpi') updateSizeLive();
  if (e.target === $('#sizeW') && sizeLocked) {
    const wv = parseFloat(e.target.value);
    const curH = parseFloat($('#sizeH').value);
    if (wv && curH) {
      const curW = parseFloat($('#sizeW').dataset.base || wv);
      const ratio = curW / curH;
      $('#sizeH').value = sizeUnit === 'px' ? Math.max(1, Math.round(wv / ratio)) : Math.max(0.01, +(wv / ratio).toFixed(2));
      $('#sizeW').dataset.base = wv;
    }
  } else if (e.target === $('#sizeH') && sizeLocked) {
    const hv = parseFloat(e.target.value);
    const curW = parseFloat($('#sizeW').value);
    if (hv && curW) {
      const curH = parseFloat($('#sizeH').dataset.base || hv);
      const ratio = curW / curH;
      $('#sizeW').value = sizeUnit === 'px' ? Math.max(1, Math.round(hv * ratio)) : Math.max(0.01, +(hv * ratio).toFixed(2));
      $('#sizeH').dataset.base = hv;
    }
  }
  if (e.target.id === 'sizeW' || e.target.id === 'sizeH') updateSizeLive();
});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (el && ACTIONS[el.dataset.action]) { ACTIONS[el.dataset.action](); return; }
  const al = e.target.closest('[data-align]');
  if (al) { alignSel(al.dataset.align); return; }
  const di = e.target.closest('[data-distribute]');
  if (di) { distribute(di.dataset.distribute); return; }
  const sh = e.target.closest('[data-shape]');
  if (sh) { addShapeToCanvas(sh.dataset.shape); return; }
  const ic = e.target.closest('[data-icon]');
  if (ic) { addIconToCanvas(+ic.dataset.icon); return; }
  const tx = e.target.closest('[data-text]');
  if (tx) { addTextPreset(tx.dataset.text); return; }
  const fn = e.target.closest('[data-font]');
  if (fn) { applyFontChoice(fn.dataset.font); return; }
  const fv = e.target.closest('[data-fav]');
  if (fv) { toggleFavTemplate(fv.dataset.fav); return; }
  const tp = e.target.closest('[data-template]');
  if (tp) { const t = TEMPLATES.find(x => x.id === tp.dataset.template); if (t) loadTemplate(t); return; }
  const tc = e.target.closest('[data-tplcat]');
  if (tc) { tplCat = tc.dataset.tplcat; renderLeft(); return; }
  const bgp = e.target.closest('[data-bg-preset]');
  if (bgp) { applyBgPreset(+bgp.dataset.bgPreset); return; }
  const pp = e.target.closest('[data-palette-preset]');
  if (pp) { applyPalettePreset(+pp.dataset.palettePreset); return; }
  const fx = e.target.closest('[data-text-effect]');
  if (fx) { applyTextEffect(+fx.dataset.textEffect); return; }
  const lt = e.target.closest('[data-letter]');
  if (lt) { addLetterPreset(lt.dataset.letter); return; }
  const stk = e.target.closest('[data-sticker]');
  if (stk) { addSticker(+stk.dataset.sticker); return; }
  const pg = e.target.closest('[data-page-id]');
  if (pg) {
    const act = e.target.closest('[data-page-act]');
    const id = pg.dataset.pageId;
    if (act) {
      const a = act.dataset.pageAct;
      if (a === 'add') addPage();
      else if (a === 'dup') dupPage(id);
      else if (a === 'del') delPage(id);
      return;
    }
    switchPage(id);
    return;
  }
  const up = e.target.closest('[data-upload]');
  if (up) {
    const s = PRO.uploaded.find(x => x.id === up.dataset.upload);
    if (s) addImageToCanvas(s.src, s.name, s.w * .6, s.h * .6);
    return;
  }
  const up2 = e.target.closest('[data-uploaded]');
  if (up2) {
    const s = PRO.uploaded.find(x => x.id === up2.dataset.uploaded);
    if (s) addImageToCanvas(s.src, s.name, s.w * .6, s.h * .6);
    return;
  }
  const gal = e.target.closest('[data-gallery]');
  if (gal) {
    const s = PRO.gallery.find(x => x.id === gal.dataset.gallery);
    if (s) addImageToCanvas(s.src, s.name, 1000, 1000);
    return;
  }
  const ap = e.target.closest('[data-apiphoto]');
  if (ap) {
    const s = PRO.apiPhotos.find(x => x.id === ap.dataset.apiphoto);
    if (s) addImageToCanvas(s.url, s.name, 900, 675);
    return;
  }
  const gi = e.target.closest('[data-genimg]');
  if (gi) {
    const s = PRO.gen.find(x => x.id === gi.dataset.genimg);
    if (s && s.url) addImageToCanvas(s.url, 'صورة مولدة', 900, 900);
    return;
  }
  const pr = e.target.closest('[data-pro]');
  if (pr) {
    const act = pr.dataset.pro;
    if (act === 'photos') { fetchApiPhotos(pr.dataset.cat); return; }
    if (act === 'quote') { fetchQuote(); return; }
    if (act === 'palette') { generatePalette(); return; }
    if (act === 'extract') { extractPaletteFromSelection(); return; }
    if (act === 'words') { fetchWords(); return; }
    if (act === 'copy') { generateCopy(); return; }
  }
  const aq = e.target.closest('[data-add-quote]');
  if (aq) { addQuoteAsText(); return; }
  const gc = e.target.closest('[data-gradient]');
  if (gc) { applyGradient(GRADIENTS[+gc.dataset.gradient]); return; }
  const ge = e.target.closest('[data-gen]');
  if (ge) {
    if (ge.dataset.gen === 'images') generateGallery(PRO.genState.prompt);
    else if (ge.dataset.gen === 'design') generateDesign(PRO.genState.prompt);
    return;
  }
  const ex = e.target.closest('[data-example]');
  if (ex) {
    PRO.genState.prompt = ex.dataset.example;
    renderGenBodyInto();
    return;
  }
});
function renderGenBodyInto() {
  const c = $('#leftContent');
  if (leftTab === 'generate') {
    c.innerHTML = renderPagesStrip() + renderGenBody();
    renderPageThumbs();
    wireGen();
  }
}
$$('#left .side-tabs button').forEach(b => b.addEventListener('click', () => {
  $$('#left .side-tabs button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  leftTab = b.dataset.tab;
  renderLeft();
}));
$$('#right .side-tabs button').forEach(b => b.addEventListener('click', () => {
  $$('#right .side-tabs button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  rightTab = b.dataset.rtab;
  renderRight();
}));
// pages strip double-click to rename
document.addEventListener('dblclick', e => {
  const chip = e.target.closest('[data-page-id]');
  if (chip && !e.target.closest('[data-page-act]')) renamePage(chip.dataset.pageId);
});
document.addEventListener('change', e => {
  if (e.target.id === 'fileInput') {
    Array.from(e.target.files).forEach(f => {
      const reader = new FileReader();
      reader.onload = () => {
        const im = new Image();
        im.onload = () => {
          const item = { id: uid(), src: reader.result, name: f.name.slice(0, 24), w: im.naturalWidth, h: im.naturalHeight };
          PRO.uploaded.push(item);
          addImageToCanvas(item.src, item.name);
        };
        im.src = reader.result;
      };
      reader.readAsDataURL(f);
    });
    e.target.value = '';
  }
});
document.addEventListener('click', e => {
  const dd = $('.export-dd');
  if (dd && dd.hasAttribute('open') && !dd.contains(e.target)) dd.removeAttribute('open');
});

/* =====================================================================
   ZOOM
   ===================================================================== */
function zoomFit() {
  const r = cv.getBoundingClientRect();
  const z = Math.min(r.width / state.canvas.width, r.height / state.canvas.height) * .9;
  state.zoom = clamp(z, .05, 1);
  state.panX = (r.width - state.canvas.width * state.zoom) / 2;
  state.panY = (r.height - state.canvas.height * state.zoom) / 2;
  render();
}

function wireBrushBar() {
  const bar = $('#brushBar');
  if (!bar) return;
  const col = $('#brushColor'), size = $('#brushSizeIn'), er = $('#brushEraser'), done = $('#brushDone');
  if (col) col.addEventListener('input', () => { brushColor = col.value; brushEraser = false; er?.classList.remove('on'); });
  if (size) size.addEventListener('input', () => { brushSize = parseInt(size.value) || 14; const v = $('#brushSizeVal'); if (v) v.textContent = brushSize; });
  if (er) er.addEventListener('click', () => { brushEraser = !brushEraser; er.classList.toggle('on', brushEraser); });
  if (done) done.addEventListener('click', () => toggleBrush(false));
  bar.querySelectorAll('[data-brush-color]').forEach(b => b.addEventListener('click', () => {
    brushColor = b.dataset.brushColor; brushEraser = false; er?.classList.remove('on');
    if (col) col.value = brushColor;
  }));
}

/* =====================================================================
   INIT
   ===================================================================== */
function init() {
  // icons
  setIcon('btnUndo', 'undo'); setIcon('btnRedo', 'redo');
  setIcon('btnZoomOut', 'zoomout'); setIcon('btnZoomIn', 'zoomin'); setIcon('btnZoomFit', 'fit');
  setIcon('btnHelp', 'help');
  setIcon('exportChevWrap', 'chevron');
  $('#btnSize').innerHTML = icon('layout') + ' حجم مخصص';
  $('#btnMagic').innerHTML = icon('resize') + ' تغيير حجم الملف';
  $('#ddPdf').innerHTML = icon('download') + ' PDF للطباعة';
  $('#btnNew').innerHTML = icon('plus') + ' تصميم جديد';
  setIcon('tabTpl', 'layout'); setIcon('tabElem', 'grid'); setIcon('tabIcons', 'star');
  setIcon('tabGen', 'sparkle'); setIcon('tabUpl', 'upload'); setIcon('tabTxt', 'type'); setIcon('tabFonts', 'pen'); setIcon('tabPro', 'palette');
  setIcon('tabProj', 'copy');
  setIcon('tabProps', 'sliders'); setIcon('tabLayers', 'layers');
  $('#ddPng').innerHTML = icon('download') + ' PNG';
  $('#ddJpeg').innerHTML = icon('download') + ' JPEG';
  $('#ddSel').innerHTML = icon('image') + ' تصدير المحدد';
  $('#ddAll').innerHTML = icon('layers') + ' كل الصفحات';
  $('#ddCopy').innerHTML = icon('copy') + ' نسخ كصورة';
  setIcon('zZoomOut', 'zoomout'); setIcon('zZoomIn', 'zoomin'); setIcon('zZoomFit', 'fit');
  setIcon('helpIcon', 'keyboard');
  setIcon('btnAI', 'sparkle');
  setIcon('aiIcon', 'sparkle');
  setIcon('mbLeft', 'layout'); setIcon('mbUndo', 'undo'); setIcon('mbRedo', 'redo');
  // Canva Pro-style mobile bar icons (by data-action / panel)
  document.querySelectorAll('#mobileBar [data-panel="right"] .mb-ic').forEach(el => setIconEl(el, 'sliders'));
  document.querySelectorAll('#mobileBar [data-action="zoom-fit"] .mb-ic').forEach(el => setIconEl(el, 'fit'));
  document.querySelectorAll('#mobileBar [data-action="export-png"] .mb-ic').forEach(el => setIconEl(el, 'download'));
  document.querySelectorAll('#mobileBar [data-action="ai-write"] .mb-ic').forEach(el => setIconEl(el, 'sparkle'));
  document.querySelectorAll('#mobileBar [data-action="gen-toggle"] .mb-ic').forEach(el => setIconEl(el, 'image'));
  document.querySelectorAll('#mobileBar [data-action="magic-resize"] .mb-ic').forEach(el => setIconEl(el, 'resize'));
  document.querySelectorAll('#mobileBar [data-action="brush-toggle"] .mb-ic').forEach(el => setIconEl(el, 'brush'));
  wireBrushBar();
  setIcon('sizeIcon', 'layout');

  // fonts
  initFonts();

  // gallery preload
  PRO.gallery.forEach(s => ensureImage(s.src));

  if (!loadLocal()) {
    state.canvas = { width: 1080, height: 1080, bg: '#ffffff', bgType: 'solid', pattern: 'none', patternColor: '#d4af37',
      gradient: { type: 'linear', angle: 45, stops: [{ color: '#d4af37', pos: 0 }, { color: '#9d5cff', pos: 1 }] } };
    state.pages = [{ id: uid(), name: 'الصفحة 1', objects: [] }];
    state.pageIdx = 0;
    state.objects = state.pages[0].objects;
  }
  history = []; hi = -1;
  pushHistory();
  renderLeft();
  renderRight();
  renderFloat();
  zoomFit();
  render();
  window.addEventListener('resize', () => render());
  window.addEventListener('beforeunload', () => pushHistory());
}
init();
