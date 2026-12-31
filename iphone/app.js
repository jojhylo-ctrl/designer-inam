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
function askName(title, def, cb) {
  let m = $('#askModal');
  if (!m) {
    m = document.createElement('div');
    m.id = 'askModal'; m.className = 'modal hidden';
    document.body.appendChild(m);
  }
  m.innerHTML = `<div class="box">
    <h3>${title}</h3>
    <div class="size-field" style="margin-bottom:14px"><input type="text" id="askInput" value="${escapeHtml(def || '')}" maxlength="60"></div>
    <div style="display:flex;gap:10px">
      <button class="btn" style="flex:1" id="askCancel">إلغاء</button>
      <button class="btn btn-primary" style="flex:1.4" id="askOk">حفظ</button>
    </div></div>`;
  m.classList.remove('hidden');
  const inp = m.querySelector('#askInput');
  const close = () => m.classList.add('hidden');
  m.querySelector('#askCancel').addEventListener('click', close);
  const ok = () => { const v = inp.value.trim(); close(); if (v) cb(v); };
  m.querySelector('#askOk').addEventListener('click', ok);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); if (e.key === 'Escape') close(); e.stopPropagation(); });
  setTimeout(() => { inp.focus(); inp.select(); }, 30);
}
function toast(msg, ic, ms) {
  const t = $('#toast');
  t.innerHTML = (ic ? icon(ic) : '') + '<span>' + escapeHtml(String(msg)) + '</span>';
  t.classList.remove('hidden');
  clearTimeout(t._tm);
  t._tm = setTimeout(() => t.classList.add('hidden'), ms || 2000);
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
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  play:'<polygon points="6 3 20 12 6 21 6 3"/>',
  video:'<path d="m22 8-6 4 6 4V8Z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  monitor:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  opacity:'<rect x="3" y="3" width="9" height="9" rx="1" fill="currentColor" stroke="none"/><rect x="12" y="12" width="9" height="9" rx="1" fill="currentColor" stroke="none"/><rect x="12" y="3" width="9" height="9" rx="1"/><rect x="3" y="12" width="9" height="9" rx="1"/>',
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
  { name: 'انستغرام', style: 'stroke', paths: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>' },
  { name: 'يوتيوب', style: 'stroke', paths: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>' },
  { name: 'واتساب', style: 'stroke', paths: '<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2.5-1-1 .8a6.5 6.5 0 0 1-2-2l.8-1-1-2.5z"/>' },
  { name: 'فيسبوك', style: 'fill', paths: '<path d="M14 8h3V4h-3c-2.2 0-4 1.8-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z"/>' },
  { name: 'تيليغرام', style: 'fill', paths: '<path d="M22 2L2 11l6 2 2 6 3-4 5 4 4-17z"/>' },
  { name: 'تيك توك', style: 'fill', paths: '<path d="M16 3c.4 2.3 1.9 3.8 4.2 4v3c-1.6 0-3-.5-4.2-1.3v6.5a5.7 5.7 0 1 1-5.7-5.7c.3 0 .7 0 1 .1v3.1a2.7 2.7 0 1 0 1.7 2.5V3h3z"/>' },
  { name: 'قلم', style: 'stroke', paths: '<path d="M17 3l4 4L8 20l-5 1 1-5L17 3z"/><path d="M15 5l4 4"/>' },
  { name: 'مسطرة', style: 'stroke', paths: '<rect x="2" y="9" width="20" height="6" rx="1"/><path d="M6 9v3M10 9v3M14 9v3M18 9v3"/>' },
  { name: 'حقيبة مدرسية', style: 'stroke', paths: '<path d="M6 21v-9a6 6 0 0 1 12 0v9z"/><path d="M9 21v-5h6v5M9 7V5a3 3 0 0 1 6 0v2"/>' },
  { name: 'قبعة تخرج', style: 'fill', paths: '<path d="M12 4L2 9l10 5 10-5-10-5z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5l-6 3-6-3z"/><path d="M22 9v6h-2V9z"/>' },
  { name: 'لوحة ألوان', style: 'stroke', paths: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-.5-1.5.5-2.5S18 15 20 13.5A9 9 0 0 0 12 3z"/><circle cx="7.5" cy="10" r="1.3" fill="currentColor"/><circle cx="12" cy="7.5" r="1.3" fill="currentColor"/><circle cx="16.5" cy="10" r="1.3" fill="currentColor"/>' },
  { name: 'مقص', style: 'stroke', paths: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.5L20 19M8.5 16.5L20 5"/>' },
  { name: 'مجهر', style: 'stroke', paths: '<path d="M10 3l4 2-5 9-4-2 5-9z"/><path d="M7 14l3 2M5 21h14M12 16v5"/>' },
  { name: 'آلة حاسبة', style: 'stroke', paths: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/>' },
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
  dashed: 'فاصل متقطع', dotted: 'فاصل منقط', wavy: 'فاصل متعرّج', doubleline: 'فاصل مزدوج', badge: 'شارة', pill: 'كبسولة', cloud: 'سحابة مزخرفة', frame: 'إطار مزخرف', butterfly: 'فراشة', flower: 'وردة', leaf: 'ورقة شجر', moon: 'هلال', sun: 'شمس', sparkle: 'لمعة', arch: 'قوس ذهبي', seal: 'ختم مزخرف', banner: 'لافتة شريطية', splash: 'رشة مائية', star4: 'نجمة رباعية', book: 'كتاب مفتوح', pencil: 'قلم رصاص', apple: 'تفاحة مدرسية',
  'line-diamond': 'خط بمعينين', 'line-dots': 'خط بنقطتين', 'line-double-arrow': 'خط بسهمين',
  'triangle-down': 'مثلث مقلوب', 'triangle-right': 'مثلث قائم', 'semicircle': 'نصف دائرة', 'quarter-circle': 'ربع دائرة',
  poly5: 'خماسي الأضلاع', poly6: 'سداسي الأضلاع', poly7: 'سباعي الأضلاع', poly8: 'ثماني الأضلاع', poly9: 'تساعي الأضلاع', poly10: 'عشاري الأضلاع',
  star8: 'نجمة ثمانية', star12: 'نجمة ١٢ طرفاً', star16: 'نجمة ١٦ طرفاً', burst: 'انفجار نجمي',
  'arrow-right': 'سهم يمين عريض', 'arrow-left': 'سهم يسار عريض', 'arrow-up': 'سهم أعلى عريض', 'arrow-down': 'سهم أسفل عريض',
  'arrow-double': 'سهم مزدوج الاتجاه', 'arrow-bent': 'سهم منحني الزاوية', 'arrow-curved': 'سهم مقوّس',
  'flow-process': 'عملية (مخطط تدفق)', 'flow-decision': 'قرار (مخطط تدفق)', 'flow-terminator': 'بداية/نهاية',
  'flow-document': 'مستند (مخطط تدفق)', 'flow-database': 'قاعدة بيانات', 'flow-cloud': 'سحابة (مخطط تدفق)',
  'flow-manual': 'إدخال يدوي', 'flow-delay': 'تأخير (مخطط تدفق)',
  donut: 'حلقة دائرية', ring: 'إطار دائري', 'x-mark': 'علامة ✕', 'check-mark': 'علامة صح',
  'wave-block': 'كتلة مموجة', zigzag: 'متعرج حاد', stairs: 'درج', cylinder: 'أسطوانة', cube: 'مكعب',
  cone: 'مخروط', pyramid: 'هرم', sphere: 'كرة', tag: 'بطاقة سعر', bookmark: 'فاصل كتاب', pin: 'دبوس موقع', gear: 'ترس' };
function shapeName(s) { return SHAPE_NAMES[s] || s; }
const SHAPE_ICON = { rect: 'grid', rrect: 'grid', ellipse: 'image', triangle: 'atop', diamond: 'acenter',
  star: 'star', heart: 'heart', hexagon: 'layout', blob: 'sparkle', line: 'abottom', arrow: 'aright',
  octagon: 'grid', pentagon: 'layout', hexagram: 'star', plus: 'acenter', cross: 'acenter',
  speech: 'abottom', lightning: 'zap', ribbon: 'abottom', shield: 'check', crown: 'star',
  drop: 'abottom', trapezoid: 'acenter', parallelogram: 'acenter', chevron: 'aright', flag: 'flag',
  dashed: 'abottom', dotted: 'abottom', wavy: 'abottom', doubleline: 'abottom', badge: 'check', pill: 'acenter', cloud: 'abottom', frame: 'layout', butterfly: 'sparkle', flower: 'sparkle', leaf: 'sparkle', moon: 'star', sun: 'star', sparkle: 'sparkle', arch: 'layout', seal: 'check', banner: 'flag', splash: 'sparkle', star4: 'star', book: 'layout', pencil: 'pen', apple: 'heart' };

function newShape(shape, x, y) {
  const isLine = ['line','arrow','dashed','dotted','wavy','doubleline','line-diamond','line-dots','line-double-arrow'].includes(shape);
  return {
    id: uid(), type: 'shape', name: shapeName(shape), shape,
    x, y, width: 220, height: 160, rotation: 0, opacity: 1, locked: false, visible: true,
    flipH: false, flipV: false,
    radius: shape === 'rrect' ? 16 : 0, star: shape === 'star' ? 5 : 8,
    fill: {
      type: isLine ? 'none' : 'gradient',
      color: isLine ? 'none' : '#6d5ef0',
      gradient: { type: 'linear', angle: 135, stops: [{ color: '#7c3aed', pos: 0 }, { color: '#e53170', pos: .65 }, { color: '#ff8906', pos: 1 }] },
    },
    stroke: { enabled: isLine || ['butterfly','flower','heart','star','sparkle','crown','moon','sun','leaf','badge','ribbon','cloud','frame'].includes(shape),
      color: isLine ? '#333333' : '#d4af37', width: isLine ? 10 : 3 },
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
    letterSpacing: 0, autoH: true, underline: false,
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
const ctx = cv.getContext('2d', { alpha: false });
ctx.imageSmoothingEnabled = true; try { ctx.imageSmoothingQuality = 'high'; } catch {}
/* ---- performance core (round 6): frame coalescing, cached rect, fast mode ---- */
let perfFast = false;              // true while dragging/pinching: cheaper paint, full quality on release
let _rafPending = 0, _renderQueued = false;
let _cvRect = null, _cvBackW = 0, _cvBackH = 0, _zoomLabel = '';
let viewFitMode = true;           // true = الصفحة ملائمة ومركّزة؛ أي تكبير يدوي يلغيها
let _lastCvSize = null, _fitQueued = false;
function fitZoomFor(r) {
  const pad = window.innerWidth <= 820 ? 28 : 48;
  return clamp(Math.min((r.width - pad) / state.canvas.width, (r.height - pad) / state.canvas.height), .02, 2);
}
function clampPan() {
  const r = cvRect(); if (!r.width || !r.height) return;
  const pw = state.canvas.width * state.zoom, ph = state.canvas.height * state.zoom;
  // صفحة أصغر من الشاشة: تُركَّز دائماً (لا تنزاح يميناً/يساراً أبداً)
  state.panX = pw <= r.width ? (r.width - pw) / 2 : clamp(state.panX, r.width - pw - 40, 40);
  state.panY = ph <= r.height ? (r.height - ph) / 2 : clamp(state.panY, r.height - ph - 40, 40);
}
function scheduleFit() { // ملاءمة واحدة بعد استقرار التخطيط (فتح محرر/قالب/صفحة)
  if (_fitQueued) return; _fitQueued = true;
  requestAnimationFrame(() => requestAnimationFrame(() => { _fitQueued = false; zoomFit(); }));
}
function cvRect() { if (!_cvRect) _cvRect = cv.getBoundingClientRect(); return _cvRect; }
function invalidateCvRect() { _cvRect = null; }
if (window.ResizeObserver) new ResizeObserver(() => {
  invalidateCvRect();
  const r = cvRect();
  if (!r.width || !r.height) return;
  const prev = _lastCvSize; _lastCvSize = { w: r.width, h: r.height };
  if (prev && (Math.abs(prev.w - r.width) > 2 || Math.abs(prev.h - r.height) > 2)) {
    if (viewFitMode) scheduleFit();               // بقينا بوضع الملاءمة: إعادة تركيز
    else { state.panX += (r.width - prev.w) / 2; state.panY += (r.height - prev.h) / 2; clampPan(); }
  }
  render();
}).observe(cv);
const _idle = window.requestIdleCallback ? cb => requestIdleCallback(cb, { timeout: 1200 }) : cb => setTimeout(cb, 60);
let _objMap = null, _objMapKey = '';
function objById(id) {
  const arr = state.objects;
  const key = arr.length + ':' + (arr[0] ? arr[0].id : '') + ':' + (arr[arr.length - 1] ? arr[arr.length - 1].id : '');
  if (!_objMap || _objMapKey !== key || _objMapArr !== arr) {
    _objMap = new Map(arr.map(o => [o.id, o])); _objMapKey = key; _objMapArr = arr;
  }
  return _objMap.get(id) || null;
}
let _objMapArr = null;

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
  } else if (type === 'ruled' || type === 'ruled-dotted' || type === 'ruled-margin') {
    const step = Math.max(44, h / 22);
    c.lineWidth = Math.max(1.4, h / 900);
    if (type === 'ruled-dotted') c.setLineDash([2, 14]);
    for (let y = step; y < h; y += step) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.setLineDash([]);
    if (type === 'ruled-margin') {
      c.strokeStyle = 'rgba(229,49,112,.75)'; c.lineWidth = Math.max(2, h / 700);
      c.beginPath(); c.moveTo(w - Math.max(56, w * .09), 0); c.lineTo(w - Math.max(56, w * .09), h); c.stroke();
    }
  } else if (type === 'stars') {
    const step = Math.max(90, Math.min(w, h) / 9);
    for (let yy = step / 2; yy < h + step; yy += step) for (let xx = step / 2; xx < w + step; xx += step) {
      const r = step * .16, cx = xx + ((Math.round(yy / step) % 2) ? step / 2 : 0);
      c.beginPath();
      for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * .38 : r, a = -Math.PI / 2 + i * Math.PI / 4;
        const px = cx + Math.cos(a) * rr, py = yy + Math.sin(a) * rr; i === 0 ? c.moveTo(px, py) : c.lineTo(px, py); }
      c.closePath(); c.fill();
      c.beginPath(); c.arc(cx + step * .32, yy + step * .3, Math.max(2, step * .035), 0, Math.PI * 2); c.fill();
    }
  } else if (type === 'zigzag') {
    const step = Math.max(70, h / 16); c.lineWidth = Math.max(2, h / 500);
    for (let y = step; y < h + step; y += step) { c.beginPath();
      for (let x = 0; x <= w; x += step / 2) { const py = y + ((Math.round(x / (step / 2)) % 2) ? -step * .28 : 0);
        x === 0 ? c.moveTo(x, py) : c.lineTo(x, py); } c.stroke(); }
  } else if (type === 'checker-pink' || type === 'checker-pastel') {
    const cell = Math.max(70, Math.min(w, h) / 7);
    const cols = type === 'checker-pastel' ? ['#fbcfe8', '#bfdbfe', '#bbf7d0', '#fde68a'] : null;
    const warp = type === 'checker-pink';
    const px = (x, y) => x + (warp ? Math.sin(y / h * Math.PI * 2.2) * cell * .22 : 0);
    const py = (x, y) => y + (warp ? Math.cos(x / w * Math.PI * 2.2) * cell * .18 : 0);
    for (let r = -1; r * cell < h + cell; r++) for (let cc = -1; cc * cell < w + cell; cc++) {
      if ((r + cc) % 2 !== 0 && !cols) continue;
      c.fillStyle = cols ? cols[((r * 2 + cc) % 4 + 4) % 4] : color;
      if (cols && (r + cc) % 2 !== 0) c.globalAlpha = .45; else c.globalAlpha = 1;
      const x0 = cc * cell, y0 = r * cell, seg = 6;
      c.beginPath();
      for (let i = 0; i <= seg; i++) { const x = x0 + cell * i / seg; i === 0 ? c.moveTo(px(x, y0), py(x, y0)) : c.lineTo(px(x, y0), py(x, y0)); }
      for (let i = 1; i <= seg; i++) { const y = y0 + cell * i / seg; c.lineTo(px(x0 + cell, y), py(x0 + cell, y)); }
      for (let i = 1; i <= seg; i++) { const x = x0 + cell - cell * i / seg; c.lineTo(px(x, y0 + cell), py(x, y0 + cell)); }
      for (let i = 1; i < seg; i++) { const y = y0 + cell - cell * i / seg; c.lineTo(px(x0, y), py(x0, y)); }
      c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
  }
  c.restore();
}

function shapePath(c, o) {
  const x = o.x, y = o.y, w = o.width ?? o.w ?? 0, h = o.height ?? o.h ?? 0;
  c.beginPath();
  switch (o.shape) {
    case 'rect': o.radius > 0 ? roundRectPath(c, x, y, w, h, o.radius) : c.rect(x, y, w, h); break;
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
      let seed = 0; for (const ch of String(o.id || 'blob')) seed = (seed * 31 + ch.charCodeAt(0)) % 997;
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
    case 'arch': {
      c.moveTo(x, y + h); c.lineTo(x, y + w / 2);
      c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
      c.lineTo(x + w, y + h); c.closePath(); break;
    }
    case 'seal': {
      const cxS = x + w / 2, cyS = y + h / 2, rS = Math.min(w, h) / 2;
      for (let i = 0; i < 24; i++) {
        const a = i * Math.PI / 12, rr = rS * (i % 2 ? .88 : 1);
        const px = cxS + Math.cos(a) * rr, py = cyS + Math.sin(a) * rr;
        i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
      }
      c.closePath(); break;
    }
    case 'banner': {
      c.moveTo(x, y + h * .15); c.lineTo(x + w * .12, y + h * .15); c.lineTo(x + w * .12, y);
      c.lineTo(x + w * .88, y); c.lineTo(x + w * .88, y + h * .15); c.lineTo(x + w, y + h * .15);
      c.lineTo(x + w * .93, y + h * .5); c.lineTo(x + w, y + h * .85); c.lineTo(x + w * .88, y + h * .85);
      c.lineTo(x + w * .88, y + h); c.lineTo(x + w * .12, y + h); c.lineTo(x + w * .12, y + h * .85);
      c.lineTo(x, y + h * .85); c.lineTo(x + w * .07, y + h * .5); c.closePath(); break;
    }
    case 'splash': {
      const cxP = x + w / 2, cyP = y + h / 2;
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, r1 = Math.min(w, h) * (i % 3 === 0 ? .5 : .34);
        const px = cxP + Math.cos(a) * r1, py = cyP + Math.sin(a) * r1;
        const a2 = a + Math.PI / 12;
        i === 0 ? c.moveTo(px, py) : c.quadraticCurveTo(cxP + Math.cos(a2) * r1 * .62, cyP + Math.sin(a2) * r1 * .62, px, py);
      }
      c.closePath(); break;
    }
    case 'star4': {
      const cx4 = x + w / 2, cy4 = y + h / 2;
      c.moveTo(cx4, y); c.quadraticCurveTo(cx4, cy4, x + w, cy4);
      c.quadraticCurveTo(cx4, cy4, cx4, y + h);
      c.quadraticCurveTo(cx4, cy4, x, cy4);
      c.quadraticCurveTo(cx4, cy4, cx4, y); c.closePath(); break;
    }
    case 'book': {
      c.moveTo(x + w * .12, y + h * .08); c.quadraticCurveTo(x + w * .5, y - h * .02, x + w * .88, y + h * .08);
      c.lineTo(x + w * .88, y + h * .92); c.quadraticCurveTo(x + w * .5, y + h * .8, x + w * .12, y + h * .92);
      c.closePath(); c.moveTo(x + w / 2, y + h * .04); c.lineTo(x + w / 2, y + h * .86); break;
    }
    case 'pencil': {
      c.moveTo(x + w * .68, y); c.lineTo(x + w, y + h * .32); c.lineTo(x + w * .38, y + h * .94);
      c.lineTo(x, y + h); c.lineTo(x + w * .06, y + h * .62); c.closePath();
      c.moveTo(x + w * .56, y + h * .12); c.lineTo(x + w * .88, y + h * .44); break;
    }
    case 'apple': {
      const cxA = x + w / 2;
      c.moveTo(cxA, y + h * .3);
      c.bezierCurveTo(x + w * .72, y + h * .08, x + w, y + h * .34, x + w * .9, y + h * .66);
      c.bezierCurveTo(x + w * .8, y + h * .98, cxA + w * .1, y + h * .9, cxA, y + h * .88);
      c.bezierCurveTo(cxA - w * .1, y + h * .9, x + w * .2, y + h * .98, x + w * .1, y + h * .66);
      c.bezierCurveTo(x, y + h * .34, x + w * .28, y + h * .08, cxA, y + h * .3);
      c.moveTo(cxA, y + h * .28); c.quadraticCurveTo(cxA + w * .04, y + h * .1, cxA + w * .16, y + h * .04); break;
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
    case 'line-diamond': {
      const my = y + h / 2, dr = Math.min(Math.abs(h) * .32, 22);
      c.moveTo(x + dr, my); c.lineTo(x + w - dr, my);
      c.moveTo(x, my); c.lineTo(x + dr, my - dr); c.lineTo(x + dr * 2, my); c.lineTo(x + dr, my + dr); c.closePath();
      c.moveTo(x + w, my); c.lineTo(x + w - dr, my - dr); c.lineTo(x + w - dr * 2, my); c.lineTo(x + w - dr, my + dr); c.closePath();
      break;
    }
    case 'line-dots': {
      const my2 = y + h / 2, rr2 = Math.min(Math.abs(h) * .3, 20);
      c.moveTo(x + rr2, my2); c.lineTo(x + w - rr2, my2);
      c.moveTo(x + rr2 * 2, my2); c.arc(x + rr2, my2, rr2, 0, Math.PI * 2);
      c.moveTo(x + w, my2); c.arc(x + w - rr2, my2, rr2, 0, Math.PI * 2);
      break;
    }
    case 'line-double-arrow': {
      const my3 = y + h / 2, ah = Math.min(Math.abs(h) * .42, 34);
      c.moveTo(x, my3); c.lineTo(x + w, my3);
      c.moveTo(x + ah, my3 - ah * .7); c.lineTo(x, my3); c.lineTo(x + ah, my3 + ah * .7);
      c.moveTo(x + w - ah, my3 - ah * .7); c.lineTo(x + w, my3); c.lineTo(x + w - ah, my3 + ah * .7);
      break;
    }
    case 'triangle-down': c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w / 2, y + h); c.closePath(); break;
    case 'triangle-right': c.moveTo(x, y); c.lineTo(x, y + h); c.lineTo(x + w, y + h); c.closePath(); break;
    case 'semicircle': c.arc(x + w / 2, y + h, Math.abs(w) / 2, Math.PI, 0); c.closePath(); break;
    case 'quarter-circle': c.moveTo(x, y + h); c.arc(x, y + h, Math.min(Math.abs(w), Math.abs(h)), -Math.PI / 2, 0); c.closePath(); break;
    case 'burst': case 'star8': case 'star12': case 'star16': {
      const n = o.shape === 'burst' ? 16 : parseInt(o.shape.slice(4), 10);
      const r1 = Math.min(Math.abs(w), Math.abs(h)) / 2, r2 = r1 * (o.shape === 'burst' ? .72 : .55);
      const cx = x + w / 2, cy = y + h / 2;
      for (let i = 0; i < n * 2; i++) {
        const r = i % 2 === 0 ? r1 : r2, a = -Math.PI / 2 + i * Math.PI / n;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
      }
      c.closePath(); break;
    }
    case 'arrow-right': case 'arrow-left': case 'arrow-up': case 'arrow-down': case 'arrow-double': {
      const dir = o.shape.slice(6);
      const pts = dir === 'double'
        ? [[0,.38],[.22,.38],[.22,.12],[.5,.5],[.22,.88],[.22,.62],[0,.62]]
        : [[0,.3],[.58,.3],[.58,.08],[1,.5],[.58,.92],[.58,.7],[0,.7]];
      const map = ([u,v]) => dir === 'left' ? [x + (1-u)*w, y + v*h]
        : dir === 'up' ? [x + v*w, y + (1-u)*h]
        : dir === 'down' ? [x + v*w, y + u*h]
        : dir === 'double' ? [x + u*w, y + v*h]
        : [x + u*w, y + v*h];
      let all = pts.map(map);
      if (dir === 'double') all = all.concat([[1,.38],[.78,.38],[.78,.12],[.5,.5],[.78,.88],[.78,.62],[1,.62]].map(([u,v]) => [x+u*w, y+v*h]));
      all.forEach((pt,i) => i===0 ? c.moveTo(pt[0],pt[1]) : c.lineTo(pt[0],pt[1]));
      c.closePath(); break;
    }
    case 'arrow-bent': {
      c.moveTo(x, y + h); c.lineTo(x, y + h*.35); c.lineTo(x + w*.55, y + h*.35);
      c.lineTo(x + w*.55, y); c.lineTo(x + w, y + h*.5); c.lineTo(x + w*.55, y + h);
      c.lineTo(x + w*.55, y + h*.68); c.lineTo(x + w*.32, y + h*.68); c.lineTo(x + w*.32, y + h);
      c.closePath(); break;
    }
    case 'arrow-curved': {
      c.moveTo(x + w*.08, y + h); c.quadraticCurveTo(x + w*.1, y + h*.3, x + w*.55, y + h*.22);
      c.lineTo(x + w*.5, y); c.lineTo(x + w, y + h*.32); c.lineTo(x + w*.42, y + h*.62);
      c.lineTo(x + w*.45, y + h*.42); c.quadraticCurveTo(x + w*.38, y + h*.55, x + w*.4, y + h);
      c.closePath(); break;
    }
    case 'flow-process': roundRectPath(c, x, y, w, h, Math.min(10, h*.08)); break;
    case 'flow-decision': c.moveTo(x + w/2, y); c.lineTo(x + w, y + h/2); c.lineTo(x + w/2, y + h); c.lineTo(x, y + h/2); c.closePath(); break;
    case 'flow-terminator': { const r = Math.min(Math.abs(h)/2, Math.abs(w)*.45);
      c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arc(x + w - r, y + h/2, r, -Math.PI/2, Math.PI/2);
      c.lineTo(x + r, y + h); c.arc(x + r, y + h/2, r, Math.PI/2, -Math.PI/2); c.closePath(); break; }
    case 'flow-document': {
      c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h*.82);
      c.bezierCurveTo(x + w*.72, y + h*1.05, x + w*.3, y + h*.6, x, y + h*.85);
      c.closePath(); break;
    }
    case 'flow-database': {
      const ry = Math.min(Math.abs(h)*.16, 34);
      c.moveTo(x, y + ry); c.ellipse(x + w/2, y + ry, Math.abs(w)/2, ry, 0, Math.PI, 0);
      c.lineTo(x + w, y + h - ry); c.ellipse(x + w/2, y + h - ry, Math.abs(w)/2, ry, 0, 0, Math.PI);
      c.closePath();
      c.moveTo(x + w, y + ry); c.ellipse(x + w/2, y + ry, Math.abs(w)/2, ry, 0, 0, Math.PI);
      break;
    }
    case 'flow-cloud': case 'cloud2': {
      const cr2 = Math.min(Math.abs(w), Math.abs(h)) * .26;
      c.moveTo(x + w*.18, y + h*.78);
      c.arc(x + w*.28, y + h*.62, cr2, Math.PI*.6, Math.PI*1.7);
      c.arc(x + w*.52, y + h*.45, cr2*1.25, Math.PI*.95, Math.PI*1.95);
      c.arc(x + w*.76, y + h*.62, cr2, Math.PI*1.25, Math.PI*.45);
      c.closePath(); break;
    }
    case 'flow-manual': c.moveTo(x + w*.14, y); c.lineTo(x + w*.86, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); break;
    case 'flow-delay': {
      c.moveTo(x, y); c.lineTo(x + w*.62, y);
      c.arc(x + w*.62, y + h/2, Math.min(Math.abs(h)/2, Math.abs(w)*.38), -Math.PI/2, Math.PI/2);
      c.lineTo(x, y + h); c.closePath(); break;
    }
    case 'donut': case 'ring': {
      const cxd2 = x + w/2, cyd2 = y + h/2, ro = Math.min(Math.abs(w), Math.abs(h))/2;
      c.arc(cxd2, cyd2, ro, 0, Math.PI*2);
      c.moveTo(cxd2 + ro*.58, cyd2); c.arc(cxd2, cyd2, ro*.58, 0, Math.PI*2, true);
      break;
    }
    case 'x-mark': {
      const t = Math.min(Math.abs(w), Math.abs(h))*.2;
      c.moveTo(x, y); c.lineTo(x + t, y); c.lineTo(x + w/2, y + h/2 - t*.4); c.lineTo(x + w - t, y); c.lineTo(x + w, y);
      c.lineTo(x + w/2 + t*.4, y + h/2); c.lineTo(x + w, y + h); c.lineTo(x + w - t, y + h);
      c.lineTo(x + w/2, y + h/2 + t*.4); c.lineTo(x + t, y + h); c.lineTo(x, y + h);
      c.lineTo(x + w/2 - t*.4, y + h/2); c.closePath(); break;
    }
    case 'check-mark': {
      c.moveTo(x, y + h*.55); c.lineTo(x + w*.14, y + h*.42); c.lineTo(x + w*.38, y + h*.68);
      c.lineTo(x + w*.86, y + h*.08); c.lineTo(x + w, y + h*.2); c.lineTo(x + w*.4, y + h*.95);
      c.lineTo(x + w*.28, y + h*.82); c.closePath(); break;
    }
    case 'wave-block': {
      c.moveTo(x, y + h*.18);
      for (let i = 0; i < 4; i++) c.quadraticCurveTo(x + w*(i+.25), y + (i%2? h*.34 : 0), x + w*(i+.5), y + h*.18);
      c.lineTo(x + w, y + h*.82);
      for (let i = 3; i >= 0; i--) c.quadraticCurveTo(x + w*(i+.25), y + (i%2? h : h*.66), x + w*i, y + h*.82);
      c.closePath(); break;
    }
    case 'zigzag': {
      c.moveTo(x, y + h*.65);
      for (let i = 1; i <= 6; i++) c.lineTo(x + w*i/6, y + (i%2 ? h*.2 : h*.65));
      c.lineTo(x + w, y + h*.9);
      for (let i = 5; i >= 0; i--) c.lineTo(x + w*i/6, y + (i%2 ? h*.45 : h*.9));
      c.closePath(); break;
    }
    case 'stairs': {
      c.moveTo(x, y + h);
      for (let i = 0; i < 4; i++) { c.lineTo(x + w*i/4, y + h - h*i/4); c.lineTo(x + w*(i+1)/4, y + h - h*i/4); }
      c.lineTo(x + w, y + h); c.closePath(); break;
    }
    case 'cylinder': {
      const ry2 = Math.min(Math.abs(h)*.15, 32);
      c.moveTo(x, y + ry2); c.ellipse(x + w/2, y + ry2, Math.abs(w)/2, ry2, 0, Math.PI, 0);
      c.lineTo(x + w, y + h - ry2); c.ellipse(x + w/2, y + h - ry2, Math.abs(w)/2, ry2, 0, 0, Math.PI);
      c.closePath(); break;
    }
    case 'cube': {
      const d = Math.min(Math.abs(w), Math.abs(h))*.28;
      c.rect(x, y + d, w - d, h - d);
      c.moveTo(x, y + d); c.lineTo(x + d, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h - d);
      c.lineTo(x + w - d, y + h); c.moveTo(x + w, y); c.lineTo(x + w - d, y + d);
      break;
    }
    case 'cone': {
      c.moveTo(x + w/2, y); c.lineTo(x + w, y + h*.86);
      c.ellipse(x + w/2, y + h*.86, Math.abs(w)/2, Math.min(Math.abs(h)*.14,30), 0, 0, Math.PI);
      c.closePath(); break;
    }
    case 'pyramid': {
      c.moveTo(x + w/2, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath();
      c.moveTo(x + w/2, y); c.lineTo(x + w*.62, y + h); break;
    }
    case 'sphere': c.ellipse(x + w/2, y + h/2, Math.abs(w)/2, Math.abs(h)/2, 0, 0, Math.PI*2); break;
    case 'tag': {
      c.moveTo(x, y + h*.18); c.lineTo(x + w*.62, y + h*.18); c.lineTo(x + w, y + h/2);
      c.lineTo(x + w*.62, y + h*.82); c.lineTo(x, y + h*.82); c.closePath();
      c.moveTo(x + w*.16 + 9, y + h/2); c.arc(x + w*.16, y + h/2, 9, 0, Math.PI*2, true); break;
    }
    case 'bookmark': {
      c.moveTo(x + w*.22, y); c.lineTo(x + w*.78, y); c.lineTo(x + w*.78, y + h);
      c.lineTo(x + w/2, y + h*.78); c.lineTo(x + w*.22, y + h); c.closePath(); break;
    }
    case 'pin': {
      c.moveTo(x + w/2, y + h);
      c.bezierCurveTo(x + w*.1, y + h*.62, x + w*.08, y + h*.42, x + w*.14, y + h*.26);
      c.arc(x + w/2, y + h*.3, Math.min(Math.abs(w),Math.abs(h))*.36, Math.PI*.85, Math.PI*.15);
      c.bezierCurveTo(x + w*.92, y + h*.42, x + w*.9, y + h*.62, x + w/2, y + h);
      c.moveTo(x + w/2 + Math.min(w,h)*.15, y + h*.3);
      c.arc(x + w/2, y + h*.3, Math.min(Math.abs(w),Math.abs(h))*.15, 0, Math.PI*2, true);
      break;
    }
    case 'gear': {
      const cxg = x + w/2, cyg = y + h/2, rg = Math.min(Math.abs(w),Math.abs(h))/2;
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI/8, r = i % 2 ? rg*.8 : rg;
        const px = cxg + Math.cos(a)*r, py = cyg + Math.sin(a)*r;
        i === 0 ? c.moveTo(px,py) : c.lineTo(px,py);
      }
      c.closePath();
      c.moveTo(cxg + rg*.34, cyg); c.arc(cxg, cyg, rg*.34, 0, Math.PI*2, true);
      break;
    }
    default: {
      const pm = /^poly(\d+)$/.exec(o.shape || '');
      if (pm) {
        const n = clamp(parseInt(pm[1],10), 3, 12), r = Math.min(Math.abs(w),Math.abs(h))/2;
        const cx = x + w/2, cy = y + h/2;
        for (let i = 0; i < n; i++) {
          const a = -Math.PI/2 + i * 2*Math.PI/n;
          const px = cx + Math.cos(a)*r, py = cy + Math.sin(a)*r;
          i === 0 ? c.moveTo(px,py) : c.lineTo(px,py);
        }
        c.closePath();
      } else c.rect(x, y, w, h);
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
const IMG_CACHE_CAP = 120;
function imgCacheSet(src, im) {
  if (imgCache.has(src)) imgCache.delete(src);
  imgCache.set(src, im);
  while (imgCache.size > IMG_CACHE_CAP) imgCache.delete(imgCache.keys().next().value);
}
function ensureImage(src, timeout = 120000) {
  if (imgCache.has(src)) { const v = imgCache.get(src); imgCache.delete(src); imgCache.set(src, v); return Promise.resolve(v); }
  return new Promise(res => {
    let done = false;
    const finish = v => { if (!done) { done = true; res(v); } };
    const im = new Image();
    im.decoding = 'async';
    im.crossOrigin = 'anonymous';
    im.onload = () => { imgCacheSet(src, im); render(); finish(im); };
    im.onerror = () => {
      const im2 = new Image();
      im2.onload = () => { imgCacheSet(src, im2); render(); finish(im2); };
      im2.onerror = () => finish(null);
      im2.src = src;
    };
    im.src = src;
    setTimeout(() => finish(null), timeout);
  });
}


/* Realistic butterfly detail: veins, eye spots, gold dots, segmented body.
   Skipped for coloring pages (white/none fill) so outlines stay clean. */
function drawButterflyDetail(c, o) {
  const fill = o.fill || {};
  if (fill.type !== 'gradient' && (!fill.color || fill.color === 'none' || /^#fff(fff)?$/i.test(fill.color))) return;
  const { x, y, width: w, height: h } = o, cx = x + w / 2;
  c.save();
  c.strokeStyle = 'rgba(255,236,190,.65)'; c.lineWidth = Math.max(1, w * .008); c.lineCap = 'round';
  const vein = (x1,y1,x2,y2,x3,y3) => { c.beginPath(); c.moveTo(x1,y1); c.quadraticCurveTo(x2,y2,x3,y3); c.stroke(); };
  for (const m of [-1, 1]) {
    vein(cx, y+h*.42, cx+m*w*.28, y+h*.2, cx+m*w*.44, y+h*.16);
    vein(cx, y+h*.46, cx+m*w*.3, y+h*.36, cx+m*w*.46, y+h*.4);
    vein(cx, y+h*.56, cx+m*w*.26, y+h*.66, cx+m*w*.34, y+h*.86);
    // eye spots
    for (const [ex, ey, r] of [[.3,.3,.075],[.24,.72,.06]]) {
      const gx = cx + m*w*ex, gy = y + h*ey;
      const g = c.createRadialGradient(gx,gy,0,gx,gy,w*r);
      g.addColorStop(0,'#fff7ed'); g.addColorStop(.4,'#fbbf24'); g.addColorStop(.7,'#be185d'); g.addColorStop(1,'rgba(49,46,129,0)');
      c.fillStyle = g; c.beginPath(); c.ellipse(gx,gy,w*r,h*r*.8,m*.4,0,Math.PI*2); c.fill();
    }
    c.fillStyle = 'rgba(255,247,237,.95)';
    for (const [dx,dy] of [[.45,.24],[.47,.42],[.38,.82]]) { c.beginPath(); c.arc(cx+m*w*dx, y+h*dy, Math.max(1.2,w*.012), 0, Math.PI*2); c.fill(); }
    // antennae
    c.strokeStyle = '#f5d76e'; c.lineWidth = Math.max(1.2, w*.01);
    c.beginPath(); c.moveTo(cx, y+h*.14); c.quadraticCurveTo(cx+m*w*.16, y-h*.02, cx+m*w*.3, y); c.stroke();
    c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(cx+m*w*.3, y, Math.max(2,w*.02), 0, Math.PI*2); c.fill();
  }
  // segmented body
  c.fillStyle = '#2a0a4a'; c.beginPath(); c.ellipse(cx, y+h*.52, Math.max(2,w*.035), h*.36, 0, 0, Math.PI*2); c.fill();
  c.strokeStyle = 'rgba(245,215,110,.9)'; c.lineWidth = Math.max(1, w*.008);
  for (const t of [.34,.48,.62,.76]) { c.beginPath(); c.moveTo(cx-w*.03, y+h*t); c.quadraticCurveTo(cx, y+h*(t+.03), cx+w*.03, y+h*t); c.stroke(); }
  c.restore();
}

/* ---------- draw object ---------- */
function shadowRgba(o) {
  const col = (o.shadow && o.shadow.color) || '#000000';
  const m = /^#?([0-9a-f]{6})$/i.exec(col.trim());
  if (!m) return col;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${o.shadow.opacity ?? .25})`;
}
function drawObjectBody(c, o, scale) {
  if (o.type === 'shape') {
    shapePath(c, o);
    if (['line','arrow','dashed','dotted','wavy','doubleline','line-diamond','line-dots','line-double-arrow'].includes(o.shape)) {
      c.strokeStyle = o.stroke.enabled ? o.stroke.color : (o.fill.color === 'none' ? '#333333' : o.fill.color);
      c.lineWidth = o.stroke.enabled ? o.stroke.width : 8;
      c.lineCap = 'round';
      c.stroke();
      return;
    }
    if (o.fill.type === 'gradient') c.fillStyle = buildGradient(c, o.x, o.y, o.width, o.height, o.fill.gradient);
    else c.fillStyle = o.fill.color === 'none' ? 'transparent' : o.fill.color;
    if (o.shadow.enabled && !perfFast) {
      c.shadowColor = shadowRgba(o); c.shadowBlur = o.shadow.blur;
      c.shadowOffsetX = o.shadow.x; c.shadowOffsetY = o.shadow.y;
    }
    c.fill(['donut','ring','tag','pin','gear','frame'].includes(o.shape) ? 'evenodd' : 'nonzero');
    if (o.shadow.enabled && !perfFast) { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; }
    if (o.stroke.enabled && o.stroke.width > 0) {
      c.strokeStyle = o.stroke.color; c.lineWidth = o.stroke.width;
      if (o.stroke.dash) c.setLineDash(o.stroke.dash);
      c.stroke(); c.setLineDash([]);
    }
    if (o.shape === 'butterfly' && !perfFast) drawButterflyDetail(c, o);
  } else if (o.type === 'image') {
    const f = o.filters || {};
    const fstr = `brightness(${f.brightness ?? 100}%) contrast(${f.contrast ?? 100}%) saturate(${f.saturate ?? 100}%) blur(${perfFast ? 0 : (f.blur || 0)}px) sepia(${f.sepia || 0}%) grayscale(${f.grayscale || 0}%)`;
    c.save();
    if (fstr !== 'brightness(100%) contrast(100%) saturate(100%) blur(0px) sepia(0%) grayscale(0%)') c.filter = fstr;
    const maskShape = o.mask && o.mask !== 'none' ? o.mask : null;
    if (o.shadow && o.shadow.enabled && !perfFast && !o.sticker && !String(o.src||'').startsWith('data:image/png')) {
      c.save();
      c.shadowColor = shadowRgba(o); c.shadowBlur = o.shadow.blur;
      c.shadowOffsetX = o.shadow.x; c.shadowOffsetY = o.shadow.y;
      c.fillStyle = '#000';
      if (maskShape) { shapePath(c, { shape: maskShape, x: o.x, y: o.y, width: o.width, height: o.height, radius: o.radius || 0, star: 5 }); }
      else if (o.radius > 0) roundRectPath(c, o.x, o.y, o.width, o.height, o.radius);
      else { c.beginPath(); c.rect(o.x, o.y, o.width, o.height); }
      c.fill(); c.restore();
    }
    if (maskShape) { shapePath(c, { shape: maskShape, x: o.x, y: o.y, width: o.width, height: o.height, radius: o.radius || 0, star: 5 }); c.save(); c.clip(); }
    else if (o.radius > 0) { roundRectPath(c, o.x, o.y, o.width, o.height, o.radius); c.save(); c.clip(); }
    const img = imgCache.get(o.src);
    if (img && img.complete && img.naturalWidth) {
      const sx = img.naturalWidth / img.naturalHeight, sw = o.width / o.height;
      let dw, dh;
      if (o.fit === 'contain') { if (sx > sw) { dw = o.width; dh = o.width / sx; } else { dh = o.height; dw = o.height * sx; } }
      else { if (sx > sw) { dh = o.height; dw = o.height * sx; } else { dw = o.width; dh = o.width / sx; } }
      const cs = o.cropScale || 1;
      dw *= cs; dh *= cs;
      if (o.cropRot) {
        c.save();
        const ccx = o.x + o.width / 2, ccy = o.y + o.height / 2;
        c.translate(ccx, ccy); c.rotate(o.cropRot * DEG); c.translate(-ccx, -ccy);
        const cover = Math.abs(Math.cos(o.cropRot * DEG)) + Math.abs(Math.sin(o.cropRot * DEG));
        c.drawImage(img, o.x + (o.width - dw * cover) / 2 + (o.cropX || 0) * o.width / 100, o.y + (o.height - dh * cover) / 2 + (o.cropY || 0) * o.height / 100, dw * cover, dh * cover);
        c.restore();
      } else {
        if (o.shadow && o.shadow.enabled && !perfFast && (o.sticker || String(o.src||'').startsWith('data:image/png'))) {
          c.shadowColor = shadowRgba(o); c.shadowBlur = o.shadow.blur;
          c.shadowOffsetX = o.shadow.x; c.shadowOffsetY = o.shadow.y;
        }
        c.drawImage(img, o.x + (o.width - dw) / 2 + (o.cropX || 0) * o.width / 100, o.y + (o.height - dh) / 2 + (o.cropY || 0) * o.height / 100, dw, dh);
        c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0;
      }
    } else {
      c.fillStyle = '#e8eaf0'; c.fillRect(o.x, o.y, o.width, o.height);
    }
    if (maskShape || o.radius > 0) c.restore();
    if (fstr !== 'brightness(100%) contrast(100%) saturate(100%) blur(0px) sepia(0%) grayscale(0%)') c.filter = 'none';
    c.restore();
    if (o.stroke.enabled && o.stroke.width > 0) {
      c.strokeStyle = o.stroke.color; c.lineWidth = o.stroke.width;
      if (o.mask && o.mask !== 'none') shapePath(c, { shape: o.mask, x: o.x, y: o.y, width: o.width, height: o.height, radius: o.radius || 0, star: 5 });
      else if (o.radius > 0) roundRectPath(c, o.x, o.y, o.width, o.height, o.radius);
      else { c.beginPath(); c.rect(o.x, o.y, o.width, o.height); }
      c.stroke();
    }
    if (o.frameKind) drawFrameOverlay(c, o);
  } else if (o.type === 'table') {
    drawTableBody(c, o);
  } else if (o.type === 'draw') {
    if (isLegacyEraserStroke(o, state.canvas)) return;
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
  } else if (o.type === 'icon') {
    const color = o.fill.color === 'none' ? '#aab0c0' : o.fill.color;
    const svg = o.svg.split('__C__').join(color);
    const uri = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
    const img = imgCache.get(uri);
    if (img && img.complete && img.naturalWidth) {
      const s = Math.min(o.width, o.height) * .88;
      if (o.shadow.enabled && !perfFast) { c.shadowColor = shadowRgba(o); c.shadowBlur = o.shadow.blur; c.shadowOffsetX = o.shadow.x; c.shadowOffsetY = o.shadow.y; }
      c.drawImage(img, o.x + (o.width - s) / 2, o.y + (o.height - s) / 2, s, s);
      if (o.shadow.enabled && !perfFast) { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; }
    } else {
      c.fillStyle = 'rgba(150,155,170,.22)';
      roundRectPath(c, o.x, o.y, o.width, o.height, 10);
      c.fill();
    }
  } else if (o.type === 'text') {
    c.fillStyle = o.color;
    c.font = `${o.fontStyle} ${o.fontWeight} ${o.fontSize * (scale || 1)}px ${o.fontFamily}`;
    if ('letterSpacing' in c && o.letterSpacing) c.letterSpacing = (o.letterSpacing * (scale || 1)) + 'px';
    const lh = o.fontSize * o.lineHeight * (scale || 1);
    const lines = wrapText(c, o.text, o.width * (scale || 1));
    if (o.shadow.enabled && !perfFast) {
      c.shadowColor = shadowRgba(o); c.shadowBlur = o.shadow.blur;
      c.shadowOffsetX = o.shadow.x; c.shadowOffsetY = o.shadow.y;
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
      if (o.underline) {
        const uw = c.measureText(ln).width;
        const ux = o.align === 'left' ? xs : o.align === 'center' ? xs - uw / 2 : xs - uw;
        c.fillRect(ux, o.y + lh * (i + .5) + o.fontSize * .42 * (scale || 1), uw, Math.max(1, o.fontSize * .06 * (scale || 1)));
      }
    });
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    if (o.shadow.enabled && !perfFast) { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; }
  }
}
function drawObject(c, o, scale) {
  if (!o.visible) return;
  if (o.fade && o.fade.dir && o.fade.dir !== 'none' && !o._fadeOff) {
    const pad = Math.ceil(Math.max(o.width, o.height) * .25) + 40;
    const off = document.createElement('canvas');
    off.width = Math.max(2, Math.ceil(o.width + pad * 2));
    off.height = Math.max(2, Math.ceil(o.height + pad * 2));
    const oc = off.getContext('2d');
    oc.translate(pad - o.x, pad - o.y);
    const clone = Object.assign({}, o, { _fadeOff: true });
    drawObject(oc, clone, scale);
    oc.setTransform(1, 0, 0, 1, 0, 0);
    oc.globalCompositeOperation = 'destination-in';
    const amt = clamp((o.fade.amount || 40) / 100, .05, .95);
    let g;
    const W2 = off.width, H2 = off.height;
    if (o.fade.dir === 'all') {
      g = oc.createRadialGradient(W2/2, H2/2, Math.min(W2,H2) * (0.5 - amt/2), W2/2, H2/2, Math.max(W2,H2) * .62);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      const horiz = o.fade.dir === 'left' || o.fade.dir === 'right';
      const rev = o.fade.dir === 'top' || o.fade.dir === 'left';
      g = horiz ? oc.createLinearGradient(rev ? W2 : 0, 0, rev ? 0 : W2, 0)
                : oc.createLinearGradient(0, rev ? H2 : 0, 0, rev ? 0 : H2);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(clamp(1 - amt, 0, 1), 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
    }
    oc.fillStyle = g; oc.fillRect(0, 0, W2, H2);
    c.save();
    c.globalAlpha = (o.opacity ?? 1);
    c.drawImage(off, o.x - pad, o.y - pad);
    c.restore();
    return;
  }
  c.save();
  c.globalAlpha = (o.opacity ?? 1) * (scale === undefined ? 1 : scale);
  const cx = o.x + o.width / 2, cy = o.y + o.height / 2;
  if (o.rotation) { c.translate(cx, cy); c.rotate(o.rotation * DEG); c.translate(-cx, -cy); }
  if (o.anim && o.anim !== 'none') applyAnimTransform(c, o, cx, cy);
  if (o.flipH || o.flipV) {
    c.translate(cx, cy); c.scale(o.flipH ? -1 : 1, o.flipV ? -1 : 1); c.translate(-cx, -cy);
  }
  if (o.type === 'group') {
    o.children.forEach(cid => {
      const co = objById(cid) || page().objects.find(x => x.id === cid);
      if (!co || !co.visible) return;
      c.save();
      c.globalAlpha = (o.opacity ?? 1) * (co.opacity ?? 1);
      if (co.rotation || co.flipH || co.flipV) {
        const ccx = co.x + co.width / 2, ccy = co.y + co.height / 2;
        c.translate(ccx, ccy);
        if (co.rotation) c.rotate(co.rotation * DEG);
        if (co.flipH || co.flipV) c.scale(co.flipH ? -1 : 1, co.flipV ? -1 : 1);
        c.translate(-ccx, -ccy);
      }
      drawObjectBody(c, co, 1);
      c.restore();
    });
  } else if (o.type === 'text' && o.textFx && ['curved','tilt3d','neon'].includes(o.textFx.kind)) {
    drawTextFx(c, o, scale);
  } else {
    if (o.glow && o.glow.enabled && !perfFast) {
      c.shadowColor = o.glow.color || '#f5c542';
      c.shadowBlur = o.glow.blur || 30; c.shadowOffsetX = 0; c.shadowOffsetY = 0;
      drawObjectBody(c, o, scale);
      drawObjectBody(c, o, scale);
      c.shadowColor = 'transparent'; c.shadowBlur = 0;
    }
    drawObjectBody(c, o, scale);
  }
  c.restore();
}

/* Static-layer cache: background + leading locked objects (e.g. PDF page)
   painted once to an offscreen canvas and blitted during interaction. */
let _staticCv = null, _staticKey = '';
function staticLayerKey(objects, w, h, bg, n) {
  let k = w + 'x' + h + '|' + (bg.transparent ? 't' : (bg.bgType || bg.type) + bg.bg + (bg.pattern || '') + '|' + (bg.patternColor || '') + JSON.stringify(bg.gradient || '')) + '|';
  for (let i = 0; i < n; i++) { const o = objects[i]; k += o.id + ',' + o.x + ',' + o.y + ',' + o.width + ',' + o.height + ',' + (o.src ? o.src.length + ':' + o.src.slice(-24) + ':' + (imgCache.has(o.src) ? 1 : 0) : '') + ';'; }
  return k;
}
function drawSceneFast(c, objects, w, h, bg) {
  let n = 0;
  while (n < objects.length && objects[n].locked && objects[n].visible && !objects[n].inGroup) n++;
  if (!n && (!bg.pattern || bg.pattern === 'none')) { renderScene(c, objects, w, h, bg); return; }
  const key = staticLayerKey(objects, w, h, bg, n);
  if (key !== _staticKey || !_staticCv) {
    const scale = Math.min(1, 1600 / Math.max(w, h));
    _staticCv = document.createElement('canvas');
    _staticCv.width = Math.max(1, Math.round(w * scale));
    _staticCv.height = Math.max(1, Math.round(h * scale));
    const sc = _staticCv.getContext('2d');
    sc.scale(scale, scale);
    renderScene(sc, objects.slice(0, n), w, h, bg);
    _staticKey = key;
  }
  c.drawImage(_staticCv, 0, 0, w, h);
  for (let i = n; i < objects.length; i++) { if (!objects[i].inGroup) drawObject(c, objects[i]); }
}
function renderScene(c, objects, w, h, bg) {
  c.imageSmoothingEnabled = true; try { c.imageSmoothingQuality = 'high'; } catch (e) {} /* round89 */
  if (!bg.transparent) {
    if ((bg.bgType || bg.type) === 'gradient') c.fillStyle = buildGradient(c, 0, 0, w, h, bg.gradient);
    else c.fillStyle = bg.bg || '#ffffff';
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
  const x = o.x, y = o.y, w = o.width || 0, h = o.height || 0, cx = x + w / 2, cy = y + h / 2, rot = o.rotation || 0;
  const raw = [['nw', x, y], ['n', x + w / 2, y], ['ne', x + w, y], ['e', x + w, y + h / 2],
    ['se', x + w, y + h], ['s', x + w / 2, y + h], ['sw', x, y + h], ['w', x, y + h / 2]];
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

/* Round76: animated GIFs — canvas only draws first frame, so an <img>
   overlay (which animates natively) tracks each GIF element on stage. */
function isAnimatedGifSrc76(src) { return /^data:image\/gif[;,]/i.test(src || '') || /\.gif(\?|#|$)/i.test(src || ''); }
const _gifEls76 = new Map();
function syncGifOverlay76() {
  const box = document.getElementById('gifOverlay'); if (!box) return;
  const seen = new Set();
  for (const o of state.objects) {
    if (!o || o.type !== 'image' || o.pdfPage || o.visible === false || !(o.animated || isAnimatedGifSrc76(o.src))) continue;
    seen.add(o.id);
    let el = _gifEls76.get(o.id);
    if (!el) { el = document.createElement('img'); el.alt = ''; el.draggable = false; _gifEls76.set(o.id, el); box.appendChild(el); }
    if (el.getAttribute('src') !== o.src) el.src = o.src;
    const w = o.width * state.zoom, h = o.height * state.zoom;
    el.style.left = (o.x * state.zoom + state.panX) + 'px';
    el.style.top = (o.y * state.zoom + state.panY) + 'px';
    el.style.width = w + 'px'; el.style.height = h + 'px';
    el.style.opacity = o.opacity == null ? 1 : o.opacity;
    el.style.objectFit = o.fit === 'cover' ? 'cover' : 'contain';
    el.style.borderRadius = ((o.radius || 0) * state.zoom) + 'px';
    el.style.transform = 'rotate(' + (o.rotation || 0) + 'deg) scale(' + (o.flipH ? -1 : 1) + ',' + (o.flipV ? -1 : 1) + ')';
  }
  for (const [id, el] of _gifEls76) if (!seen.has(id)) { el.remove(); _gifEls76.delete(id); }
}

function render() {
  if (_renderQueued) return;
  _renderQueued = true;
  _rafPending = requestAnimationFrame(() => { _renderQueued = false; renderNow(); });
}
function flushRender() {
  if (_renderQueued) { cancelAnimationFrame(_rafPending); _renderQueued = false; }
  renderNow();
}
function renderNow() {
  try { pdfMaybeRenderCurrent(); } catch {}
  const r = cvRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3); /* round69 sharper display */
  const bw = Math.max(1, Math.round(r.width * dpr)), bh = Math.max(1, Math.round(r.height * dpr));
  if (bw !== _cvBackW || bh !== _cvBackH) { cv.width = bw; cv.height = bh; _cvBackW = bw; _cvBackH = bh; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#1b0738'; ctx.fillRect(0, 0, r.width, r.height);
  ctx.save();
  ctx.translate(state.panX, state.panY);
  ctx.scale(state.zoom, state.zoom);
  drawSceneFast(ctx, state.objects, state.canvas.width, state.canvas.height, state.canvas);
  ctx.restore();

  const sx = x => x * state.zoom + state.panX;
  const sy = y => y * state.zoom + state.panY;
  if (state.marquee) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const m = state.marquee;
    ctx.fillStyle = 'rgba(109,94,240,.12)';
    ctx.fillRect(sx(m.x0), sy(m.y0), (m.x1 - m.x0) * state.zoom, (m.y1 - m.y0) * state.zoom);
    ctx.strokeStyle = '#6d5ef0'; ctx.lineWidth = 1.5;
    ctx.strokeRect(sx(m.x0), sy(m.y0), (m.x1 - m.x0) * state.zoom, (m.y1 - m.y0) * state.zoom);
    ctx.restore();
  }
  if (state.selection.length) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const id of state.selection) {
      const o = objById(id);
      if (!o || !o.visible) continue;
      const hs = handlePoints(o);
      ctx.beginPath();
      hs.forEach((h, i) => i === 0 ? ctx.moveTo(sx(h.x), sy(h.y)) : ctx.lineTo(sx(h.x), sy(h.y)));
      ctx.closePath();
      ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 2; ctx.stroke();
      const top = hs.find(h => h.k === 'n');
      const rh = rotateHandlePos(o);
      ctx.beginPath(); ctx.moveTo(sx(top.x), sy(top.y)); ctx.lineTo(sx(rh.x), sy(rh.y));
      ctx.strokeStyle = '#6d5ef0'; ctx.stroke();
      ctx.beginPath(); ctx.arc(sx(rh.x), sy(rh.y), 10, 0, Math.PI * 2);
      ctx.fillStyle = '#f5c542'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#5b3a00'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('↻', sx(rh.x), sy(rh.y) + .5);
      hs.forEach(h => {
        const corner = h.k.length === 2, sz = corner ? 15 : 13;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(sx(h.x) - sz / 2, sy(h.y) - sz / 2, sz, sz, 4);
        else ctx.rect(sx(h.x) - sz / 2, sy(h.y) - sz / 2, sz, sz);
        ctx.fillStyle = '#f5c542'; ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
      });
    }
    ctx.restore();
  }
  if (state.guides.length || state.showRulers) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const g of state.guides) {
      ctx.strokeStyle = g.center ? '#06b6d4' : '#e53170';
      ctx.lineWidth = g.center ? 2 : 1.4;
      ctx.setLineDash(g.center ? [] : [6, 4]);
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
  const zl = Math.round(state.zoom * 100) + '%';
  if (zl !== _zoomLabel) { _zoomLabel = zl; $('#zoomVal').textContent = zl; const z2 = $('#zoomVal2'); if (z2) z2.textContent = zl; }
  try { syncGifOverlay76(); } catch {}
}

/* =====================================================================
   GEOMETRY / HIT TESTING
   ===================================================================== */
function toCanvas(clientX, clientY) {
  const r = cvRect();
  return [(clientX - r.left - state.panX) / state.zoom, (clientY - r.top - state.panY) / state.zoom];
}
function inObj(px, py, o) {
  if (!o.visible || o.locked) return false;
  const b = objBBox(o);
  if (o.rotation) { const c = rotatePt(px, py, b.x + b.w / 2, b.y + b.h / 2, -o.rotation); px = c[0]; py = c[1]; }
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
  if (!o || o.locked) return null;
  const R = 22 / state.zoom; // 44px touch target
  const hs = handlePoints(o);
  let best = null, bestD = R;
  for (const h of hs) {
    const d = Math.hypot(h.x - px, h.y - py);
    if (d < bestD) { bestD = d; best = h; }
  }
  const rh = rotateHandlePos(o);
  const rd = Math.hypot(rh.x - px, rh.y - py);
  if (rd < R && rd <= bestD) return { kind: 'rotate', obj: o };
  if (best) return { kind: 'resize', handle: best.k, obj: o };
  return null;
}

/* =====================================================================
   POINTER INTERACTION (mouse + touch + pen, pinch zoom)
   ===================================================================== */
/* حدود الصفحة: العنصر ما يطلع برا التصميم أثناء التحريك/التكبير/القرص */
function rotatedBBox(o) {
  const hs = handlePoints(o).filter(h => h.k.length === 2);
  const xs = hs.map(h => h.x), ys = hs.map(h => h.y);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}
function clampObjToPage(o, snapEdges) {
  if (!o || o.isBackground) return o;
  const W = state.canvas.width, H = state.canvas.height;
  const b = rotatedBBox(o), bw = b.x1 - b.x0, bh = b.y1 - b.y0;
  const snap = snapEdges ? 8 / state.zoom : 0;
  let dx = 0, dy = 0;
  if (bw <= W) { if (b.x0 < snap && b.x0 > -snap) dx = -b.x0; else if (b.x0 < 0) dx = -b.x0; else if (b.x1 > W - snap && b.x1 < W + snap) dx = W - b.x1; else if (b.x1 > W) dx = W - b.x1; }
  else { if (b.x0 > 0) dx = -b.x0; else if (b.x1 < W) dx = W - b.x1; } // أكبر من الصفحة: يغطيها بدون فراغ
  if (bh <= H) { if (b.y0 < snap && b.y0 > -snap) dy = -b.y0; else if (b.y0 < 0) dy = -b.y0; else if (b.y1 > H - snap && b.y1 < H + snap) dy = H - b.y1; else if (b.y1 > H) dy = H - b.y1; }
  else { if (b.y0 > 0) dy = -b.y0; else if (b.y1 < H) dy = H - b.y1; }
  if (dx || dy) shiftObj(o, dx, dy);
  return o;
}
function shiftObj(o, dx, dy) {
  o.x += dx; o.y += dy;
  if (o.points) o.points = o.points.map(q => [q[0] + dx, q[1] + dy]);
  if (o.type === 'group') (o.children || []).forEach(cid => { const c = objById(cid); if (c) shiftObj(c, dx, dy); });
}
function snapObjState(o) {
  return { x: o.x, y: o.y, w: o.width, h: o.height, fontSize: o.fontSize,
    points: o.points ? o.points.map(q => [...q]) : null,
    kids: o.type === 'group' ? (o.children || []).map(cid => { const c = objById(cid);
      return c ? { id: cid, x: c.x, y: c.y, w: c.width, h: c.height, fontSize: c.fontSize,
        points: c.points ? c.points.map(q => [...q]) : null } : null; }).filter(Boolean) : [] };
}
function scaleObjFromSnap(o, sn, sx, sy) {
  // يُقاس دائماً من لقطة البداية حتى لا يتراكم الخطأ مع كل حركة
  (sn.kids || []).forEach(k => {
    const c = objById(k.id); if (!c) return;
    c.x = o.x + (k.x - sn.x) * sx; c.y = o.y + (k.y - sn.y) * sy;
    c.width = Math.max(2, k.w * sx); c.height = Math.max(2, k.h * sy);
    if (c.type === 'text' && k.fontSize) c.fontSize = clamp(k.fontSize * Math.min(sx, sy), 6, 600);
    if (k.points && c.points) c.points = k.points.map(q => [o.x + (q[0] - sn.x) * sx, o.y + (q[1] - sn.y) * sy]);
  });
  if (sn.points && o.points) o.points = sn.points.map(q => [o.x + (q[0] - sn.x) * sx, o.y + (q[1] - sn.y) * sy]);
  if (o.type === 'text' && sn.fontSize && Math.abs(sx - sy) < .001)
    o.fontSize = clamp(sn.fontSize * sx, 6, 600);
}
let drag = null;
const activePtrs = new Map(); // pointerId -> {x,y}
let pinch = null;

function ptrPos(e) { return [e.clientX, e.clientY]; }

/* ضربات ممحاة قديمة: كانت ترسم بلون أبيض/لون الخلفية بدل المسح.
   تُطهَّر عند التحميل والحفظ حتى لا تعود البقعة البيضاء أبداً. */
function _colorRgb(col) {
  if (!col || typeof col !== 'string') return null;
  const s = col.trim().toLowerCase();
  if (s === 'white') return [255, 255, 255];
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split('').map(c => c + c).join('');
    if (h.length >= 6) return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    return null;
  }
  m = s.match(/^rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/);
  return m ? [+m[1], +m[2], +m[3]] : null;
}
function isLegacyEraserStroke(o, canvas) {
  if (!o || o.type !== 'draw') return false;
  if (o.eraser === true || o.name === 'ممحاة' || o.name === 'eraser') return true;
  const rgb = _colorRgb(o.color);
  if (!rgb) return false;
  const nearWhite = rgb[0] >= 242 && rgb[1] >= 242 && rgb[2] >= 242;
  const bgRgb = canvas && canvas.bgType !== 'gradient' ? _colorRgb(canvas.bg) : null;
  const sameAsBg = !!bgRgb && Math.abs(rgb[0] - bgRgb[0]) <= 8 && Math.abs(rgb[1] - bgRgb[1]) <= 8 && Math.abs(rgb[2] - bgRgb[2]) <= 8;
  if (!nearWhite && !sameAsBg) return false;
  const thick = (o.brushSize || 0) >= 18;
  const cw = (canvas && canvas.width) || 1080, ch = (canvas && canvas.height) || 1080;
  const huge = (o.width || 0) * (o.height || 0) > cw * ch * 0.06;
  const manyPts = (o.points || []).length >= 12;
  return thick || huge || (sameAsBg && manyPts);
}
function purgeLegacyEraserStrokes(pages, canvas) {
  let removed = 0;
  (pages || []).forEach(pg => {
    const before = (pg.objects || []).length;
    const dead = new Set((pg.objects || []).filter(o => isLegacyEraserStroke(o, canvas)).map(o => o.id));
    if (!dead.size) return;
    pg.objects = pg.objects.filter(o => !dead.has(o.id));
    pg.objects.forEach(o => { if (o.type === 'group' && o.children) o.children = o.children.filter(id => !dead.has(id)); });
    removed += before - pg.objects.length;
  });
  return removed;
}
/* ممحاة حقيقية: تحذف أجزاء خطوط الرسم الحر داخل نصف قطرها وتقسّم الخط، بدون أي طلاء أبيض */
function _segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
  let t = len2 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function _drawBounds(o) {
  const xs = o.points.map(q => q[0]), ys = o.points.map(q => q[1]);
  o.x = Math.min(...xs); o.y = Math.min(...ys);
  o.width = Math.max(1, Math.max(...xs) - o.x); o.height = Math.max(1, Math.max(...ys) - o.y);
}
function eraseDrawAt(ax, ay, bx, by, radius) {
  let changed = false;
  for (let i = state.objects.length - 1; i >= 0; i--) {
    const o = state.objects[i];
    if (o.type !== 'draw' || !o.visible || !o.points || !o.points.length) continue;
    if (o.locked && !state.selection.includes(o.id)) continue; // المحدد (حتى بقعة بيضاء قديمة) قابل للمسح
    const reach = radius + (o.brushSize || 10) / 2;
    // تكثيف النقاط حتى يُمسح وسط القطع الطويلة أيضاً
    const dense = [o.points[0]];
    for (let j = 1; j < o.points.length; j++) {
      const [x0, y0] = o.points[j - 1], [x1, y1] = o.points[j];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4));
      for (let k = 1; k <= steps; k++) dense.push([x0 + (x1 - x0) * k / steps, y0 + (y1 - y0) * k / steps]);
    }
    if (!dense.some(q => _segDist(q[0], q[1], ax, ay, bx, by) <= reach)) continue;
    changed = true;
    const runs = []; let cur = [];
    dense.forEach(q => {
      if (_segDist(q[0], q[1], ax, ay, bx, by) <= reach) { if (cur.length) { runs.push(cur); cur = []; } }
      else cur.push(q);
    });
    if (cur.length) runs.push(cur);
    const valid = runs.filter(r => r.length >= 1);
    if (!valid.length) {
      state.objects.splice(i, 1);
      state.selection = state.selection.filter(id => id !== o.id);
      state.objects.forEach(g => { if (g.type === 'group') g.children = g.children.filter(id => id !== o.id); });
      continue;
    }
    o.points = valid[0].length === 1 ? [valid[0][0], [valid[0][0][0] + .01, valid[0][0][1] + .01]] : valid[0];
    _drawBounds(o);
    valid.slice(1).forEach((r, ri) => {
      const copy = JSON.parse(JSON.stringify(o));
      copy.id = uid();
      copy.points = r.length === 1 ? [r[0], [r[0][0] + .01, r[0][1] + .01]] : r;
      _drawBounds(copy);
      state.objects.splice(i + 1 + ri, 0, copy);
      if (o.inGroup) state.objects.forEach(g => { if (g.type === 'group' && g.children.includes(o.id)) g.children.push(copy.id); });
      copy.inGroup = o.inGroup;
    });
  }
  return changed;
}
function startPan(x, y) {
  drag = { mode: 'pan', lastX: x, lastY: y };
  cv.classList.add('panning');
}
let _tapInfo = null, _lastTextTap = { id: null, t: 0 }, _lastBgTap = 0;
cv.addEventListener('pointerdown', e => {
  perfFast = true;
  cv.setPointerCapture(e.pointerId);
  activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (activePtrs.size >= 2) {
    const pts = [...activePtrs.values()];
    const d = Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
    const cx = (pts[0].x + pts[1].x) / 2, cy = (pts[0].y + pts[1].y) / 2;
    const [pcx, pcy] = toCanvas(cx, cy);
    const sel = state.selection.length === 1 ? objById(state.selection[0]) : null;
    _tapInfo = null;
    if (sel && !sel.locked && !brushMode && inObj(pcx, pcy, sel)) {
      // قرص على العنصر المحدد: يكبّر العنصر حول مركز القرص، العرض ثابت
      pinch = { mode: 'object', obj: sel, d0: d, cx, cy, pcx, pcy, snap: snapObjState(sel), dirty: false };
    } else {
      // قرص على مكان فارغ/خلفية: يكبّر العرض حول مركز القرص
      pinch = { mode: 'view', d0: d, z0: state.zoom, cx, cy, pan0: { x: state.panX, y: state.panY } };
    }
    drag = null;
    return;
  }
  _tapInfo = null;
  if (state.spaceDown) { startPan(e.clientX, e.clientY); return; }
  const [px, py] = toCanvas(e.clientX, e.clientY);
  if (eyedropperMode) { eyedropperMode = false; cv.style.cursor = ''; pickColorAt(px, py); return; }
  if (brushMode) {
    if (brushEraser) {
      const r = (brushSize / Math.max(state.zoom, .2)) / 2;
      eraseDrawAt(px, py, px, py, r);
      drag = { mode: 'erase', lastX: px, lastY: py, radius: r };
      render();
      return;
    }
    if (brushEraser) return; // حارس صلب: الممحاة لا تنشئ أي عنصر أبداً
    brushStroke = { id: uid(), type: 'draw', name: 'رسم حر',
      x: px, y: py, width: 1, height: 1, rotation: 0, opacity: 1, locked: false, visible: true,
      flipH: false, flipV: false, color: brushColor, brushSize: brushSize / Math.max(state.zoom, .2), points: [[px, py]] };
    state.objects.push(brushStroke);
    drag = { mode: 'brush', minX: px, minY: py, maxX: px, maxY: py };
    render();
    return;
  }
  const h = hitHandle(px, py);
  if (h && h.kind === 'resize') {
    drag = { mode: 'resize', obj: h.obj, handle: h.handle,
      startBox: { x: h.obj.x, y: h.obj.y, w: h.obj.width, h: h.obj.height }, startRot: h.obj.rotation || 0,
      snap: snapObjState(h.obj) };
  } else if (h && h.kind === 'rotate') {
    drag = { mode: 'rotate', obj: h.obj, startRot: h.obj.rotation || 0,
      startAng: Math.atan2(py - (h.obj.y + h.obj.height / 2), px - (h.obj.x + h.obj.width / 2)) / DEG };
  } else {
    const hit = hitObject(px, py);
    _tapInfo = { id: hit ? hit.id : null, type: hit ? hit.type : null, t: performance.now(),
      x: e.clientX, y: e.clientY, px, py,
      bg: !hit && px >= 0 && py >= 0 && px <= state.canvas.width && py <= state.canvas.height,
      wasSelected: !!(hit && state.selection.includes(hit.id)) };
    if (hit) closeBgBar();
    if (hit) {
      if (state.selection.indexOf(hit.id) === -1) {
        if (e.shiftKey) state.selection.push(hit.id);
        else state.selection = [hit.id];
      } else if (e.shiftKey) {
        state.selection = state.selection.filter(id => id !== hit.id);
      }
      renderRight(); renderFloat();
      drag = { mode: 'move', startX: px, startY: py, snap: selSnap() };
      { const selIds0 = new Set(state.selection);
        drag.tx = [0, state.canvas.width / 2, state.canvas.width];
        drag.ty = [0, state.canvas.height / 2, state.canvas.height];
        state.objects.forEach(o => { if (selIds0.has(o.id) || o.inGroup || !o.visible) return;
          drag.tx.push(o.x, o.x + o.width / 2, o.x + o.width);
          drag.ty.push(o.y, o.y + o.height / 2, o.y + o.height); }); }
    } else if (e.pointerType === 'touch' && !viewFitMode && state.zoom > fitZoomFor(cvRect()) * 1.05) {
      // مكبّر بالإصبع: سحب الفراغ يحرّك العرض قصداً (بدل تحديد مستطيل)
      if (!e.shiftKey) { state.selection = []; renderRight(); renderFloat(); }
      startPan(e.clientX, e.clientY);
    } else {
      if (!e.shiftKey) { state.selection = []; renderRight(); renderFloat(); }
      drag = { mode: 'marquee', x0: px, y0: py, x1: px, y1: py };
      state.marquee = { x0: px, y0: py, x1: px, y1: py };
    }
  }
  render();
}, { passive: true });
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
  if (e.getCoalescedEvents) { const ce = e.getCoalescedEvents(); if (ce.length) e = ce[ce.length - 1]; }
  if (activePtrs.has(e.pointerId)) activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && activePtrs.size >= 2) {
    const pts = [...activePtrs.values()];
    const d = Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
    const cx = (pts[0].x + pts[1].x) / 2, cy = (pts[0].y + pts[1].y) / 2;
    if (pinch.mode === 'object') {
      const o = pinch.obj, sn = pinch.snap;
      const maxScale = Math.min(state.canvas.width / Math.max(1, sn.w), state.canvas.height / Math.max(1, sn.h)) * 1.0;
      const scale = clamp(d / pinch.d0, 10 / Math.max(sn.w, sn.h), Math.max(1, maxScale));
      const nw = Math.max(10, sn.w * scale), nh = Math.max(10, sn.h * scale);
      const [ncx, ncy] = toCanvas(cx, cy);
      // نقطة العنصر تحت مركز القرص تبقى تحت الإصبعين
      o.width = nw; o.height = nh;
      o.x = ncx - (pinch.pcx - sn.x) * scale;
      o.y = ncy - (pinch.pcy - sn.y) * scale;
      scaleObjFromSnap(o, sn, scale, scale);
      clampObjToPage(o, true);
      pinch.dirty = true;
      render();
      return;
    }
    const ratio = d / pinch.d0;
    const nz = clamp(pinch.z0 * ratio, fitZoomFor(cvRect()) * 0.98, 4);
    const r0 = cvRect();
    const pcx = (pinch.cx - r0.left - pinch.pan0.x) / pinch.z0;
    const pcy = (pinch.cy - r0.top - pinch.pan0.y) / pinch.z0;
    state.zoom = nz;
    state.panX = (cx - r0.left) - pcx * nz;
    state.panY = (cy - r0.top) - pcy * nz;
    viewFitMode = false;
    clampPan();
    render();
    return;
  }
  if (!drag) return;
  const [px, py] = toCanvas(e.clientX, e.clientY);
  if (drag.mode === 'erase') {
    eraseDrawAt(drag.lastX, drag.lastY, px, py, drag.radius);
    drag.lastX = px; drag.lastY = py;
    render();
    return;
  }
  if (drag.mode === 'brush' && brushEraser) { eraseDrawAt(px, py, px, py, (brushSize / Math.max(state.zoom, .2)) / 2); render(); return; }
  if (drag.mode === 'brush' && brushStroke) {
    const last = brushStroke.points[brushStroke.points.length - 1];
    if (Math.hypot(px - last[0], py - last[1]) > 2 / state.zoom) {
      brushStroke.points.push([px, py]);
      drag.minX = Math.min(drag.minX, px); drag.maxX = Math.max(drag.maxX, px);
      drag.minY = Math.min(drag.minY, py); drag.maxY = Math.max(drag.maxY, py);
      brushStroke.x = drag.minX; brushStroke.y = drag.minY;
      brushStroke.width = Math.max(1, drag.maxX - drag.minX);
      brushStroke.height = Math.max(1, drag.maxY - drag.minY);
      render();
    }
    return;
  }
  if (drag.mode === 'pan') {
    state.panX += e.clientX - drag.lastX;
    state.panY += e.clientY - drag.lastY;
    drag.lastX = e.clientX; drag.lastY = e.clientY;
    clampPan();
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
      const adj = InamPro.snapAdjustment(b, drag.tx || [], drag.ty || [], 11 / state.zoom);
      if (adj.dx || adj.dy) { dx += adj.dx; dy += adj.dy; applyMoveSnap(drag.snap, dx, dy); }
      state.guides = [];
      if (adj.guideX !== null) state.guides.push({ axis: 'x', pos: adj.guideX, center: Math.abs(adj.guideX - state.canvas.width/2) < 1 });
      if (adj.guideY !== null) state.guides.push({ axis: 'y', pos: adj.guideY, center: Math.abs(adj.guideY - state.canvas.height/2) < 1 });
    }
    selObjects().forEach(o => clampObjToPage(o, true));
  } else if (drag.mode === 'rotate') {
    const o = drag.obj;
    const cx = o.x + o.width / 2, cy = o.y + o.height / 2;
    let ang = drag.startRot + (Math.atan2(py - cy, px - cx) / DEG - drag.startAng);
    if (e.shiftKey) ang = Math.round(ang / 15) * 15;
    o.rotation = ang; // تدوير فقط: الحجم ما يتغير
    clampObjToPage(o, false);
  } else if (drag.mode === 'resize') {
    resizeObject(drag, px, py, e.shiftKey);
  }
  render();
}, { passive: true });
function endPtr(e) {
  activePtrs.delete(e.pointerId);
  if (activePtrs.size < 2 && pinch) {
    if (pinch.mode === 'object' && pinch.dirty) { renderRight(); pushHistory(); }
    if (pinch.mode === 'view' && state.zoom <= fitZoomFor(cvRect()) * 1.03) zoomFit();
    pinch = null;
  }
  if (activePtrs.size === 0) {
    if (!drag) { perfFast = false; cv.classList.remove('panning'); flushRender(); return; }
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
    const tap = _tapInfo; _tapInfo = null;
    drag = null;
    state.guides = [];
    if (wasBrush && brushStroke) {
      if (brushStroke.points.length < 2) brushStroke.points.push([brushStroke.points[0][0] + .01, brushStroke.points[0][1] + .01]);
      state.selection = [brushStroke.id];
      brushStroke = null;
      renderRight(); renderFloat();
    }
    cv.classList.remove('panning');
    perfFast = false;
    renderRight();
    pushHistory();
    flushRender();
    // نقرة قصيرة على الخلفية (بدون سحب) -> شريط لون الخلفية بالأسفل
    if (tap && tap.bg && performance.now() - tap.t < 500 &&
        Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 12) {
      const nowBg = performance.now();
      if (nowBg - _lastBgTap < 450) { _lastBgTap = 0; closeBgBar(); zoomFit(); } // نقرتان = ملاءمة مركّزة
      else { _lastBgTap = nowBg; openBgBar(); }
    }
    // Tap an already-selected text (or double-tap any text) -> keyboard editor.
    // Runs inside the pointerup gesture so Android WebView shows the keyboard.
    if (tap && tap.type === 'text' && performance.now() - tap.t < 500 &&
        Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 12) {
      const now = performance.now();
      const dbl = _lastTextTap.id === tap.id && now - _lastTextTap.t < 500;
      _lastTextTap = { id: tap.id, t: now };
      if (tap.wasSelected || dbl) {
        const o = state.objects.find(x => x.id === tap.id);
        if (o && !o.locked) startTextEdit(o);
      }
    }
  }
}
cv.addEventListener('pointerup', endPtr);
cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('pointerleave', e => { if (activePtrs.has(e.pointerId) && drag && drag.mode === 'pan') endPtr(e); });
function resizeObject(d, px, py, shiftKey) {
  const o = d.obj, s = d.startBox;
  const rot = d.startRot * DEG;
  const dir = {
    x: ['e', 'ne', 'se'].includes(d.handle) ? 1 : ['w', 'nw', 'sw'].includes(d.handle) ? -1 : 0,
    y: ['s', 'se', 'sw'].includes(d.handle) ? 1 : ['n', 'nw', 'ne'].includes(d.handle) ? -1 : 0,
  };
  // نقطة الارتكاز: الزاوية/الحافة المقابلة تبقى ثابتة تماماً
  const anchorLocal = { x: dir.x > 0 ? 0 : dir.x < 0 ? s.w : s.w / 2,
                        y: dir.y > 0 ? 0 : dir.y < 0 ? s.h : s.h / 2 };
  const cx0 = s.x + s.w / 2, cy0 = s.y + s.h / 2;
  const [ax, ay] = rotatePt(s.x + anchorLocal.x, s.y + anchorLocal.y, cx0, cy0, d.startRot);
  // إحداثيات المؤشر بمحاور العنصر نسبة لنقطة الارتكاز
  const lx = px - ax, ly = py - ay;
  const cr = Math.cos(-rot), sr = Math.sin(-rot);
  const lxr = lx * cr - ly * sr, lys = lx * sr + ly * cr;
  let newW = dir.x === 0 ? s.w : Math.abs(lxr);
  let newH = dir.y === 0 ? s.h : Math.abs(lys);
  const corner = dir.x !== 0 && dir.y !== 0;
  // الصور والرسوم والنص: تناسب تلقائي من الزاوية. الأشكال: حر، وShift يثبّت النسبة
  const proportional = !!o.lockAspect || (corner && (shiftKey || ['image', 'icon', 'text', 'draw', 'group'].includes(o.type)));
  if (proportional) {
    const scale = dir.x === 0 ? newH / s.h : dir.y === 0 ? newW / s.w : Math.max(newW / s.w, newH / s.h);
    newW = s.w * scale; newH = s.h * scale;
  }
  // ما يكبر أكبر من الصفحة
  const fit = Math.min(1, state.canvas.width / Math.max(1, newW), state.canvas.height / Math.max(1, newH));
  if (!o.isBackground && fit < 1) { newW *= fit; newH *= fit; }
  newW = Math.max(10, newW); newH = Math.max(10, newH);
  if (!o.lockAspect && dir.x === 0) newW = s.w;
  if (!o.lockAspect && dir.y === 0) newH = s.h;
  const anchorNew = { x: dir.x > 0 ? 0 : dir.x < 0 ? newW : newW / 2,
                      y: dir.y > 0 ? 0 : dir.y < 0 ? newH : newH / 2 };
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const vx = newW / 2 - anchorNew.x, vy = newH / 2 - anchorNew.y;
  const ncx = ax + vx * cos - vy * sin, ncy = ay + vx * sin + vy * cos;
  o.width = newW; o.height = newH;
  o.x = ncx - newW / 2; o.y = ncy - newH / 2;
  if (o.type === 'text' && o.autoH && !corner) o.autoH = false;
  if (d.snap) scaleObjFromSnap(o, d.snap, newW / s.w, newH / s.h);
  clampObjToPage(o, true);
}
cv.addEventListener('wheel', e => {
  e.preventDefault();
  if (e.ctrlKey || e.metaKey) {
    const [px, py] = toCanvas(e.clientX, e.clientY);
    zoomAt(px, py, state.zoom * Math.exp(-e.deltaY * .01));
  } else {
    state.panX -= e.deltaX;
    state.panY -= e.deltaY;
    viewFitMode = false;
    clampPan();
    render();
  }
}, { passive: false });
function zoomAt(cx, cy, nz) {
  const r = cvRect(), fz = r.width ? fitZoomFor(r) : 0.02;
  nz = clamp(nz, Math.min(0.02, fz), 4);
  if (nz <= fz * 1.02) { zoomFit(); return; }   // التصغير لحد الملاءمة = تركيز ثابت
  state.panX = (cx * state.zoom + state.panX) - cx * nz;
  state.panY = (cy * state.zoom + state.panY) - cy * nz;
  state.zoom = nz;
  viewFitMode = false;
  clampPan();
  render();
}


/* ---------- شريط لون الخلفية: يظهر بالأسفل عند النقر على الخلفية ---------- */
let _bgBar = null;
function closeBgBar() { if (_bgBar) { _bgBar.remove(); _bgBar = null; } }
function applyBgSolid(hex, hist = true) {
  state.canvas.bgType = 'solid'; state.canvas.bg = hex; state.canvas.transparent = false;
  render(); renderRight(); if (hist) pushHistory();
}
function openBgBar() {
  closeBgBar();
  const bar = document.createElement('div');
  bar.className = 'bg-bar'; bar.id = 'bgBar';
  const cur = state.canvas.bgType !== 'gradient' && !state.canvas.transparent ? (state.canvas.bg || '#ffffff').toLowerCase() : '';
  const sw = [...new Set(['#ffffff', '#fff6e5', '#fdeef4', '#e8f6ff', '#e9fbe7', '#1b0738', '#0f0e17', ...PALETTE])];
  bar.innerHTML = `
    <div class="bg-bar-head"><b>🎨 لون الخلفية</b>
      <button type="button" class="bg-close" aria-label="إغلاق">✕</button></div>
    <div class="bg-row" role="listbox" aria-label="ألوان الخلفية">
      ${sw.map(c => `<button type="button" class="bg-swatch ${c.toLowerCase() === cur ? 'on' : ''}" data-bg-color="${c}" style="background:${c}" title="${c}" aria-label="خلفية ${c}"></button>`).join('')}
      <button type="button" class="bg-swatch bg-transparent ${state.canvas.transparent ? 'on' : ''}" data-bg-transparent="1" title="شفافة" aria-label="خلفية شفافة"></button>
      <label class="bg-custom" title="لون مخصص">＋<input type="color" id="bgCustomColor" value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#e53170'}" aria-label="لون خلفية مخصص"></label>
    </div>
    <div class="bg-row bg-grads" aria-label="تدرجات الخلفية">
      ${(typeof GRADIENTS !== 'undefined' ? GRADIENTS.slice(0, 12) : []).map((g, i) => `<button type="button" class="bg-grad" data-bg-grad="${i}" style="background:linear-gradient(${g[3]}deg,${g[1]},${g[2]})" title="${g[0]}" aria-label="تدرج ${g[0]}"></button>`).join('')}
    </div>
    <div class="bg-row bg-patterns" aria-label="أنماط الخلفية">
      ${[['none','بدون نمط'],['dots','نقاط'],['grid','شبكة'],['stripes','خطوط'],['confetti','قصاصات'],['waves','موجات'],['diamonds','معينات'],['hearts','قلوب'],['checker-pink','مربعات وردية مموّجة'],['checker-pastel','مربعات باستيل'],['ruled','مسطر 📏'],['ruled-dotted','خطوط منقطة'],['ruled-margin','مسطر بهامش'],['stars','نجوم ذهبية ✨'],['zigzag','متعرج']].map(([v, l]) =>
        `<button type="button" class="bg-pat ${(state.canvas.pattern || 'none') === v ? 'on' : ''}" data-bg-pattern="${v}">${l}</button>`).join('')}
    </div>`;
  document.body.appendChild(bar);
  _bgBar = bar;
  bar.querySelector('.bg-close').addEventListener('click', closeBgBar);
  bar.querySelectorAll('[data-bg-color]').forEach(b => b.addEventListener('click', () => {
    applyBgSolid(b.dataset.bgColor);
    bar.querySelectorAll('.bg-swatch').forEach(x => x.classList.toggle('on', x === b));
    toast('صار لون الخلفية ' + b.dataset.bgColor, 'palette');
  }));
  bar.querySelector('[data-bg-transparent]').addEventListener('click', () => {
    state.canvas.transparent = true; render(); renderRight(); pushHistory();
    bar.querySelectorAll('.bg-swatch').forEach(x => x.classList.toggle('on', x.hasAttribute('data-bg-transparent')));
    toast('الخلفية شفافة — تظهر عند تصدير PNG', 'palette');
  });
  const custom = bar.querySelector('#bgCustomColor');
  custom.addEventListener('input', () => applyBgSolid(custom.value, false));
  custom.addEventListener('change', () => { applyBgSolid(custom.value); toast('صار لون الخلفية ' + custom.value, 'palette'); });
  bar.querySelectorAll('[data-bg-grad]').forEach(b => b.addEventListener('click', () => {
    const g = GRADIENTS[+b.dataset.bgGrad]; if (!g) return;
    state.canvas.bgType = 'gradient'; state.canvas.transparent = false;
    state.canvas.gradient = { type: 'linear', angle: g[3], stops: [{ color: g[1], pos: 0 }, { color: g[2], pos: 1 }] };
    render(); renderRight(); pushHistory();
    toast('تم تطبيق تدرج الخلفية: ' + g[0], 'gradient');
  }));
  bar.querySelectorAll('[data-bg-pattern]').forEach(b => b.addEventListener('click', () => {
    state.canvas.pattern = b.dataset.bgPattern;
    if (state.canvas.pattern === 'checker-pink') state.canvas.patternColor = 'rgba(249,168,201,.75)';
    else if (state.canvas.pattern.startsWith('ruled')) state.canvas.patternColor = 'rgba(100,140,220,.55)';
    else if (state.canvas.pattern !== 'none' && !state.canvas.patternColor) state.canvas.patternColor = 'rgba(212,175,55,.35)';
    render(); renderRight(); pushHistory();
    bar.querySelectorAll('.bg-pat').forEach(x => x.classList.toggle('on', x === b));
  }));
}

/* ---------- text editing (bottom editor bar; keyboard opens on mobile) ---------- */
let editing = null, _editBar = null;
cv.addEventListener('dblclick', e => {
  const [px, py] = toCanvas(e.clientX, e.clientY);
  const hit = hitObject(px, py);
  if (hit && hit.type === 'text' && !hit.locked) startTextEdit(hit);
});
function startTextEdit(o, opts = {}) {
  if (!o || o.type !== 'text') return;
  if (editing === o && _editBar) { _editBar.querySelector('textarea')?.focus(); return; }
  if (editing) commitTextEdit();
  pushHistory(); // خط أساس قبل التحرير: كل تحرير نص = خطوة راجع واحدة
  editing = o;
  state.selection = [o.id];
  const orig = o.text;
  const bar = document.createElement('div');
  bar.className = 'text-editor-bar';
  bar.innerHTML = `<span class="te-label">✏️ تعديل النص</span>
    <button type="button" class="te-hist" data-te-hist="undo" title="راجع — تراجع عن آخر خطوة" aria-label="راجع">↩</button>
    <button type="button" class="te-hist" data-te-hist="redo" title="متقدم — إعادة الخطوة" aria-label="متقدم">↪</button>
    <textarea class="te-input" rows="2" dir="auto" enterkeyhint="enter" aria-label="تعديل النص"></textarea>
    <button type="button" class="te-sticker77" title="ستيكر أو GIF من لوحة مفاتيحك" aria-label="ستيكر من لوحة المفاتيح">🌸 ستيكر</button>
    <button type="button" class="te-done" aria-label="تم">✓ تم</button>`;
  document.body.appendChild(bar);
  _editBar = bar;
  const ta = bar.querySelector('textarea');
  ta.value = o.text;
  ta.style.fontFamily = o.fontFamily;
  const place = () => {
    const vv = window.visualViewport;
    const kb = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
    bar.style.bottom = kb + 'px';
  };
  place();
  if (window.visualViewport) window.visualViewport.addEventListener('resize', place);
  bar._place = place;
  // Focus synchronously inside the user gesture: required for the
  // Android WebView soft keyboard to appear.
  ta.focus();
  if (opts.selectAll) ta.select();
  else { const n = ta.value.length; try { ta.setSelectionRange(n, n); } catch {} }
  ta.addEventListener('input', () => {
    o.text = ta.value;
    if (o.autoH !== false) recalcTextH(o);
    render();
  });
  ta.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { o.text = orig; if (o.autoH !== false) recalcTextH(o); commitTextEdit(); }
    ev.stopPropagation();
  });
  const stk77 = bar.querySelector('.te-sticker77');
  if (stk77) {
    if (!(window.AndroidBridge && AndroidBridge.openKeyboardStickers)) stk77.style.display = 'none';
    stk77.addEventListener('pointerdown', ev => ev.preventDefault());
    stk77.addEventListener('click', () => {
      window._kbSticker77 = true;
      try { AndroidBridge.openKeyboardStickers(); toast('اختاري ستيكر أو GIF من لوحة مفاتيحك 🌸', 'sparkle'); }
      catch (e) { window._kbSticker77 = false; toast('تعذّر فتح لوحة الستيكرات', 'x'); }
    });
  }
  const done = bar.querySelector('.te-done');
  done.addEventListener('pointerdown', ev => ev.preventDefault());
  done.addEventListener('click', () => commitTextEdit());
  bar.querySelectorAll('[data-te-hist]').forEach(b => {
    b.addEventListener('pointerdown', ev => ev.preventDefault());
    b.addEventListener('click', () => {
      const dir = b.dataset.teHist;
      commitTextEdit(); // يحفظ التحرير الحالي كخطوة، ثم يرجع/يتقدم
      if (dir === 'undo') undo(); else redo();
    });
  });
  updateUndoRedo();
  ta.addEventListener('blur', () => setTimeout(() => {
    if (editing === o && _editBar && !window._kbSticker77 && !_editBar.contains(document.activeElement)) commitTextEdit();
  }, 60));
  bar._orig = orig;
  renderRight(); renderFloat(); render();
}
function commitTextEdit() {
  if (!editing) return;
  const o = editing, bar = _editBar;
  editing = null; _editBar = null;
  if (bar) {
    if (window.visualViewport && bar._place) window.visualViewport.removeEventListener('resize', bar._place);
    bar.remove();
  }
  if (o.autoH !== false) recalcTextH(o);
  if (bar && o.text !== bar._orig) pushHistory();
  renderRight(); renderFloat(); render();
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
function snap() { purgeLegacyEraserStrokes(state.pages, state.canvas); return JSON.stringify({ canvas: state.canvas, pages: pdfStripPages(state.pages), pageIdx: state.pageIdx }); }
function pushHistory() {
  const s = snap();
  if (history[hi] === s) return;
  history = history.slice(0, hi + 1);
  history.push(s);
  const hCap = s.length > 2000000 ? 8 : s.length > 600000 ? 20 : 60;
  while (history.length > hCap) history.shift();
  let total = 0; for (const h of history) total += h.length;
  while (total > 14000000 && history.length > 2) total -= history.shift().length;
  hi = history.length - 1;
  saveLocal(s);
  updateUndoRedo();
}
function updateUndoRedo() {
  const canUndo = hi > 0, canRedo = hi < history.length - 1;
  document.querySelectorAll('[data-action="undo"],[data-te-hist="undo"]').forEach(b => {
    b.disabled = !canUndo; b.classList.toggle('hist-on', canUndo);
    b.setAttribute('aria-disabled', String(!canUndo));
  });
  document.querySelectorAll('[data-action="redo"],[data-te-hist="redo"]').forEach(b => {
    b.disabled = !canRedo; b.classList.toggle('hist-on', canRedo);
    b.setAttribute('aria-disabled', String(!canRedo));
  });
}
function restore(str) {
  const d = JSON.parse(str);
  state.canvas = d.canvas;
  state.pages = normalizePages(d.pages, d.canvas);
  state.pageIdx = clamp(d.pageIdx || 0, 0, state.pages.length - 1);
  state.objects = state.pages[state.pageIdx].objects;
  state.selection = state.selection.filter(id => state.objects.some(o => o.id === id));
  renderLeft(); renderRight(); renderFloat(); render();
}
function undo() { if (hi > 0) { hi--; restore(history[hi]); updateUndoRedo(); toast('↩ رجعنا خطوة', 'undo'); } else toast('لا توجد خطوة للرجوع', 'undo'); }
function redo() { if (hi < history.length - 1) { hi++; restore(history[hi]); updateUndoRedo(); toast('↪ تقدمنا خطوة', 'redo'); } else toast('لا توجد خطوة للتقدم', 'redo'); }
let _savePending = null, _saveTimer = 0, _storeProtected = false, _quotaWarned = false;
function saveLocal(precomputed) {
  if (_storeProtected && (!state.pages || state.pages.every(pg => !pg.objects.length))) return;
  _savePending = precomputed || snap();
  clearTimeout(_saveTimer);
  _saveTimer = setTimeout(flushSave, 300);
}
function _stripHugeImages(str) {
  try {
    const d = JSON.parse(str);
    const walk = o => { if (!o || typeof o !== 'object') return;
      for (const k of Object.keys(o)) { const v = o[k];
        if (typeof v === 'string' && v.startsWith('data:image') && v.length > 180000) o[k] = '';
        else if (v && typeof v === 'object') walk(v); } };
    walk(d); return JSON.stringify(d);
  } catch { return str; }
}
function flushSave() {
  if (_savePending === null) return;
  clearTimeout(_saveTimer); _saveTimer = 0;
  const data = _savePending; _savePending = null;
  try {
    localStorage.setItem(KEY_STORE, data);
    const el = $('#autosaveTag'); if (el) el.textContent = '✓ حُفظ تلقائياً';
    _storeProtected = false;
    try { syncCurrentProject(data); } catch {}
  } catch {
    try {
      localStorage.setItem(KEY_STORE, _stripHugeImages(data));
      const el = $('#autosaveTag'); if (el) el.textContent = '✓ حُفظ (بدون الصور الكبيرة)';
      if (!_quotaWarned) { _quotaWarned = true; toast('التصميم كبير — حُفظ بدون الصور الضخمة حتى لا يضيع', 'x', 8000); }
    } catch {
      if (!_quotaWarned) { _quotaWarned = true; toast('⚠️ تعذّر الحفظ التلقائي — ذاكرة الهاتف ممتلئة، احفظي المصنف يدوياً', 'x', 10000); }
    }
  }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) flushSave(); });
window.addEventListener('pagehide', flushSave);
window.addEventListener('blur', flushSave);
function loadLocal() {
  let s = null;
  try { s = localStorage.getItem(KEY_STORE); } catch {}
  if (!s) return false;
  try {
    const d = JSON.parse(s);
    if (!d || !d.canvas || !Array.isArray(d.pages)) throw new Error('bad');
    state.canvas = d.canvas;
    state.pages = normalizePages(d.pages, d.canvas);
    state.pageIdx = clamp(d.pageIdx || 0, 0, state.pages.length - 1);
    state.objects = state.pages[state.pageIdx].objects;
    return true;
  } catch { _storeProtected = true; return false; }
}

/* =====================================================================
   PAGES
   ===================================================================== */
function addPage() { return addPageSameBg53(); }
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
  askName('اسم الصفحة', p.name, name => { p.name = name.slice(0, 24); renderLeft(); pushHistory(); });
}
function switchPage(id) {
  const i = state.pages.findIndex(p => p.id === id);
  if (i < 0 || i === state.pageIdx) return;
  state.pageIdx = i;
  state.objects = state.pages[i].objects;
  state.selection = [];
  renderRight(); renderFloat(); zoomFit(); scheduleFit(); render(); pushHistory();
}

/* =====================================================================
   SELECTION OPERATIONS
   ===================================================================== */
function selObjects() { return state.selection.map(id => state.objects.find(o => o.id === id)).filter(Boolean); }
function moveObjDelta(o, dx, dy) {
  o.x += dx; o.y += dy;
  if (o.points) o.points = o.points.map(q => [q[0] + dx, q[1] + dy]);
  if (o.type === 'group') o.children.forEach(cid => {
    const c = state.objects.find(x => x.id === cid);
    if (c) moveObjDelta(c, dx, dy);
  });
}
function deleteSel() {
  if (!state.selection.length) return;
  const lockedSel = selObjects().filter(o => o.locked);
  if (lockedSel.length && lockedSel.length === selObjects().length) { toast('العنصر مقفل — افتح القفل أولاً 🔒', 'lock'); return; }
  state.selection = state.selection.filter(id => { const o = state.objects.find(x => x.id === id); return o && !o.locked; });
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
  const objs = selObjects();
  if (!objs.length) { toast('حدد عنصراً أولاً', 'x'); return; }
  const extra = [];
  const clones = objs.map(o => cloneRecursive(o, extra));
  state.clipboard = JSON.parse(JSON.stringify([...extra, ...clones]));
  state.clipboardTop = clones.map(c => c.id);
  toast('تم نسخ ' + objs.length + ' عنصر', 'copy');
}
function pasteSel() {
  if (!state.clipboard || !state.clipboard.length) { toast('لا شيء للصق بعد — انسخ عنصراً أولاً', 'x'); return; }
  const idMap = {};
  const clones = state.clipboard.map(o => {
    const c = JSON.parse(JSON.stringify(o));
    idMap[o.id] = uid(); c.id = idMap[o.id];
    return c;
  });
  clones.forEach(c => {
    if (c.type === 'group') c.children = c.children.map(cid => idMap[cid] || cid);
    if (c.inGroup) c.inGroup = idMap[c.inGroup] || c.inGroup;
    c.x += 30; c.y += 30;
    if (c.points) c.points = c.points.map(q => [q[0] + 30, q[1] + 30]);
    if (c.type === 'text' && c.autoH) recalcTextH(c);
  });
  state.objects.push(...clones);
  state.selection = clones.filter(c => !c.inGroup).map(c => c.id);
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
  const objs = selObjects().filter(o => !o.locked);
  if (!objs.length) return;
  const b = objs.length === 1
    ? { x: 0, y: 0, w: state.canvas.width, h: state.canvas.height }
    : unionBox(objs);
  objs.forEach(o => {
    const ob = objBBox(o);
    let nx = o.x, ny = o.y;
    if (dir === 'left') nx = b.x;
    else if (dir === 'hcenter') nx = b.x + (b.w - ob.w) / 2;
    else if (dir === 'right') nx = b.x + b.w - ob.w;
    else if (dir === 'top') ny = b.y;
    else if (dir === 'vcenter') ny = b.y + (b.h - ob.h) / 2;
    else if (dir === 'bottom') ny = b.y + b.h - ob.h;
    moveObjDelta(o, nx - o.x, ny - o.y);
  });
  render(); renderRight(); pushHistory();
}
function reorderSel(mode) {
  const ids = new Set(state.selection);
  if (!ids.size) return;
  const withKids = new Set(ids);
  selObjects().forEach(o => { if (o.type === 'group') o.children.forEach(c => withKids.add(c)); });
  const sel = state.objects.filter(o => withKids.has(o.id));
  const rest = state.objects.filter(o => !withKids.has(o.id));
  if (mode === 'front') state.objects = [...rest, ...sel];
  else if (mode === 'back') state.objects = [...sel, ...rest];
  else {
    const dir = mode === 'forward' ? 1 : -1;
    const tops = state.objects.filter(o => !o.inGroup);
    const idxs = tops.map((o, i) => ids.has(o.id) ? i : -1).filter(i => i >= 0);
    if (!idxs.length) return;
    const edge = dir > 0 ? Math.max(...idxs) : Math.min(...idxs);
    const swapWith = tops[edge + dir];
    if (!swapWith || ids.has(swapWith.id)) { toast(dir > 0 ? 'العنصر في المقدمة أصلاً' : 'العنصر في الخلف أصلاً', 'layers'); return; }
    const swapKids = new Set([swapWith.id]);
    if (swapWith.type === 'group') swapWith.children.forEach(c => swapKids.add(c));
    const selBlock = state.objects.filter(o => withKids.has(o.id));
    const swapBlock = state.objects.filter(o => swapKids.has(o.id));
    const others = state.objects.filter(o => !withKids.has(o.id) && !swapKids.has(o.id));
    const firstPos = Math.min(state.objects.findIndex(o => withKids.has(o.id)), state.objects.findIndex(o => swapKids.has(o.id)));
    const before = others.filter(o => state.objects.indexOf(o) < firstPos);
    const after = others.filter(o => state.objects.indexOf(o) >= firstPos);
    state.objects = dir > 0 ? [...before, ...swapBlock, ...selBlock, ...after] : [...before, ...selBlock, ...swapBlock, ...after];
  }
  render(); renderRight(); pushHistory();
}
function toggleLockSel() {
  const objs = selObjects(); if (!objs.length) return;
  const v = !objs.every(o => o.locked);
  objs.forEach(o => o.locked = v);
  render(); renderRight(); renderFloat(); pushHistory();
  toast(v ? 'تم قفل العنصر 🔒' : 'تم فتح القفل', v ? 'lock' : 'unlock');
}
function toggleVisSel() {
  const objs = selObjects(); if (!objs.length) return;
  const v = !objs.every(o => o.visible);
  objs.forEach(o => o.visible = v);
  render(); renderRight(); renderFloat(); pushHistory();
  toast(v ? 'العنصر ظاهر' : 'تم إخفاء العنصر', v ? 'eye' : 'eyeoff');
}
function distribute(axis) {
  const objs = selObjects().filter(o => !o.locked).sort((a, b) => axis === 'h' ? a.x - b.x : a.y - b.y);
  if (objs.length < 3) { toast('حدد ٣ عناصر فأكثر للتوزيع', 'x'); return; }
  if (axis === 'h') {
    const first = objs[0], last = objs[objs.length - 1];
    const total = (last.x + last.width) - first.x;
    const used = objs.reduce((s, o) => s + o.width, 0);
    const gap = (total - used) / (objs.length - 1);
    let cur = first.x;
    objs.forEach(o => { moveObjDelta(o, cur - o.x, 0); cur += o.width + gap; });
  } else {
    const first = objs[0], last = objs[objs.length - 1];
    const total = (last.y + last.height) - first.y;
    const used = objs.reduce((s, o) => s + o.height, 0);
    const gap = (total - used) / (objs.length - 1);
    let cur = first.y;
    objs.forEach(o => { moveObjDelta(o, 0, cur - o.y); cur += o.height + gap; });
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
  if (!opts || !opts.noWatermark) drawWatermark(c, W, H);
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
/* Save a blob for real. In the Android app this goes through the native
   bridge in base64 chunks and only resolves true after MediaStore confirms
   the write (previous bug: a.click() on a detached anchor never reached
   the injected download hook, so nothing saved while the toast lied).
   In a browser it uses a DOM-attached anchor download. */
async function saveBlobNative(blob, name, share) {
  const bridge = window.AndroidBridge;
  if (!bridge || !bridge.saveFileStart) return null; // not in app
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 32768) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 32768));
  const b64 = btoa(bin);
  const id = bridge.saveFileStart(name, blob.type || 'application/octet-stream');
  const CH = 262144;
  for (let i = 0; i < b64.length; i += CH) {
    const r = bridge.saveFileChunk(id, b64.slice(i, i + CH));
    if (!String(r).startsWith('ok')) throw new Error('chunk: ' + r);
  }
  const res = share && bridge.shareFileFinish ? bridge.shareFileFinish(id) : bridge.saveFileFinish(id);
  if (!String(res).startsWith('ok')) throw new Error(String(res).replace(/^err:/, ''));
  return parseInt(String(res).slice(3), 10) || buf.length;
}
async function downloadBlob(blob, name, share) {
  if (!blob) return false;
  try {
    const saved = await saveBlobNative(blob, name, share);
    if (saved !== null) return true;
  } catch (e) {
    toast('تعذّر الحفظ بالتنزيلات: ' + (e.message || e), 'x', 7000);
    return false;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
function canvasBlob(out, mime) {
  return new Promise(res => out.toBlob(res, mime, exportOpts().quality));
}
async function downloadCanvas(out, name, mime, share) {
  const blob = await canvasBlob(out, mime);
  if (!blob) { toast('تعذّر تجهيز الصورة للتصدير', 'x'); return false; }
  return downloadBlob(blob, name, share);
}
async function doExportPdf() {
  try {
    await ensurePdfPagesForExport(state.pages.map((_, i) => i));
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
    const okPdf = await downloadBlob(new Blob([pdf], { type: 'application/pdf' }), `Inam-Design-${Date.now()}.pdf`);
    if (okPdf) toast('انحفظ PDF بالتنزيلات 📥 (' + pages.length + ' صفحة' + (o.bleed ? ' + هوامش قص 3مم' : '') + ')', 'check');
  } catch (e) {
    if (e && e.message === 'pdf-cancel') toast('تم إلغاء التصدير', 'x');
    else toast('تعذّر تصدير PDF: صور خارجية تمنع الوصول — احذفها ثم حاول مجدداً', 'x');
  }
}
async function doExport(format, onlySel, share) {
  try {
    await ensurePdfPagesForExport([state.pageIdx]);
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
      if (!onlySel) drawWatermark(c, W, H);
    }
    const okExp = await downloadCanvas(out, `Inam-Design-${Date.now()}.${format === 'jpeg' ? 'jpg' : 'png'}`, format === 'jpeg' ? 'image/jpeg' : 'image/png', share);
    if (okExp) toast(share ? 'اختر وين تشاركين تصميمك 📤' : 'انحفظ التصميم بالتنزيلات 📥' + (format === 'png' && exportOpts().transparent ? ' (خلفية شفافة)' : ''), 'download');
  } catch (e) {
    toast('تعذّر التصدير: صور خارجية تمنع الوصول — احذفها ثم حاول مجدداً', 'x');
  }
}
async function doExportAll() {
  const scale = parseFloat($('#exportScale').value) || 1;
  if (state.pages.length < 2) { doExport('png'); return; }
  toast('جارٍ تصدير ' + state.pages.length + ' صفحات...', 'download');
  let savedPages = 0;
  for (let i = 0; i < state.pages.length; i++) {
    try {
      await ensurePdfPagesForExport([i], true);
      const out = renderToCanvas(state.pages[i].objects, scale);
      const okPg = await downloadCanvas(out, `Inam-Design-صفحة-${i + 1}-${Date.now()}.png`, 'image/png');
      if (okPg) savedPages++;
      await new Promise(r => setTimeout(r, 200));
    } catch (e) {
      if (e && e.message === 'pdf-cancel') { toast('تم إلغاء التصدير', 'x'); return; }
      toast('تعذّر تصدير صفحة — صور خارجية', 'x');
    }
  }
  if (savedPages) toast('انحفظت ' + savedPages + ' صفحة بالتنزيلات 📥', 'check');
}
async function copyImage() {
  try {
    await ensurePdfPagesForExport([state.pageIdx]);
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
const _bfly = (x, y, w, h, c1, c2, r = 0) => { const a = (window.INAM_ELEMENT_ART || []).find(e => e.id === 'gnature-2') || {};
  return { type: 'image', name: a.name || 'فراشة ذهبية', src: a.src || '', x, y, width: w, height: h, rotation: r || 0, opacity: 1,
    fit: 'contain', radius: 0, mask: 'none', cropScale: 1, cropX: 0, cropY: 0,
    stroke: { enabled: false, color: '#ffffff', width: 0 }, shadow: { ...NO_SHADOW },
    filters: { brightness: 100, contrast: 100, saturate: 100, blur: 0, sepia: 0, grayscale: 0 } }; };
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
  TC('planner', 'مخطط أسبوعي', 'مذكرات ومخططات', 1240, 1754, _bgS('#ffffff'), [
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
  TC('backtoschool', 'العودة للمدارس', 'كراسات تعليمية', 1080, 1350, _bgG('#4dabf7', '#6d5ef0', 150), [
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
    _outline('flower', 120, 380, 260, 260), _outline('flower', 870, 380, 260, 260),
    _outline('sun', 950, 90, 200, 200), _outline('cloud', 90, 110, 300, 190),
    _outline('flower', 140, 1330, 200, 200), _outline('flower', 900, 1330, 200, 200),
    _tx('الاسم: ..............................', 320, 1620, 600, 42, '#333333', { w: 700 }),
  ]),
  TC('color-animals', 'تلوين حيوانات لطيفة', 'رسوم تلوين', 1240, 1754, _bgS('#ffffff'), [
    _tx('لوّن الحيوانات 🐾', 220, 80, 800, 84, '#111111', { w: 900 }),
    _tx('أصدقاؤنا اللطيفون يحبون الألوان', 220, 195, 800, 40, '#555555', { w: 600 }),
    _outline('flower', 420, 320, 400, 400, { sw: 8 }),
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
    _outline('heart', 110, 1350, 240, 220), _outline('heart', 890, 1350, 240, 220),
    _tx('الاسم: ..............................', 320, 1620, 600, 42, '#333333', { w: 700 }),
  ]),
);


/* ===== Round 7: professional template polish + contrast audit + blank templates ===== */
function _parseCol(col) {
  if (!col || typeof col !== 'string') return null;
  let m = col.match(/^#([0-9a-f]{3})$/i);
  if (m) return m[1].split('').map(ch => parseInt(ch + ch, 16));
  m = col.match(/^#([0-9a-f]{6})/i);
  if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
  m = col.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (m) return [+m[1], +m[2], +m[3]];
  return null;
}
function _lum(col) {
  const rgb = _parseCol(col); if (!rgb) return .5;
  const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
  return .2126 * f(rgb[0]) + .7152 * f(rgb[1]) + .0722 * f(rgb[2]);
}
function _contrast(a, b) {
  const l1 = _lum(a), l2 = _lum(b);
  return (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05);
}
function _fillColors(fill) {
  if (!fill) return [];
  if (fill.type === 'gradient' && fill.gradient) return (fill.gradient.stops || []).map(x => x.color);
  return fill.color && fill.color !== 'none' ? [fill.color] : [];
}
function _bgColors(t) {
  if (t.bg.type === 'gradient' && t.bg.gradient) return (t.bg.gradient.stops || []).map(x => x.color);
  return [t.bg.bg || '#ffffff'];
}
const _DECOR_SKIP = ['رسوم تلوين', 'أطفال وحروف'];
TEMPLATES.forEach(t => {
  const skip = _DECOR_SKIP.includes(t.cat);
  // Typography: Al-Huda headings, Amiri body (Arabic text only)
  t.objs.forEach(o => {
    if (o.type !== 'text' || !/[؀-ۿ]/.test(o.text || '')) return;
    if (o.fontSize >= 52) o.fontFamily = 'AL-Gemah-Alhoda';
    else if (['Cairo', 'Noto Naskh Arabic'].includes(o.fontFamily)) o.fontFamily = 'Amiri';
  });
  // Contrast audit: text vs the shape under it, else vs template background
  t.objs.forEach((o, idx) => {
    if (o.type !== 'text' || !_parseCol(o.color)) return;
    const cx = o.x + (o.width || 0) / 2, cy = o.y + (o.fontSize || 30) / 2;
    let under = null;
    for (let i = idx - 1; i >= 0; i--) {
      const q = t.objs[i];
      if (q.type === 'shape' && (q.opacity ?? 1) > .5 && cx >= q.x && cx <= q.x + q.width && cy >= q.y && cy <= q.y + q.height) {
        const cols = _fillColors(q.fill);
        if (cols.length) { under = cols; break; }
      }
    }
    const bgs = under || _bgColors(t);
    const worst = Math.min(...bgs.map(b => _contrast(o.color, b)));
    if (worst < 2.6) {
      const avg = bgs.reduce((a, b) => a + _lum(b), 0) / bgs.length;
      o.color = avg > .32 ? '#2b1055' : '#ffffff';
    }
    // White text over a bright gradient stop: keep it, add a deep soft shadow
    if (worst < 3.4 && (!o.shadow || !o.shadow.enabled)) {
      o.shadow = { enabled: true, color: _lum(o.color) > .4 ? '#1b0738' : '#ffffff', x: 0, y: 4, blur: 18, opacity: .55 };
    }
  });
  if (skip) return;
  // Layered luxury decor behind content: soft glows, gold inner frame, sparkles
  const w = t.w, h = t.h, m = Math.round(Math.min(w, h) * .035);
  const dark = _bgColors(t).reduce((a, b) => a + _lum(b), 0) / _bgColors(t).length < .32;
  const frameCol = dark ? '#d4af37' : '#b8860b';
  const decor = [
    _sh('ellipse', w * .72, -h * .16, w * .55, w * .55, _gr('#e53170', '#ff8906'), { op: dark ? .2 : .12 }),
    _sh('ellipse', -w * .22, h * .78, w * .5, w * .5, _gr('#7c3aed', '#38d9a9'), { op: dark ? .18 : .1 }),
    _sh('rrect', m, m, w - m * 2, h - m * 2, 'none', { rad: Math.round(Math.min(w, h) * .03),
      stroke: { enabled: true, color: frameCol, width: Math.max(2, Math.round(Math.min(w, h) * .004)) } }),
    _sh('sparkle', w * .06, h * .05, Math.min(w, h) * .055, Math.min(w, h) * .055, _gr('#f5d76e', '#d4af37'), { op: .9 }),
    _sh('sparkle', w * .89, h * .9, Math.min(w, h) * .045, Math.min(w, h) * .045, _gr('#f5d76e', '#e53170'), { op: .85 }),
  ];
  t.objs = [...decor, ...t.objs];
});
/* Blank templates: beautiful empty backgrounds/frames, ZERO text */
function _blank(id, name, w, h, bg, style, pattern, patternColor) {
  const m = Math.round(Math.min(w, h) * .04), objs = [];
  const gold = { enabled: true, color: '#d4af37', width: Math.max(2, Math.round(Math.min(w, h) * .005)) };
  if (style === 'frame' || style === 'lux') {
    objs.push(_sh('rrect', m, m, w - m * 2, h - m * 2, 'none', { rad: Math.round(Math.min(w, h) * .03), stroke: gold }));
    objs.push(_sh('rrect', m * 1.7, m * 1.7, w - m * 3.4, h - m * 3.4, 'none', { rad: Math.round(Math.min(w, h) * .025),
      stroke: { enabled: true, color: 'rgba(212,175,55,.55)', width: Math.max(1, Math.round(Math.min(w, h) * .002)) } }));
  }
  if (style === 'lux' || style === 'glow') {
    objs.push(_sh('ellipse', w * .7, -h * .14, w * .6, w * .6, _gr('#e53170', '#ff8906'), { op: .22 }));
    objs.push(_sh('ellipse', -w * .24, h * .8, w * .55, w * .55, _gr('#7c3aed', '#38d9a9'), { op: .18 }));
    objs.push(_bfly(w * .8, h * .06, Math.min(w, h) * .14, Math.min(w, h) * .115, '#7c3aed', '#e53170'));
    objs.push(_sh('sparkle', w * .07, h * .88, Math.min(w, h) * .06, Math.min(w, h) * .06, _gr('#f5d76e', '#d4af37'), { op: .9 }));
  }
  if (style === 'lines') {
    for (let i = 0; i < 22; i++) {
      const y = h * .14 + i * (h * .74 / 21);
      objs.push(_sh('line', w * .1, y, w * .8, 2, 'none', { stroke: { enabled: true, color: 'rgba(124,58,237,.28)', width: 2 } }));
    }
    objs.push(_sh('line', w * .86, h * .1, 2, h * .82, 'none', { stroke: { enabled: true, color: 'rgba(229,49,112,.4)', width: 2 } }));
  }
  if (style === 'arch') {
    objs.push(_sh('rrect', w * .14, h * .1, w * .72, h * .8, 'none', { rad: Math.round(w * .36), stroke: gold }));
    objs.push(_bfly(w * .42, h * .05, w * .16, w * .13, '#ff8906', '#e53170'));
  }
  const t = TC(id, name, 'قوالب فارغة', w, h, bg, objs);
  if (pattern) { t.pattern = pattern; t.patternColor = patternColor || 'rgba(212,175,55,.35)'; }
  return t;
}
TEMPLATES.push(
  _blank('blank-a4-white', 'فارغ A4 أبيض', 1240, 1754, _bgS('#ffffff'), 'plain'),
  _blank('blank-a4-cream', 'فارغ A4 كريمي بإطار ذهبي', 1240, 1754, _bgS('#fffaf2'), 'frame'),
  _blank('blank-a4-plum', 'فارغ A4 بنفسجي فخم', 1240, 1754, _bgG('#1b0738', '#4a0e2e', 160), 'lux'),
  _blank('blank-a4-rose', 'فارغ A4 وردي', 1240, 1754, _bgG('#ffe3ec', '#fff3d6', 150), 'glow'),
  _blank('blank-a4-lines', 'فارغ A4 مسطّر للكتابة', 1240, 1754, _bgS('#fffdf7'), 'lines'),
  _blank('blank-a4-dots', 'فارغ A4 منقّط', 1240, 1754, _bgS('#ffffff'), 'frame', 'dots', 'rgba(124,58,237,.25)'),
  _blank('blank-story-plum', 'فارغ ستوري بنفسجي', 1080, 1920, _bgG('#0f0e17', '#4a0e2e', 165), 'lux'),
  _blank('blank-story-cream', 'فارغ ستوري كريمي', 1080, 1920, _bgG('#fff7ed', '#ffe3ec', 160), 'arch'),
  _blank('blank-post-white', 'فارغ منشور أبيض ذهبي', 1080, 1080, _bgS('#ffffff'), 'frame'),
  _blank('blank-post-grad', 'فارغ منشور متدرج', 1080, 1080, _bgG('#7c3aed', '#e53170', 140), 'glow'),
  _blank('blank-post-dark', 'فارغ منشور داكن', 1080, 1350, _bgG('#0f0e17', '#2b1055', 155), 'lux'),
  _blank('blank-book-dark', 'فارغ غلاف كتاب داكن', 1200, 1800, _bgG('#12071f', '#3b1155', 165), 'lux'),
  _blank('blank-book-cream', 'فارغ غلاف كتاب كريمي', 1200, 1800, _bgS('#fffaf2'), 'arch'),
  _blank('blank-notebook', 'فارغ كراسة تعليمية', 1240, 1754, _bgG('#2563eb', '#06b6d4', 150), 'frame'),
  _blank('blank-diary', 'فارغ دفتر مذكرات', 1240, 1754, _bgG('#2b1055', '#e53170', 160), 'lux'),
  _blank('blank-land', 'فارغ عرضي فخم', 1754, 1240, _bgG('#1b0738', '#3a2a6b', 140), 'lux'),
);

/* ===== Round 8: generated professional artwork templates ===== */
const _galSrc = id => ((window.INAM_GALLERY || []).find(g => g.id === id) || {}).src || '';
const _img = (id, name, x, y, width, height, rad = 0) => ({
  type: 'image', name, galId: id, src: _galSrc(id), x, y, width, height, rotation: 0, opacity: 1,
  fit: 'cover', radius: rad, stroke: { enabled: false, color: '#ffffff', width: 0 },
  shadow: { ...NO_SHADOW }, filters: { brightness: 100, contrast: 100, saturate: 100, blur: 0, sepia: 0, grayscale: 0 },
});
TEMPLATES.push(
  TC('art-tpl-butterfly', 'ملصق الفراشة الفخمة', 'إعلانات وعروض', 1080, 1350, _bgG('#1b0738', '#4a0e2e', 160), [
    _img('art-butterfly', 'فراشة فخمة', 0, 0, 1080, 1080),
    _tx('حين تطير الفراشات', 90, 1115, 900, 76, '#f5d76e', { font: 'AL-Gemah-Alhoda', w: 700 }),
    _tx('Designer Inam', 90, 1225, 900, 36, '#e9d5ff', { font: 'Amiri', w: 600 }),
  ]),
  TC('art-tpl-kids', 'غلاف كراسة أطفال', 'كراسات تعليمية', 1240, 1754, _bgS('#fffaf2'), [
    _img('art-kids', 'رسم تعليمي للأطفال', 0, 0, 1240, 1240),
    _tx('كرّاستي التعليمية', 120, 1320, 1000, 92, '#2b1055', { font: 'AL-Gemah-Alhoda', w: 700 }),
    _tx('الاسم: ....................    الصف: ....................', 120, 1480, 1000, 44, '#7c3aed', { font: 'Amiri', w: 600 }),
    _bfly(1050, 1580, 130, 105, '#ff8906', '#e53170'),
  ]),
  TC('art-tpl-notebook', 'غلاف كراسة ذهبي فارغ', 'كراسات وكتب', 1240, 1550, _bgS('#fffaf2'), [
    _img('art-notebook', 'غلاف كراسة ذهبي', 0, 0, 1240, 1550),
  ]),
  TC('art-tpl-moon', 'ستوري هلال وفراشات', 'ستوري وريلز', 1080, 1920, _bgG('#1b0738', '#4a0e2e', 165), [
    _img('art-moon', 'خلفية هلال وفراشات', 0, 0, 1080, 1920),
    _tx('ليلة من نور', 90, 820, 900, 96, '#ffffff', { font: 'AL-Gemah-Alhoda', w: 700, shadow: { enabled: true, color: '#1b0738', x: 0, y: 4, blur: 18, opacity: .6 } }),
    _tx('اكتب عبارتك هنا', 90, 970, 900, 44, '#f5d76e', { font: 'Amiri', w: 600, shadow: { enabled: true, color: '#1b0738', x: 0, y: 3, blur: 14, opacity: .6 } }),
  ]),
);

/* ===== Round 16: مائيات ذهبية احترافية ===== */
const _goldFrame = (w, h, m = 46) => [
  _sh('frame', m, m, w - m * 2, h - m * 2, 'none', { stroke: { enabled: true, color: '#d4af37', width: 7 } }),
  _sh('frame', m + 22, m + 22, w - (m + 22) * 2, h - (m + 22) * 2, 'none', { stroke: { enabled: true, color: '#f5d76e', width: 2.5 } }),
  _sh('star4', m - 26, m - 26, 52, 52, _gr('#f5d76e', '#d4af37')),
  _sh('star4', w - m - 26, m - 26, 52, 52, _gr('#f5d76e', '#d4af37')),
  _sh('star4', m - 26, h - m - 26, 52, 52, _gr('#f5d76e', '#d4af37')),
  _sh('star4', w - m - 26, h - m - 26, 52, 52, _gr('#f5d76e', '#d4af37')),
];
TEMPLATES.push(
  TC('wc-tpl-notebook', 'كراسة مائية ذهبية', 'كراسات تعليمية', 1240, 1754, _bgS('#fffaf2'), [
    _img('wc-notebook', 'كراسة مائية ذهبية', 0, 0, 1240, 1754), ..._goldFrame(1240, 1754),
    _tx('كرّاستي', 220, 640, 800, 120, '#2b1055', { font: 'AL-Gemah-Alhoda', w: 700 }),
    _tx('المادة: ....................', 270, 820, 700, 52, '#7c3aed', { font: 'Amiri', w: 600 }),
    _tx('الاسم: ....................    الصف: ....................', 170, 920, 900, 46, '#5b21b6', { font: 'Amiri', w: 600 }),
  ]),
  TC('wc-tpl-kids', 'كراسة أطفال مائية', 'كراسات تعليمية', 1240, 1754, _bgS('#fffaf2'), [
    _img('wc-kids', 'كراسة أطفال مائية', 0, 0, 1240, 1754), ..._goldFrame(1240, 1754),
    _tx('كرّاستي التعليمية', 170, 600, 900, 104, '#2b1055', { font: 'AL-Gemah-Alhoda', w: 700 }),
    _tx('الاسم: ....................', 320, 790, 600, 54, '#e53170', { font: 'Amiri', w: 600 }),
    _tx('الصف: ....................    الشعبة: ....................', 220, 890, 800, 46, '#7c3aed', { font: 'Amiri', w: 600 }),
  ]),
  TC('wc-tpl-book', 'غلاف كتاب زمردي', 'كراسات وكتب', 1200, 1800, _bgS('#06231c'), [
    _img('wc-book', 'غلاف كتاب زمردي مائي', 0, 0, 1200, 1800), ..._goldFrame(1200, 1800),
    _tx('حين تطير الفراشات', 150, 700, 900, 108, '#f5d76e', { font: 'AL-Gemah-Alhoda', w: 700, shadow: { enabled: true, color: '#06231c', x: 0, y: 4, blur: 16, opacity: .65 } }),
    _tx('رواية', 400, 880, 400, 52, '#ffffff', { font: 'Amiri', w: 600 }),
    _tx('اسم الكاتبة', 350, 1520, 500, 48, '#f5d76e', { font: 'Amiri', w: 600 }),
  ]),
  TC('wc-tpl-diary', 'مذكرة ورد مائية', 'مذكرات ومخططات', 1240, 1754, _bgS('#fff5f7'), [
    _img('wc-diary', 'مذكرة ورد مائية', 0, 0, 1240, 1754), ..._goldFrame(1240, 1754),
    _tx('مذكّراتي', 320, 660, 600, 118, '#831843', { font: 'AL-Gemah-Alhoda', w: 700 }),
    _tx('يوميات وأحلام', 370, 830, 500, 52, '#be185d', { font: 'Amiri', w: 600 }),
    _tx('الاسم: ....................    السنة: ....................', 220, 950, 800, 46, '#9d174d', { font: 'Amiri', w: 600 }),
  ]),
  TC('wc-tpl-notebook2', 'كراسة مائية — عنوان حر', 'كراسات تعليمية', 1240, 1754, _bgS('#fffaf2'), [
    _img('wc-notebook', 'كراسة مائية ذهبية', 0, 0, 1240, 1240), ..._goldFrame(1240, 1754),
    _tx('اكتب عنوانك هنا', 170, 1330, 900, 96, '#2b1055', { font: 'AL-Gemah-Alhoda', w: 700 }),
    _tx('الاسم: ....................    الصف: ....................', 170, 1500, 900, 46, '#7c3aed', { font: 'Amiri', w: 600 }),
  ]),
  TC('wc-tpl-diary2', 'مخطط ورد مائي', 'مذكرات ومخططات', 1240, 1754, _bgS('#fff5f7'), [
    _img('wc-diary', 'مذكرة ورد مائية', 0, 0, 1240, 1240), ..._goldFrame(1240, 1754),
    _tx('مخطّطي اليومي', 270, 1330, 700, 96, '#831843', { font: 'AL-Gemah-Alhoda', w: 700 }),
    _tx('أهداف اليوم: ....................', 270, 1500, 700, 48, '#be185d', { font: 'Amiri', w: 600 }),
  ]),
);

/* ===== Round 27: delete primitive templates, professional set =====
   Kept: 16 blank, 6 watercolor gold, 4 generated-art, 4 coloring,
   7 kids worksheets. Everything else (plain shape+text) removed and
   replaced below with layered designs using the high-res sliced art. */
const _KEEP_TPL = /^(blank-|wc-tpl-|art-tpl-|color-|ws-|en-)/;
const _deletedTplCount = TEMPLATES.filter(t => !_KEEP_TPL.test(t.id)).length;
for (let i = TEMPLATES.length - 1; i >= 0; i--) if (!_KEEP_TPL.test(TEMPLATES[i].id)) TEMPLATES.splice(i, 1);
const _art = (id, x, y, w, o = {}) => {
  const a = (window.INAM_ELEMENT_ART || []).find(e => e.id === id) || {};
  return { type: 'image', name: a.name || id, src: a.src || '', x, y, width: w,
    height: Math.round(w * (a.h || 1) / (a.w || 1)), rotation: o.r || 0, opacity: o.op ?? 1,
    fit: 'contain', radius: 0, mask: 'none', cropScale: 1, cropX: 0, cropY: 0,
    stroke: { enabled: false, color: '#ffffff', width: 0 }, shadow: o.shadow || { ...NO_SHADOW },
    filters: { brightness: 100, contrast: 100, saturate: 100, blur: 0, sepia: 0, grayscale: 0 } };
};
const _fr = (w, h, m, col = '#d4af37') => [
  _sh('rrect', m, m, w - m * 2, h - m * 2, 'none', { rad: Math.round(Math.min(w, h) * .025), stroke: { enabled: true, color: col, width: Math.max(3, Math.round(Math.min(w, h) * .006)) } }),
  _sh('rrect', m * 1.65, m * 1.65, w - m * 3.3, h - m * 3.3, 'none', { rad: Math.round(Math.min(w, h) * .02), stroke: { enabled: true, color: 'rgba(212,175,55,.5)', width: 2 } }),
];
const _pillTx = (x, y, w, label, bg, fg, fs = 38) => [
  _sh('pill', x, y, w, Math.round(fs * 2.2), bg), _tx(label, x, y + Math.round(fs * .55), w, fs, fg, { w: 800 })];
const _nameBox = (x, y, w, lines, col = '#2b1055') => [
  _sh('rrect', x, y, w, 86 + lines.length * 78, 'rgba(255,255,255,.92)', { rad: 30, shadow: _soft }),
  ...lines.map((l, i) => _tx(l, x + 40, y + 42 + i * 78, w - 80, 42, col, { font: 'Amiri', w: 700 }))];
const _H = (t, x, y, w, fs, col) => _tx(t, x, y, w, fs, col, { font: 'AL-Gemah-Alhoda', w: 700, lh: 1.3, shadow: { enabled: true, color: 'rgba(27,7,56,.35)', x: 0, y: 4, blur: 16, opacity: .5 } });
const _B = (t, x, y, w, fs, col, o = {}) => _tx(t, x, y, w, fs, col, { font: 'Amiri', w: 600, lh: 1.6, ...o });

TEMPLATES.push(
/* ---------- كراسات تعليمية فخمة ---------- */
TC('pro-nb-math','كراسة رياضيات ذهبية','كراسات تعليمية',1240,1754,_bgG('#0b2a4a','#0e5a7a',155),[
  _art('gglitter-1',-120,-80,620,{op:.85}), _art('gschool-6',820,90,330), _art('flat-10',90,1180,300),
  ..._fr(1240,1754,44,'#f5d76e'),
  _tx('∑  π  √  ∞  ÷  ×  =',220,300,800,84,'#a8e6f0',{w:800,ls:8}),
  _H('كراسة\nالرياضيات',170,520,900,168,'#ffffff'),
  _B('أرقام ومعادلات بخطوات سهلة وممتعة',220,950,800,50,'#d8f4fa'),
  ..._nameBox(320,1120,600,['الاسم: ............................','الصف: ............................']),
  _B('Designer Inam',420,1580,400,36,'#a8e6f0')]),
TC('pro-nb-arabic','كراسة لغة عربية ملكية','كراسات تعليمية',1240,1754,_bgS('#fdf8ee'),[
  _art('roseframe-3',70,60,1100), _art('lux-14',880,1240,260), _art('gnature-1',90,120,240),
  _B('بسم الله الرحمن الرحيم',320,300,600,50,'#8a6d1f'),
  _H('كراسة\nاللغة العربية',220,520,800,158,'#3d2c07'),
  _B('قراءة • كتابة • إملاء • خط جميل',270,950,700,50,'#8a6d1f'),
  ..._nameBox(320,1100,600,['الاسم: ............................','الصف: ............................'],'#3d2c07'),
  _B('Designer Inam',420,1580,400,36,'#b09a5a')]),
TC('pro-nb-english','كراسة إنجليزية 3D','كراسات تعليمية',1240,1754,_bgG('#2b1055','#7c3aed',150),[
  _art('gglitter-6',760,-60,560,{op:.8}), _art('eng3d-1',110,150,250), _art('eng3d-2',430,120,250),
  _art('eng3d-3',750,150,250), _art('eng3d-27',320,1180,600),
  ..._fr(1240,1754,44,'#f5d76e'),
  _H('كراسة\nاللغة الإنجليزية',170,520,900,150,'#ffffff'),
  _tx('English is fun!',320,920,600,64,'#f5d76e',{w:900,ls:2}),
  ..._nameBox(320,1040,600,['Name: ............................','Class: ............................'])].slice(0,99)),
TC('pro-nb-science','كراسة علوم','كراسات تعليمية',1240,1754,_bgG('#06231c','#0f766e',155),[
  _art('gschool-15',830,110,320), _art('flat-2',90,180,300), _art('flat-1',820,1230,330),
  ..._fr(1240,1754,44,'#7ee8c7'),
  _H('كراسة\nالعلوم',220,540,800,168,'#ffffff'),
  _B('اكتشف • جرّب • تعلّم أسرار الطبيعة',220,960,800,50,'#c8f7e3'),
  ..._nameBox(320,1120,600,['الاسم: ............................','الصف: ............................'],'#06231c'),
  _B('Designer Inam',420,1580,400,36,'#7ee8c7')]),
TC('pro-nb-kids','كراسة أطفال فراشات وورد','كراسات تعليمية',1240,1754,_bgG('#ffe3ec','#fff3d6',150),[
  _art('bfly-1',80,90,320), _art('bfly-5',850,140,300), _art('roses-7',70,1250,340), _art('flat-8',860,1280,300),
  _H('كراستي\nالجميلة',220,500,800,170,'#7b2d5b'),
  _B('أتعلم وألعب وأبدع كل يوم',270,940,700,54,'#a04a7a'),
  ..._nameBox(320,1080,600,['اسمي: ............................','صفي: ............................'],'#7b2d5b'),
  _B('Designer Inam 🦋',420,1580,400,38,'#a04a7a')]),
TC('pro-nb-gold','كراسة ذهبية فاخرة','كراسات تعليمية',1240,1754,_bgG('#1b0738','#4a0e2e',160),[
  _art('gframe-3',90,70,1060), _art('gnature-2',470,190,300), _art('gglitter-2',-80,1250,520,{op:.85}),
  _H('كرّاستي',320,1010,600,150,'#f5d76e'),
  _B('المادة: ............................',320,1200,600,52,'#e9d5ff'),
  ..._nameBox(320,1310,600,['الاسم: ............................','الصف: ............................']),
  _B('Designer Inam',420,1580,400,36,'#cbb8ff')]),
/* ---------- أغلفة كتب ومذكرات ---------- */
TC('pro-book-novel','غلاف رواية فراشات','أغلفة كتب',1200,1800,_bgG('#12071f','#4a0e2e',165),[
  _img('art-moon','هلال وفراشات',0,0,1200,1800), _art('gnature-1',430,180,340), ..._fr(1200,1800,46,'#f5d76e'),
  _H('حين تطير\nالفراشات',150,760,900,140,'#ffffff'),
  _B('رواية',400,1140,400,56,'#f5d76e'),
  _B('اسم الكاتبة',350,1580,500,50,'#ffffff')]),
TC('pro-book-kids','غلاف كتاب أطفال','أغلفة كتب',1200,1800,_bgG('#fff7ed','#ffe3ec',150),[
  _img('art-kids','أطفال',60,90,1080,1080), _art('bfly-3',880,60,260), ..._fr(1200,1800,44,'#e53170'),
  _H('حكايات\nالأصدقاء الصغار',150,1220,900,118,'#7b2d5b'),
  _B('قصص تعليمية ممتعة قبل النوم',250,1520,700,48,'#a04a7a'),
  _B('Designer Inam',400,1660,400,38,'#a04a7a')]),
TC('pro-book-cook','غلاف كتاب طبخ','أغلفة كتب',1200,1800,_bgG('#2b1207','#7a2d0e',155),[
  _art('roses-2',760,90,360), _art('gglitter-4',-60,1300,520,{op:.8}), ..._fr(1200,1800,46,'#f5d76e'),
  _H('مطبخ\nالنكهات الذهبية',150,560,900,140,'#ffffff'),
  _B('وصفات شهية بخطوات مصورة سهلة',200,980,800,52,'#ffe3c2'),
  ..._pillTx(400,1180,400,'أكثر من ١٠٠ وصفة','#d4af37','#2b1207',40),
  _B('اسم الشيف',400,1580,400,50,'#f5d76e')]),
TC('pro-book-edu','غلاف كتاب تعليمي','أغلفة كتب',1200,1800,_bgG('#0b2a4a','#2563eb',150),[
  _art('gschool-8',380,140,440), _art('eng3d-29',820,1250,300), ..._fr(1200,1800,46,'#7dd3fc'),
  _H('أساسيات\nالتعلم الذكي',150,760,900,138,'#ffffff'),
  _B('منهج مبسط للطلاب والمعلمين',250,1120,700,52,'#dbeafe'),
  _B('الطبعة الجديدة 2026',350,1560,500,46,'#7dd3fc')]),
TC('pro-book-diary','غلاف مذكرات ورد','مذكرات ومخططات',1240,1754,_bgG('#fff5f7','#ffe3ec',150),[
  _art('roseframe-1',120,80,1000), _art('bfly-7',900,1280,260),
  _H('مذكّراتي',320,680,600,140,'#831843'),
  _B('يوميات وأحلام وذكريات جميلة',270,880,700,52,'#be185d'),
  ..._nameBox(320,1020,600,['الاسم: ............................','السنة: ............................'],'#831843')]),
TC('pro-diary','صفحة مذكرات يومية','مذكرات ومخططات',1240,1754,_bgS('#fffdf7'),[
  _art('roses-5',920,40,280), _art('gnature-11',60,1420,240), ..._fr(1240,1754,40,'#e5b8c8'),
  _H('يومياتي',420,120,400,96,'#831843'),
  _B('التاريخ: ....................    مزاجي اليوم: 😊 😐 😢',220,300,800,44,'#9d174d'),
  ...Array.from({length:9},(_,i)=>_sh('line',170,480+i*118,900,2,'none',{stroke:{enabled:true,color:'rgba(190,24,93,.3)',width:2}})),
  _B('أجمل لحظة اليوم: ............................',220,1580,800,44,'#9d174d')]),
TC('pro-planner-week','مخطط أسبوعي ذهبي','مذكرات ومخططات',1240,1754,_bgG('#1b0738','#3a2a6b',155),[
  _art('gnature-1',980,40,200), ..._fr(1240,1754,40,'#f5d76e'),
  _H('مخططي الأسبوعي',170,90,900,96,'#ffffff'),
  ...['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'].flatMap((d,i)=>{
    const y=300+i*188;
    return [_sh('rrect',110,y,1020,158,'rgba(255,255,255,.94)',{rad:28}),
      _sh('rrect',900,y,230,158,_gr('#d4af37','#e53170'),{rad:28}),
      _tx(d,900,y+52,230,46,'#ffffff',{w:900}),
      _B('☐  ..............................',160,y+28,680,40,'#8b7bb8',{align:'right'}),
      _B('☐  ..............................',160,y+88,680,40,'#8b7bb8',{align:'right'})];}),
  _B('هدف الأسبوع: ................................................',220,1650,800,44,'#f5d76e')]),
TC('pro-planner-month','مخطط شهري','مذكرات ومخططات',1754,1240,_bgS('#fffaf2'),[
  _art('roses-9',1480,30,240), ..._fr(1754,1240,38),
  _H('مخططي الشهري',577,70,600,84,'#2b1055'),
  _B('شهر: ............................    أهم هدف: ............................',427,200,900,44,'#7c3aed'),
  ...Array.from({length:35},(_,i)=>{
    const cx=140+(i%7)*218, cy=330+Math.floor(i/7)*162;
    return [_sh('rrect',cx,cy,196,142,'#ffffff',{rad:20,stroke:{enabled:true,color:'rgba(212,175,55,.55)',width:2}}),
      _tx(String(i+1),cx+120,cy+12,60,34,'#d4af37',{w:900})];}).flat()]),
TC('pro-todo','قائمة مهام','مذكرات ومخططات',1240,1754,_bgG('#f4f1fc','#ffe3ec',150),[
  _art('anim-1',960,70,220), ..._fr(1240,1754,40,'#b79ced'),
  _H('مهام اليوم',370,110,500,104,'#2b1055'),
  _B('خطوة صغيرة كل يوم تصنع فرقاً كبيراً',270,270,700,46,'#7c3aed'),
  ...Array.from({length:8},(_,i)=>{
    const y=430+i*140;
    return [_sh('rrect',150,y,940,112,'#ffffff',{rad:28,shadow:_soft}),
      _sh('rrect',960,y+28,56,56,'none',{rad:16,stroke:{enabled:true,color:'#d4af37',width:4}}),
      _B('..............................',220,y+34,680,44,'#b9b0d8',{align:'right'})];}).flat(),
  _B('أنجزت اليوم:  ☐ الكل  ☐ الأغلب  ☐ سأكمل غداً',270,1600,700,44,'#2b1055')]),
TC('pro-habits','متتبع عادات','مذكرات ومخططات',1240,1754,_bgS('#ffffff'),[
  _art('flat-11',880,50,300), ..._fr(1240,1754,40,'#7ee8c7'),
  _H('متتبع عاداتي',320,110,600,100,'#06231c'),
  _B('شهر: ............................',420,260,400,46,'#0f766e'),
  ...['قراءة','رياضة','ماء','مذاكرة','نوم مبكر','امتنان'].flatMap((h,r)=>{
    const y=420+r*190;
    return [_tx(h,920,y+34,220,46,'#06231c',{font:'Amiri',w:700}),
      ...Array.from({length:14},(_,i)=>_sh('ellipse',150+i*54,y+30,42,42,'none',{stroke:{enabled:true,color:'rgba(15,118,110,.5)',width:3}}))];}),
  _B('كل يوم تلتزم فيه لوّن دائرة 🌟',320,1620,600,46,'#0f766e')]),
/* ---------- منشورات وستوري ---------- */
TC('pro-ig-quote','منشور اقتباس ذهبي','سوشيال ميديا',1080,1350,_bgG('#0f0e17','#2b1055',150),[
  _art('gglitter-1',-100,-60,560,{op:.9}), _art('gnature-2',400,120,280), ..._fr(1080,1350,40,'#f5d76e'),
  _H('الإبداع يبدأ\nبخطوة صغيرة\nكل يوم',140,560,800,104,'#ffffff'),
  _B('@2ask4  •  Designer Inam',240,1080,600,38,'#cbb8ff')]),
TC('pro-ig-product','منشور إطلاق منتج','سوشيال ميديا',1080,1350,_bgG('#fff7ed','#ffe3ec',145),[
  _art('3d-8',560,300,420), _art('gglitter-8',-60,900,480,{op:.85}), ..._fr(1080,1350,40,'#e53170'),
  ..._pillTx(90,110,300,'جديد كلياً ✨','#0f0e17','#ffd43b',40),
  _H('منتجنا\nالأحدث',80,330,560,116,'#0f0e17'),
  _B('جودة تليق بذوقك وتفاصيل\nمدروسة بعناية',80,660,520,44,'#6b5a4a',{align:'right'}),
  ..._pillTx(90,980,360,'اطلبه الآن',_gr('#ff8906','#e53170'),'#ffffff',42),
  _B('توصيل سريع • دفع عند الاستلام',90,1140,560,34,'#9a8a7a',{align:'right'})]),
TC('pro-ig-tips','منشور نصائح','سوشيال ميديا',1080,1350,_bgS('#f4f1fc'),[
  _sh('rrect',0,0,1080,320,_gr('#1b0738','#7c3aed')), _art('gnature-1',850,40,200),
  _H('٣ نصائح ذهبية',90,70,720,88,'#ffffff'),
  _B('لتصميم يلفت الانتباه من أول نظرة',90,195,720,40,'#cbb8ff',{align:'right'}),
  ...[['اختر ألواناً متناغمة','لونان أو ثلاثة تكفي لهوية قوية'],['اترك مساحة للتنفس','الفراغ الذكي يبرز أهم العناصر'],['العنوان هو البطل','خط عريض واضح يُقرأ بثانية']].flatMap((t,i)=>{
    const y=400+i*290;
    return [_sh('rrect',90,y,900,240,'#ffffff',{rad:34,shadow:_soft}),
      _art('eng3d-'+(i+1),850,y+35,120),
      _tx(t[0],150,y+50,660,48,'#16181f',{font:'AL-Gemah-Alhoda',w:700,align:'right'}),
      _B(t[1],150,y+135,660,38,'#7c8395',{align:'right'})];}),
  _B('احفظ المنشور وشاركه 💾',290,1280,500,36,'#6d5ef0')]),
TC('pro-ig-sale','منشور تخفيضات','سوشيال ميديا',1080,1350,_bgG('#e53170','#ff8906',155),[
  _art('gglitter-16',600,-40,560,{op:.9}), _art('3d-8',90,880,340), ..._fr(1080,1350,40,'#ffffff'),
  _H('تخفيضات كبرى',140,180,800,116,'#ffffff'),
  _tx('70%',190,360,700,300,'#ffffff',{w:900,shadow:_soft}),
  _B('على جميع التصاميم والكراسات',190,740,700,56,'#fff3e0'),
  ..._pillTx(340,900,400,'اليوم فقط!','#0f0e17','#ffd43b',44),
  _B('راسلنا خاص للطلب 💌',290,1120,500,42,'#ffffff')]),
TC('pro-ig-edu','منشور تعليمي إنجليزي','سوشيال ميديا',1080,1350,_bgG('#0b2a4a','#2563eb',150),[
  _art('eng3d-27',240,90,600), _art('bfly-2',840,1010,220), ..._fr(1080,1350,40,'#7dd3fc'),
  _H('تعلّم الإنجليزية\nبمتعة',140,640,800,108,'#ffffff'),
  _tx('Learn • Play • Grow',240,950,600,52,'#f5d76e',{w:900}),
  ..._pillTx(340,1090,400,'ابدأ الآن',_gr('#ff8906','#e53170'),'#ffffff',42)]),
TC('pro-story-sale','ستوري تخفيضات ذهبي','ستوري وريلز',1080,1920,_bgG('#1b0738','#e53170',165),[
  _art('gglitter-1',520,-60,640,{op:.9}), _art('3d-8',340,1180,400), ..._fr(1080,1920,42,'#f5d76e'),
  _H('تخفيضات',140,300,800,140,'#ffffff'),
  _tx('70%',190,500,700,300,'#f5d76e',{w:900,shadow:_soft}),
  _B('على جميع التصاميم',240,880,600,60,'#ffffff'),
  ..._pillTx(290,1640,500,'اسحب للأعلى للطلب ↑','#ffffff','#e53170',42)]),
TC('pro-story-quote','ستوري اقتباس ورد','ستوري وريلز',1080,1920,_bgG('#fff5f7','#ffe3ec',155),[
  _art('roseframe-2',90,120,900), _art('bfly-4',760,1500,260),
  _H('ازهر حيث\nزُرعت',190,720,700,130,'#831843'),
  _B('كل يوم فرصة جديدة للنمو والجمال',190,1080,700,50,'#be185d'),
  _B('@2ask4',390,1720,300,42,'#9d174d')]),
TC('pro-story-ramadan','ستوري رمضان','ستوري وريلز',1080,1920,_bgG('#06231c','#0f4a3a',160),[
  _art('gislamic-1',340,140,400), _art('gislamic-2',90,1250,300), _art('gislamic-8',700,1250,300),
  ..._fr(1080,1920,42,'#f5d76e'),
  _H('رمضان كريم',190,760,700,140,'#f5d76e'),
  _B('تقبل الله طاعتكم وصيامكم\nوجعل أيامكم نوراً وبركة',190,980,700,54,'#e6fff5'),
  _B('Designer Inam',340,1700,400,40,'#7ee8c7')]),
TC('pro-story-grad','ستوري تخرج','ستوري وريلز',1080,1920,_bgG('#0f0e17','#3a2a6b',160),[
  _art('gschool-5',340,170,400), _art('gglitter-16',-60,1350,560,{op:.9}), ..._fr(1080,1920,42,'#f5d76e'),
  _H('مبروك\nالتخرج! 🎓',190,760,700,140,'#ffffff'),
  _B('بداية فصل جديد من النجاح والتألق',190,1120,700,54,'#e9d5ff'),
  ..._pillTx(340,1320,400,'دفعة 2026','#d4af37','#1b0738',44)]),
/* ---------- عروض وشهادات ودعوات ---------- */
TC('pro-slide-title','شريحة عنوان عرض','عروض تقديمية',1920,1080,_bgG('#1b0738','#4a0e2e',150),[
  _art('gnature-2',1520,90,300), _art('gglitter-2',-80,620,560,{op:.85}), ..._fr(1920,1080,40,'#f5d76e'),
  _H('عنوان العرض التقديمي',260,330,1400,128,'#ffffff'),
  _B('عنوان فرعي يلخص الفكرة الرئيسية باختصار',460,560,1000,54,'#e9d5ff'),
  _B('اسم المقدمة  •  Designer Inam',610,860,700,42,'#f5d76e')]),
TC('pro-slide-content','شريحة محتوى','عروض تقديمية',1920,1080,_bgS('#fffaf2'),[
  _sh('rrect',0,0,1920,210,_gr('#1b0738','#7c3aed')), _art('bfly-1',1680,30,180),
  _H('عنوان النقطة الرئيسية',160,55,1200,84,'#ffffff'),
  ...['النقطة الأولى مع شرح مختصر وواضح','النقطة الثانية مدعومة بمثال عملي','النقطة الثالثة وخلاصة قابلة للتطبيق'].flatMap((t,i)=>{
    const y=320+i*220;
    return [_sh('rrect',220,y,1480,170,'#ffffff',{rad:34,shadow:_soft}),
      _art('eng3d-'+(i+1),1560,y+25,120),
      _B(t,300,y+52,1180,52,'#2b1055',{align:'right'})];})]),
TC('pro-slide-chart','شريحة أرقام وإنجازات','عروض تقديمية',1920,1080,_bgG('#0b2a4a','#0e5a7a',150),[
  ..._fr(1920,1080,40,'#7dd3fc'),
  _H('إنجازاتنا بالأرقام',560,90,800,92,'#ffffff'),
  ...[['+500','تصميم منجز'],['98%','رضا العملاء'],['24','خطاً احترافياً'],['224','عنصر جرافيك']].flatMap((t,i)=>{
    const x=170+i*430;
    return [_sh('rrect',x,340,380,420,'rgba(255,255,255,.95)',{rad:40,shadow:_soft}),
      _tx(t[0],x+20,430,340,104,'#e53170',{w:900}),
      _B(t[1],x+20,580,340,48,'#0b2a4a')];}),
  _B('أرقام تتحدث عن جودة العمل والثقة',560,880,800,48,'#dbeafe')]),
TC('pro-cert','شهادة تقدير ذهبية','شهادات ودعوات',1754,1240,_bgS('#fffdf5'),[
  _art('gframe-3',60,50,1634), _art('lux-2',757,90,240), _art('gschool-16',1400,860,240),
  _H('شهادة تقدير',577,330,600,110,'#3d2c07'),
  _B('تتقدم إدارة ............................ بخالص الشكر والتقدير إلى',377,500,1000,46,'#8a6d1f'),
  _tx('الاسم الكريم',577,590,600,88,'#0f0e17',{font:'DG Jory',w:700}),
  _B('تقديراً لجهودها المتميزة وإبداعها الراقي، مع أطيب التمنيات بدوام التوفيق والنجاح',327,740,1100,46,'#6b5a2a'),
  _B('التوقيع: ....................',1250,1020,420,42,'#3d2c07'),
  _B('التاريخ: ....................',120,1020,420,42,'#3d2c07')]),
TC('pro-invite-wedding','دعوة زفاف ورد','شهادات ودعوات',1080,1350,_bgG('#fffaf2','#ffe3ec',150),[
  _art('roseframe-4',90,70,900), _art('bfly-6',820,1080,200),
  _B('بكل الحب والفرح ندعوكم لحضور حفل زفاف',190,430,700,46,'#9d6b4f'),
  _tx('العروس  ♥  العريس',140,540,800,92,'#831843',{font:'DG Jory',w:700}),
  _B('يوم ............................  الساعة ............................\nقاعة ............................',190,720,700,48,'#6b4a2f'),
  _B('حضوركم يسعدنا ويزيد فرحتنا',290,950,500,44,'#be185d')]),
TC('pro-invite-birthday','دعوة عيد ميلاد','شهادات ودعوات',1080,1350,_bgG('#7c3aed','#e53170',150),[
  _art('anim-4',340,110,400), _art('gglitter-16',-40,950,480,{op:.9}), ..._fr(1080,1350,40,'#ffffff'),
  _H('عيد ميلاد سعيد!',140,620,800,112,'#ffffff'),
  _B('ندعوكم للاحتفال معنا بيوم مميز\nيوم ............................  الساعة ............................',190,800,700,50,'#ffe3ec'),
  ..._pillTx(340,1080,400,'بانتظاركم 🎂','#ffffff','#e53170',42)]),
TC('pro-invite-grad','دعوة حفل تخرج','شهادات ودعوات',1080,1350,_bgG('#0f0e17','#3a2a6b',155),[
  _art('gschool-5',390,90,300), _art('gschool-16',90,980,260), ..._fr(1080,1350,40,'#f5d76e'),
  _H('حفل تخرج',240,520,600,124,'#f5d76e'),
  _B('يسعدنا دعوتكم لمشاركتنا فرحة التخرج\nيوم ............................  قاعة ............................',190,720,700,50,'#e9d5ff'),
  ..._pillTx(340,1020,400,'دفعة 2026','#d4af37','#1b0738',42)]),
TC('pro-thanks','بطاقة شكر ورد','شهادات ودعوات',1080,1080,_bgG('#fff5f7','#fffaf2',145),[
  _art('roses-7',90,60,340), _art('roses-3',660,640,340), ..._fr(1080,1080,38,'#e5b8c8'),
  _H('شكراً من القلب',240,400,600,104,'#831843'),
  _B('لطفكم وذوقكم ترك أثراً جميلاً\nلا يُنسى',240,570,600,50,'#be185d'),
  _B('Designer Inam',340,880,400,38,'#9d174d')]),
/* ---------- فواصل وحروف وتلوين ---------- */
TC('pro-bookmark1','فاصل كتاب ذهبي','فواصل كتب',600,1800,_bgG('#1b0738','#4a0e2e',165),[
  _art('gnature-1',130,120,340), _art('gglitter-2',-40,1400,420,{op:.85}), ..._fr(600,1800,34,'#f5d76e'),
  _H('اقرأ\nوتألق',100,700,400,104,'#ffffff'),
  _B('كل صفحة\nرحلة جديدة',100,1050,400,50,'#e9d5ff'),
  _B('Designer Inam',100,1620,400,36,'#f5d76e')]),
TC('pro-bookmark2','فاصل كتاب ورد','فواصل كتب',600,1800,_bgG('#fff5f7','#ffe3ec',160),[
  _art('roses-1',110,90,380), _art('bfly-5',150,1380,300), ..._fr(600,1800,34,'#e5b8c8'),
  _H('بين\nالسطور',100,760,400,104,'#831843'),
  _B('حكاية تنتظرك',100,1120,400,50,'#be185d')]),
TC('pro-en-letters','لوحة حروف إنجليزية 3D','أطفال وحروف',1240,1754,_bgG('#f4f1fc','#ffe3ec',150),[
  ..._fr(1240,1754,40,'#b79ced'),
  _H('حروفي الإنجليزية',320,80,600,96,'#2b1055'),
  _tx('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').join(' '),120,230,1000,44,'#7c3aed',{w:900,ls:2}),
  ...Array.from({length:26},(_,i)=>{
    const cx=110+(i%5)*215, cy=380+Math.floor(i/5)*235;
    return _art('eng3d-'+(i+1),cx,cy,190);}),
  _B('لوّن وتتبع كل حرف وقل اسمه بصوت عالٍ',270,1620,700,46,'#7c3aed')]),
TC('pro-en-words','كلمات إنجليزية مصورة','أطفال وحروف',1240,1754,_bgS('#fffaf2'),[
  _art('eng3d-27',320,70,600), ..._fr(1240,1754,40),
  _H('كلماتي الأولى',370,560,500,96,'#2b1055'),
  ...[['Apple','تفاحة','eng3d-1'],['Book','كتاب','eng3d-2'],['Cat','قطة','eng3d-3'],['Dog','كلب','eng3d-4'],['Egg','بيضة','eng3d-5'],['Fish','سمكة','eng3d-6']].flatMap((t,i)=>{
    const x=130+(i%2)*520, y=760+Math.floor(i/2)*300;
    return [_sh('rrect',x,y,460,250,'#ffffff',{rad:36,shadow:_soft}),
      _art(t[2],x+300,y+35,130),
      _tx(t[0],x+30,y+45,250,64,'#e53170',{w:900}),
      _B(t[1],x+30,y+140,250,52,'#2b1055')];})]),
TC('pro-color-bfly','صفحة تلوين ورد وقلب','رسوم تلوين',1240,1754,_bgS('#ffffff'),[
  _sh('frame',60,60,1120,1634,'none',{stroke:{enabled:true,color:'#111111',width:5}}),
  _tx('لوّن الورد والقلب بألوانك الجميلة',220,120,800,56,'#111111',{font:'Amiri',w:700}),
  _sh('heart',270,420,700,640,'#ffffff',{stroke:{enabled:true,color:'#111111',width:7}}),
  _sh('flower',120,1150,320,320,'#ffffff',{stroke:{enabled:true,color:'#111111',width:6}}),
  _sh('flower',800,1150,320,320,'#ffffff',{stroke:{enabled:true,color:'#111111',width:6}}),
  _sh('sun',880,300,220,220,'#ffffff',{stroke:{enabled:true,color:'#111111',width:6}}),
  _B('الاسم: ............................',370,1580,500,48,'#111111')]),
TC('pro-color-rose','صفحة تلوين إطار ورد','رسوم تلوين',1240,1754,_bgS('#ffffff'),[
  _sh('frame',60,60,1120,1634,'none',{stroke:{enabled:true,color:'#111111',width:5}}),
  _tx('لوّن إطار الورد ثم اكتب اسمك بالوسط',220,120,800,56,'#111111',{font:'Amiri',w:700}),
  ...[[110,300],[850,300],[110,1250],[850,1250]].map(p=>_sh('flower',p[0],p[1],280,280,'#ffffff',{stroke:{enabled:true,color:'#111111',width:6}})),
  _sh('heart',420,650,400,360,'#ffffff',{stroke:{enabled:true,color:'#111111',width:7}}),
  _sh('flower',470,1080,300,300,'#ffffff',{stroke:{enabled:true,color:'#111111',width:6}}),
  _B('اسمي: ............................',370,1580,500,48,'#111111')]),
/* ---------- شعار وسوشيال وبريد وموقع ---------- */
TC('pro-logo','شعار فراشة ذهبي','أعمال',1000,1000,_bgG('#1b0738','#4a0e2e',150),[
  _art('gnature-2',300,110,400), _art('gglitter-6',620,620,420,{op:.8}),
  _tx('Inam Designer',150,590,700,92,'#f5d76e',{w:900,ls:2}),
  _B('تصميم تطبيقات • مواقع • كراسات • فيديوهات',150,730,700,40,'#e9d5ff')]),
TC('pro-social-banner','بانر سوشيال ميديا','سوشيال ميديا',1640,924,_bgG('#1b0738','#7c3aed',140),[
  _art('gnature-1',1250,120,300), _art('gglitter-2',-60,520,520,{op:.85}), ..._fr(1640,924,36,'#f5d76e'),
  _H('Designer Inam',320,240,1000,116,'#ffffff'),
  _B('تصميم تطبيقات ومواقع وكراسات وفيديوهات احترافية',270,430,1100,54,'#e9d5ff'),
  ..._pillTx(620,600,400,'@2ask4','#d4af37','#1b0738',44)]),
TC('pro-email','ترويسة بريد إلكتروني','أعمال',1200,800,_bgS('#ffffff'),[
  _sh('rrect',0,0,1200,300,_gr('#1b0738','#7c3aed')), _art('gnature-1',960,40,200),
  _H('أهلاً بكم في Designer Inam',100,70,850,72,'#ffffff'),
  _B('شكراً لتواصلكم، يسعدنا خدمة مشاريعكم القادمة',100,180,850,42,'#e9d5ff',{align:'right'}),
  _B('اكتب رسالتك هنا............................\n............................\n............................',100,380,1000,46,'#4a5062',{align:'right',lh:1.9}),
  ..._pillTx(400,660,400,'زوروا موقعنا',_gr('#ff8906','#e53170'),'#ffffff',40)]),
TC('pro-website','واجهة موقع إلكتروني','أعمال',1920,1080,_bgG('#0f0e17','#2b1055',150),[
  _art('gnature-2',1500,90,300), _art('gglitter-2',-60,600,560,{op:.85}), ..._fr(1920,1080,38,'#f5d76e'),
  _tx('الرئيسية   خدماتنا   أعمالنا   تواصل',1120,70,700,40,'#e9d5ff',{w:700}),
  _H('نصمم حضورك الرقمي\nبذوق يليق بك',260,300,1400,124,'#ffffff'),
  _B('تطبيقات ومواقع وكراسات وفيديوهات بهوية بصرية فاخرة',460,640,1000,54,'#cbb8ff'),
  ..._pillTx(760,800,400,'ابدأ مشروعك',_gr('#ff8906','#e53170'),'#ffffff',44)]),
TC('pro-yt-thumb','صورة مصغرة يوتيوب احترافية','يوتيوب',1280,720,_bgG('#0f0e17','#4a0e2e',145),[
  _art('gnature-1',960,180,280), _art('gglitter-16',-40,420,420,{op:.9}),
  ..._pillTx(60,50,300,'درس جديد','#e53170','#ffffff',38),
  _H('صمّم مثل\nالمحترفين!',60,180,780,118,'#ffffff'),
  _B('من الصفر حتى الاحتراف بالهاتف',60,500,720,50,'#f5d76e',{align:'right'}),
  _B('Inam Designer',60,610,420,40,'#ffffff',{align:'right'})]),
TC('pro-whiteboard','سبورة بيضاء ذهبية','عروض تقديمية',1920,1080,_bgS('#ffffff'),[
  _art('bfly-1',1660,40,200),
  _H('سبورتنا اليوم',660,60,600,84,'#2b1055'),
  ...Array.from({length:6},(_,i)=>_sh('line',180,280+i*125,1560,2,'none',{stroke:{enabled:true,color:'rgba(124,58,237,.22)',width:2}})),
  _B('اكتب وارسم هنا ✏️',760,950,400,46,'#7c3aed')]),
TC('pro-sheet','جدول بيانات منظم','أعمال',1754,1240,_bgS('#fffaf2'),[
  ..._fr(1754,1240,38),
  _H('جدول بياناتي',627,60,500,84,'#2b1055'),
  { type:'table', name:'جدول', x:180, y:240, width:1394, height:820, rotation:0, opacity:1,
    rows:[['الاسم','المادة','الدرجة','الملاحظات'],['','','',''],['','','',''],['','','',''],['','','',''],['','','','']],
    headerColor:'#7c3aed', cellColor:'#ffffff', textColor:'#16181f', headerTextColor:'#ffffff',
    fontSize:44, fontFamily:'Amiri', shadow:{...NO_SHADOW} },
  _B('اضغط مرتين على أي خلية لتعديلها',577,1100,600,42,'#7c3aed')]),
);

/* ===== Round 27b: hijabi/Ramadan/Eid + CV + wedding/graduation ===== */
const _sec = (t, x, y, w, col = '#7c3aed') => [
  _H(t, x, y, w, 52, col),
  _sh('rrect', x + w - 150, y + 78, 150, 7, _gr('#d4af37', '#e53170'), { rad: 4 })];
const _skill = (label, x, y, w, pct, col = '#7c3aed') => [
  _B(label, x, y, w, 40, '#2b1055', { align: 'right' }),
  _sh('rrect', x, y + 72, w, 16, 'rgba(124,58,237,.16)', { rad: 8 }),
  _sh('rrect', x + w - Math.round(w * pct), y + 72, Math.round(w * pct), 16, _gr('#d4af37', col), { rad: 8 })];
const _photo = (id, x, y, w) => ({ ..._art(id, x, y, w), placeholder: true, frameKind: 'circle-frame', mask: 'ellipse', name: 'صورتك — انقري مرتين لاستبدالها' });
const _cvBody = (x, w, col, dark = '#2b1055') => [
  ..._sec('نبذة عني', x, 470, w, col),
  _B('اكتبي هنا نبذة قصيرة عن خبرتك وشغفك وأهم ما يميزك في عملك.', x, 565, w, 42, dark, { align: 'right' }),
  ..._sec('الخبرة العملية', x, 740, w, col),
  _B('المسمى الوظيفي — جهة العمل\n2022 – حتى الآن\n• أهم إنجاز أو مهمة قمتِ بها\n• إنجاز آخر يستحق الذكر', x, 835, w, 42, dark, { align: 'right' }),
  ..._sec('التعليم', x, 1180, w, col),
  _B('الشهادة — الجامعة أو المدرسة\nسنة التخرج', x, 1275, w, 42, dark, { align: 'right' }),
  ..._sec('المهارات', x, 1440, w, col),
  ..._skill('مهارة أولى', x, 1535, w, .92, col),
  ..._skill('مهارة ثانية', x, 1645, w, .8, col)];
TEMPLATES.push(
TC('pro-diary-hijabi','غلاف مذكرات بنت محجبة','مذكرات ومخططات',1240,1754,_bgG('#f5e6ff','#ffe3ec',160),[
  _art('hijabi-2',300,430,640), _art('roses-5',60,90,250), _art('bfly-3',930,120,220), _art('gglitter-7',-60,1400,520,{op:.8}),
  ..._fr(1240,1754,44,'#c9a227'),
  _H('مذكراتي',320,140,600,150,'#5b21b6'),
  _B('أيامي الجميلة وأحلامي الصغيرة',270,330,700,50,'#9333ea'),
  ..._nameBox(320,1330,600,['الاسم: ............................','العام: ............................'])]),
TC('pro-ramadan','تهنئة رمضان فاخرة','ستوري وريلز',1080,1920,_bgG('#1b0738','#4c1d95',165),[
  _art('ramadan-1',190,120,700), _art('ramadan-10',90,760,900), _art('ramadan-2',760,1250,260), _art('gglitter-3',-80,300,560,{op:.85}),
  ..._fr(1080,1920,40,'#f5d76e'),
  _H('رمضان كريم',90,980,900,140,'#f5d76e'),
  _B('تقبل الله صيامكم وقيامكم\nوكل عام وأنتم بخير',190,1180,700,54,'#ffffff'),
  ..._pillTx(340,1560,400,'مبارك عليكم الشهر',_gr('#d4af37','#b45309'),'#1b0738',40)]),
TC('pro-eid','تهنئة عيد سعيد','ستوري وريلز',1080,1920,_bgG('#fdf2f8','#ede9fe',160),[
  _art('eid-4',240,90,600), _art('eid-2',90,620,340), _art('eid-1',650,640,340), _art('roses-2',60,1500,280), _art('bfly-6',760,1520,240),
  ..._fr(1080,1920,40,'#c9a227'),
  _H('عيد سعيد',90,1030,900,150,'#9d174d'),
  _B('كل عام وأنتم بخير\nأعاده الله عليكم بالفرح والسرور',190,1240,700,56,'#5b21b6'),
  ..._nameBox(290,1450,500,['من: ............................'])]),
/* ---------- سيرة ذاتية CV ---------- */
TC('cv-modern','سيرة ذاتية عصرية بنفسجية ذهبية','📄 سيرة ذاتية',1240,1754,_bgS('#ffffff'),[
  _sh('rect',0,0,1240,400,_gr('#2b1055','#7c3aed')),
  _art('gglitter-5',880,-60,460,{op:.8}), _photo('hijabi-3',90,70,260),
  _H('الاسم الكامل',420,80,720,96,'#ffffff'),
  _B('المسمى الوظيفي',420,215,720,54,'#f5d76e'),
  _B('📞 07XX XXX XXXX   ✉️ email@example.com   📍 المدينة',420,300,760,40,'#e9d5ff'),
  ..._cvBody(120,1000,'#7c3aed')]),
TC('cv-minimal','سيرة ذاتية بسيطة بيضاء','📄 سيرة ذاتية',1240,1754,_bgS('#ffffff'),[
  _sh('rrect',120,90,1000,6,'#d4af37',{rad:3}),
  _H('الاسم الكامل',220,140,800,100,'#16181f'),
  _B('المسمى الوظيفي',320,280,600,54,'#b45309'),
  _B('📞 07XX XXX XXXX  •  ✉️ email@example.com  •  📍 المدينة',170,370,900,40,'#44403c'),
  ..._cvBody(120,1000,'#16181f','#292524')]),
TC('cv-teacher','سيرة ذاتية معلمة','📄 سيرة ذاتية',1240,1754,_bgG('#fff7ed','#fdf2f8',160),[
  _art('gschool-3',920,60,260), _art('hijabi-6',70,60,250),
  _H('الاسم الكامل',320,90,700,92,'#9d174d'),
  _B('معلمة — المادة والمرحلة',320,225,700,54,'#7c3aed'),
  _B('📞 07XX XXX XXXX   ✉️ email@example.com   📍 المدرسة / المدينة',220,320,880,40,'#5b21b6'),
  ..._cvBody(120,1000,'#9d174d')]),
TC('cv-designer','سيرة ذاتية مصممة مع صورة','📄 سيرة ذاتية',1240,1754,_bgG('#0f0e17','#2b1055',155),[
  _art('gnature-1',900,80,280), _art('gglitter-9',-80,1250,520,{op:.75}),
  _photo('hijabi-10',90,80,300),
  _H('الاسم الكامل',450,110,700,96,'#ffffff'),
  _B('مصممة جرافيك',450,250,700,56,'#f5d76e'),
  _B('📞 07XX XXX XXXX   ✉️ email@example.com   📷 @username',450,340,740,38,'#e9d5ff'),
  ..._cvBody(120,1000,'#f5d76e','#f5f3ff')]),
TC('cv-sidebar','سيرة ذاتية بعمود جانبي','📄 سيرة ذاتية',1240,1754,_bgS('#ffffff'),[
  _sh('rect',820,0,420,1754,_gr('#2b1055','#7c3aed')),
  _photo('hijabi-1',900,70,260),
  _B('التواصل',860,400,340,48,'#f5d76e'),
  _B('📞 07XX XXX XXXX\n✉️ email@example.com\n📍 المدينة',850,480,360,38,'#ffffff'),
  _B('المهارات',860,760,340,48,'#f5d76e'),
  ..._skill('مهارة أولى',860,850,340,.92,'#e53170'),
  ..._skill('مهارة ثانية',860,970,340,.8,'#e53170'),
  ..._skill('مهارة ثالثة',860,1090,340,.7,'#e53170'),
  _B('اللغات',860,1260,340,48,'#f5d76e'),
  _B('العربية — لغة أم\nالإنجليزية — جيدة',850,1340,360,40,'#ffffff'),
  _H('الاسم الكامل',90,90,680,88,'#2b1055'),
  _B('المسمى الوظيفي',90,215,680,52,'#b45309'),
  ..._sec('نبذة عني',90,330,680), _B('اكتبي هنا نبذة قصيرة عن خبرتك وشغفك.',90,425,680,42,'#2b1055',{align:'right'}),
  ..._sec('الخبرة العملية',90,580,680), _B('المسمى الوظيفي — جهة العمل\n2022 – حتى الآن\n• أهم إنجاز قمتِ به\n• إنجاز آخر يستحق الذكر',90,675,680,42,'#2b1055',{align:'right'}),
  ..._sec('التعليم',90,1030,680), _B('الشهادة — الجامعة أو المدرسة\nسنة التخرج',90,1125,680,42,'#2b1055',{align:'right'}),
  ..._sec('دورات وشهادات',90,1300,680), _B('• دورة تدريبية — الجهة\n• شهادة — السنة',90,1395,680,42,'#2b1055',{align:'right'})]),
TC('cv-rose','سيرة ذاتية أنثوية وردية ذهبية','📄 سيرة ذاتية',1240,1754,_bgG('#fdf2f8','#fff7ed',160),[
  _art('roses-1',40,40,300), _art('roses-8',900,40,300), _art('bfly-2',40,1500,200),
  _photo('hijabi-4',470,90,300),
  _H('الاسم الكامل',270,470,700,92,'#9d174d'),
  _B('المسمى الوظيفي',370,600,500,54,'#b45309'),
  _B('📞 07XX XXX XXXX  •  ✉️ email@example.com',220,690,800,40,'#831843'),
  ..._sec('نبذة عني',120,800,1000,'#9d174d'),
  _B('اكتبي هنا نبذة قصيرة عن خبرتك وشغفك وأهم ما يميزك.',120,895,1000,42,'#500724',{align:'right'}),
  ..._sec('الخبرة والتعليم',120,1030,1000,'#9d174d'),
  _B('المسمى الوظيفي — جهة العمل (2022 – الآن)\nالشهادة — الجامعة أو المدرسة',120,1125,1000,42,'#500724',{align:'right'}),
  ..._sec('المهارات',120,1300,1000,'#9d174d'),
  ..._skill('مهارة أولى',120,1395,1000,.92,'#e53170'),
  ..._skill('مهارة ثانية',120,1505,1000,.8,'#e53170')]),
/* ---------- دعوات زفاف ---------- */
TC('wed-gold-arch','دعوة زفاف قوس ذهبي ورد','💍 دعوات زفاف',1080,1350,_bgS('#fffaf2'),[
  _art('gframe-2',90,40,900), _art('roses-3',60,980,300), _art('roses-6',720,980,300),
  _B('بسم الله الرحمن الرحيم',290,190,500,44,'#b45309'),
  _B('يتشرفان بدعوتكم لحضور حفل زفاف',190,300,700,48,'#5b21b6'),
  _H('العريس',290,430,500,120,'#2b1055'),
  _tx('&',490,590,100,80,'#d4af37',{font:'Amiri',w:700}),
  _H('العروس',290,700,500,120,'#9d174d'),
  _B('يوم الجمعة 00 / 00 / 2027 — الساعة 7 مساءً\nقاعة الاحتفالات — المدينة',190,900,700,48,'#44403c')]),
TC('wed-rose-frame','دعوة زفاف إطار ورد','💍 دعوات زفاف',1080,1350,_bgG('#fdf2f8','#fff7ed',160),[
  _art('roseframe-1',60,30,960), _art('bfly-4',800,90,200),
  _B('دعوة زفاف',340,250,400,56,'#b45309'),
  _H('العريس والعروس',90,380,900,118,'#9d174d'),
  _B('يسعدنا مشاركتكم فرحتنا في ليلة العمر',190,570,700,50,'#831843'),
  _B('يوم السبت 00 / 00 / 2027 — الساعة 8 مساءً\nقاعة الورود — المدينة',190,730,700,48,'#500724'),
  _B('حضوركم يسعدنا 🌹',340,960,400,46,'#9d174d')]),
TC('wed-purple-lux','دعوة زفاف بنفسجية فاخرة','💍 دعوات زفاف',1080,1350,_bgG('#1b0738','#4c1d95',160),[
  _art('lux-5',340,50,400), _art('gglitter-2',-60,900,520,{op:.85}), _art('gnature-4',740,980,280),
  ..._fr(1080,1350,38,'#f5d76e'),
  _B('ليلة من ألف ليلة',290,360,500,54,'#f5d76e'),
  _H('العريس & العروس',90,470,900,116,'#ffffff'),
  _B('نتشرف بدعوتكم لحضور حفل زفافنا',190,650,700,50,'#e9d5ff'),
  _B('يوم الخميس 00 / 00 / 2027 — الساعة 7 مساءً\nالقاعة الملكية — المدينة',190,800,700,48,'#ffffff')]),
TC('wed-cream','دعوة زفاف كريمية بسيطة','💍 دعوات زفاف',1080,1350,_bgS('#fdf8ee'),[
  _art('lux-11',390,60,300), ..._fr(1080,1350,34,'#c9a227'),
  _B('بكل الحب ندعوكم',290,330,500,52,'#78716c'),
  _H('العريس',290,450,500,116,'#292524'),
  _tx('و',490,600,100,72,'#b45309',{font:'Amiri',w:700}),
  _H('العروس',290,700,500,116,'#292524'),
  _sh('rrect',390,880,300,5,'#d4af37',{rad:3}),
  _B('00 / 00 / 2027 — الساعة 6 مساءً\nقاعة الاحتفالات — المدينة',190,950,700,48,'#57534e')]),
TC('wed-butterfly','دعوة زفاف فراشات','💍 دعوات زفاف',1080,1350,_bgG('#f5e6ff','#ffe3ec',160),[
  _art('bfly-1',70,60,300), _art('bfly-8',710,60,300), _art('bfly-12',760,980,260), _art('roses-10',60,1000,280),
  ..._fr(1080,1350,36,'#c9a227'),
  _B('حين تطير الفراشات فرحاً',240,300,600,54,'#7c3aed'),
  _H('العريس والعروس',90,430,900,118,'#5b21b6'),
  _B('يدعوانكم لحضور حفل زفافهما',240,610,600,50,'#9333ea'),
  _B('يوم الجمعة 00 / 00 / 2027 — الساعة 7 مساءً\nحديقة الفراشات — المدينة',190,760,700,48,'#4c1d95')]),
TC('wed-hijabi','دعوة زفاف عروس محجبة','💍 دعوات زفاف',1080,1350,_bgG('#fdf2f8','#f5e6ff',160),[
  _art('hijabi-16',290,60,500), _art('roses-4',50,920,300), _art('bfly-5',760,140,220),
  ..._fr(1080,1350,36,'#c9a227'),
  _B('دعوة زفاف',340,640,400,54,'#b45309'),
  _H('العريس والعروس',90,730,900,112,'#9d174d'),
  _B('يوم السبت 00 / 00 / 2027 — الساعة 8 مساءً\nقاعة الياسمين — المدينة',190,920,700,48,'#831843'),
  _B('بارك الله لهما وبارك عليهما وجمع بينهما في خير',140,1080,800,44,'#7c3aed')]),
/* ---------- دعوات تخرج ---------- */
TC('grad-gold-cap','دعوة تخرج ذهبية فاخرة','🎓 دعوات تخرج',1080,1350,_bgG('#0f0e17','#2b1055',160),[
  _art('gschool-1',290,60,500), _art('gglitter-6',-60,950,520,{op:.85}),
  ..._fr(1080,1350,38,'#f5d76e'),
  _B('دعوة حفل تخرج',290,600,500,56,'#f5d76e'),
  _H('اسم الخريجة',90,700,900,124,'#ffffff'),
  _B('بكالوريوس — اسم التخصص\nالجامعة — دفعة 2027',190,880,700,52,'#e9d5ff'),
  _B('يوم الخميس 00 / 00 / 2027 — الساعة 5 مساءً\nقاعة الاحتفالات الكبرى',190,1060,700,46,'#ffffff')]),
TC('grad-purple','دعوة تخرج بنفسجية فاخرة','🎓 دعوات تخرج',1080,1350,_bgG('#2b1055','#7c3aed',160),[
  _art('hijabi-12',320,50,440), _art('lux-8',60,980,300), _art('gnature-2',720,1000,280),
  ..._fr(1080,1350,38,'#f5d76e'),
  _H('تخرجت!',340,560,400,130,'#f5d76e'),
  _H('اسم الخريجة',90,730,900,110,'#ffffff'),
  _B('يسعدني دعوتكم لمشاركتي فرحة التخرج\nاسم الجامعة — دفعة 2027',140,900,800,50,'#e9d5ff'),
  _B('00 / 00 / 2027 — قاعة الاحتفالات',240,1080,600,46,'#ffffff')]),
TC('grad-school','دعوة تخرج مدرسة','🎓 دعوات تخرج',1080,1350,_bgG('#e0f2fe','#fef9c3',160),[
  _art('hijabi-6',340,60,400), _art('eng3d-27',80,120,240), _art('bfly-9',770,140,220),
  ..._fr(1080,1350,36,'#0284c7'),
  _B('حفل تخرج مدرستنا',240,560,600,58,'#0369a1'),
  _H('اسم الطالبة',90,670,900,120,'#0c4a6e'),
  _B('الصف السادس الابتدائي — دفعة 2027',190,850,700,52,'#075985'),
  _B('يوم الأحد 00 / 00 / 2027 — الساعة 10 صباحاً\nساحة المدرسة',190,1000,700,48,'#0c4a6e')]),
TC('grad-university','دعوة تخرج جامعة رسمية','🎓 دعوات تخرج',1080,1350,_bgS('#fffaf2'),[
  _art('gframe-6',90,40,900), _art('lux-14',390,150,300),
  _B('جامعة ....................',240,480,600,50,'#78716c'),
  _B('تتشرف بدعوتكم لحضور حفل تخرج',190,570,700,50,'#44403c'),
  _H('اسم الخريجة',90,680,900,120,'#2b1055'),
  _B('كلية .................... — قسم ....................\nدفعة 2027',190,860,700,50,'#57534e'),
  _B('00 / 00 / 2027 — القاعة الكبرى',240,1050,600,48,'#b45309')]),
TC('grad-rose','دعوة تخرج وردية أنثوية','🎓 دعوات تخرج',1080,1350,_bgG('#fdf2f8','#fff7ed',160),[
  _art('roseframe-5',60,30,960), _art('hijabi-12',390,180,300),
  _H('اسم الخريجة',90,620,900,118,'#9d174d'),
  _B('تخرجت بفضل الله ثم دعواتكم 🌹',190,790,700,52,'#831843'),
  _B('اسم الجامعة — دفعة 2027\n00 / 00 / 2027 — قاعة الورود',190,920,700,48,'#500724')]),
TC('grad-english','Graduation دعوة تخرج إنجليزية','🎓 دعوات تخرج',1080,1350,_bgG('#0b2a4a','#0e5a7a',160),[
  _art('eng3d-7',90,80,230), _art('eng3d-18',760,80,230), _art('gglitter-11',-60,980,500,{op:.8}),
  ..._fr(1080,1350,38,'#f5d76e'),
  _tx('GRADUATION',140,380,800,104,'#f5d76e',{w:900,ls:6}),
  _tx('Class of 2027',290,520,500,64,'#a8e6f0',{w:800}),
  _H('اسم الخريجة',90,650,900,120,'#ffffff'),
  _B('يسعدنا دعوتكم لحضور حفل التخرج\n00 / 00 / 2027 — قاعة الاحتفالات',190,850,700,50,'#e0f2fe')]),
);



/* ===== Round 29: planner design aids (cute stickers, blocks, patterns, templates) =====
   Style inspired by user's planner examples; all art is our own generated stickers. */
const _plTx = (t, x, y, w, fs, col = '#3f2a2e', o = {}) =>
  _tx(t, x, y, w, fs, col, { font: 'Cairo', w: 800, align: 'right', ...o });
function plannerBlockObjs(id, x, y, w) {
  const s = w / 600, R = v => Math.round(v * s);
  if (id === 'social-follow') {
    const rows = [['social-1','@username'],['social-3','@username'],['social-4','@username'],['social-5','07xx xxx xxxx'],['social-6','@username']];
    const objs = [_sh('rrect', x, y, w, R(640), 'rgba(255,252,248,.96)', { rad: R(44), shadow: _soft }),
      _tx('📱 ضيفوني', x, y + R(28), w, R(52), '#2b1055', { font: 'Amiri', w: 700 })];
    rows.forEach((r, i) => {
      const ry = y + R(120 + i * 102);
      objs.push(_art(r[0], x + w - R(112), ry, R(84)));
      objs.push(_tx(r[1], x + R(30), ry + R(18), w - R(170), R(42), '#3d2c07', { font: 'Amiri', w: 700, align: 'left' }));
    });
    return objs;
  }
  const pink = '#f9a8c9', soft = '#fde3ee', ink = '#3f2a2e';
  if (id === 'tasks-bars-5' || id === 'tasks-bars-9') {
    const rows = id.endsWith('9') ? 9 : 5, objs = [];
    for (let i = 0; i < rows; i++) {
      objs.push(_sh('pill', x, y + R(i * 86), w, R(58), soft));
      objs.push(_sh('ellipse', x + w - R(52), y + R(i * 86 + 13), R(32), R(32), pink));
    }
    return objs;
  }
  if (id === 'tasks-lines') {
    const objs = [];
    for (let i = 0; i < 6; i++) {
      objs.push(_sh('line', x, y + R(i * 92 + 40), w - R(70), R(4), ink,
        { stroke: { enabled: true, color: 'rgba(63,42,46,.55)', width: Math.max(2, R(3)) } }));
      objs.push(_sh('ellipse', x + w - R(46), y + R(i * 92 + 18), R(40), R(40), 'none',
        { stroke: { enabled: true, color: ink, width: Math.max(2, R(4)) } }));
    }
    return objs;
  }
  if (id === 'notes-box' || id === 'goals-box') {
    const title = id === 'notes-box' ? 'ملاحظات:' : 'أهدافي لليوم:';
    const h = R(430), objs = [
      _sh('rrect', x, y, w, h, 'rgba(255,252,248,.95)',
        { rad: R(44), stroke: { enabled: true, color: ink, width: Math.max(2, R(4)), dash: [R(16), R(12)] } }),
      _plTx(title, x + R(36), y + R(30), w - R(72), R(46)),
    ];
    for (let i = 0; i < 3; i++)
      objs.push(_sh('line', x + R(44), y + R(150 + i * 84), w - R(88), R(4), ink,
        { stroke: { enabled: true, color: 'rgba(63,42,46,.45)', width: Math.max(2, R(3)) } }));
    return objs;
  }
  if (id === 'mood') {
    const objs = [_plTx('مزاجي اليوم:', x, y, w, R(48))];
    const faces = ['#ffd9a0', '#ffe9b8', '#fff3c4', '#dbeafe', '#fecdd3'];
    for (let i = 0; i < 5; i++) {
      const fx = x + w - R(118) - i * R(122), fy = y + R(92), d = R(104);
      objs.push(_sh('ellipse', fx, fy, d, d, faces[i],
        { stroke: { enabled: true, color: ink, width: Math.max(2, R(4)) } }));
      objs.push(_sh('ellipse', fx + d * .28, fy + d * .36, R(11), R(15), ink));
      objs.push(_sh('ellipse', fx + d * .62, fy + d * .36, R(11), R(15), ink));
      if (i < 2) objs.push(_sh('semicircle', fx + d * .34, fy + d * .56, d * .32, d * .16, ink));
      else if (i === 2) objs.push(_sh('line', fx + d * .32, fy + d * .68, d * .36, R(4), ink,
        { stroke: { enabled: true, color: ink, width: Math.max(2, R(5)) } }));
      else objs.push(_sh('semicircle', fx + d * .34, fy + d * .66, d * .32, d * .16, ink, { r: 180 }));
    }
    return objs;
  }
  if (id === 'name-date') {
    return [
      _sh('pill', x, y, w, R(96), 'rgba(255,255,255,.96)',
        { stroke: { enabled: true, color: ink, width: Math.max(2, R(4)) } }),
      _plTx('الاسم:', x + R(36), y + R(24), w - R(72), R(44)),
      _sh('pill', x, y + R(122), w, R(96), 'rgba(255,255,255,.96)',
        { stroke: { enabled: true, color: ink, width: Math.max(2, R(4)) } }),
      _plTx('التاريخ:    /    /', x + R(36), y + R(146), w - R(72), R(44)),
    ];
  }
  if (id === 'lined-paper') {
    const h = R(640), objs = [
      _sh('rrect', x, y, w, h, '#fffdf6', { rad: R(18), shadow: _soft,
        stroke: { enabled: true, color: 'rgba(63,42,46,.25)', width: Math.max(2, R(3)) } }),
      _sh('line', x + w - R(72), y + R(24), R(4), h - R(48), '#f9a8c9',
        { stroke: { enabled: true, color: 'rgba(244,114,182,.7)', width: Math.max(2, R(3)) } }),
    ];
    for (let i = 0; i < 8; i++)
      objs.push(_sh('line', x + R(40), y + R(96 + i * 68), w - R(150), R(4), ink,
        { stroke: { enabled: true, color: 'rgba(100,116,180,.45)', width: Math.max(2, R(3)) } }));
    return objs;
  }
  if (id.startsWith('glass-')) {
    const cols = { 'glass-pink': 'rgba(249,168,201,.45)', 'glass-green': 'rgba(167,243,208,.5)',
      'glass-purple': 'rgba(196,181,253,.5)', 'glass-peach': 'rgba(254,215,170,.55)' };
    const h = R(430);
    return [
      _sh('rrect', x, y, w, h, cols[id] || cols['glass-pink'], { rad: R(52),
        stroke: { enabled: true, color: 'rgba(255,255,255,.85)', width: Math.max(2, R(5)) } }),
      _sh('ellipse', x + R(50), y + R(36), w * .42, R(90), 'rgba(255,255,255,.5)'),
    ];
  }
  if (id === 'quote-card') {
    const h = R(460), objs = [
      _sh('rrect', x, y + R(50), w, h, '#dfe8dd', { rad: R(64), shadow: _soft }),
    ];
    for (let i = 0; i < 4; i++)
      objs.push(_sh('line', x + R(48), y + R(190 + i * 76), w - R(96), R(4), ink,
        { stroke: { enabled: true, color: 'rgba(63,42,46,.35)', width: Math.max(2, R(3)) } }));
    objs.push(_tx('«أنا مقدّر وجهة نظرك»', x + R(40), y + R(120), w - R(80), R(58), '#334155',
      { font: 'Cairo', w: 800, lh: 1.5 }));
    objs.push(_art('supplies-2', x + w - R(150), y, R(96), { r: 24 }));
    return objs;
  }
  if (id === 'worship-box') {
    const items = ['أذكار الصباح', 'صلاة الفجر', 'أذكار المساء', 'صلاة الظهر',
      'صلاة العصر', 'صلاة المغرب', 'صلاة العشاء', 'صلاة التراويح'];
    const h = R(560), objs = [
      _sh('rrect', x, y, w, h, '#9a6a5c', { rad: R(48), shadow: _soft }),
      _tx('عبادات اليوم 🌙', x + R(36), y + R(34), w - R(72), R(54), '#ffffff', { font: 'Cairo', w: 900 }),
    ];
    items.forEach((t, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const cx = x + w - R(70) - col * (w / 2), cy = y + R(150 + row * 102);
      objs.push(_sh('rrect', cx - R(44), cy, R(44), R(44), 'rgba(255,255,255,.15)',
        { rad: R(10), stroke: { enabled: true, color: '#ffffff', width: Math.max(2, R(4)) } }));
      objs.push(_tx(t, cx - w / 2 + R(10), cy + R(4), w / 2 - R(64), R(34), '#ffffff',
        { font: 'Cairo', w: 700, align: 'right' }));
    });
    return objs;
  }
  if (id.startsWith('rule-')) {
    const objs = [], lineCol = 'rgba(100,140,220,.65)';
    const hl = (yy, col, dash, wd) => objs.push(_sh('line', x, y + yy, w, R(4), ink,
      { stroke: { enabled: true, color: col || lineCol, width: Math.max(2, R(wd || 3)), ...(dash ? { dash } : {}) } }));
    if (id === 'rule-wide' || id === 'rule-narrow' || id === 'rule-dotted' || id === 'rule-dashed') {
      const gap = id === 'rule-wide' ? 96 : id === 'rule-narrow' ? 56 : 80;
      const rows = id === 'rule-narrow' ? 12 : 8;
      for (let i = 0; i < rows; i++)
        hl(R(50 + i * gap), lineCol, id === 'rule-dotted' ? [R(2), R(16)] : id === 'rule-dashed' ? [R(34), R(22)] : null, id === 'rule-dotted' ? 6 : 3);
      return objs;
    }
    if (id === 'rule-grid' || id === 'rule-dotgrid') {
      const step = R(64), cols = Math.floor(w / step), rows = 10;
      if (id === 'rule-grid') {
        for (let i = 0; i <= rows; i++) hl(i * step, 'rgba(100,140,220,.45)');
        for (let i = 0; i <= cols; i++)
          objs.push(_sh('line', x + i * step, y, R(4), rows * step, ink,
            { stroke: { enabled: true, color: 'rgba(100,140,220,.45)', width: Math.max(2, R(3)) } }));
      } else for (let r2 = 0; r2 <= rows; r2++) for (let c2 = 0; c2 <= cols; c2++)
        objs.push(_sh('ellipse', x + c2 * step - R(5), y + r2 * step - R(5), R(10), R(10), 'rgba(100,140,220,.7)'));
      return objs;
    }
    if (id === 'rule-margin') {
      for (let i = 0; i < 9; i++) hl(R(50 + i * 80));
      objs.push(_sh('line', x + w - R(84), y, R(4), R(720), '#e53170',
        { stroke: { enabled: true, color: 'rgba(229,49,112,.8)', width: Math.max(2, R(4)) } }));
      return objs;
    }
    if (id === 'rule-english') {
      for (let g = 0; g < 4; g++) {
        const gy = R(40 + g * 180);
        hl(gy, 'rgba(100,140,220,.8)'); hl(gy + R(52), 'rgba(249,168,201,.9)', [R(18), R(14)]);
        hl(gy + R(104), 'rgba(100,140,220,.8)'); hl(gy + R(156), 'rgba(100,140,220,.35)');
      }
      return objs;
    }
    if (id === 'rule-music') {
      for (let g = 0; g < 3; g++) for (let i = 0; i < 5; i++)
        hl(R(50 + g * 240 + i * 34), 'rgba(63,42,46,.75)');
      objs.push(_tx('𝄞', x + w - R(120), y + R(30), R(110), R(150), '#3f2a2e', { font: 'Cairo' }));
      return objs;
    }
    if (id === 'rule-divider') {
      hl(R(60), 'rgba(212,175,55,.9)', null, 5);
      objs.push(_sh('diamond', x + w / 2 - R(34), y + R(28), R(68), R(68), '#d4af37'));
      objs.push(_sh('ellipse', x + w / 2 - R(150), y + R(48), R(26), R(26), '#e53170'));
      objs.push(_sh('ellipse', x + w / 2 + R(124), y + R(48), R(26), R(26), '#e53170'));
      return objs;
    }
    if (id === 'rule-vertical') {
      for (let i = 0; i < 9; i++)
        objs.push(_sh('line', x + R(50 + i * 68), y, R(4), R(680), ink,
          { stroke: { enabled: true, color: lineCol, width: Math.max(2, R(3)) } }));
      return objs;
    }
    return objs;
  }
  if (id === 'writing-lines') {
    const objs = [];
    for (let i = 0; i < 6; i++)
      objs.push(_sh('line', x, y + R(i * 88 + 44), w, R(4), ink,
        { stroke: { enabled: true, color: 'rgba(63,42,46,.4)', width: Math.max(2, R(3)) } }));
    return objs;
  }
  return [];
}
const PLANNER_BLOCKS = [
  ['tasks-bars-5', 'قائمة مهام وردية ٥', '☑️'],
  ['tasks-bars-9', 'قائمة مهام وردية ٩', '📋'],
  ['tasks-lines', 'مهام بخطوط ودوائر', '⭕'],
  ['notes-box', 'صندوق ملاحظات', '🗒️'],
  ['goals-box', 'صندوق أهداف اليوم', '🎯'],
  ['mood', 'مزاجي اليوم', '😊'],
  ['name-date', 'الاسم والتاريخ', '🏷️'],
  ['lined-paper', 'ورقة مسطرة', '📝'],
  ['glass-pink', 'مربع شفاف وردي', '🩷'],
  ['glass-green', 'مربع شفاف أخضر', '💚'],
  ['glass-purple', 'مربع شفاف بنفسجي', '💜'],
  ['glass-peach', 'مربع شفاف خوخي', '🧡'],
  ['quote-card', 'بطاقة اقتباس بدبوس', '📎'],
  ['worship-box', 'صندوق عبادات ☐', '🌙'],
  ['rule-wide', 'خطوط مسطرة واسعة', '📏'],
  ['rule-narrow', 'خطوط مسطرة ضيقة', '📏'],
  ['rule-dotted', 'خطوط منقطة', '┈'],
  ['rule-dashed', 'خطوط متقطعة', '╌'],
  ['rule-grid', 'شبكة مربعات', '▦'],
  ['rule-dotgrid', 'شبكة نقاط', '⠿'],
  ['rule-margin', 'هامش أحمر وخطوط', '📕'],
  ['rule-english', 'خطوط كراسة إنجليزي', '🔤'],
  ['rule-music', 'خطوط موسيقية', '🎼'],
  ['rule-divider', 'خط فاصل مزخرف', '✦'],
  ['rule-vertical', 'خطوط عمودية', '|||'],
  ['writing-lines', 'خطوط كتابة', '✏️'],
  ['social-follow', '📱 ضيفوني — حساباتي', '📱'],
];
function plannerBlocksHtml(q) {
  const list = PLANNER_BLOCKS.filter(b => !q || b[1].includes(q) || 'مخطط مهام ملاحظات مسطرة شفاف دبوس عبادات ورق تخطيط شبكة هامش'.includes(q));
  if (!list.length) return '';
  return `<div class="sec-title" style="margin-top:16px">🧩 كتل المخططات <span class="hint">ضغطة واحدة تضيفها كمجموعة قابلة للتعديل والتلوين</span></div>
    <div class="elem-grid">${list.map(b =>
      `<button class="elem-btn frame-btn" data-planner-block="${b[0]}"><span class="frame-ico">${b[2]}</span><span>${b[1]}</span></button>`).join('')}</div>`;
}
function addPlannerBlock(id) {
  const def = PLANNER_BLOCKS.find(b => b[0] === id); if (!def) return null;
  const w = Math.round(Math.min(state.canvas.width * .66, 720));
  const raw = plannerBlockObjs(id, 0, 0, w);
  if (!raw.length) return null;
  const objs = raw.map(o => normalizeObj(Object.assign(
    { id: uid(), locked: false, visible: true, flipH: false, flipV: false }, JSON.parse(JSON.stringify(o)))));
  const bw = Math.max(...objs.map(o => o.x + o.width)), bh = Math.max(...objs.map(o => o.y + (o.height || 40)));
  const dx = Math.round(state.canvas.width / 2 - bw / 2), dy = Math.round(state.canvas.height / 2 - bh / 2);
  objs.forEach(o => { o.x += dx; o.y += dy; if (o.type === 'text') recalcTextH(o); });
  const g = { id: uid(), type: 'group', name: def[1], children: objs.map(o => o.id),
    x: dx, y: dy, width: bw, height: bh, rotation: 0, opacity: 1, locked: false, visible: true };
  objs.forEach(o => { o.inGroup = g.id; state.objects.push(o); });
  state.objects.push(g);
  state.selection = [g.id];
  renderRight(); renderFloat(); render(); pushHistory();
  toast('🌸 أُضيفت ' + def[1] + ' — فكّي التجميع من الخصائص لتعديل كل جزء وتلوينه', 'layout', 6000);
  return g;
}
const _tplPat = (t, pattern, color) => { t.pattern = pattern; t.patternColor = color; return t; };
const _dayBox = (day, x, y, w, h, col) => [
  _sh('rrect', x, y, w, h, 'rgba(255,252,248,.96)', { rad: 34, stroke: { enabled: true, color: col, width: 4 } }),
  _plTx(day, x + 24, y + 18, w - 48, 42, col),
  ...[0, 1, 2].map(i => _sh('line', x + 34, y + 118 + i * 72, w - 68, 4, '#3f2a2e',
    { stroke: { enabled: true, color: 'rgba(63,42,46,.4)', width: 3 } })),
];
TEMPLATES.push(
_tplPat(TC('plan-pink-day', 'مخطط يومي وردي', 'مذكرات ومخططات', 1240, 1754, _bgS('#fff7f0'), [
  _tx('مهامي اليومية', 170, 84, 900, 118, '#3f2a2e', { font: 'Cairo', w: 900 }),
  _art('planner-10', 60, 60, 190), _art('planner-5', 1000, 1460, 210),
  _sh('rrect', 640, 300, 500, 1180, 'rgba(255,248,240,.96)', { rad: 48, stroke: { enabled: true, color: '#3f2a2e', width: 4, dash: [18, 13] } }),
  _plTx('قائمة المهام:', 680, 336, 420, 54),
  ...plannerBlockObjs('tasks-bars-9', 690, 450, 400),
  ...plannerBlockObjs('notes-box', 100, 300, 480),
  ...plannerBlockObjs('goals-box', 100, 800, 480),
  _art('planner-9', 90, 1240, 240),
  _plTx('ملاحظة:', 360, 1330, 220, 48),
  ...plannerBlockObjs('writing-lines', 120, 1400, 460),
]), 'checker-pink', 'rgba(249,168,201,.8)'),
TC('plan-bunny', 'مهامي اليومية أرنب', 'مذكرات ومخططات', 1240, 1754, _bgS('#fde3cf'), [
  _art('planner-1', 820, 40, 360),
  _tx('مهامي اليومية', 560, 420, 600, 104, '#3f2a2e', { font: 'Cairo', w: 900, align: 'right' }),
  ...plannerBlockObjs('name-date', 90, 110, 560),
  _sh('rrect', 640, 580, 510, 1080, 'rgba(255,255,255,.97)', { rad: 48, stroke: { enabled: true, color: '#3f2a2e', width: 4 } }),
  _plTx('قائمة المهام:', 690, 620, 410, 54),
  ...plannerBlockObjs('tasks-bars-9', 690, 730, 410),
  ...plannerBlockObjs('notes-box', 90, 580, 500),
  ...plannerBlockObjs('mood', 90, 1080, 500),
  _art('planner-13', 120, 1420, 220),
]),
_tplPat(TC('plan-coffee', 'مخطط قهوة وكيك', 'مذكرات ومخططات', 1240, 1754, _bgS('#fff8f0'), [
  _tx('مخطط يومي', 560, 80, 480, 104, '#3f2a2e', { font: 'Cairo', w: 900, align: 'right' }),
  _plTx('بتاريخ:    /    /', 90, 120, 460, 52),
  _art('planner-6', 1020, 40, 190), _art('planner-5', 40, 40, 200),
  _plTx('المهام اليومية', 640, 280, 500, 56),
  ...plannerBlockObjs('tasks-lines', 620, 370, 520),
  _art('planner-2', 70, 330, 330),
  ...plannerBlockObjs('goals-box', 640, 980, 500),
  ...plannerBlockObjs('notes-box', 100, 980, 480),
  _art('planner-3', 80, 1400, 330), _art('planner-4', 850, 1420, 320),
  _plTx('رعاية ذاتية 🌸', 430, 1460, 380, 50, '#be185d', { align: 'center' }),
]), 'dots', 'rgba(249,168,201,.5)'),
TC('plan-week-cute', 'مخطط أسبوعي لطيف', 'مذكرات ومخططات', 1240, 1754, _bgS('#fdf2f8'), [
  _tx('مخططي الأسبوعي', 220, 70, 800, 108, '#831843', { font: 'Cairo', w: 900 }),
  _art('planner-15', 940, 20, 260), _art('planner-6', 40, 40, 200),
  ..._dayBox('السبت', 650, 300, 500, 330, '#db2777'),
  ..._dayBox('الأحد', 90, 300, 500, 330, '#7c3aed'),
  ..._dayBox('الاثنين', 650, 680, 500, 330, '#0ea5e9'),
  ..._dayBox('الثلاثاء', 90, 680, 500, 330, '#059669'),
  ..._dayBox('الأربعاء', 650, 1060, 500, 330, '#f59e0b'),
  ..._dayBox('الخميس', 90, 1060, 500, 330, '#e53170'),
  ..._dayBox('الجمعة 🌸', 370, 1440, 500, 270, '#be185d'),
]),
TC('plan-habits-cute', 'متتبع عادات لطيف', 'مذكرات ومخططات', 1240, 1754, _bgS('#fffdf7'), [
  _tx('متتبع عاداتي', 220, 80, 800, 112, '#3f2a2e', { font: 'Cairo', w: 900 }),
  _art('planner-7', 40, 50, 240), _art('planner-8', 960, 50, 240),
  _plTx('العادة', 860, 300, 290, 48, '#be185d'),
  ...['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map((d, i) =>
    _tx(d, 90 + i * 108, 306, 104, 34, '#831843', { font: 'Cairo', w: 800 })),
  ...['قراءة 📖', 'رياضة 🏃', 'ماء 💧', 'مذاكرة ✏️', 'نوم مبكر 🌙', 'رسم 🎨', 'امتنان 🌸'].flatMap((hb, r) => [
    _plTx(hb, 860, 420 + r * 150, 290, 46),
    ...[0, 1, 2, 3, 4, 5, 6].map(i =>
      _sh('ellipse', 118 + i * 108, 416 + r * 150, 56, 56, r % 2 ? '#fde3ee' : '#e0f2fe',
        { stroke: { enabled: true, color: '#f472b6', width: 4 } })),
  ]),
  _art('planner-16', 480, 1480, 280),
]),
_tplPat(TC('plan-diary-cute', 'مذكرة يومية لطيفة', 'مذكرات ومخططات', 1240, 1754, _bgS('#fffaf5'), [
  _tx('مذكّرتي اليومية', 220, 80, 800, 108, '#831843', { font: 'Cairo', w: 900 }),
  ...plannerBlockObjs('name-date', 90, 240, 520),
  _art('planner-2', 840, 250, 300),
  ...plannerBlockObjs('mood', 90, 560, 560),
  ...plannerBlockObjs('goals-box', 690, 560, 460),
  _plTx('أحلى ما صار اليوم:', 640, 1060, 500, 52),
  ...plannerBlockObjs('writing-lines', 110, 1150, 1020),
  _art('planner-14', 90, 1420, 300), _art('planner-11', 950, 1480, 210),
]), 'checker-pastel', 'rgba(249,168,201,.6)'),
);



/* ===== Round 29b: Ramadan planner templates (own assets, recreated style) ===== */
const _arNum = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const _khatmTable = () => {
  const objs = [], x0 = 90, w = 1060, dayW = 150, colW = (w - dayW) / 5, y0 = 330, hh = 72, rh = 40;
  const prayers = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];
  objs.push(_sh('rrect', x0, y0, w, hh + rh * 30, '#ffffff', { rad: 26, stroke: { enabled: true, color: '#0f766e', width: 4 } }));
  objs.push(_sh('rrect', x0, y0, w, hh, '#0f766e', { rad: 26 }));
  objs.push(_sh('rect', x0, y0 + hh - 26, w, 26, '#0f766e'));
  objs.push(_tx('اليوم', x0 + w - dayW, y0 + 14, dayW, 42, '#ffffff', { font: 'Cairo', w: 900 }));
  prayers.forEach((p, i) => {
    const cx = x0 + w - dayW - (i + 1) * colW;
    objs.push(_tx(p, cx, y0 + 14, colW, 42, '#ffffff', { font: 'Cairo', w: 900 }));
  });
  for (let d = 1; d <= 30; d++) {
    const y = y0 + hh + (d - 1) * rh;
    if (d % 2 === 0) objs.push(_sh('rect', x0 + 4, y, w - 8, rh, '#fdeef4'));
    objs.push(_tx(_arNum(d), x0 + w - dayW, y + 4, dayW, 32, '#831843', { font: 'Cairo', w: 900 }));
    prayers.forEach((p, i) => {
      const cx = x0 + w - dayW - (i + 1) * colW;
      objs.push(_tx('٤ صفحات (  )', cx, y + 6, colW, 27, '#3f2a2e', { font: 'Cairo', w: 600 }));
    });
    objs.push(_sh('line', x0, y + rh, w, 3, '#0f766e',
      { stroke: { enabled: true, color: 'rgba(15,118,110,.35)', width: 2 } }));
  }
  for (let i = 0; i <= 5; i++) {
    const cx = x0 + (i === 5 ? w : w - dayW - i * colW);
    objs.push(_sh('line', cx, y0 + hh, 3, rh * 30, '#0f766e',
      { stroke: { enabled: true, color: 'rgba(15,118,110,.35)', width: 2 } }));
  }
  return objs;
};
const _ramadanTracker = () => {
  const habits = [['الصوم 🌙', '#0f766e'], ['الصلاة 🕌', '#7c3aed'], ['التراويح ✨', '#db2777'],
    ['القرآن 📖', '#b45309'], ['الذكر 📿', '#0ea5e9'], ['الصدقة 💛', '#e53170']];
  const objs = [];
  habits.forEach(([label, col], hi) => {
    const y = 320 + hi * 228;
    objs.push(_sh('pill', 880, y, 280, 76, col));
    objs.push(_tx(label, 880, y + 16, 280, 40, '#ffffff', { font: 'Cairo', w: 900 }));
    for (let d = 0; d < 30; d++) {
      const cx = 1128 - (d % 15) * 50, cy = y + 104 + Math.floor(d / 15) * 58;
      objs.push(_sh('ellipse', cx - 21, cy, 42, 42, '#ffffff',
        { stroke: { enabled: true, color: col, width: 3 } }));
      objs.push(_tx(_arNum(d + 1), cx - 21, cy + 7, 42, 24, col, { font: 'Cairo', w: 800 }));
    }
  });
  return objs;
};
const _duaNote = (text, x, y, col, r) => [
  _sh('rrect', x, y, 270, 250, col, { rad: 18, r, shadow: _soft }),
  _tx(text, x + 22, y + 34, 226, 36, '#3f2a2e', { font: 'Amiri', w: 700, lh: 1.5, r }),
];
TEMPLATES.push(
TC('plan-ramadan-khatm', 'جدول ختم القرآن في رمضان', 'مذكرات ومخططات', 1240, 1754, _bgG('#fdf2f8', '#ecfdf5', 160), [
  _art('ramadan-10', -100, -70, 300), _art('ramadan-2', 1030, 10, 170), _art('ramadan-8', 70, 170, 140),
  _tx('جدول ختم القرآن في رمضان', 220, 84, 800, 88, '#065f46', { font: 'AL-Gemah-Alhoda', w: 700 }),
  _tx('٤ صفحات بعد كل صلاة = جزء كل يوم 🌙', 270, 210, 700, 46, '#be185d', { font: 'Cairo', w: 800 }),
  ..._khatmTable(),
  _tx('تقبّل الله منا ومنكم صالح الأعمال 🤲', 270, 1660, 700, 44, '#065f46', { font: 'Amiri', w: 700 }),
]),
TC('plan-ramadan-month', 'مخطط شهر رمضان', 'مذكرات ومخططات', 1240, 1754, _bgS('#fffaf2'), [
  _art('ramadan-10', 900, -60, 380), _art('ramadan-1', 60, 30, 230),
  _tx('مخطط شهر رمضان', 380, 100, 680, 96, '#065f46', { font: 'AL-Gemah-Alhoda', w: 700, align: 'right' }),
  _tx('لوّني دائرة كل يوم تنجزينه ✨', 520, 230, 640, 42, '#be185d', { font: 'Cairo', w: 800, align: 'right' }),
  ..._ramadanTracker(),
  ..._duaNote('اللهم إنك عفوٌ\nتحب العفو\nفاعفُ عنا 🤲', 60, 330, '#fef3c7', -3),
  ..._duaNote('دعاء اليوم:\n................\n................', 60, 640, '#fbcfe8', 2),
  ..._duaNote('هدف رمضاني:\n................\n................', 60, 950, '#bbf7d0', -2),
  ..._duaNote('صدقة سر:\n................', 60, 1260, '#bfdbfe', 3),
  _art('ramadan-3', 90, 1540, 210),
]),
TC('plan-ramadan-takhtim', 'تختيم القرآن الكريم', 'مذكرات ومخططات', 1080, 1350, _bgG('#1b0738', '#4c1d95', 165), [
  _art('gglitter-3', -80, 900, 520, { op: .8 }), _art('ramadan-10', 700, -30, 420),
  _sh('arch', 140, 90, 800, 1180, '#fffaf2', { stroke: { enabled: true, color: '#d4af37', width: 6 } }),
  _art('ramadan-8', 440, 120, 200),
  _tx('تختيم القرآن الكريم', 190, 330, 700, 84, '#065f46', { font: 'AL-Gemah-Alhoda', w: 700 }),
  _tx('في شهر رمضان المبارك 🌙', 290, 440, 500, 44, '#be185d', { font: 'Cairo', w: 800 }),
  ...['مرة واحدة', 'مرتين', 'ثلاث مرات'].map((t, i) =>
    _sh('pill', 175 + i * 225, 532, 195, 72, ['#0f766e', '#db2777', '#b45309'][i])),
  ...['مرة واحدة', 'مرتين', 'ثلاث مرات'].map((t, i) =>
    _tx(t, 165 + i * 225, 544, 215, 40, '#ffffff', { font: 'Cairo', w: 900 })),
  ...['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'].flatMap((p, r) => [
    _tx(p, 822, 650 + r * 104, 108, 38, '#831843', { font: 'Cairo', w: 900 }),
    ...[4, 8, 12].map((n, i) =>
      _tx(_arNum(n) + ' صفحات', 165 + i * 225, 654 + r * 104, 215, 38, '#3f2a2e', { font: 'Cairo', w: 700 })),
  ]),
  _tx('جزءٌ كل يومٍ يختم القرآن في الشهر 🤲', 240, 1190, 600, 40, '#065f46', { font: 'Amiri', w: 700 }),
]),
);


/* ===== Round 30: Ramadan daily planner + tolerance quotes ===== */
const _terraBox = (title, x, y, w, h, col, lines) => [
  _sh('rrect', x, y, w, h, col, { rad: 44, shadow: _soft }),
  _tx(title, x + 30, y + 30, w - 60, 54, '#ffffff', { font: 'Cairo', w: 900 }),
  ...Array.from({ length: lines }, (_, i) =>
    _sh('line', x + 50, y + 150 + i * 78, w - 100, 4, '#ffffff',
      { stroke: { enabled: true, color: 'rgba(255,255,255,.75)', width: 3 } })),
];
const _borderStrip = x => Array.from({ length: 12 }, (_, i) =>
  _sh('rect', x, i * 148, 54, 148, ['#b4532a', '#e8a13a', '#f3d9b8', '#9a6a5c'][i % 4]));
TEMPLATES.push(
TC('plan-ramadan-daily', 'مخطط يومي لرمضان', 'مذكرات ومخططات', 1240, 1754, _bgS('#f7e3cf'), [
  ..._borderStrip(0), ..._borderStrip(1186),
  _art('ramadan-10', 760, -40, 360), _art('ramadan-2', 110, 30, 150),
  _tx('مخطط يومي لرمضان', 270, 90, 700, 104, '#9a3b26', { font: 'AL-Gemah-Alhoda', w: 700 }),
  _plTx('اليوم: ....................', 640, 250, 500, 52, '#9a6a5c'),
  ...plannerBlockObjs('worship-box', 650, 340, 490),
  ..._terraBox('ختمة القرآن 📖', 100, 340, 490, 560, '#c06a5a', 4),
  _plTx('السورة: ................', 150, 470, 400, 46, '#ffffff'),
  _plTx('الجزء: ................', 150, 620, 400, 46, '#ffffff'),
  _plTx('الصفحة: ................', 150, 770, 400, 46, '#ffffff'),
  ..._terraBox('عمل الخير لليوم 💛', 650, 960, 490, 700, '#c06a5a', 6),
  ..._terraBox('ما أنا ممتن له اليوم 🌸', 100, 960, 490, 700, '#9a6a5c', 6),
  _art('supplies-8', 1040, 300, 110, { r: 18 }),
]),
TC('plan-tolerance', 'جمل تنشر التسامح', 'مذكرات ومخططات', 1240, 1754, _bgS('#eef2ec'), [
  _art('supplies-15', 880, 30, 320), _art('supplies-15', 40, 30, 260, { r: -8 }),
  _tx('جمل تنشر', 320, 90, 600, 110, '#334155', { font: 'Cairo', w: 900 }),
  _tx('التسامح في يومك 🕊️', 270, 220, 700, 96, '#5b7a63', { font: 'Cairo', w: 900 }),
  ...['«أنا مقدّر وجهة نظرك»', '«ممكن أفهم رأيك أكثر؟»', '«من حقنا نختلف باحترام»',
      '«خلينا نبدأ من جديد»', '«أنا آسف لو كلامي ضايقك»', '«شكراً لصبرك عليّ»'].flatMap((q, i) => {
    const cx = i % 2 ? 90 : 650, cy = 400 + Math.floor(i / 2) * 420;
    const objs = plannerBlockObjs('quote-card', cx, cy, 500);
    objs.forEach(o => { if (o.type === 'text') o.text = q; });
    return objs;
  }),
  _tx('يوم التسامح العالمي 🌿', 320, 1660, 600, 52, '#5b7a63', { font: 'Cairo', w: 900 }),
]),
);


/* ===== Round 46: flagship professional templates on generated art ===== */
const _bgImg = (id, w, h) => { const o = _img(id, 'خلفية قالب احترافية', 0, 0, w, h); o.locked = true; o.isBackground = true; return o; };
const _gline = (x, y, w) => _sh('line', x, y, w, 4, 'none', { stroke: { enabled: true, color: '#d4af37', width: 3 } });
const _Q = (t, x, y, w, fs, col) => _tx(t, x, y, w, fs, col, { font: 'Amiri Quran', w: 400, lh: 1.9 });
const _tbl46 = (rows, x, y, w, h, hc, fs) => ({ type: 'table', name: 'جدول قابل للتعديل', x, y, width: w, height: h, rotation: 0, opacity: 1,
  rows, headerColor: hc, cellColor: '#ffffff', textColor: '#2b1055', headerTextColor: '#ffffff',
  fontSize: fs || 40, fontFamily: 'Amiri', shadow: { ...NO_SHADOW } });
const FLAG46 = [
TC('flag-nb','كراسة فخمة بنفسجية 🌸','أغلفة كراسات',1240,1860,_bgS('#2b1055'),[
  _bgImg('bg-notebook',1240,1860),
  _B('✦  كــراســة  ✦',270,560,700,54,'#f5d76e'),
  _H('اللغة العربية',170,660,900,150,'#ffffff'),
  _gline(420,880,400),
  _B('الاسم: ..............................',270,950,700,52,'#f3e8ff'),
  _B('الصف: ..............................',270,1050,700,52,'#f3e8ff'),
  _B('Designer Inam',420,1300,400,38,'#e9d5ff')]),
TC('flag-diary','مذكراتي الفخمة 🦋','أغلفة كراسات',1240,1860,_bgS('#2b1055'),[
  _bgImg('bg-notebook',1240,1860),
  _H('مذكراتي',220,640,800,170,'#ffffff'),
  _gline(420,870,400),
  _B('صفحات من أيامي… أكتبها بحب',270,940,700,52,'#f5d76e'),
  _B('الاسم: ..............................',270,1080,700,50,'#f3e8ff')]),
TC('flag-ramadan-planner','مخطط رمضان الفخم 🌙','مخططات رمضان',1080,1350,_bgS('#fdf8ee'),[
  _bgImg('bg-ramadan',1080,1350),
  _Q('رَمَضَان كَرِيم',190,330,700,92,'#0f5e5c'),
  _H('مخططي اليومي',240,480,600,72,'#8a6d1f'),
  _gline(390,585,300),
  _B('☐ صلاة الفجر        ☐ أذكار الصباح\n☐ قراءة القرآن      ☐ صلاة التراويح\n☐ صدقة اليوم        ☐ دعاء قبل الإفطار',190,640,700,46,'#3d2c07')]),
TC('flag-adhkar-sabah','أذكار الصباح 🌅','أذكار وأدعية',1080,1350,_bgS('#fdf8ee'),[
  _bgImg('bg-ramadan',1080,1350),
  _H('أذكار الصباح',240,360,600,96,'#0f5e5c'),
  _gline(390,500,300),
  _Q('أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ\nوَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ\nوَحْدَهُ لَا شَرِيكَ لَهُ',140,550,800,54,'#3d2c07'),
  _B('صباحكم نور وبركة 🤲',290,920,500,44,'#8a6d1f')]),
TC('flag-adhkar-masaa','أذكار المساء 🌙','أذكار وأدعية',1080,1350,_bgS('#fdf8ee'),[
  _bgImg('bg-ramadan',1080,1350),
  _H('أذكار المساء',240,360,600,96,'#0f5e5c'),
  _gline(390,500,300),
  _Q('أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ\nوَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ\nوَحْدَهُ لَا شَرِيكَ لَهُ',140,550,800,54,'#3d2c07'),
  _B('مساؤكم سكينة وطمأنينة 🤲',240,920,600,44,'#8a6d1f')]),
TC('flag-dua','دعاء جميل 🤲','أذكار وأدعية',1080,1350,_bgS('#fdf8ee'),[
  _bgImg('bg-ramadan',1080,1350),
  _B('﴿ وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ ﴾',140,350,800,48,'#8a6d1f'),
  _Q('اللَّهُمَّ إِنِّي أَسْأَلُكَ\nعَفْوَكَ وَعَافِيَتَكَ\nفِي الدُّنْيَا وَالْآخِرَةِ',190,500,700,64,'#0f5e5c'),
  _B('آمين يا رب العالمين',290,900,500,46,'#3d2c07')]),
TC('flag-eid','عيد مبارك فخم 🎉','تهاني ومناسبات',1080,1350,_bgS('#fdf8ee'),[
  _bgImg('bg-ramadan',1080,1350),
  _H('عيدكم مبارك',190,430,700,130,'#0f5e5c'),
  _gline(390,610,300),
  _B('كل عام وأنتم بخير\nتقبل الله طاعتكم وأعاده عليكم بالفرح',190,670,700,52,'#3d2c07'),
  _B('من: ..............................',290,900,500,46,'#8a6d1f')]),
TC('flag-wed-light','دعوة زفاف وردية 💍','💍 دعوات زفاف',1080,1350,_bgS('#fdf6f0'),[
  _bgImg('bg-wedding',1080,1350),
  _Q('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',190,340,700,52,'#8a6d1f'),
  _B('يتشرفان بدعوتكم لحضور حفل زفاف',190,460,700,44,'#7a5a4a'),
  _H('أحمد  ❤  سارة',140,540,800,110,'#a4133c'),
  _gline(390,700,300),
  _B('يوم الجمعة ٢٠ / ٦ / ٢٠٢٦ — الساعة السابعة مساءً\nقاعة الأفراح الكبرى',190,750,700,46,'#5b3a3a'),
  _B('حضوركم يسعدنا ويشرفنا',290,920,500,42,'#8a6d1f')]),
TC('flag-wed-dark','دعوة زفاف بنفسجية فخمة 👑','💍 دعوات زفاف',1080,1350,_bgS('#2b1055'),[
  _bgImg('bg-notebook',1080,1350),
  _B('✦  دعوة زفاف  ✦',290,400,500,50,'#f5d76e'),
  _H('علي  ❤  زينب',140,500,800,116,'#ffffff'),
  _gline(390,670,300),
  _B('يوم السبت — الساعة الثامنة مساءً\nفندق القصر الملكي',190,730,700,48,'#f3e8ff'),
  _B('بانتظاركم لتشاركونا فرحتنا',240,920,600,44,'#f5d76e')]),
TC('flag-grad','دعوة تخرج فخمة 🎓','🎓 دعوات تخرج',1080,1350,_bgS('#0b1e3a'),[
  _bgImg('bg-graduation',1080,1350),
  _B('✦  حفل تخرج  ✦',290,400,500,50,'#f5d76e'),
  _H('الاسم الكريم',190,500,700,104,'#ffffff'),
  _gline(390,660,300),
  _B('بكالوريوس — كلية التربية\nدفعة ٢٠٢٦',240,720,600,50,'#dbeafe'),
  _B('يوم الخميس — قاعة الجامعة الكبرى',190,920,700,44,'#f5d76e')]),
TC('flag-grad-congrats','تهنئة تخرج ذهبية 🏆','🎓 دعوات تخرج',1080,1350,_bgS('#0b1e3a'),[
  _bgImg('bg-graduation',1080,1350),
  _H('ألف مبارك\nالتخرج',240,390,600,116,'#ffffff'),
  _gline(390,700,300),
  _B('تعبك أثمر نجاحاً يليق بك\nومنها للأعلى دائماً يا بطل 🎓',190,750,700,50,'#f5d76e')]),
TC('flag-cert','شهادة تقدير فخمة 🏅','شهادات ودعوات',1754,1240,_bgS('#fdf6f0'),[
  _bgImg('bg-wedding',1754,1240),
  _H('شهادة تقدير',577,300,600,110,'#8a6d1f'),
  _gline(677,460,400),
  _B('تُمنح هذه الشهادة إلى',627,520,500,50,'#7a5a4a'),
  _H('الاسم الكريم',477,610,800,96,'#a4133c'),
  _B('تقديراً لجهوده المتميزة وعطائه الرائع\nمتمنين له دوام النجاح والتفوق',477,760,800,48,'#5b3a3a'),
  _B('التوقيع: ....................        التاريخ: ....................',477,960,800,42,'#8a6d1f')]),
TC('flag-cert-kids','شهادة تقدير أطفال 🌟','شهادات تقدير أطفال',1754,1240,_bgS('#fffaf2'),[
  _art('school-11',120,120,300), _art('school-12',1330,120,280), _art('school-1',120,820,280), _art('school-3',1360,820,280),
  ..._fr(1754,1240,40,'#f59e0b'),
  _H('شهادة تقدير',577,180,600,110,'#7c3aed'),
  _B('⭐ نجمة الأسبوع ⭐',627,330,500,54,'#f59e0b'),
  _B('تُمنح هذه الشهادة إلى البطل/ة',527,450,700,50,'#3d2c07'),
  _H('الاسم الجميل',477,550,800,100,'#e53170'),
  _B('لتميّزه الرائع واجتهاده في الدراسة\nأحسنت يا بطل! 🎉',477,720,800,50,'#3d2c07'),
  _B('المعلمة: ....................        الصف: ....................',477,980,800,44,'#7c3aed')]),
TC('flag-cv','سيرة ذاتية أنيقة 👑','📄 سيرة ذاتية',1240,1754,_bgS('#fdfaf5'),[
  _sh('rect',0,0,400,1754,'#2b1055'),
  _sh('rect',400,0,10,1754,'#d4af37'),
  _sh('ellipse',90,110,220,220,'#f5d76e'),
  _B('صورتك',130,200,140,40,'#2b1055'),
  _B('تواصل معي',40,420,320,46,'#f5d76e'),
  _B('📱 07xx xxx xxxx\n✉️ example@mail.com\n📍 العراق',20,500,360,32,'#f3e8ff',{align:'right'}),
  _B('المهارات',40,760,320,46,'#f5d76e'),
  _B('• تصميم جرافيك\n• إدارة سوشيال ميديا\n• مونتاج فيديو',30,840,340,38,'#f3e8ff',{align:'right'}),
  _H('الاسم الكامل',470,150,700,96,'#2b1055',{ }),
  _B('مصممة جرافيك محترفة',470,290,700,52,'#8a6d1f'),
  _gline(820,380,300),
  _H('نبذة عني',470,440,700,58,'#2b1055'),
  _B('مصممة شغوفة بخبرة في تصميم التطبيقات\nوالمواقع والكراسات التعليمية والفيديوهات،\nأحوّل الأفكار إلى تصاميم تليق بعلامتك.',470,540,700,44,'#3d2c07',{align:'right'}),
  _H('الخبرة',470,820,700,58,'#2b1055'),
  _B('مصممة حرة — Designer Inam\n٢٠٢٤ — الآن\nتصميم هويات بصرية وقوالب احترافية',470,920,700,44,'#3d2c07',{align:'right'}),
  _H('التعليم',470,1200,700,58,'#2b1055'),
  _B('بكالوريوس — اسم الجامعة\nسنة التخرج',470,1300,700,44,'#3d2c07',{align:'right'})]),
TC('flag-ig','اقتباس انستغرام فخم 🦋','سوشيال ميديا',1080,1350,_bgS('#2b1055'),[
  _bgImg('bg-notebook',1080,1350),
  _B('✦',490,380,100,60,'#f5d76e'),
  _H('النجاح يبدأ\nبخطوة واثقة',190,480,700,104,'#ffffff'),
  _gline(390,780,300),
  _B('@username  •  Designer Inam',240,850,600,40,'#e9d5ff')]),
TC('flag-story','ستوري نجاح فخم ✨','ستوري وريلز',1080,1920,_bgS('#0b1e3a'),[
  _bgImg('bg-graduation',1080,1920),
  _H('مبارك\nالنجاح',240,700,600,150,'#ffffff'),
  _gline(390,1080,300),
  _B('فخورون بك دائماً 🎓',290,1160,500,54,'#f5d76e'),
  _B('@username',340,1400,400,42,'#dbeafe')]),
TC('flag-timetable','جدول مدرسي أسبوعي 🎒','جدول مدرسي',1754,1240,_bgS('#fffaf2'),[
  _art('school-1',60,40,220), _art('school-4',1480,40,220),
  _H('جدولي المدرسي الأسبوعي',477,70,800,84,'#7c3aed'),
  _B('الاسم: ..............................    الصف: ..............................',527,190,700,44,'#3d2c07'),
  _tbl46([['الحصة','السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس'],
    ['الأولى','','','','','',''],['الثانية','','','','','',''],['الثالثة','','','','','',''],
    ['الرابعة','','','','','',''],['الخامسة','','','','','',''],['السادسة','','','','','','']],
    120,290,1514,760,'#7c3aed',42),
  _B('اضغطي مرتين على أي خلية لتعديلها ✏️',577,1100,600,40,'#8a6d1f')]),
TC('flag-namecard','بطاقة اسم طاولة أنيقة 🌸','بطاقات أسماء وطاولات',1240,874,_bgS('#fdf6f0'),[
  _bgImg('bg-wedding',1240,874),
  _B('✦  أهلاً وسهلاً  ✦',370,240,500,46,'#8a6d1f'),
  _H('الاسم الكريم',220,330,800,104,'#a4133c'),
  _gline(470,500,300),
  _B('طاولة رقم ١',470,550,300,46,'#7a5a4a')]),
TC('flag-price','بوستر أسعار وخدمات 💼','بوستر أسعار وخدمات',1080,1350,_bgS('#2b1055'),[
  _bgImg('bg-notebook',1080,1350),
  _H('خدماتي وأسعاري',190,360,700,92,'#ffffff'),
  _gline(390,500,300),
  _B('تصميم شعار .................... ٢٥ ألف\nمنشور انستغرام .................... ١٠ آلاف\nغلاف كراسة .................... ١٥ ألف\nفيديو قصير .................... ٢٠ ألف',140,570,800,50,'#f3e8ff'),
  _B('للحجز: @username 📩',290,930,500,46,'#f5d76e')]),
TC('flag-menu','قائمة طعام أنيقة 🍽️','قائمة طعام',1080,1350,_bgS('#fdf6f0'),[
  _bgImg('bg-wedding',1080,1350),
  _H('قائمة الطعام',240,340,600,96,'#a4133c'),
  _gline(390,490,300),
  _B('مقبلات .................... ٥ آلاف\nمشاوي مشكلة .................... ١٥ ألف\nبيتزا .................... ١٢ ألف\nعصير طبيعي .................... ٤ آلاف\nحلو اليوم .................... ٦ آلاف',140,560,800,50,'#5b3a3a'),
  _B('بالهناء والشفاء 🌸',340,980,400,44,'#8a6d1f')]),
TC('flag-book','غلاف كتاب فخم 📖','كراسات وكتب',1240,1860,_bgS('#2b1055'),[
  _bgImg('bg-notebook',1240,1860),
  _B('✦  رواية  ✦',420,560,400,50,'#f5d76e'),
  _H('عنوان الكتاب',220,670,800,140,'#ffffff'),
  _gline(420,870,400),
  _B('اسم المؤلفة',420,950,400,56,'#f3e8ff'),
  _B('Designer Inam',420,1300,400,38,'#e9d5ff')]),
];
/* remove primitive programmatic templates, flagship first */
const _PRIMITIVE46 = /^(pro-(nb|book|diary|planner|todo|habits|ig|story|slide|cert|invite|thanks|logo|social|email|website|yt|whiteboard|sheet|ramadan|eid)|wed-|grad-)/;
for (let i = TEMPLATES.length - 1; i >= 0; i--) if (_PRIMITIVE46.test(TEMPLATES[i].id)) TEMPLATES.splice(i, 1);
TEMPLATES.unshift(...FLAG46);
/* ===== Round 53: presentation models + New Year 2027 (owner-supplied) ===== */
const _presTitles53 = ['عرض تقديمي','مقدمة','خلفية','المشاكل','الأهداف','نظرية','تحليل','مناقشة','خاتمة','شكراً لك'];
const _presTpl53 = TC('pres-floral-53','عرض تقديمي وردي 🌸','عروض تقديمية',1920,1080,_bgS('#f7efe6'),
  [_bgImg('bg-pres-floral',1920,1080), _tx('عرض تقديمي',360,330,1200,190,'#16181f',{font:'AL-Gemah-Alhoda',w:700})]);
_presTpl53.pages = _presTitles53.map((title,i) => ({ name: title, objs: [
  _bgImg('bg-pres-floral',1920,1080),
  ...(i===0 ? [_tx(title,360,300,1200,200,'#16181f',{font:'AL-Gemah-Alhoda',w:700}),
               _tx('عنوان العرض  •  اسم المقدّمة',560,620,800,52,'#6b5546',{font:'Amiri',w:600})]
    : i===_presTitles53.length-1 ? [_tx(title,460,380,1000,170,'#16181f',{font:'AL-Gemah-Alhoda',w:700}),
               _tx('شكراً لحسن استماعكم 🌸',560,650,800,52,'#6b5546',{font:'Amiri',w:600})]
    : [_tx(title,660,70,600,120,'#16181f',{font:'AL-Gemah-Alhoda',w:700,align:'right'}),
       _tx('اكتبي محتوى الشريحة هنا…\n• نقطة أولى\n• نقطة ثانية\n• نقطة ثالثة',460,330,1000,54,'#4a3a30',{font:'Amiri',w:600,lh:1.9})]),
]}));
const _cyberTitles53 = ['الأمن السيبراني','ماذا سنتعلّم اليوم؟','قوة كلمة المرور','أربعة أخطار تواجهها كل يوم','اكتشف الفخ في هذه الرسالة','من أين تبدأ أغلب الهجمات؟','خمس عادات تحميك كل يوم','قارن تصرفاتك اليومية','اختبر معلوماتك','شكراً لكم'];
const _cyberTpl53 = TC('pres-cyber-53','عرض الأمن السيبراني 🔐','عروض تقديمية',1920,1080,_bgS('#0a1120'),
  [_bgImg('cyber-1',1920,1080)]);
_cyberTpl53.pages = _cyberTitles53.map((title,i) => { const h=_tx(title,660,60,1100,72,'#ffffff',{font:'Cairo',w:800,align:'right'});
  h.name='عنوان الشريحة (قابل للتعديل)'; h.visible=false;
  return { name: title, objs: [_bgImg('cyber-'+(i+1),1920,1080), h] }; });
const _newYearTpl53 = TC('newyear-2027','سنة جديدة 2027 ✨','دعوات ومناسبات',1080,1920,_bgS('#2b0a3d'),[
  _bgImg('bg-newyear-2027',1080,1920),
  _tx('كل عام وأنتم بخير ✨\nأمنياتي لكم بسنة مليئة\nبالنجاح والفرح والذهبيات',140,1330,800,58,'#f5d76e',{font:'Amiri',w:700,lh:1.8}),
  _tx('الاسم: ............................',240,1680,600,42,'#e9d5ff',{font:'Amiri',w:600}),
]);
TEMPLATES.unshift(_newYearTpl53, _cyberTpl53, _presTpl53);


/* ===== Round 70: professional coloring + designer-grade template expansion ===== */
for (let i = TEMPLATES.length - 1; i >= 0; i--) if (TEMPLATES[i].cat === 'رسوم تلوين') TEMPLATES.splice(i, 1);
const _color70 = [
  ['butterfly','تلوين فراشة مزخرفة 🦋'],['roses','تلوين باقة ورد 🌹'],['elephant','تلوين فيل لطيف 🐘'],
  ['owl','تلوين بومة 🦉'],['mandala','تلوين ماندالا 🌀'],['ramadan','تلوين رمضان وفانوس 🌙'],
  ['hijabi-princess','تلوين أميرة محجبة 👑'],['cat','تلوين قطة لطيفة 🐱'],['peacock','تلوين طاووس 🦚'],
  ['sea-turtle','تلوين عالم البحر 🐢'],['cottage','تلوين بيت الحديقة 🏡'],['unicorn','تلوين يونيكورن 🦄'],
  ['sunflower','تلوين عباد الشمس 🌻'],['eid-mosque','تلوين مسجد العيد 🕌'],
  ['forest-animals','تلوين حيوانات الغابة 🦌'],['balloon','تلوين منطاد 🎈'],
].map(([k, name]) => {
  const g = (window.INAM_GALLERY || []).find(x => x.id === 'color70-' + k) || {};
  const w = 1060, h = Math.round(w * (g.h || 1250) / (g.w || 1000));
  const o = _img('color70-' + k, name, (1240 - w) / 2, 215, w, Math.min(h, 1325));
  o.fit = 'contain';
  return TC('color70-' + k, name, 'رسوم تلوين', 1240, 1754, _bgS('#ffffff'), [
    ..._fr(1240, 1754, 42, '#2b1055'),
    _H(name, 170, 78, 900, 72, '#2b1055'), o,
    _B('الاسم: ..............................    التاريخ: ....................', 220, 1605, 800, 42, '#555555'),
    _B('Designer Inam 🦋', 420, 1675, 400, 32, '#b8860b'),
  ]);
});
const _pro70 = [
TC('p70-bizcard','بطاقة أعمال فاخرة 💼','أعمال وبطاقات',1050,600,_bgG('#1b0738','#4a0e2e',140),[
  _art('gnature-2',60,60,210),..._fr(1050,600,26),
  _H('اسمك هنا',330,95,620,82,'#f5d76e'),_B('المسمى الوظيفي • Designer',330,205,620,40,'#e9d5ff'),
  _gline(430,285,420),
  _B('📞 07XX XXX XXXX\n✉️ your@email.com\n📷 @username',330,330,620,38,'#ffffff',{lh:1.7})]),
TC('p70-flyer','فلاير خدمات تصميم ✨','أعمال وبطاقات',1240,1754,_bgG('#2b1055','#7c3aed',150),[
  _bgImg('bg-notebook',1240,1754),_art('business-1',820,90,320),
  _H('خدمات تصميم\nاحترافية',120,260,820,118,'#ffffff'),
  _B('تطبيقات • مواقع • كراسات • فيديوهات\nهويات بصرية وسوشيال ميديا',120,560,900,50,'#f3e8ff',{lh:1.8}),
  ..._pillTx(330,900,580,'اطلب تصميمك الآن ✨',_gr('#ff8906','#e53170'),'#ffffff',46),
  _B('📞 07XX XXX XXXX   📷 @2ask4',220,1180,800,46,'#f5d76e'),
  _B('Designer Inam 🦋',370,1520,500,44,'#ffffff')]),
TC('p70-logo','شعار أنيق ذهبي 👑','أعمال وبطاقات',1080,1080,_bgG('#12071f','#3b1155',150),[
  _art('gframe-1',290,60,500),_art('gnature-2',415,210,250),
  _H('اسم العلامة',190,640,700,96,'#f5d76e'),
  _B('شعارك المختصر هنا',290,790,500,42,'#e9d5ff')]),
TC('p70-invoice','فاتورة / قائمة أسعار 🧾','أعمال وبطاقات',1240,1754,_bgS('#fffaf2'),[
  ..._fr(1240,1754,44),_art('business-2',90,80,190),
  _H('فاتورة',370,110,500,96,'#2b1055'),
  _B('الاسم: ..............................    التاريخ: ....................',170,300,900,42,'#555555',{align:'right'}),
  _tbl46([['الخدمة','السعر'],['تصميم منشور','......'],['تصميم كراسة','......'],['تصميم فيديو','......'],['المجموع','......']],150,430,940,620,'#7c3aed',46),
  _B('شكراً لتعاملكم معنا 🦋\nللطلب: @2ask4',270,1250,700,46,'#7c3aed',{lh:1.8})]),
TC('p70-sale','منشور تخفيضات 🔥','سوشيال ميديا',1080,1350,_bgG('#7c2d12','#e53170',145),[
  _art('gglitter-2',-60,-40,420,{op:.85}),_art('business-11',700,80,300),
  _H('تخفيضات\nكبرى',140,300,800,150,'#ffffff'),
  _sh('ellipse',340,720,400,400,_gr('#f5d76e','#ff8906'),{shadow:_soft}),
  _tx('50%',390,845,300,130,'#2b1055',{w:900}),
  _B('لفترة محدودة • اطلب الآن',240,1180,600,48,'#ffffff')]),
TC('p70-product','إطلاق منتج جديد 🛍️','سوشيال ميديا',1080,1350,_bgS('#fff7ed'),[
  _sh('ellipse',480,180,760,760,_gr('#ffe3ec','#f5d76e')),
  _art('women-1',480,300,480),_art('roses-1',60,820,300),
  ..._pillTx(90,110,360,'جديد ✨',_gr('#ff8906','#e53170'),'#ffffff',44),
  _H('اسم المنتج',90,300,520,92,'#2b1055'),
  _B('وصف قصير يبرز\nأجمل ما فيه',90,470,480,46,'#7c3aed',{lh:1.7}),
  _B('السعر: ......    اطلب الآن 📩',140,1160,800,50,'#e53170')]),
TC('p70-tips','منشور نصائح 💡','سوشيال ميديا',1080,1350,_bgG('#0f0e17','#2b1055',150),[
  _art('ideas-1',760,60,260),_H('٣ نصائح ذهبية',140,120,800,96,'#f5d76e'),
  ...[['١','النصيحة الأولى هنا'],['٢','النصيحة الثانية هنا'],['٣','النصيحة الثالثة هنا']].flatMap((t,i)=>[
    _sh('rrect',110,330+i*280,860,220,'rgba(255,255,255,.94)',{rad:36,shadow:_soft}),
    _sh('ellipse',830,375+i*280,120,120,_gr('#ff8906','#e53170')),
    _tx(t[0],830,400+i*280,120,64,'#ffffff',{w:900}),
    _B(t[1],160,405+i*280,620,52,'#2b1055')]),
  _B('@2ask4 • Designer Inam',290,1220,500,38,'#cbb8ff')]),
TC('p70-review','آراء عملائنا ⭐','سوشيال ميديا',1080,1080,_bgS('#fffaf2'),[
  _art('roses-1',40,40,240),_art('roses-2',800,40,240),_H('آراء عملائنا',240,150,600,84,'#2b1055'),
  _tx('★★★★★',290,300,500,76,'#d4af37',{w:900}),
  _B('«اكتب رأي العميل هنا،\nتجربة جميلة تستحق المشاركة»',190,470,700,54,'#555555',{lh:1.8}),
  _B('— اسم العميلة',340,760,400,44,'#e53170')]),
TC('p70-story-sale','ستوري عرض خاص 🎁','ستوري وريلز',1080,1920,_bgG('#2b1055','#e53170',160),[
  _art('gglitter-6',620,80,420,{op:.9}),_art('women-2',240,560,600),
  _H('عرض خاص\nاليوم فقط',140,180,800,120,'#ffffff'),
  ..._pillTx(290,1330,500,'خصم 50% 🔥',_gr('#f5d76e','#ff8906'),'#2b1055',54),
  _B('اسحب للأعلى للطلب 📩\n@2ask4',240,1560,600,48,'#ffffff',{lh:1.8})]),
TC('p70-yt-thumb','صورة مصغرة يوتيوب ▶️','يوتيوب',1280,720,_bgG('#12071f','#7c3aed',140),[
  _art('social-3',880,120,340),_art('gglitter-2',-40,420,300,{op:.8}),
  _H('عنوان الفيديو\nالمشوّق هنا!',70,150,780,104,'#ffffff'),
  ..._pillTx(90,520,420,'شاهد الآن ▶️',_gr('#e53170','#ff8906'),'#ffffff',44)]),
TC('p70-yt-banner','بانر قناة يوتيوب 🎬','يوتيوب',2048,1152,_bgG('#1b0738','#4a0e2e',140),[
  _art('gnature-2',160,300,420),_art('roses-2',1520,620,420),
  _H('اسم القناة',574,360,900,150,'#f5d76e'),
  _B('تصميم • إبداع • محتوى جديد كل أسبوع',574,580,900,54,'#e9d5ff')]),
TC('p70-baby','مولود جديد 👶','دعوات ومناسبات',1080,1350,_bgS('#fff5f7'),[
  _art('roses-3',390,60,300),_art('bfly-1',90,180,220),_art('bfly-2',770,180,220),
  _H('أهلاً بالمولود',190,430,700,96,'#be185d'),
  _B('اسم المولود\nالتاريخ: ....................\nبارك الله لكم فيه 🤍',240,620,600,52,'#555555',{lh:1.9})]),
TC('p70-birthday','عيد ميلاد سعيد 🎂','دعوات ومناسبات',1080,1350,_bgG('#7c3aed','#e53170',150),[
  _art('anim-1',290,420,500),_art('gglitter-1',60,60,300,{op:.9}),_art('gglitter-3',720,60,300,{op:.9}),
  _H('عيد ميلاد سعيد',140,150,800,104,'#ffffff'),
  _B('اسم صاحب عيد الميلاد\nالعمر: ......    التاريخ: ....................',190,1020,700,52,'#ffffff',{lh:1.9})]),
TC('p70-bookmark-gold','فاصل كتاب ذهبي 🔖','فواصل كتب',600,1800,_bgG('#1b0738','#4a0e2e',160),[
  _art('gnature-2',110,140,380),..._fr(600,1800,30),
  _H('اقرأ\nواستمتع',100,700,400,92,'#f5d76e'),
  _B('Designer Inam 🦋',100,1500,400,38,'#e9d5ff')]),
TC('p70-bookmark-rose','فاصل كتاب ورد 🌹','فواصل كتب',600,1800,_bgS('#fff5f7'),[
  _art('roses-3',60,120,480),..._fr(600,1800,30,'#e53170'),
  _H('كتابي\nرفيقي',100,760,400,92,'#be185d'),
  _B('الاسم: ....................',80,1500,440,40,'#555555')]),
TC('p70-slide-title','شريحة عنوان عرض 🎬','عروض تقديمية',1920,1080,_bgG('#12071f','#3b1155',145),[
  _art('gframe-2',1260,140,520),_art('gnature-2',1400,300,240),
  _H('عنوان العرض',160,300,1000,140,'#f5d76e'),
  _B('اسم المقدّمة • المادة • الصف',160,540,1000,54,'#e9d5ff')]),
TC('p70-slide-content','شريحة محتوى 📝','عروض تقديمية',1920,1080,_bgS('#fffaf2'),[
  _art('roses-4',1560,60,300),..._fr(1920,1080,40),
  _H('عنوان الشريحة',160,110,1100,96,'#2b1055'),
  _B('• النقطة الأولى هنا\n• النقطة الثانية هنا\n• النقطة الثالثة هنا\n• النقطة الرابعة هنا',220,320,1300,58,'#333333',{align:'right',lh:2})]),
TC('p70-slide-chart','شريحة أرقام وإنجازات 📊','عروض تقديمية',1920,1080,_bgG('#0f0e17','#2b1055',150),[
  _H('إنجازاتنا بالأرقام',460,110,1000,96,'#f5d76e'),
  ...[['+100','مشروع'],['50','عميلة'],['98%','رضا العملاء']].flatMap((t,i)=>[
    _sh('rrect',180+i*560,380,480,380,'rgba(255,255,255,.95)',{rad:44,shadow:_soft}),
    _tx(t[0],180+i*560,470,480,110,'#e53170',{w:900}),
    _B(t[1],180+i*560,630,480,50,'#2b1055')])]),
TC('p70-salon','صالون تجميل 💅','مطاعم وخدمات',1080,1350,_bgS('#fff5f7'),[
  _art('women-3',440,120,560),_art('roses-5',60,900,320),
  _H('صالون\nالجمال',90,220,500,110,'#be185d'),
  _B('شعر • مكياج • أظافر • عناية بالبشرة',140,760,800,48,'#7c3aed'),
  ..._pillTx(290,1080,500,'احجزي موعدك 📩',_gr('#e53170','#ff8906'),'#ffffff',46)]),
TC('p70-restaurant','عرض مطعم 🍽️','مطاعم وخدمات',1080,1350,_bgG('#431407','#b45309',150),[
  _art('business-4',290,380,500),
  _H('عرض اليوم',240,140,600,110,'#f5d76e'),
  _B('اسم الطبق الشهي\nالسعر: ...... فقط',190,950,700,56,'#ffffff',{lh:1.8}),
  _B('للطلب: 07XX XXX XXXX 📞',240,1200,600,46,'#fde68a')]),
TC('p70-fitness','تمرين اليوم 💪','مطاعم وخدمات',1080,1350,_bgG('#052e16','#15803d',150),[
  _art('anim-12',290,420,500),
  _H('تمرين اليوم',240,150,600,104,'#ffffff'),
  _B('• تمرين أول: ......\n• تمرين ثانٍ: ......\n• تمرين ثالث: ......',240,960,600,50,'#dcfce7',{align:'right',lh:1.9})]),
TC('p70-realestate','عقار للبيع 🏠','مطاعم وخدمات',1080,1350,_bgS('#eff6ff'),[
  _art('flat-13',290,260,500),
  ..._pillTx(90,100,380,'للبيع 🏠',_gr('#2563eb','#06b6d4'),'#ffffff',46),
  _H('بيت أحلامك',190,900,700,92,'#1e3a8a'),
  _B('الموقع: ....................    السعر: ....................\nللاستفسار: 07XX XXX XXXX',140,1060,800,46,'#333333',{lh:1.8})]),
TC('p70-worksheet-math','ورقة عمل رياضيات ➕','أطفال وحروف',1240,1754,_bgS('#ffffff'),[
  _art('school-1',90,70,220),_art('gschool-1',930,70,220),..._fr(1240,1754,42,'#2563eb'),
  _H('ورقة عمل رياضيات',270,110,700,84,'#1e3a8a'),
  _B('الاسم: ..............................    الصف: ....................',220,300,800,44,'#555555'),
  _B('٣ + ٥ = ......        ٧ + ٢ = ......\n٩ - ٤ = ......        ٦ + ٦ = ......\n٨ - ٣ = ......        ٤ + ٤ = ......\n١٠ - ٥ = ......      ٢ + ٩ = ......',220,520,800,64,'#111111',{lh:2.4}),
  _B('أحسنت يا بطل ⭐',370,1450,500,52,'#d97706')]),
TC('p70-worksheet-arabic','ورقة عمل لغة عربية ✍️','أطفال وحروف',1240,1754,_bgS('#fffaf2'),[
  _art('school-2',90,70,220),_art('hijabi-1',930,70,220),..._fr(1240,1754,42,'#be185d'),
  _H('ورقة عمل لغة عربية',270,110,700,84,'#831843'),
  _B('الاسم: ..............................    الصف: ....................',220,300,800,44,'#555555'),
  _B('اكتب الحرف الناقص:\nبـ ...... ب        تـ ...... ح\nشـ ...... س        قـ ...... ر\n\nكوّن كلمة من الحروف:\nم ـ د ـ ر ـ س ـ ة = ....................',220,500,800,58,'#111111',{lh:2.1}),
  _B('رائع يا مبدعة 🌸',370,1500,500,52,'#be185d')]),
];
TEMPLATES.push(..._color70, ..._pro70);


/* ===== Round 79: adult professional book-cover templates (3 per subject) ===== */
const _cover79 = (id,name,bg,objs) => TC(id,name,'📚 أغلفة كتب',1240,1754,bg,objs);
TEMPLATES.push(
 _cover79('cover79-arabic-1','غلاف لغة عربية ملكي ✍️',_bgG('#1b0738','#4c1d95',160),[
  _art('arabic79-4',820,60,360,{op:.9}),_art('arabic79-2',270,430,700),_art('arabic79-1',70,1180,340),..._fr(1240,1754,44,'#f5d76e'),
  ..._pillTx(420,120,400,'اللغة العربية',_gr('#d4af37','#f5d76e'),'#2b1055',42),
  _H('اللغة\nالعربية',220,1080,800,150,'#ffffff'),_B('نحو • صرف • بلاغة • أدب',320,1400,600,46,'#f5d76e'),
  ..._nameBox(370,1500,500,['الاسم: ............................'])]),
 _cover79('cover79-arabic-2','غلاف لغة عربية مخطوطة 📜',_bgS('#fdf6e3'),[
  _art('arabic79-3',170,300,900),_art('arabic79-5',820,1150,330),_art('arabic79-8',90,1120,240),..._fr(1240,1754,44,'#b8860b'),
  _tx('اللغة العربية',220,110,800,110,'#5b21b6',{font:'Amiri',w:700}),
  _B('لغة الضاد… جمال البيان وروعة التعبير',220,900,800,52,'#7c2d12'),
  ..._nameBox(320,1050,600,['الاسم: ............................','الصف: ............................'])]),
 _cover79('cover79-arabic-3','غلاف لغة عربية مكتبة 📚',_bgG('#042f2e','#0f766e',155),[
  _art('arabic79-7',320,520,600),_art('arabic79-6',60,1250,380),_art('arabic79-4',880,90,300,{op:.85}),..._fr(1240,1754,44,'#f5d76e'),
  _tx('كراسة\nاللغة العربية',220,120,800,120,'#ffffff',{font:'Reem Kufi',w:800,lh:1.25}),
  _B('قراءة • كتابة • إملاء • تعبير',320,1180,600,48,'#ccfbf1'),
  ..._nameBox(370,1400,500,['الاسم: ............................'])]),
 _cover79('cover79-chem-1','غلاف كيمياء مختبر 🧪',_bgG('#071a2e','#0e4a6e',160),[
  _art('chem79-1',250,480,740),_art('chem79-2',830,90,340),_art('chem79-4',70,1250,360),..._fr(1240,1754,44,'#22d3ee'),
  ..._pillTx(470,110,300,'الكيمياء',_gr('#06b6d4','#7c3aed'),'#ffffff',44),
  _tx('الكيمياء',220,1080,800,140,'#ffffff',{font:'Cairo',w:900}),
  _B('تفاعلات • عناصر • مركبات',320,1280,600,48,'#a5f3fc'),
  ..._nameBox(370,1420,500,['الاسم: ............................'])]),
 _cover79('cover79-chem-2','غلاف كيمياء جدول دوري ⚗️',_bgS('#f5f3ff'),[
  _art('chem79-3',220,430,800),_art('chem79-4',760,1180,400),_art('chem79-8',70,1200,360),..._fr(1240,1754,44,'#7c3aed'),
  _tx('الكيمياء',220,110,800,120,'#4c1d95',{font:'Reem Kufi',w:800}),
  _B('الجدول الدوري والروابط الكيميائية',220,980,800,50,'#6d28d9'),
  ..._nameBox(320,1080,600,['الاسم: ............................','الصف: ............................'])]),
 _cover79('cover79-chem-3','غلاف كيمياء ذرة وتفاعل ⚛️',_bgG('#2b0738','#701a4d',160),[
  _art('chem79-5',300,400,640),_art('chem79-7',300,1020,640),..._fr(1240,1754,44,'#f0abfc'),
  _H('عالم\nالكيمياء',220,90,800,120,'#ffffff'),_B('من الذرة إلى التفاعل',370,1580,500,46,'#fbcfe8')]),
 _cover79('cover79-phys-1','غلاف فيزياء ذرة وكون 🌌',_bgG('#050816','#1e1b4b',160),[
  _art('phys79-1',270,420,700),_art('phys79-7',720,1150,440),_art('phys79-3',60,1200,380),..._fr(1240,1754,44,'#f5d76e'),
  _tx('الفيزياء',220,110,800,140,'#ffffff',{font:'Cairo',w:900}),
  _B('طاقة • حركة • ضوء • كون',320,1050,600,50,'#c7d2fe'),
  ..._nameBox(320,1180,600,['الاسم: ............................'])]),
 _cover79('cover79-phys-2','غلاف فيزياء ضوء ومغناطيس 🧲',_bgS('#fffaf2'),[
  _art('phys79-3',220,380,800),_art('phys79-4',700,1050,460),_art('phys79-2',70,1100,420),..._fr(1240,1754,44,'#d97706'),
  _tx('الفيزياء',220,110,800,120,'#7c2d12',{font:'Amiri',w:700}),
  _B('الضوء والمغناطيسية والحركة',220,900,800,52,'#9a3412'),
  ..._nameBox(370,1550,500,['الاسم: ............................'])]),
 _cover79('cover79-phys-3','غلاف فيزياء كهرباء وبندول 💡',_bgG('#042f2e','#155e75',155),[
  _art('phys79-5',250,430,740),_art('phys79-6',800,1120,360),_art('phys79-8',60,1180,420),..._fr(1240,1754,44,'#67e8f9'),
  _tx('كراسة\nالفيزياء',220,90,800,120,'#ffffff',{font:'Reem Kufi',w:800,lh:1.25}),
  _B('كهرباء • صوت • اهتزاز',370,1040,500,48,'#cffafe'),
  ..._nameBox(370,1400,500,['الاسم: ............................'])]),
 _cover79('cover79-bio-1','غلاف أحياء DNA وبومة 🧬',_bgG('#052e16','#14532d',160),[
  _art('bio79-1',120,430,520),_art('bio79-7',600,430,520),_art('bio79-4',420,1120,400),..._fr(1240,1754,44,'#f5d76e'),
  _H('الأحياء',220,110,800,140,'#ffffff'),_B('خلية • وراثة • بيئة • حياة',320,1000,600,50,'#bbf7d0'),
  ..._nameBox(370,1520,500,['الاسم: ............................'])]),
 _cover79('cover79-bio-2','غلاف أحياء مجهر ونبات 🔬',_bgS('#f0fdf4'),[
  _art('bio79-2',270,380,700),_art('bio79-5',700,1100,460),_art('bio79-6',70,1120,420),..._fr(1240,1754,44,'#16a34a'),
  _tx('الأحياء',220,110,800,120,'#14532d',{font:'Cairo',w:900}),
  _B('من الخلية إلى الكائن الحي',220,980,800,52,'#166534'),
  ..._nameBox(320,1080,600,['الاسم: ............................','الصف: ............................'])]),
 _cover79('cover79-bio-3','غلاف أحياء قلب ودماغ 🫀',_bgG('#2b0738','#5b21b6',160),[
  _art('bio79-3',110,450,500),_art('bio79-8',630,450,500),_art('bio79-6',420,1080,400),..._fr(1240,1754,44,'#f0abfc'),
  _tx('علم\nالأحياء',220,80,800,120,'#ffffff',{font:'Amiri',w:700,lh:1.25}),
  _B('جسم الإنسان والجهاز العصبي',320,1420,600,48,'#e9d5ff'),
  ..._nameBox(370,1520,500,['الاسم: ............................'])]),
);

/* ===== Round 86: قوالب مشابهة جديدة بطبقات حقيقية قابلة للتعديل (بدل قوالب الصور 81-84 المحذوفة) ===== */
const _ln86=(x,y,w,col='#d8cfc0')=>_sh('line',x,y,w,3,'none',{stroke:{enabled:true,color:col,width:3}});
const _sec86=(t,x,y,w,col='#2b1055')=>_tx(t,x,y,w,40,col,{font:'Cairo',w:900,align:'right'});
const _body86=(t,x,y,w,fs=30,col='#444444')=>_tx(t,x,y,w,fs,col,{font:'Cairo',w:500,align:'right',lh:1.55});
const _lines86=(x,y,w,n,gap,col='#e8c9d4')=>Array.from({length:n},(_,i)=>_ln86(x,y+i*gap,w,col));
const _photoBox86=(x,y,w,h,label)=>[_sh('rrect',x,y,w,h,'#efe9df',{rad:24,stroke:{enabled:true,color:'#c9b896',width:4}}),
  _tx('🖼️',x,y+h/2-70,w,72,'#b39b6d'),_tx(label,x+20,y+h/2+20,w-40,30,'#8a764f',{font:'Cairo',w:700})];
TEMPLATES.push(
 /* سيرة ذاتية مع صورة — كل النصوص طبقات قابلة للتعديل */
 TC('cv86-photo','سيرة ذاتية مع صورة 📄','📄 سيرة ذاتية',1240,1754,_bgS('#ffffff'),[
  _sh('rect',0,0,1240,26,'#c9b896'),_sh('rect',70,60,120,120,'#e7dcc8'),
  _tx('اكتب الاسم الكامل',70,215,700,72,'#222222',{font:'Cairo',w:900,align:'left'}),
  _tx('المسمى الوظيفي',72,305,700,42,'#6b5b45',{font:'Cairo',w:600,align:'left'}),
  ..._photoBox86(860,60,310,380,'اضغطي واستبدلي بصورتج'),
  _ln86(70,385,720,'#333333'),
  _body86('📞 رقم الهاتف\n✉️ البريد الإلكتروني',70,410,340,29),
  _body86('🌐 الموقع الإلكتروني\n📍 العنوان',430,410,340,29),
  _ln86(70,525,720,'#333333'),
  _sec86('الخبرة العملية',70,565,720),_sec86('الملخص',840,565,330),
  _body86('المسمى الوظيفي        2020 – 2023\nاسم الشركة | المدينة\n• اكتبي أهم إنجاز هنا\n• اكتبي مهمة أو نتيجة هنا\n• اكتبي مهارة استخدمتيها هنا',70,625,720,30),
  _body86('اكتبي ملخصاً قصيراً عن خبرتج ومهاراتج وأهم نقاط قوتج هنا.',840,625,330,29),
  _body86('المسمى الوظيفي السابق   2019 – 2021\nاسم الشركة | المدينة\n• اكتبي أهم إنجاز هنا\n• اكتبي مهمة أو نتيجة هنا',70,900,720,30),
  _sec86('التعليم',840,900,330),
  _body86('اسم الشهادة\nاسم الجامعة\n2016 – 2020',840,960,330,29),
  _sec86('المهارات',840,1140,330),
  _body86('• مهارة أولى\n• مهارة ثانية\n• مهارة ثالثة\n• مهارة رابعة\n• مهارة خامسة',840,1200,330,29),
  _sec86('المراجع',70,1200,720),
  _body86('اسم المرجع الأول — المنصب\n📞 رقم الهاتف   ✉️ البريد',70,1260,720,29),
  _body86('اسم المرجع الثاني — المنصب\n📞 رقم الهاتف   ✉️ البريد',70,1380,720,29),
  _sec86('اللغات',840,1470,330),
  _body86('• العربية\n• الإنجليزية',840,1530,330,29),
  _sh('rect',0,1690,1240,64,'#e7dcc8')]),
 /* سيرة ذاتية بسيطة */
 TC('cv86-minimal','سيرة ذاتية بسيطة 📄','📄 سيرة ذاتية',1240,1754,_bgS('#ffffff'),[
  _tx('اكتب الاسم الكامل',170,90,900,78,'#222222',{font:'Cairo',w:900}),
  _tx('المسمى الوظيفي',170,190,900,42,'#555555',{font:'Cairo',w:600}),
  _body86('📞 رقم الهاتف      ✉️ البريد الإلكتروني      📍 العنوان',120,260,1000,29),
  _ln86(120,330,1000,'#333333'),
  _sec86('نبذة عني',120,365,1000),
  _body86('اكتبي نبذة قصيرة عنج وعن خبرتج ومهاراتج هنا، بسطرين أو ثلاثة أسطر واضحة.',120,425,1000,31),
  _ln86(120,545,1000,'#999999'),
  _sec86('التعليم',120,580,1000),
  _body86('اسم الجامعة | 2020 – 2024\nاسم الشهادة أو التخصص\nاكتبي تفاصيل دراستج هنا.',120,640,1000,30),
  _body86('اسم الجامعة | 2016 – 2020\nاسم الشهادة أو التخصص\nاكتبي تفاصيل دراستج هنا.',120,820,1000,30),
  _ln86(120,1000,1000,'#999999'),
  _sec86('الخبرة العملية',120,1035,1000),
  _body86('اسم الشركة | 2022 – الآن\nالمسمى الوظيفي\nاكتبي مهامج وإنجازاتج هنا.',120,1095,1000,30),
  _body86('اسم الشركة | 2020 – 2022\nالمسمى الوظيفي\nاكتبي مهامج وإنجازاتج هنا.',120,1275,1000,30),
  _ln86(120,1455,1000,'#999999'),
  _sec86('المهارات',120,1490,1000),
  _body86('• مهارة أولى          • مهارة ثانية          • مهارة ثالثة\n• مهارة رابعة          • مهارة خامسة          • مهارة سادسة',120,1550,1000,30),
  _sh('rect',0,1690,1240,64,'#666666')]),
 /* إعلانات سوشيال بطبقات */
 TC('ad86-home','إكسسوارات منزلية 🏠','سوشيال ميديا',1640,924,_bgS('#ecd3b3'),[
  _sh('rrect',60,60,760,804,'none',{rad:8,stroke:{enabled:true,color:'#a05c1e',width:5}}),
  ..._photoBox86(110,110,660,704,'حطي صورة المنتج هنا'),
  _tx('+150',900,130,640,150,'#222222',{font:'Amiri',w:700,align:'right'}),
  _tx('إكسسوارات منزلية\nمصغّرة جديدة',900,320,640,72,'#222222',{font:'Cairo',w:800,align:'right',lh:1.4}),
  _tx('اكتبي اسم المتجر هنا',900,760,640,38,'#5b3a1e',{font:'Cairo',w:700,align:'right'})]),
 TC('ad86-drink','مشروب خاص 🍹','سوشيال ميديا',1640,924,_bgG('#3f4d1e','#93a84b',135),[
  _sh('rrect',70,70,1500,784,'rgba(255,255,255,.92)',{rad:36}),
  ..._photoBox86(110,110,560,704,'حطي صورة المشروب هنا'),
  _sh('rrect',710,110,820,704,_gr('#5a6b2f','#a8bc62'),{rad:28}),
  _tx('مشروب خاص',760,170,720,96,'#ffffff',{font:'Cairo',w:900,align:'right'}),
  _tx('مصنوع من مكونات مختارة\nعالية الجودة لتقديم نكهة\nمنعشة ومثالية',760,320,720,52,'#ffffff',{font:'Cairo',w:600,align:'right',lh:1.6}),
  ..._btn(1010,660,380,'اشتري الآن','#ffffff','#5a6b2f'),
  _tx('📞 رقم الهاتف',760,682,240,34,'#ffffff',{font:'Cairo',w:700,align:'right'})]),
 TC('ad86-coffee','قهوة دافئة ☕','سوشيال ميديا',1640,924,_bgG('#4a2417','#a9714b',135),[
  _sh('rrect',70,70,1500,784,'rgba(255,255,255,.94)',{rad:36}),
  ..._photoBox86(110,110,560,704,'حطي صورة القهوة هنا'),
  _sh('rrect',710,110,820,704,_gr('#6b3a2a','#c08a5e'),{rad:28}),
  _tx('قهوة دافئة',760,170,720,96,'#ffffff',{font:'Cairo',w:900,align:'right'}),
  _tx('أضيفي الدفء إلى أجوائج واستمتعي\nبكل لحظة من الهدوء مع فنجان\nمن قهوتج المفضلة اللذيذة',760,320,720,48,'#ffffff',{font:'Cairo',w:600,align:'right',lh:1.6}),
  ..._btn(1010,660,380,'اشتري الآن','#ffffff','#6b3a2a'),
  _tx('📞 رقم الهاتف',760,682,240,34,'#ffffff',{font:'Cairo',w:700,align:'right'})]),
 /* عروض تقديمية */
 TC('slide86-desk','ولدت لتشرق ✨','عروض تقديمية',1640,924,_bgG('#141414','#3a3a3a',135),[
  _art('gold85-2',1180,90,340,{op:.95}),_art('gold85-1',90,620,300,{op:.9}),
  _tx('وُلدتُ لأُشرق.',220,330,900,110,'#ffffff',{font:'AL-Gemah-Alhoda',w:700,align:'right'}),
  _tx('اكتبي عنوان العرض أو اسمج هنا',220,500,900,44,'#f5d76e',{font:'Cairo',w:700,align:'right'})]),
 TC('slide86-idea','ربط العقول 💡','عروض تقديمية',1640,924,_bgS('#eef2fb'),[
  _sh('ellipse',1180,-260,760,760,'#7b93d9',{op:.85}),_sh('ellipse',-300,560,620,620,'#7b93d9',{op:.7}),
  _art('gold85-4',1120,180,380),
  _tx('ربط العقول،\nتشكيل المستقبل',120,190,820,96,'#2c4a8a',{font:'Cairo',w:900,align:'right',lh:1.35}),
  _tx('اكتبي وصف العرض هنا بسطرين واضحين\nعن الفكرة والهدف منها',120,470,820,42,'#3d5a99',{font:'Cairo',w:600,align:'right',lh:1.6})]),
 /* ملاحظات */
 TC('note86-pink','ملاحظة وردية 🌸','مذكرات ومخططات',1240,1754,_bgS('#ffffff'),[
  _art('roseframe-1',900,-40,380),_art('roseframe-5',-60,1420,360),
  _tx('ملاحظة',320,80,600,110,'#222222',{font:'AL-Gemah-Alhoda',w:700}),
  _sh('rrect',110,240,1020,86,'#fdeef2',{rad:16}),
  _tx('التاريخ: اكتبي التاريخ هنا',150,262,600,40,'#be185d',{font:'Cairo',w:700,align:'right'}),
  _tx('S  M  T  W  T  F  S',700,262,390,36,'#555555',{font:'Cairo',w:600}),
  ..._lines86(110,420,1020,15,82),
  _tx('اكتبي ملاحظتج هنا',150,390,940,42,'#9d4e5e',{font:'Cairo',w:600,align:'right'})]),
 TC('note86-notes','ملاحظات Notes 🌷','مذكرات ومخططات',1240,1754,_bgS('#fffaf2'),[
  _sh('rrect',90,90,1060,1574,'none',{rad:24,stroke:{enabled:true,color:'#b06a7a',width:5}}),
  _sh('pill',90,70,520,110,'#f6c6d3'),
  _tx('Notes',150,92,400,62,'#7a3b4d',{font:'Amiri',w:700,align:'left'}),
  _art('roses-2',920,40,300),_art('roses-5',60,1420,320),
  ..._lines86(180,430,880,8,150,'#c9a0aa'),
  _tx('اكتبي ملاحظاتج هنا',180,380,880,44,'#9d4e5e',{font:'Cairo',w:600,align:'right'})]),
 TC('note86-yellow','ملاحظات ورد أصفر 🌼','مذكرات ومخططات',1240,1754,_bgS('#dbeafe'),[
  _art('roses-9',-40,-40,340),_art('roses-12',950,1400,340),
  _sh('rrect',80,80,1080,1594,'#ffffff',{rad:44,stroke:{enabled:true,color:'#2f5d50',width:6}}),
  _tx('ملاحظاتي 🌼',320,130,600,72,'#2f5d50',{font:'Cairo',w:900}),
  ..._lines86(170,330,900,9,140,'#7fa89c'),
  _tx('اكتبي هنا',170,285,900,42,'#2f5d50',{font:'Cairo',w:600,align:'right'})]),
 /* أغلفة دفاتر */
 TC('cover86-floral','غلاف دفتر ورد 🌸','📚 أغلفة كراسات',1600,1035,_bgS('#fff7f9'),[
  _sh('rect',760,0,80,1035,'#c97b63'),
  _art('roseframe-2',60,60,640),_art('roseframe-6',900,60,640),
  _sh('rrect',930,300,560,300,'#ffffff',{rad:36,stroke:{enabled:true,color:'#c97b63',width:8}}),
  _tx('NOTEBOOK',960,360,500,72,'#b06a52',{font:'Cairo',w:900}),
  _tx('اكتبي الاسم هنا',960,470,500,44,'#8a5a48',{font:'Cairo',w:700})]),
 TC('cover86-kitten','غلاف دفتر قطة 🐱','📚 أغلفة كراسات',1600,1131,_bgS('#fff1f2'),[
  _sh('rect',760,0,80,1131,'#f08a6b'),
  _tx('🐱',180,330,400,260,'#e0654f'),_tx('be happy ♡',180,640,400,64,'#f08a6b',{font:'Amiri',w:700}),
  _tx('🐱',1020,240,400,300,'#e0654f'),
  _sh('pill',930,620,560,130,'#f08a6b'),
  _tx('Notebook',960,652,500,64,'#ffffff',{font:'Cairo',w:900}),
  _tx('اكتبي الاسم هنا',960,800,500,46,'#c2503a',{font:'Cairo',w:700})]),
 TC('cover86-bunny','غلاف دفتر أرنب 🐰','📚 أغلفة كراسات',1600,1035,_bgS('#fdf4ff'),[
  _sh('rect',760,0,80,1035,'#c084c8'),
  _tx('🐰',140,420,440,300,'#9d4e8e'),_tx('💗 🌈 ⭐',140,140,440,72,'#e879c6'),
  _tx('🐰',1040,520,420,300,'#9d4e8e'),_tx('⭐ 🌈',1120,90,380,80,'#f5c542'),
  _sh('rrect',980,240,460,150,'#f6c6e3',{rad:36,stroke:{enabled:true,color:'#c084c8',width:6}}),
  _tx('اكتبي الاسم هنا',1000,285,420,48,'#9d4e8e',{font:'Cairo',w:800})]),
 /* بدائل قوالب PDF بطبقات */
 TC('nb86-cover','غلاف كراسة وردي 🌸','📚 أغلفة كراسات',1240,1754,_bgG('#fdf2f8','#fbcfe8',150),[
  _art('roseframe-3',270,180,700),_art('bfly-2',90,1300,300),_art('bfly-5',860,1300,300),
  _H('كراستي',320,980,600,120,'#be185d'),
  _tx('اكتبي المادة هنا',320,1140,600,52,'#9d4e5e',{font:'Cairo',w:700}),
  ..._nameBox(320,1300,600,['اكتبي الاسم هنا','اكتبي الصف هنا'])]),
 TC('diary86-cover','غلاف مفكرة 📓','📚 أغلفة كراسات',1600,1035,_bgG('#2b1055','#7c3aed',140),[
  _art('gframe-16',1010,90,460),_art('gold85-8',110,620,300),
  _H('مفكرتي',140,200,700,120,'#ffffff'),
  _tx('اكتبي السنة هنا',140,370,700,56,'#f5d76e',{font:'Cairo',w:800,align:'right'}),
  _tx('اكتبي الاسم هنا',140,760,700,48,'#e9d5ff',{font:'Cairo',w:700,align:'right'})]),
 TC('alpha86','أوراق حروف إنجليزية 🔤','أطفال وحروف',1240,1754,_bgS('#ffffff'),[
  _tx('Alphabet 🔤',220,70,800,84,'#6d28d9',{font:'Cairo',w:900}),
  _tx('اكتبي الاسم هنا',320,180,600,44,'#555555',{font:'Cairo',w:700}),
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').flatMap((c,i)=>{
    const x=110+(i%4)*270,y=300+Math.floor(i/4)*200;
    return [_sh('rrect',x,y,230,170,'#f5f3ff',{rad:28,stroke:{enabled:true,color:'#c4b5fd',width:4}}),
      _tx(c+' '+c.toLowerCase(),x,y+34,230,72,'#4c1d95',{font:'Cairo',w:900})];})]),
 TC('form86-school','استمارة مدرسية 🏫','أعمال وبطاقات',1240,1754,_bgS('#ffffff'),[
  _sh('rect',0,0,1240,190,'#1e3a5f'),
  _tx('استمارة تسجيل طالب',220,55,800,68,'#ffffff',{font:'Cairo',w:900}),
  ...['اسم الطالب','الصف','تاريخ الولادة','اسم ولي الأمر','رقم الهاتف','العنوان','المدرسة السابقة','ملاحظات'].flatMap((f,i)=>{
    const y=300+i*165;
    return [_tx(f+':',760,y,360,44,'#1e3a5f',{font:'Cairo',w:800,align:'right'}),
      _sh('rrect',120,y-8,600,86,'#f8fafc',{rad:18,stroke:{enabled:true,color:'#cbd5e1',width:3}}),
      _tx('اكتبي هنا',150,y+14,540,38,'#94a3b8',{font:'Cairo',w:600,align:'right'})];})]),
 TC('book86-color','غلاف كتاب ملوّن 📚','📚 أغلفة كتب',1240,1754,_bgG('#0ea5e9','#7c3aed',145),[
  _art('gframe-6',320,150,600),_art('gold85-1',120,1250,320),_art('gold85-3',820,1250,320),
  _H('اكتبي عنوان\nالكتاب هنا',220,830,800,110,'#ffffff'),
  _tx('اكتبي اسم المؤلفة هنا',320,1120,600,50,'#e0f2fe',{font:'Cairo',w:700})]),
 TC('meal86','مخطط وجبات أسبوعي 🥗','مذكرات ومخططات',1240,1754,_bgS('#fffaf2'),[
  _tx('مخطط وجباتي الأسبوعي 🥗',170,70,900,68,'#3f6212',{font:'Cairo',w:900}),
  _tx('اكتبي الأسبوع هنا',320,165,600,42,'#65a30d',{font:'Cairo',w:700}),
  _tbl46([['اليوم','الفطور','الغداء','العشاء'],
    ['السبت','اكتبي هنا','اكتبي هنا','اكتبي هنا'],['الأحد','اكتبي هنا','اكتبي هنا','اكتبي هنا'],
    ['الاثنين','اكتبي هنا','اكتبي هنا','اكتبي هنا'],['الثلاثاء','اكتبي هنا','اكتبي هنا','اكتبي هنا'],
    ['الأربعاء','اكتبي هنا','اكتبي هنا','اكتبي هنا'],['الخميس','اكتبي هنا','اكتبي هنا','اكتبي هنا'],
    ['الجمعة','اكتبي هنا','اكتبي هنا','اكتبي هنا']],90,270,1060,1250,'#65a30d',40)]),
);

/* ===== Round 88: دعوات فخمة إلكترونية — مستوحاة من أنماط Pinterest (قوس ذهبي، ورود زوايا، مساحة بيضاء، بطاقة تفاصيل) بتصميم أصلي طبقي ===== */
const _div88=(y,col='#c9973f')=>[_sh('line',300,y,480,3,'none',{stroke:{enabled:true,color:col,width:3}}),
  _sh('diamond',522,y-17,36,36,col),_sh('ellipse',272,y-7,16,16,col),_sh('ellipse',792,y-7,16,16,col)];
const _date88=(y,col,sub)=>[
  _tx('اليوم',150,y,220,34,sub,{font:'Cairo',w:700}),_tx('التاريخ',430,y,220,34,sub,{font:'Cairo',w:700}),_tx('الوقت',710,y,220,34,sub,{font:'Cairo',w:700}),
  _tx('اكتبي اليوم',130,y+52,260,44,col,{font:'Cairo',w:900}),_tx('00 / 00 / 2027',410,y+52,260,44,col,{font:'Cairo',w:900}),_tx('00:00 مساءً',690,y+52,260,44,col,{font:'Cairo',w:900}),
  _sh('line',408,y+8,3,104,'none',{stroke:{enabled:true,color:col,width:2}}),
  _sh('line',688,y+8,3,104,'none',{stroke:{enabled:true,color:col,width:2}})];
TEMPLATES.push(
 TC('inv86-grad','دعوة تخرج فخمة إلكترونية 🎓','دعوات ومناسبات',1080,1920,_bgG('#06122e','#102a52',165),[
  _sh('ellipse',-300,-300,720,720,'#d4af37',{op:.13}),_sh('ellipse',700,1500,680,680,'#1d4ed8',{op:.20}),
  ..._fr(1080,1920,30,'#d4af37'),
  _sh('arch',150,120,780,1320,'#fffaf0',{stroke:{enabled:true,color:'#d4af37',width:6},shadow:_soft}),
  _sh('arch',182,152,716,1256,'none',{stroke:{enabled:true,color:'rgba(201,151,63,.55)',width:2}}),
  _art('gold85-2',430,190,220),_art('gold85-11',190,250,150),_art('gold85-10',740,250,150),
  _tx('حفل تخرّج',340,470,400,42,'#a16207',{font:'Cairo',w:800,ls:4}),
  ..._div88(548),
  _H('اكتبي اسم الخريجة هنا',170,590,740,96,'#102a52'),
  _B('يسرّنا دعوتكم لمشاركتها فرحة النجاح\nوالتفوّق في يوم تخرّجها',220,800,640,44,'#5b4a2f'),
  ..._date88(960,'#102a52','#a16207'),
  _sh('rrect',230,1130,620,150,'#102a52',{rad:32,shadow:_soft}),
  _tx('📍 اكتبي مكان الحفل هنا\n🎓 اكتبي الجامعة والتخصص',260,1158,560,40,'#ffffff',{font:'Cairo',w:800,lh:1.7}),
  ..._btn(290,1520,500,'✅ تأكيد الحضور',_gr('#b8860b','#f5d76e'),'#231303'),
  _tx('اضغطي الزر وعدّلي نصّه',340,1636,400,34,'#bfdbfe',{font:'Cairo',w:600}),
  _art('bfly-1',90,1680,150),_art('bfly-2',840,1680,150)]),
 TC('inv86-wedding','دعوة زفاف فخمة إلكترونية 💍','دعوات ومناسبات',1080,1920,_bgG('#fffaf3','#fff1f2',160),[
  _sh('ellipse',-300,-260,700,700,'#f9a8d4',{op:.22}),_sh('ellipse',720,1520,660,660,'#f5d76e',{op:.25}),
  ..._fr(1080,1920,30,'#c9973f'),
  _sh('arch',150,110,780,1380,'rgba(255,255,255,.88)',{stroke:{enabled:true,color:'#c9973f',width:6},shadow:_soft}),
  _sh('arch',182,142,716,1316,'none',{stroke:{enabled:true,color:'rgba(157,36,73,.35)',width:2}}),
  _art('roses-1',70,90,300),_art('roses-4',710,90,300),_art('roseframe-1',390,150,300),
  _tx('بسم الله الرحمن الرحيم',290,470,500,42,'#a16207',{font:'Amiri Quran',w:400}),
  _B('يتشرّفان بدعوتكم لحضور حفل زفاف',220,540,640,44,'#7a4a3a'),
  ..._div88(640,'#9d2449'),
  _H('اكتبي اسم العروس',170,680,740,92,'#9d2449'),
  _tx('&',490,800,100,64,'#c9973f',{font:'Amiri',w:700}),
  _H('اكتبي اسم العريس',170,880,740,92,'#9d2449'),
  ..._date88(1040,'#7a2e43','#a16207'),
  _sh('rrect',230,1210,620,130,'#fff7f9',{rad:32,stroke:{enabled:true,color:'#e7b7c8',width:3}}),
  _tx('📍 اكتبي اسم القاعة والعنوان هنا',260,1252,560,42,'#7a2e43',{font:'Cairo',w:800}),
  ..._btn(290,1560,500,'💌 تأكيد الحضور',_gr('#be185d','#9d2449'),'#ffffff'),
  _B('وجودكم يزيد فرحتنا بهجةً وسروراً',240,1676,600,40,'#a16207'),
  _art('roses-2',60,1660,230),_art('roses-5',790,1660,230)]),
 TC('inv86-ramadan','تهنئة رمضان فخمة إلكترونية 🌙','رمضان وأعياد',1080,1920,_bgG('#04101f','#0b2e3d',165),[
  _sh('ellipse',-300,-300,720,720,'#d4af37',{op:.13}),_sh('ellipse',700,1500,680,680,'#0ea5e9',{op:.16}),
  ..._fr(1080,1920,30,'#d4af37'),
  _sh('arch',150,120,780,1320,'rgba(4,24,38,.72)',{stroke:{enabled:true,color:'#d4af37',width:6},shadow:_soft}),
  _sh('arch',182,152,716,1256,'none',{stroke:{enabled:true,color:'rgba(212,175,55,.5)',width:2}}),
  _art('ram79-1',360,170,360),_art('gold85-9',185,300,170),_art('gold85-7',725,300,170),
  _tx('✦ ✦ ✦',440,570,200,34,'#f5d76e',{font:'Cairo',w:900}),
  _H('رمضان كريم',190,620,700,124,'#f5d76e'),
  ..._div88(800),
  _B('كل عام وأنتم بخير\nتقبّل الله صيامكم وقيامكم وصالح أعمالكم',190,850,700,48,'#e0f2fe'),
  _sh('rrect',230,1060,620,240,'#fffaf0',{rad:36,stroke:{enabled:true,color:'#d4af37',width:4},shadow:_soft}),
  _tx('إهداء من',340,1096,400,40,'#a16207',{font:'Amiri',w:700}),
  _H('اكتبي الاسم هنا',220,1150,640,76,'#0b2e3d'),
  ..._btn(290,1520,500,'🌙 ردّ التهنئة',_gr('#b8860b','#f5d76e'),'#231303'),
  _B('اكتبي دعاءً أو رسالة خاصة هنا',240,1636,600,40,'#bae6fd'),
  _art('gislamic-1',90,1680,160),_art('gislamic-2',830,1680,160)]),
);

/* ===== Round 88: قوالب فخمة مستوحاة من Pinterest — أصلية، طبقات قابلة للتعديل ===== */
TEMPLATES.push(
 TC('pin88-wedding-sage','دعوة زفاف قوس أخضر فخمة 🌿','دعوات ومناسبات',1080,1920,_bgG('#f7f8ef','#e8efe0',160),[
  ..._fr(1080,1920,30,'#9a8a4f'),
  _sh('arch',150,110,780,1400,'rgba(255,255,255,.92)',{stroke:{enabled:true,color:'#7d8f69',width:6},shadow:_soft}),
  _art('gnature-1',80,100,280),_art('gnature-4',720,100,280),_art('gold85-8',450,180,180),
  _B('بكل حب وسرور ندعوكم لحضور',240,470,600,44,'#5f7052'),
  _H('اكتبي اسم العروس',170,550,740,92,'#3f5233'),
  _tx('و',490,672,100,60,'#9a8a4f',{font:'Amiri',w:700}),
  _H('اكتبي اسم العريس',170,750,740,92,'#3f5233'),
  ..._div88(920,'#7d8f69'),
  ..._date88(970,'#3f5233','#9a8a4f'),
  _tx('📍 اكتبي اسم القاعة والعنوان هنا',220,1160,640,44,'#5f7052',{font:'Cairo',w:800}),
  ..._btn(290,1580,500,'💌 تأكيد الحضور',_gr('#7d8f69','#3f5233'),'#ffffff'),
  _art('roses-6',70,1680,220),_art('roses-9',790,1680,220)]),
 TC('pin88-grad-ivory','دعوة تخرج عاجي وذهبي 🎓','دعوات ومناسبات',1080,1920,_bgG('#fffaf0','#f7ead2',160),[
  ..._fr(1080,1920,30,'#c9973f'),
  _sh('arch',150,110,780,1400,'rgba(255,255,255,.9)',{stroke:{enabled:true,color:'#c9973f',width:6},shadow:_soft}),
  _art('gframe-16',340,150,400),_art('gold85-2',440,430,200),
  _tx('دعوة حفل تخرّج',320,690,440,44,'#a16207',{font:'Cairo',w:800,ls:3}),
  _H('اكتبي اسم الخريجة هنا',170,760,740,96,'#3d2c07'),
  ..._div88(930),
  ..._date88(980,'#3d2c07','#a16207'),
  _tx('📍 اكتبي مكان الحفل هنا\n🎓 اكتبي الجامعة والتخصص',220,1160,640,44,'#7a5a1e',{font:'Cairo',w:800,lh:1.7}),
  ..._btn(290,1580,500,'✅ تأكيد الحضور',_gr('#b8860b','#f5d76e'),'#231303'),
  _art('bfly-3',80,1680,160),_art('bfly-4',840,1680,160)]),
 TC('pin88-ramadan-plum','تهنئة رمضان برقوقي وذهبي 🌙','رمضان وأعياد',1080,1920,_bgG('#1d0a2e','#3b1145',165),[
  ..._fr(1080,1920,30,'#d4af37'),
  _sh('arch',150,110,780,1400,'rgba(255,250,240,.06)',{stroke:{enabled:true,color:'#d4af37',width:6}}),
  _art('ram79-2',390,160,300),_art('gold85-7',180,260,180),_art('gold85-9',720,260,180),
  _H('رمضان مبارك',190,560,700,124,'#f5d76e'),
  ..._div88(740),
  _B('أعاده الله عليكم بالخير والبركات\nوتقبّل منكم الصيام والقيام',190,790,700,48,'#f3e8ff'),
  _sh('rrect',230,1020,620,240,'#fffaf0',{rad:36,shadow:_soft}),
  _tx('إهداء من',340,1056,400,40,'#a16207',{font:'Amiri',w:700}),
  _H('اكتبي الاسم هنا',220,1110,640,76,'#3b1145'),
  ..._btn(290,1580,500,'🌙 ردّ التهنئة',_gr('#b8860b','#f5d76e'),'#231303'),
  _art('gislamic-3',90,1680,160),_art('gislamic-4',830,1680,160)]),
 TC('pin88-cv-sidebar','سيرة ذاتية شريط جانبي كحلي 📄','📄 سيرة ذاتية',1240,1754,_bgS('#ffffff'),[
  _sh('rect',860,0,380,1754,'#102a52'),_sh('rect',852,0,8,1754,'#d4af37'),
  _sh('ellipse',935,70,230,230,'#e7dcc8',{stroke:{enabled:true,color:'#d4af37',width:6}}),
  _tx('🖼️',935,140,230,72,'#a16207'),_tx('صورتج هنا',935,225,230,30,'#7a5a1e',{font:'Cairo',w:700}),
  _tx('التواصل',900,350,300,42,'#f5d76e',{font:'Cairo',w:900,align:'right'}),
  _body86('📞 رقم الهاتف\n✉️ البريد الإلكتروني\n📍 العنوان\n🌐 الموقع',900,420,300,29,'#ffffff'),
  _tx('المهارات',900,700,300,42,'#f5d76e',{font:'Cairo',w:900,align:'right'}),
  _body86('• مهارة أولى\n• مهارة ثانية\n• مهارة ثالثة\n• مهارة رابعة\n• مهارة خامسة',900,770,300,29,'#ffffff'),
  _tx('اللغات',900,1080,300,42,'#f5d76e',{font:'Cairo',w:900,align:'right'}),
  _body86('• العربية\n• الإنجليزية',900,1150,300,29,'#ffffff'),
  _tx('التعليم',900,1330,300,42,'#f5d76e',{font:'Cairo',w:900,align:'right'}),
  _body86('اسم الشهادة\nاسم الجامعة\n2020 – 2024',900,1400,300,29,'#ffffff'),
  _tx('اكتبي الاسم الكامل',70,80,720,76,'#102a52',{font:'Cairo',w:900,align:'right'}),
  _tx('المسمى الوظيفي',70,180,720,44,'#a16207',{font:'Cairo',w:800,align:'right'}),
  _ln86(70,260,720,'#d4af37'),
  _sec86('الملخص المهني',70,300,720,'#102a52'),
  _body86('اكتبي ملخصاً قصيراً عن خبرتج وأهم إنجازاتج ومهاراتج هنا بسطرين أو ثلاثة.',70,365,720,31),
  _sec86('الخبرة العملية',70,560,720,'#102a52'),
  _sh('line',760,640,3,760,'none',{stroke:{enabled:true,color:'#d8cfc0',width:3}}),
  _sh('ellipse',748,650,26,26,'#d4af37'),_sh('ellipse',748,1010,26,26,'#d4af37'),
  _body86('المسمى الوظيفي          2022 – الآن\nاسم الشركة | المدينة\n• اكتبي أهم إنجاز هنا\n• اكتبي نتيجة أو رقم هنا\n• اكتبي مهارة استخدمتيها هنا',70,630,660,30),
  _body86('المسمى الوظيفي السابق   2020 – 2022\nاسم الشركة | المدينة\n• اكتبي أهم إنجاز هنا\n• اكتبي نتيجة أو رقم هنا',70,990,660,30),
  _sec86('المشاريع',70,1430,720,'#102a52'),
  _body86('اسم المشروع — اكتبي وصفاً قصيراً ونتيجته هنا.',70,1495,720,30)]),
 TC('pin88-cv-banner','سيرة ذاتية شريط علوي أنيق 📄','📄 سيرة ذاتية',1240,1754,_bgS('#ffffff'),[
  _sh('rect',0,0,1240,330,_gr('#2b1055','#7c3aed')),
  _sh('rect',0,330,1240,10,'#d4af37'),
  _tx('اكتبي الاسم الكامل',170,70,900,80,'#ffffff',{font:'Cairo',w:900}),
  _tx('المسمى الوظيفي',170,175,900,46,'#f5d76e',{font:'Cairo',w:800}),
  _tx('📞 رقم الهاتف      ✉️ البريد الإلكتروني      📍 العنوان',120,250,1000,30,'#e9d5ff',{font:'Cairo',w:600}),
  _sec86('الملخص المهني',120,400,1000,'#2b1055'),
  _body86('اكتبي ملخصاً قصيراً وواضحاً عن خبرتج وأهم نقاط قوتج هنا.',120,465,1000,31),
  _sec86('الخبرة العملية',120,610,1000,'#2b1055'),
  _body86('المسمى الوظيفي          2022 – الآن\nاسم الشركة | المدينة\n• اكتبي أهم إنجاز هنا\n• اكتبي نتيجة أو رقم هنا',120,675,1000,30),
  _body86('المسمى الوظيفي السابق   2020 – 2022\nاسم الشركة | المدينة\n• اكتبي أهم إنجاز هنا',120,960,1000,30),
  _sec86('التعليم',120,1210,1000,'#2b1055'),
  _body86('اسم الشهادة — اسم الجامعة   2020 – 2024',120,1275,1000,30),
  _sec86('المهارات',120,1390,1000,'#2b1055'),
  ...['مهارة أولى','مهارة ثانية','مهارة ثالثة','مهارة رابعة'].flatMap((t,i)=>[
    _sh('pill',120+i*270,1470,240,72,'#f5f3ff',{stroke:{enabled:true,color:'#c4b5fd',width:3}}),
    _tx(t,120+i*270,1488,240,32,'#4c1d95',{font:'Cairo',w:800})]),
  _body86('اللغات: العربية • الإنجليزية',120,1610,1000,30)]),
 TC('pin88-notebook-floral','غلاف دفتر ورد وملصق اسم 🌸','📚 أغلفة كراسات',1240,1754,_bgG('#fff7f9','#fdeef2',150),[
  _sh('rect',0,0,90,1754,'#c97b63'),_sh('rect',90,0,8,1754,'#e7b7a5'),
  _art('roses-1',760,-30,460),_art('roses-5',120,1320,420),_art('bfly-2',880,1280,220),
  _sh('rrect',270,560,760,520,'rgba(255,255,255,.96)',{rad:44,stroke:{enabled:true,color:'#c97b63',width:6},shadow:_soft}),
  _tx('NOTEBOOK',320,630,660,76,'#b06a52',{font:'Cairo',w:900,ls:4}),
  _sh('line',470,740,360,4,'none',{stroke:{enabled:true,color:'#c97b63',width:4}}),
  _tx('اكتبي الاسم هنا',320,790,660,52,'#7a4a3a',{font:'Cairo',w:800}),
  _tx('اكتبي المادة أو السنة هنا',320,880,660,42,'#9d6a5e',{font:'Cairo',w:600})]),
 TC('pin88-notebook-leather','غلاف دفتر جلد وذهبي ✨','📚 أغلفة كراسات',1240,1754,_bgG('#24102e','#3b1145',150),[
  _sh('rect',0,0,90,1754,'#180a20'),_sh('rect',90,0,8,1754,'#d4af37'),
  ..._fr(1240,1754,54,'#d4af37'),
  _art('gframe-16',370,260,500),_art('gold85-8',520,860,200),
  _H('مفكرتي',320,1120,600,110,'#f5d76e'),
  _tx('اكتبي الاسم هنا',320,1280,600,50,'#ffffff',{font:'Cairo',w:800}),
  _tx('اكتبي السنة هنا',320,1370,600,42,'#e9d5ff',{font:'Cairo',w:600})]),
 TC('pin88-notes-botanical','ملاحظات نباتية أنيقة 🌿','مذكرات ومخططات',1240,1754,_bgS('#fbfaf5'),[
  _sh('rect',0,0,1240,210,'#eef2e4'),
  _art('gnature-2',40,20,220),_art('gnature-5',980,20,220),
  _tx('ملاحظاتي',320,55,600,84,'#3f5233',{font:'AL-Gemah-Alhoda',w:700}),
  _tx('التاريخ: اكتبي التاريخ هنا',320,150,600,38,'#7d8f69',{font:'Cairo',w:700}),
  ..._lines86(130,360,980,16,82,'#cfd8bd'),
  _tx('اكتبي ملاحظاتج هنا',130,315,980,44,'#5f7052',{font:'Cairo',w:600,align:'right'})]),
);

/* ===== Round 87: استعادة القوالب الجديدة المحذوفة (81-84) بجانب قوالب 86 الطبقية — القديم والجديد معاً ===== */
/* ===== Round 81: uploaded PDF templates (representative pages, editable overlay) ===== */
const _pdfTpl81 = (id,name,cat,w,h,pages) => { const t = TC(id,name,cat,w,h,_bgS('#ffffff'),[_bgImg(pages[0],w,h)]); t.pages = pages.map((g,i)=>({name:'صفحة '+(i+1),objs:[_bgImg(g,w,h),_tx('اكتب هنا ✍️',Math.round(w*0.2),Math.round(h*0.88),Math.round(w*0.6),Math.max(28,Math.round(w*0.035)),'#7c3aed',{font:'Cairo',w:700})]})); return t; };
TEMPLATES.push(
 _pdfTpl81('pdf81-notebook-cover','غلاف كراسة وردي 🌸 (الأصلي)','📚 أغلفة كراسات',1240,1605,['pdf81-notebook-cover-1','pdf81-notebook-cover-2']),
 _pdfTpl81('pdf81-diary-cover','غلاف مفكرة 📓 (الأصلي)','📚 أغلفة كراسات',1600,1027,['pdf81-diary-cover-1']),
 _pdfTpl81('pdf81-alphabet','أوراق حروف إنجليزية 🔤 (الأصلي)','أطفال وحروف',1240,1605,['pdf81-alphabet-1','pdf81-alphabet-2','pdf81-alphabet-3','pdf81-alphabet-4']),
 _pdfTpl81('pdf81-school-cert','استمارة مدرسة الموهوبين 🏫 (الأصلي)','أعمال وبطاقات',1240,1754,['pdf81-school-cert-1']),
 _pdfTpl81('pdf81-cover','غلاف كتاب ملوّن 📚 (الأصلي)','📚 أغلفة كتب',1600,1133,['pdf81-cover-1']),
 _pdfTpl81('pdf81-blank-notebook','كراسة ملاحظات وردية 📝 (الأصلي)','مذكرات ومخططات',1240,1605,['pdf81-blank-notebook-1','pdf81-blank-notebook-1']),
 _pdfTpl81('pdf81-animal','حيوانات وحروف للتلوين 🐱 (الأصلي)','رسوم تلوين',1080,1620,['pdf81-animal-1','pdf81-animal-2','pdf81-animal-3','pdf81-animal-4']),
 _pdfTpl81('pdf81-sara','مفكرة سارة 2027 🌸 (الأصلي)','📚 أغلفة كراسات',1600,1131,['pdf81-sara-1']),
 _pdfTpl81('pdf81-mermaid','حوريات للتلوين 🧜‍♀️ (الأصلي)','رسوم تلوين',1240,1605,['pdf81-mermaid-1','pdf81-mermaid-3','pdf81-mermaid-5','pdf81-mermaid-7']),
 _pdfTpl81('pdf81-meal','مخطط وجبات أسبوعي 🥗 (الأصلي)','مذكرات ومخططات',1240,1605,['pdf81-meal-1','pdf81-meal-1','pdf81-meal-1']),
);

/* ===== Round 82: uploaded note/notebook templates (editable overlay) ===== */
TEMPLATES.push(
 TC('note82-molahaza','ملاحظة وردية 🌸 (الأصلي)','مذكرات ومخططات',1240,1754,_bgS('#ffffff'),[_bgImg('note82-molahaza',1240,1754),_tx('اكتب ملاحظتك هنا ✍️',220,420,800,44,'#be185d',{font:'Cairo',w:700})]),
 TC('note82-notes','ملاحظات Notes 🌷 (الأصلي)','مذكرات ومخططات',1240,1758,_bgS('#fffaf2'),[_bgImg('note82-notes',1240,1758),_tx('اكتب هنا ✍️',220,520,800,44,'#9d4e5e',{font:'Cairo',w:700})]),
 TC('note82-yellow','ملاحظات ورد أصفر 🌼 (الأصلي)','مذكرات ومخططات',1240,1754,_bgS('#ffffff'),[_bgImg('note82-yellow',1240,1754),_tx('اكتب هنا ✍️',220,300,800,44,'#2f5d50',{font:'Cairo',w:700})]),
 TC('note82-notebook','غلاف NOTEBOOK ورد 🌸 (الأصلي)','📚 أغلفة كراسات',1600,1035,_bgS('#ffffff'),[_bgImg('note82-notebook',1600,1035),_tx('الاسم: ............................',920,560,520,40,'#b06a52',{font:'Cairo',w:700})]),
);

/* ===== Round 83: kitten + bunny notebook covers ===== */
TEMPLATES.push(
 TC('cover83-kitten','غلاف دفتر قطة 🐱 (الأصلي)','📚 أغلفة كراسات',1600,1131,_bgS('#fff1f2'),[_bgImg('cover83-kitten',1600,1131),_tx('الاسم: ............................',930,760,500,40,'#e0654f',{font:'Cairo',w:700})]),
 TC('cover83-bunny','غلاف دفتر أرنب 🐰 (الأصلي)','📚 أغلفة كراسات',1600,1035,_bgS('#ffffff'),[_bgImg('cover83-bunny',1600,1035),_tx('الاسم: ............................',1010,285,420,40,'#9d4e8e',{font:'Cairo',w:700})]),
);

/* ===== Round 84: uploaded CV / social / presentation templates ===== */
TEMPLATES.push(
 TC('tpl84-cv-photo','سيرة ذاتية مع صورة 📄 (الأصلي)','📄 سيرة ذاتية',1240,1754,_bgS('#ffffff'),[_bgImg('tpl84-cv-photo',1240,1754),_tx('الاسم: ............................',120,1660,700,40,'#6b5b45',{font:'Cairo',w:700})]),
 TC('tpl84-cv-minimal','سيرة ذاتية بسيطة 📄 (الأصلي)','📄 سيرة ذاتية',1240,1754,_bgS('#ffffff'),[_bgImg('tpl84-cv-minimal',1240,1754),_tx('الاسم: ............................',120,1660,700,40,'#555555',{font:'Cairo',w:700})]),
 TC('tpl84-home','إكسسوارات منزلية 🏠 (الأصلي)','سوشيال ميديا',1640,924,_bgS('#e8c39e'),[_bgImg('tpl84-home',1640,924),_tx('اسم المتجر: ............................',900,810,640,42,'#5b3a1e',{font:'Cairo',w:700})]),
 TC('tpl84-drink','مشروب خاص 🍹 (الأصلي)','سوشيال ميديا',1640,924,_bgS('#5a6b2f'),[_bgImg('tpl84-drink',1640,924),_tx('اسم المحل: ............................',820,810,700,42,'#ffffff',{font:'Cairo',w:700})]),
 TC('tpl84-coffee','قهوة دافئة ☕ (الأصلي)','سوشيال ميديا',1640,924,_bgS('#6b3a2a'),[_bgImg('tpl84-coffee',1640,924),_tx('اسم المحل: ............................',820,810,700,42,'#ffffff',{font:'Cairo',w:700})]),
 TC('tpl84-desk','ولدت لتشرق ✨ (الأصلي)','عروض تقديمية',1640,924,_bgS('#1a1a1a'),[_bgImg('tpl84-desk',1640,924),_tx('اكتب هنا ✍️',180,560,600,48,'#ffffff',{font:'Cairo',w:700})]),
 TC('tpl84-idea','ربط العقول 💡 (الأصلي)','عروض تقديمية',1640,924,_bgS('#7b93d9'),[_bgImg('tpl84-idea',1640,924),_tx('اكتب هنا ✍️',180,700,600,48,'#2c4a8a',{font:'Cairo',w:700})]),
);



/* ===== Round 94: الإطارات كقوالب فخمة كاملة الصفحة =====
   الإطار وحده كعنصر صغير يبين ضعيف من يكبر؛ هنا كل إطار ذهبي/ورد
   صار قالباً كاملاً: إطار كبير بوسط الصفحة + عنوان ونص واسم قابل
   للتعديل، فيطلع بالتصدير والطباعة بأحلى دقة ممكنة من مصدره. */
(function () {
  const CAT94 = '🖼️ إطارات فخمة';
  const palettes94 = [
    { bg: _bgG('#1b0738', '#4a0e2e', 160), ink: '#ffffff', sub: '#e9d5ff', accent: '#f5d76e' },
    { bg: _bgG('#fffaf2', '#f7ead2', 150), ink: '#3d2c07', sub: '#8a6d1f', accent: '#b8860b' },
    { bg: _bgG('#fff5f7', '#ffe3ec', 150), ink: '#831843', sub: '#be185d', accent: '#d4af37' },
    { bg: _bgG('#06231c', '#0f4a3a', 160), ink: '#ffffff', sub: '#c8f7e3', accent: '#f5d76e' },
    { bg: _bgG('#0b2a4a', '#0e5a7a', 155), ink: '#ffffff', sub: '#dbeafe', accent: '#f5d76e' },
    { bg: _bgS('#ffffff'), ink: '#2b1055', sub: '#7c3aed', accent: '#b8860b' },
  ];
  const art94 = window.INAM_ELEMENT_ART || [];
  const frames94 = art94.filter(a => a.kind === 'gframe' || a.kind === 'roseframe');
  frames94.forEach((f, i) => {
    const p = palettes94[i % palettes94.length];
    const wide = (f.w / f.h) > 1.08;
    const W = wide ? 1754 : 1080, H = wide ? 1240 : 1350;
    const fw = Math.round(W * (wide ? .8 : .9));
    const fh = Math.round(fw * f.h / f.w);
    const fx = Math.round((W - fw) / 2), fy = Math.round(Math.max(H * .04, (H - fh) / 2 - H * .03));
    const titleY = Math.round(H * (wide ? .36 : .34));
    TEMPLATES.push(TC('frame94-' + f.id, f.name + ' — قالب إطار 🖼️', CAT94, W, H, p.bg, [
      _sh('ellipse', W * .7, -H * .16, W * .6, W * .6, _gr(p.accent, '#e53170'), { op: .14 }),
      _art(f.id, fx, fy, fw),
      _tx('اكتب عنوانك هنا', W * .16, titleY, W * .68, Math.round(Math.min(W, H) * .085), p.ink,
        { font: 'AL-Gemah-Alhoda', w: 700, lh: 1.3, shadow: { enabled: true, color: 'rgba(0,0,0,.25)', x: 0, y: 3, blur: 14, opacity: .4 } }),
      _sh('diamond', W / 2 - 13, titleY + Math.min(W, H) * .13, 26, 26, _gr('#f5d76e', '#d4af37')),
      _tx('اكتب نصك الجميل هنا\nبخطوط التطبيق الفخمة', W * .2, titleY + Math.min(W, H) * .17, W * .6,
        Math.round(Math.min(W, H) * .04), p.sub, { font: 'Amiri', w: 600, lh: 1.7 }),
      _tx('الاسم: ............................', W * .25, H * .8, W * .5, Math.round(Math.min(W, H) * .038), p.accent,
        { font: 'Cairo', w: 800 }),
      _tx('Designer Inam 🦋', W * .35, H * .93, W * .3, Math.round(Math.min(W, H) * .03), p.sub, { font: 'Amiri', w: 600 }),
    ]));
  });
  /* قوالب إطارات مركّبة جاهزة للمناسبات */
  TEMPLATES.push(
    TC('frame94-cert', 'شهادة تقدير بإطار ذهبي فخم 🏆', CAT94, 1754, 1240, _bgS('#fffdf5'), [
      _art('gframe-3', 180, 60, 1394), _art('lux-2', 757, 110, 240),
      _H('شهادة تقدير', 577, 380, 600, 110, '#3d2c07'),
      _B('تتقدم الإدارة بخالص الشكر والتقدير إلى', 377, 540, 1000, 46, '#8a6d1f'),
      _tx('الاسم الكريم', 577, 630, 600, 88, '#0f0e17', { font: 'DG Jory', w: 700 }),
      _B('تقديراً لجهودها المتميزة وإبداعها الراقي', 477, 780, 800, 46, '#6b5a2a'),
      _B('التوقيع: ....................', 1150, 930, 380, 40, '#3d2c07'),
      _B('التاريخ: ....................', 230, 930, 380, 40, '#3d2c07')]),
    TC('frame94-wedding', 'دعوة زفاف بإطار ورد فخم 💍', CAT94, 1080, 1350, _bgG('#fffaf2', '#ffe3ec', 150), [
      _art('roseframe-4', 70, 60, 940), _art('bfly-6', 840, 1060, 190),
      _B('بكل الحب والفرح ندعوكم لحضور حفل زفاف', 300, 470, 480, 40, '#9d6b4f'),
      _tx('العروس  ♥  العريس', 220, 570, 640, 76, '#831843', { font: 'DG Jory', w: 700 }),
      _B('يوم ....................  الساعة ....................\nقاعة ....................', 260, 730, 560, 44, '#6b4a2f'),
      ..._pillTx(340, 980, 400, '💌 تأكيد الحضور', _gr('#d4af37', '#e53170'), '#ffffff', 40)]),
    TC('frame94-ramadan', 'تهنئة رمضان بإطار ذهبي 🌙', CAT94, 1080, 1350, _bgG('#06231c', '#0f4a3a', 160), [
      _art('gframe-6', 90, 50, 900), _art('ram79-2', 410, 120, 260),
      _H('رمضان كريم', 340, 600, 400, 84, '#f5d76e'),
      _B('تقبل الله طاعتكم وصيامكم\nوجعل أيامكم نوراً وبركة', 350, 760, 380, 42, '#e6fff5'),
      _B('من: ............................', 340, 1020, 400, 46, '#7ee8c7')]),
    TC('frame94-notebook', 'غلاف كراسة بإطار ورد 🌸', CAT94, 1240, 1754, _bgG('#fff5f7', '#ffe3ec', 150), [
      _art('roseframe-1', 110, 90, 1020), _art('bfly-7', 950, 1420, 220),
      _H('كرّاستي الجميلة', 270, 1120, 700, 104, '#831843'),
      _B('المادة: ............................', 370, 1280, 500, 50, '#be185d'),
      ..._nameBox(320, 1400, 600, ['الاسم: ............................', 'الصف: ............................'], '#831843')]),
  );
})();


const DESIGNER_CAT = '👑 قوالب المصممة';
const TEMPLATE_CATEGORIES = ['الكل', DESIGNER_CAT, ...new Set(TEMPLATES.map(t => t.cat || 'عام'))];
function designerTplCount() { try { return loadMyTemplates().length + ((typeof onlineTpls !== 'undefined' && onlineTpls) ? onlineTpls.length : 0) + ((typeof communityTpls !== 'undefined' && communityTpls) ? communityTpls.length : 0); } catch { return 0; } }

function normalizeObj(o) {
  if (!o || typeof o !== 'object') return o;
  o.id = o.id || uid();
  o.x = +o.x || 0; o.y = +o.y || 0;
  o.width = +o.width || 200; o.height = +o.height || 0;
  o.rotation = o.rotation || 0; o.opacity = o.opacity ?? 1;
  o.locked = !!o.locked; o.visible = o.visible !== false;
  o.flipH = !!o.flipH; o.flipV = !!o.flipV;
  if (o.anim && !['bounce','spin','pulse','float','wiggle'].includes(o.anim)) o.anim = 'none';
  if (!o.shadow) o.shadow = { enabled: false, color: '#000000', x: 0, y: 4, blur: 14, opacity: .25 };
  o.shadow.opacity = o.shadow.opacity ?? .25;
  if (o.type === 'text') {
    o.text = o.text || ''; o.fontFamily = o.fontFamily || 'Noto Naskh Arabic';
    o.fontSize = o.fontSize || 40; o.fontWeight = o.fontWeight || 400;
    o.fontStyle = o.fontStyle || 'normal'; o.color = o.color || '#16181f';
    o.align = o.align || 'right'; o.lineHeight = o.lineHeight || 1.25;
    o.letterSpacing = o.letterSpacing || 0; o.underline = !!o.underline;
    if (!o.outline) o.outline = { enabled: false, color: '#000000', width: 2 };
    if (o.autoH === undefined) o.autoH = true;
  } else if (o.type === 'shape' || o.type === 'icon') {
    if (!o.fill) o.fill = { type: 'solid', color: '#6d5ef0' };
    if (o.fill.type === 'gradient' && !o.fill.gradient)
      o.fill.gradient = { type: 'linear', angle: 135, stops: [{ color: '#7c3aed', pos: 0 }, { color: '#e53170', pos: 1 }] };
    if (!o.stroke) o.stroke = { enabled: false, color: '#d4af37', width: 3 };
    o.radius = o.radius || 0; o.star = o.star || 5;
  } else if (o.type === 'image') {
    if (!o.src && o.galId && typeof _galSrc === 'function') o.src = _galSrc(o.galId);
    o.fit = o.fit || 'cover'; o.radius = o.radius ?? 12; o.mask = o.mask || 'none';
    o.cropScale = o.cropScale || 1; o.cropX = o.cropX || 0; o.cropY = o.cropY || 0;
    if (!o.stroke) o.stroke = { enabled: false, color: '#ffffff', width: 0 };
    if (!o.filters) o.filters = { brightness: 100, contrast: 100, saturate: 100, blur: 0, sepia: 0, grayscale: 0 };
  } else if (o.type === 'draw') {
    o.color = o.color || '#e53170'; o.brushSize = o.brushSize || 10; o.points = o.points || [];
  } else if (o.type === 'group') {
    o.children = o.children || [];
  } else if (o.type === 'table') {
    o.rows = (Array.isArray(o.rows) && o.rows.length) ? o.rows.map(r => (Array.isArray(r) ? r.map(v => String(v ?? '')) : [String(r ?? '')])) : [['',''],['','']];
    const cols = Math.max(...o.rows.map(r => r.length));
    o.rows.forEach(r => { while (r.length < cols) r.push(''); });
    o.headerColor = o.headerColor || '#6d5ef0'; o.cellColor = o.cellColor || '#ffffff';
    o.textColor = o.textColor || '#16181f'; o.headerTextColor = o.headerTextColor || '#ffffff';
    o.fontSize = o.fontSize || 30; o.fontFamily = o.fontFamily || 'Noto Naskh Arabic';
  }
  return o;
}
function normalizePages(pages, canvas) {
  purgeLegacyEraserStrokes(pages, canvas || state.canvas);
  (pages || []).forEach(pg => { pg.objects = (pg.objects || []).map(normalizeObj); });
  return pages;
}
function loadTemplate(t) {
  state.canvas = {
    width: t.w, height: t.h,
    bg: t.bg.bg || '#ffffff',
    bgType: t.bg.type === 'gradient' ? 'gradient' : 'solid',
    pattern: t.pattern || 'none',
    patternColor: t.patternColor || 'rgba(212,175,55,.35)',
    gradient: t.bg.gradient ? JSON.parse(JSON.stringify(t.bg.gradient)) : { type: 'linear', angle: 45, stops: [{ color: '#6d5ef0', pos: 0 }, { color: '#9d5cff', pos: 1 }] },
  };
  const mkObjs = list => { const oo = (list || []).map(o => normalizeObj(Object.assign({ id: uid(), locked: false, visible: true, rotation: 0, opacity: 1, flipH: false, flipV: false }, JSON.parse(JSON.stringify(o)))));
    oo.forEach(o => { if (o.type === 'text' && o.autoH !== false) recalcTextH(o); }); return oo; };
  if (Array.isArray(t.pages) && t.pages.length) {
    state.pages = t.pages.map(pg => ({ id: uid(), name: pg.name || t.name, objects: mkObjs(pg.objs) }));
  } else {
    state.pages = [{ id: uid(), name: t.name, objects: mkObjs(t.objs) }];
  }
  state.pageIdx = 0;
  const objs = state.pages[0].objects;
  state.objects = objs;
  state.selection = [];
  zoomFit(); scheduleFit();
  recordRecentTemplate(t.id);
  state.pages.forEach(pg => pg.objects.filter(o => o.type === 'image' && o.src).forEach(o => ensureImage(o.src).then(() => render())));
  renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
  toast('تم فتح القالب: ' + t.name + (state.pages.length > 1 ? ' — ' + state.pages.length + ' صفحات 📄 مرّري يمين لصفحة جديدة بنفس الخلفية' : ''), 'layout', state.pages.length > 1 ? 6000 : 3000);
}

/* =====================================================================
   INAM AI IMAGE GENERATION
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
  genState: { prompt: '', model: 'flux' }, /* Round54: وصف + موديل فقط؛ الجودة احترافية ثابتة داخلياً والعدد 1 والحجم بنسبة الصفحة */
};

/* =====================================================================
   AI ASSISTANT — ذكاء محلي مجاني بدون مفاتيح
   يفهم طلبك ويكتب الـ prompt الاحترافي للتصميم تلقائياً
   ===================================================================== */
const AI_KEYS_KEY = 'inam-ai-keys';
/* تنظيف المفتاح: مسافات/علامات اقتباس/أسطر زائدة من اللصق */
function cleanApiKey(k) { return String(k || '').trim().replace(/^["'\u201c\u201d]+|["'\u201c\u201d]+$/g, '').replace(/\s+/g, ''); }
function apiErrText(body) {
  try { const j = JSON.parse(body || ''); return (j.error && (j.error.message || j.error.status || j.error.code)) || JSON.stringify(j).slice(0, 240); }
  catch { return String(body || '').slice(0, 240); }
}
/* ---- تشخيص آخر خطأ إنشاء (بدون أي مفتاح) ---- */
const GEN_ERR_KEY = 'inam-last-gen-error';
function setGenError(label, msg) {
  const clean = String(msg || 'خطأ غير معروف')
    .replace(/(AIza[\w-]{10,}|AQ\.[\w.-]{10,}|sk-[\w-]{10,})/g, '[مفتاح مخفي]')
    .slice(0, 600);
  const rec = { time: new Date().toISOString(), label: String(label || 'Inam'), msg: clean };
  try { localStorage.setItem(GEN_ERR_KEY, JSON.stringify(rec)); } catch {}
  const el = document.querySelector('#aiLastError');
  if (el) el.textContent = rec.label + ' — ' + rec.msg + '\n' + rec.time;
  return clean;
}
function getGenError() {
  try { return JSON.parse(localStorage.getItem(GEN_ERR_KEY) || 'null'); } catch { return null; }
}
function showGenError(label, msg) {
  const clean = setGenError(label, msg);
  toast('تعذّر الإنشاء — ' + clean, 'x', 10000);
  const st = document.querySelector('#genStatusTxt');
  if (st) st.textContent = 'تعذّر الإنشاء — ' + clean;
  return clean;
}
/* ---- HTTP عبر جسر أندرويد الأصلي (يتجاوز CORS/file:// في WebView) ---- */
window.__inamHttpCbs = {};
window.__inamHttpCb = function (id, json) {
  const cb = window.__inamHttpCbs[id];
  if (cb) { delete window.__inamHttpCbs[id]; cb(json); }
};
function httpJson(url, opts) {
  opts = opts || {};
  const method = opts.method || (opts.body ? 'POST' : 'GET');
  const headers = opts.headers || {};
  const body = opts.body == null ? '' : (typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body));
  const parse = raw => {
    let r; try { r = JSON.parse(raw); } catch { r = { error: 'رد غير مفهوم من الجسر: ' + String(raw).slice(0, 160) }; }
    if (r.error) throw new Error(r.error);
    let data = null; try { data = JSON.parse(r.body || ''); } catch {}
    return { status: r.status || 0, ok: r.status >= 200 && r.status < 300, body: r.body || '', data };
  };
  const bridge = window.AndroidBridge;
  const bridgeHeaders = Object.assign({}, headers, { __method: method });
  if (bridge && typeof bridge.httpPostJsonAsync === 'function') {
    return new Promise((resolve, reject) => {
      const id = 'h' + Date.now() + '_' + Math.floor(Math.random() * 1e9);
      const tm = setTimeout(() => { delete window.__inamHttpCbs[id]; reject(new Error('انتهت مهلة الاتصال (120 ثانية) — تأكدي من الإنترنت')); }, 125000);
      window.__inamHttpCbs[id] = json => { clearTimeout(tm); try { resolve(parse(json)); } catch (e) { reject(e); } };
      try { bridge.httpPostJsonAsync(url, JSON.stringify(bridgeHeaders), body, id); }
      catch (e) { clearTimeout(tm); delete window.__inamHttpCbs[id]; reject(e); }
    });
  }
  if (bridge && typeof bridge.httpPostJson === 'function') {
    return Promise.resolve().then(() => parse(bridge.httpPostJson(url, JSON.stringify(bridgeHeaders), body)));
  }
  // متصفح عادي: fetch مع مهلة
  const ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  const tm = ctl ? setTimeout(() => ctl.abort(), 120000) : null;
  return fetch(url, { method, headers, body: method === 'GET' ? undefined : body, signal: ctl ? ctl.signal : undefined })
    .then(async res => { const text = await res.text(); let data = null; try { data = JSON.parse(text); } catch {} return { status: res.status, ok: res.ok, body: text, data }; })
    .catch(e => { throw new Error(e && e.name === 'AbortError' ? 'انتهت مهلة الاتصال (120 ثانية)' : ('لا اتصال — ' + ((e && e.message) || e))); })
    .finally(() => { if (tm) clearTimeout(tm); });
}
/* بدون مفاتيح API: نمسح أي مفاتيح ذكاء قديمة محفوظة على الجهاز */
try { localStorage.removeItem(AI_KEYS_KEY); localStorage.removeItem('inam-ai-settings'); } catch {}

/* ---------- محرك الذكاء المحلي الذكي (Muse-like) ---------- */
function localAIWrite(request, style, layout, palette) {
  // محرك ذكي محلي يفهم الطلب ويبني prompt احترافي مفصل
  const _es = enhanceSubject(request); const subject = _es.subject + (_es.mods.length ? ', ' + _es.mods.join(', ') : '');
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
  return `${styleKw}, ${subject}, ${layoutKw}, ${paletteKw}, soft diffused lighting, gentle shadows, balanced exposure, masterpiece, best quality, ultra detailed, professional composition, high resolution, sharp, polished, 4k, intricate detail, ${PERSON_RE.test(request||'') ? '' : 'no people, no human, no face, no girl, '}no text, no watermark, no signature, no blurry, no distorted, no ugly`;
}

/* ---------- الذكاء الذكي: يكتب الـ prompt الاحترافي ---------- */
async function aiWritePrompt(request) {
  const g = PRO.genState;
  return localAIWrite(request, g.style, g.layout, g.palette);
}

/* ---------- الذكاء الذكي: يكتب نص التصميم (المحتوى) ---------- */
async function aiWriteCopy(request) {
  const samples = [
    `${request} — إبداع بلا حدود`,
    `${request}: حيث يلتقي الفن بالاحتراف`,
    `اختر ${request} وابنِ ثقة من أول نظرة`,
    `${request}: تفاصيل صغيرة، أثر كبير`,
  ];
  return samples;
}

/* ---------- تبديل لوحة Inam على الهاتف ---------- */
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

/* Round54: لا يُعرض أي prompt إنجليزي ولا يُكتب فوق وصف المستخدم أبداً */
async function aiWrite() {
  const ta = $('#genPrompt');
  if (ta) PRO.genState.prompt = ta.value;
  return generateGallery(PRO.genState.prompt);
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
    if (st) st.textContent = 'اكتبي الوصف واضغطي إنشاء';
  }
}

/* ---------- إعدادات الذكاء ---------- */
function openSettingsModal() {
  $('#aiModal').classList.remove('hidden');
  const le = $('#aiLastError'); const rec = getGenError();
  if (le) le.textContent = rec ? (rec.label + ' — ' + rec.msg + '\n' + rec.time) : 'لا يوجد خطأ مسجل بعد.';
}
function applyAISettings() { toast('تم تحديث الإعدادات', 'check'); }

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
  'أنمي': 'beautiful anime illustration, clean cel shading, expressive, vibrant, detailed anime art',
  'ذهبي فخم': 'luxurious golden artwork, champagne gold foil details, royal purple accents, elegant, opulent, highly detailed',
  'كرتوني لطيف': 'cute kawaii cartoon illustration for children, soft pastel colors, friendly rounded shapes, clean and charming',
  'باستيل ناعم': 'soft pastel illustration, dreamy gentle colors, delicate, airy, elegant',
  'نيون': 'neon glow digital art, dark background, vivid glowing lights, futuristic, striking',
  'تلوين أطفال': 'black and white coloring page line art, thick clean outlines, white background, no shading, printable for kids',
  'رسم زيتي': 'classical oil painting, rich impasto brushstrokes, canvas texture, museum masterpiece',
  'أكريليك': 'vibrant acrylic painting, bold colors, visible brush texture, contemporary art',
  'حبر ياباني': 'Japanese sumi-e ink painting, minimal brush strokes, zen elegance, lots of negative space',
  'زخرفة إسلامية': 'Islamic geometric ornament art, intricate arabesque patterns, gold and teal, elegant symmetry',
  'فن شعبي': 'folk art illustration, handcrafted charm, decorative patterns, warm storytelling',
  'بوب آرت': 'pop art style, bold outlines, halftone dots, comic energy, saturated colors',
  'سريالي': 'surreal dreamlike art, impossible scenery, imaginative symbolism, ethereal',
  'خيال علمي': 'science fiction art, futuristic technology, glowing lights, epic scale',
  'فانتازيا': 'epic fantasy illustration, magical world, glowing runes, cinematic wonder',
  'قصة مصورة': 'comic book illustration, dynamic panels energy, ink outlines, expressive',
  'ورقي مقصوص': 'layered paper cut art, crafted depth, soft shadows between paper layers',
  'تطريز': 'embroidered textile art, stitched thread texture, handcrafted hoop art look',
  'زجاج ملون': 'stained glass art, luminous colored glass segments, dark leading lines, glowing',
  'فسيفساء': 'mosaic tile art, tiny colorful tesserae, intricate handcrafted pattern',
  'طباشير': 'chalk pastel drawing, soft powdery texture, gentle blended colors',
  'فحم': 'charcoal drawing, dramatic black and white shading, expressive strokes',
  'غرافيتي': 'street graffiti art, spray paint texture, bold urban lettering-free mural',
  'بيكسل': 'pixel art, retro game sprite aesthetic, crisp square pixels',
  'أوريغامي': 'origami paper art, folded paper sculpture, clean geometric facets, soft studio light',
  'صلصال': 'cute 3D clay render, soft matte plasticine, rounded handmade shapes, studio lighting',
  'بدون تحديد': '',
};
const GEN_RATIO = {
  'مربّع': [1024, 1024], 'عريض': [1344, 768], 'طولي': [768, 1344], '4:3': [1280, 960],
  'غلاف كتاب': [1024, 1536], 'أمامي وخلفي': [1600, 900], 'بانر': [1440, 720], 'قصة': [768, 1344],
  'ستوري 9:16': [768, 1344], 'منشور 4:5': [1024, 1280], 'أفقي 16:9': [1344, 768],
  'A4 طولي': [1024, 1448], 'A4 أفقي': [1448, 1024], 'غلاف كراسة': [1024, 1448],
};
/* موديلان مجانيان بدون مفاتيح، بأسمائهما الحقيقية ويشتغلان فعلياً */
const GEN_MODELS = [
  { id: 'flux', label: 'FLUX — مجاني (Cloudflare)', free: true },
  { id: 'sana', label: 'Sana — مجاني', free: true },
];
const GEN_FALLBACK = ['flux', 'sana'];
const FLUX_API = 'https://inam-community.designerinam.workers.dev/generate';
function genModelLabel(id) { const m = GEN_MODELS.find(x => x.id === id); return m ? m.label.split(' — ')[0] : id; }
const GEN_LIGHTING_KW = {
  'ناعم': 'soft diffused lighting, gentle shadows, balanced exposure',
  'درامي': 'dramatic lighting, strong contrast, moody, cinematic lighting',
  'مشرق': 'bright vivid lighting, vibrant, well-lit, energetic',
  'دافئ': 'warm golden lighting, cozy atmosphere, soft warm tones',
  'طبيعي': 'natural daylight, realistic ambient lighting',
  'غروب ذهبي': 'golden hour sunset lighting, long warm shadows, glowing rim light',
  'ضوء قمر': 'moonlight, silvery blue night glow, dreamy stars',
  'استوديو': 'professional studio lighting, three-point setup, clean highlights',
  'شموع': 'candlelight, intimate warm flicker, cozy darkness',
  'سينمائي': 'cinematic film lighting, teal and orange grade, anamorphic feel',
  'بدون تحديد': '',
};
const GEN_PALETTE_KW = {
  'ذهبي أبيض': 'gold and white color palette, elegant luxurious tones, golden accents, clean bright background',
  'بنفسجي غامق': 'deep purple and gold color palette, luxurious royal elegant tones',
  'ألوان زاهية': 'vibrant bright colorful palette, energetic, lively, harmonious saturated colors',
  'ألوان باردة': 'cool calming color palette, soft blues and pastel tones, serene',
  'ألوان دافئة': 'warm earthy color palette, cozy inviting tones',
  'وردي ذهبي': 'blush pink and champagne gold palette, romantic, delicate, luxurious',
  'أخضر زمردي': 'emerald green and gold palette, rich, regal, lush',
  'أزرق سماوي': 'sky blue and white palette, fresh, airy, peaceful',
  'مرجاني': 'coral and cream palette, cheerful, summery, warm',
  'لافندر': 'lavender and lilac palette, dreamy, soft, floral',
  'أسود ذهبي': 'black and gold palette, dramatic luxury, high contrast elegance',
  'أبيض وردي': 'white and soft pink palette, clean, gentle, feminine',
  'تركوازي رملي': 'turquoise and sand palette, coastal, calm, natural',
  'عنابي كريمي': 'burgundy and cream palette, classic, warm, sophisticated',
  'باستيل قوس قزح': 'rainbow pastel palette, playful, sweet, candy colors',
  'طبيعة خضراء': 'forest green and earthy browns palette, organic, fresh',
  'غروب برتقالي': 'sunset orange pink and purple gradient palette, glowing sky',
  'رمادي فضي': 'silver grey monochrome palette, modern, minimal, metallic',
  'أحادي اللون': 'monochrome single-hue palette, tonal harmony, minimal',
  'بدون تحديد': '',
};
const GEN_LAYOUT_KW = {
  'عادي': 'centered balanced composition, clear focal point, professional design, harmonious framing',
  'أمامي وخلفي': 'book cover design, front and back views side by side, open book spread layout, symmetrical balanced composition, clear central subject',
  'غلاف كتاب': 'book cover design, vertical portrait composition, large central subject, elegant balanced layout, clear focal point',
  'بانر': 'wide banner design, horizontal composition, balanced wide layout, clear focal point',
  'قصة': 'vertical full height story layout, tall composition, clear focal point',
  'بورتريه قريب': 'close-up portrait composition, subject fills frame, shallow depth',
  'منظر واسع': 'wide panoramic landscape composition, sweeping vista, sense of scale',
  'من الأعلى': 'top-down flat lay composition, viewed directly from above, neatly arranged',
  'متماثل': 'perfectly symmetrical composition, mirror balance, calm order',
  'قطري ديناميكي': 'dynamic diagonal composition, energetic movement, bold angles',
  'إطار زخرفي': 'ornate decorative frame border around central scene, elegant margin',
  'مساحة للنص': 'composition with generous empty negative space at top for adding text later',
  'كولاج': 'creative collage composition, layered elements, mixed media scrapbook feel',
  'ملصق': 'poster design composition, bold focal subject, strong visual hierarchy, no text',
  'غلاف دفتر': 'notebook cover design, vertical composition, cute central illustration, decorative corners',
  'بطاقة معايدة': 'greeting card composition, central motif with soft border, festive warmth',
  'خلفية هاتف': 'phone wallpaper composition, vertical, subject in lower half, calm upper space',
  'بدون تحديد': '',
};
function genSize() {
  /* Round54: الحجم تلقائياً بنسبة الصفحة الحالية، أطول ضلع 1280 */
  const cw = Math.max(1, (state.canvas && state.canvas.width) || 1080);
  const ch = Math.max(1, (state.canvas && state.canvas.height) || 1080);
  const sc = 1280 / Math.max(cw, ch);
  return [Math.max(256, Math.round(cw * sc)), Math.max(256, Math.round(ch * sc))];
}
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


/* Round62: ترجمة أمينة للموضوع — لا مشاهد مخترعة ولا أشخاص غير مطلوبين */
const AR_SUBJECT = [
  [/فراشات/, 'multiple butterflies'],
  [/فراشة|فراشه/, 'one butterfly'],
  [/كراسة|دفتر|مفكرة/, 'one elegant notebook cover'],
  [/غلاف كتاب/, 'one book cover'],
  [/كتاب/, 'one book'],
  [/هلال/, 'one crescent moon'],
  [/رمضان/, 'Ramadan crescent moon and lantern'],
  [/فانوس/, 'one Ramadan lantern'],
  [/زهور|وردة|ورده/, 'flowers'],
  [/ورد/, 'roses'],
  [/حديقة/, 'one garden'],
  [/قطة|قطه|قط/, 'one cat'],
  [/قهوة|قهوه/, 'one cup of coffee'],
  [/عطر/, 'one perfume bottle'],
  [/شعار/, 'one clean logo emblem'],
  [/تلوين/, 'one coloring page line drawing, clean black outlines on white background'],
  [/حروف|أبجدية/, 'educational alphabet letters'],
  [/بحر|شاطئ/, 'one seascape with sea waves'],
  [/مدينة|مدينه/, 'one city skyline'],
  [/طيور|عصافير|عصفور/, 'birds'],
  [/نجوم|نجمة|نجمه/, 'stars'],
  [/سماء/, 'sky'],
  [/قلب/, 'one heart'],
  [/تاج/, 'one crown'],
  [/شمعة|شمعه/, 'one candle'],
  [/كعكة|كيكة|كيكه/, 'one cake'],
  [/بالون/, 'balloons'],
  [/هدية|هديه/, 'one gift box'],
  [/سيارة|سياره/, 'one car'],
  [/بيت|منزل/, 'one house'],
  [/شجرة|شجره/, 'one tree'],
  [/قمر/, 'one moon'],
  [/شمس/, 'one sun'],
  [/أرنب|ارنب/, 'one rabbit'],
  [/دب/, 'one teddy bear'],
  [/حصان/, 'one horse'],
  [/سمكة|سمكه/, 'one fish'],
  [/طائرة|طياره/, 'one airplane'],
  [/مدرسة|مدرسه/, 'one school building'],
  [/مسجد/, 'one mosque'],
  [/خاتم/, 'one ring'],
  [/فستان/, 'one dress'],
  [/حقيبة|حقيبه|جنطة|جنطه/, 'one handbag'],
  [/حذاء/, 'one shoe'],
  [/نظارة|نظاره/, 'one pair of glasses'],
  [/ساعة|ساعه/, 'one clock'],
  [/قلم/, 'one pen'],
  [/كوب/, 'one cup'],
  [/فيل/, 'one elephant'],
  [/أسد|اسد/, 'one lion'],
  [/نمر/, 'one tiger'],
  [/زرافة|زرافه/, 'one giraffe'],
  [/بطريق/, 'one penguin'],
  [/بومة|بومه/, 'one owl'],
  [/ذئب/, 'one wolf'],
  [/ثعلب/, 'one fox'],
  [/غزال/, 'one deer'],
  [/سلحفاة|سلحفاه/, 'one turtle'],
  [/دولفين/, 'one dolphin'],
  [/حوت/, 'one whale'],
  [/فرس النهر/, 'one hippopotamus'],
  [/وحيد القرن/, 'one rhinoceros'],
  [/جمل/, 'one camel'],
  [/باندا/, 'one panda'],
  [/كوالا/, 'one koala'],
  [/تنين/, 'one dragon'],
  [/روبوت/, 'one robot'],
  [/صاروخ/, 'one rocket'],
  [/دراجة|دراجه/, 'one bicycle'],
  [/قطار/, 'one train'],
  [/سفينة|سفينه|قارب/, 'one ship'],
  [/قلعة|قلعه/, 'one castle'],
  [/جسر/, 'one bridge'],
  [/شلال/, 'one waterfall'],
  [/بركان/, 'one volcano'],
  [/كوكب/, 'one planet'],
  [/موسيقى|غيتار|قيثارة/, 'one guitar'],
  [/بيانو/, 'one piano'],
  [/كاميرا/, 'one camera'],
  [/هاتف|موبايل|جوال/, 'one smartphone'],
  [/حاسوب|لابتوب|كمبيوتر/, 'one laptop computer'],
];
const AR_MODIFIERS = [
  [/ثلاثية الأبعاد|ثلاثي الأبعاد|3d/i, '3D rendered, dimensional'],
  [/بكل الألوان|كل الألوان|ملونة|ملونه|ملون/, 'colorful, rainbow colors'],
  [/ذهبي|ذهبية|ذهبيه/, 'golden'],
  [/فضي|فضية|فضيه/, 'silver'],
  [/وردي|وردية|ورديه|زهري/, 'pink'],
  [/بنفسجي|بنفسجية|بنفسجيه/, 'purple'],
  [/أحمر|احمر|حمراء/, 'red'],
  [/أزرق|ازرق|زرقاء/, 'blue'],
  [/أخضر|اخضر|خضراء/, 'green'],
  [/أبيض|ابيض|بيضاء/, 'white'],
  [/أسود|اسود|سوداء/, 'black'],
  [/لامع|لامعة|لامعه|براق|متلألئ/, 'shiny, sparkling'],
  [/واقعي|واقعية|واقعيه|طبيعي|طبيعية|طبيعيه/, 'realistic'],
  [/كرتوني|كرتونية|كرتونيه/, 'cute cartoon style'],
  [/مائي|مائية|مائيه|ألوان مائية|الوان مائيه/, 'watercolor style'],
  [/فخم|فخمة|فخمه|فاخر|فاخرة|فاخره/, 'luxurious'],
  [/كبير|كبيرة|كبيره/, 'large'],
  [/صغير|صغيرة|صغيره/, 'small'],
  [/خلفية شفافة|خلفيه شفافه|بدون خلفية|بدون خلفيه/, 'isolated on a plain white background'],
  [/خلفية بيضاء|خلفيه بيضاء/, 'plain white background'],
  [/خلفية سوداء|خلفيه سوداء/, 'plain black background'],
  [/دقة عالية|دقه عاليه|عالية الدقة|عاليه الدقه/, 'high resolution, sharp details'],
];
const PERSON_RE = /بنت|امرأة|امراه|نساء|رجل|رجال|شخص|أشخاص|اشخاص|إنسان|انسان|وجه|بورتريه|محجبة|محجبه|حجاب|طفل|طفلة|طفله|أطفال|اطفال|عروس|عريس|girl|woman|women|man|men|person|people|human|face|portrait|hijabi|child|children|bride|groom/i;
const STICKER_RE = /ستيكر|ملصق|sticker/i;
const DESIGN_RE = /تصميم|دعوة|دعوه|بوستر|بطاقة|بطاقه|غلاف|منشور|ستوري|إعلان|اعلان|قالب|خلفية تصميم|invitation|poster|flyer|card design|cover design/i;
const TEXT_RE = /خط عربي|خطاط|كتابة|كتابه|نص مكتوب|حروف|أبجدية|ابجدية|calligraphy|typography|lettering|written text|with text|words/i;
/* Round65: نص صريح مطلوب كتابته حرفياً — بين علامتي تنصيص أو بعد «مكتوب عليه» إلخ */
function explicitText65(raw) {
  const t = String(raw || '');
  const clean = v => String(v || '').replace(/[\u200e\u200f]/g, '').trim().replace(/\s{2,}/g, ' ').slice(0, 60);
  let m = t.match(/[«"“]([^»"”]{1,60})[»"”]/) || t.match(/'([^']{1,60})'/);
  if (m && clean(m[1])) return clean(m[1]);
  m = t.match(/(?:مكتوب(?:ة|ه)?\s+(?:عليه|عليها|فيه|فيها|على|في)|مكتوب|كتابة|كتابه|كلمة|عنوانه|عنوانها|بعنوان|نصه|نصها|text|says|word)\s*[:：\-]?\s*([A-Za-z][A-Za-z0-9 '&\-]{0,58})/i);
  if (m && clean(m[1])) return clean(m[1]).replace(/\s+(?:please|only)$/i, '');
  m = t.match(/(?:مكتوب(?:ة|ه)?\s+(?:عليه|عليها|فيه|فيها)|عنوانه|عنوانها|بعنوان)\s*[:：\-]?\s*([\u0600-\u06FF][\u0600-\u06FF\s]{0,40})/);
  if (m && clean(m[1])) return clean(m[1]);
  return '';
}
function wantsText65(raw) { return !!explicitText65(raw) || TEXT_RE.test(String(raw || '')); }
function exactTextClause65(raw) {
  const x = explicitText65(raw);
  return x ? 'the exact text "' + x + '" written once only, large, clear and correctly spelled exactly as "' + x + '", elegant professional typography, no other text, no other letters, no other words, no gibberish, no fake writing anywhere else' : '';
}
function enhanceSubject(raw) {
  const t = (raw || '').trim();
  const hits = AR_SUBJECT.filter(([re]) => re.test(t)).map(([, v]) => v);
  const mods = AR_MODIFIERS.filter(([re]) => re.test(t)).map(([, v]) => v);
  const isArabic = /[\u0600-\u06FF]/.test(t);
  let subject;
  if (hits.length) subject = [...new Set(hits)].join(' and ');
  else if (isArabic) subject = 'the exact subject described here in Arabic: "' + t + '"';
  else subject = t.replace(/\bsticker\b/gi,'').replace(/\s{2,}/g,' ').trim() || t;
  return { subject, mods: [...new Set(mods)], isArabic, raw: t };
}
function buildPrompt(raw) {
  /* Round62: الموضوع كما طلبه المستخدم بالضبط أولاً وآخراً */
  const { subject, mods, raw: t } = enhanceSubject(raw);
  const wantsPerson = PERSON_RE.test(t);
  const isSticker = STICKER_RE.test(t);
  const parts = [];
  if (isSticker) {
    parts.push('A single die-cut sticker of ' + subject + ' only');
    parts.push('exactly one subject, centered, whole subject fully visible, clean thick sticker outline, isolated on a plain white background, no scenery, no background scene');
  } else if (DESIGN_RE.test(t) && !wantsText65(t)) {
    parts.push('Professional blank design layout background of ' + subject);
    parts.push('decorative frame and artwork around the edges, large clean empty blank copy space in the center for adding text later, absolutely no writing anywhere');
  } else {
    parts.push('Create exactly this subject: ' + subject);
    parts.push('only the requested subject, do not add any other main subject');
  }
  if (mods.length) parts.push(mods.join(', '));
  parts.push('professional high-quality artwork, ultra detailed, sharp focus, balanced composition, beautiful lighting, rich harmonious colors, polished, high resolution');
  if (!wantsPerson) parts.push('no people, no human, no person, no girl, no woman, no man, no face, no portrait, no body, no character');
  if (explicitText65(t)) parts.push(exactTextClause65(t));
  else if (!TEXT_RE.test(t)) parts.push('no text, no letters, no words, no calligraphy, no typography');
  else parts.push('only the requested writing, correctly spelled, no gibberish, no fake writing');
  parts.push('no watermark, no signature, no blurry, no distorted, no deformed, no low quality');
  parts.push('the image must show ' + subject + (isSticker ? ' as a sticker' : '') + ' and nothing else as the main subject');
  return parts.filter(Boolean).join(', ');
}

/* Round63: ترجمة ذكية عبر موديل المحادثة المجاني — أي موضوع، بأمانة،
   وبدون أشخاص/خط ما لم يُطلبوا. عند الفشل نرجع لقاموس buildPrompt. */
const CHAT_API63 = 'https://inam-community.designerinam.workers.dev/chat';
function promptNegatives63(raw) {
  const t = String(raw || '');
  const neg = [];
  if (!PERSON_RE.test(t)) neg.push('no people, no human, no person, no girl, no woman, no man, no face, no portrait, no body, no character');
  if (explicitText65(t)) neg.push('no other text, no other letters, no other words, no gibberish, no fake writing');
  else if (!TEXT_RE.test(t)) neg.push('no text, no letters, no words, no calligraphy, no typography');
  else neg.push('no gibberish, no fake writing');
  neg.push('no watermark, no signature, no blurry, no distorted, no deformed, no low quality');
  return neg.join(', ');
}
function cleanSmartPrompt63(reply, raw) {
  let p = String(reply || '').replace(/```[a-z]*|```/gi, '').replace(/^\s*(prompt|image prompt)\s*[:\-]\s*/i, '').trim();
  p = p.replace(/^["'“”]+|["'“”]+$/g, '').replace(/\s+/g, ' ').trim();
  if (p.length < 12) return null;
  const arabic = (p.match(/[\u0600-\u06FF]/g) || []).length;
  if (arabic > 8) return null; // لم يترجم فعلياً
  if (!/[a-zA-Z]{3}/.test(p)) return null;
  p = p.slice(0, 900);
  const t = String(raw || '');
  const extra = [];
  if (STICKER_RE.test(t) && !/sticker/i.test(p)) extra.push('single die-cut sticker, exactly one subject, centered, whole subject fully visible, clean thick sticker outline, isolated on a plain white background, no scenery');
  else if (STICKER_RE.test(t)) extra.push('exactly one subject, centered, whole subject fully visible, clean thick sticker outline, isolated on a plain white background, no scenery');
  if (DESIGN_RE.test(t) && !STICKER_RE.test(t) && !wantsText65(t)) extra.push('blank design layout background only, decorative frame and artwork around the edges, large clean empty blank copy space in the center for adding editable text later, absolutely no writing, no names, no dates, no gibberish text anywhere');
  if (explicitText65(t)) extra.push(exactTextClause65(t));
  extra.push('only the requested subject, do not add any other main subject');
  extra.push('professional high-quality artwork, ultra detailed, sharp focus, polished, high resolution');
  extra.push(promptNegatives63(t));
  return p.replace(/\.+$/, '') + ', ' + extra.join(', ');
}
async function smartPrompt(raw) {
  const t = String(raw || '').trim();
  const fallback = () => buildPrompt(t);
  if (!t) return fallback();
  const isArabic = /[\u0600-\u06FF]/.test(t);
  if (!isArabic) return fallback(); // الإنجليزي يمر بقواعد الأمان المحلية
  const cacheKey = 'inam-smartprompt63';
  let cache = {};
  try { cache = JSON.parse(localStorage.getItem(cacheKey) || '{}') || {}; } catch {}
  if (cache[t]) { const c = cleanSmartPrompt63(cache[t], t); if (c) return c; }
  const wantsPerson = PERSON_RE.test(t), wantsText = wantsText65(t), exactText = explicitText65(t), isSticker = STICKER_RE.test(t);
  const instruction = [
    'You are an expert image-prompt translator for an image generator.',
    'Translate and expand the Arabic request below into ONE detailed English image-generation prompt (40-90 words).',
    'Output ONLY the English prompt: no explanation, no markdown, no quotes, no Arabic.',
    'Preserve faithfully: the exact subject (any subject at all — animal, object, place, food, vehicle, anything), count, colors, style, pose, setting and background the user asked for. Do not replace the subject with flowers, butterflies or calligraphy.',
    wantsPerson ? 'The user DID ask for a person: include exactly that person as described.' : 'Do NOT add any people, girl, woman, man, face, portrait or character — the user did not ask for a person.',
    exactText ? 'The user DID ask for exact writing: include the exact text "' + exactText + '" once only, large, clear and correctly spelled exactly as "' + exactText + '", elegant professional typography. No other text, letters, words or gibberish anywhere else.' : wantsText ? 'The user DID ask for writing/text: include only the requested writing, correctly spelled, no gibberish or fake writing.' : 'Do NOT add any text, letters, words, calligraphy or typography — the user did not ask for writing.',
    (!isSticker && DESIGN_RE.test(t) && !wantsText) ? 'It is a design layout (invitation/poster/card/cover): describe a blank professional design background with decorative frame/artwork around the edges and a large clean EMPTY blank copy space in the center where editable text will be added later. Do NOT write any names, dates or words in the image, even if names are mentioned in the request.' : '',
    isSticker ? 'It is a sticker: one single subject only, centered, whole subject fully visible, clean thick die-cut sticker outline, isolated on a plain white background (transparent is not possible), no scenery.' : 'Describe one clear main subject with a fitting simple setting only if the user implied one.',
    'If the request is a long design idea, extract only the visual scene to draw; ignore headings, instructions and explanations.',
    'Arabic request: ' + t.slice(0, 1200),
  ].filter(Boolean).join('\n');
  try {
    const call = httpJson(CHAT_API63, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: { messages: [{ role: 'user', content: instruction }] } });
    const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('smartprompt_timeout')), 30000));
    const res = await Promise.race([call, timeout]);
    const reply = res && res.ok && res.data && res.data.ok ? res.data.reply : null;
    const cleaned = cleanSmartPrompt63(reply, t);
    if (!cleaned) return fallback();
    try {
      cache[t] = String(reply).slice(0, 900);
      const keys = Object.keys(cache); while (keys.length > 40) delete cache[keys.shift()];
      localStorage.setItem(cacheKey, JSON.stringify(cache));
    } catch {}
    return cleaned;
  } catch { return fallback(); }
}
function refreshGenPreview() { /* Round54: لا معاينة prompt */ }
function genOptionChanged() { /* Round54: لا خيارات */ }
function genFreeFieldsHtml() { return ''; }
function wireGenFreeFields() {}
const GEN_STYLE_SUFFIX = { sana: ', detailed, vibrant, high quality', flux: ', detailed, vibrant, high quality, sharp focus' };
function pollUrl(prompt, w, h, seed, model, prepared) {
  /* الخادم المجاني بدون حساب يتيح موديلاً واحداً فعلياً؛ بقية الأسماء كانت تفشل.
     نوجّه كل اختيارات Inam المجانية للموديل العامل مع أسلوب مختلف لكل اختيار. */
  const suffix = GEN_STYLE_SUFFIX[model] || GEN_STYLE_SUFFIX.sana;
  const full = (prepared || buildPrompt(prompt)) + suffix;
  const scale = Math.max(1, 1280 / Math.max(w, h));
  const W = Math.round(w * scale), H = Math.round(h * scale * 1.08);
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(full)}?width=${W}&height=${H}&nologo=true&enhance=false&private=true&referrer=inam-designer&seed=${seed || uid()}&model=sana`;
}
/* تحميل صورة مولّدة بعنصر Image (بدون CORS fetch): جرّب crossOrigin للتحويل
   إلى dataURL، وإن فشل حمّل بدونها واحتفظ بالرابط كعنصر صورة. */
function loadGenImage(url, timeout) {
  timeout = timeout || 120000;
  const attempt = cors => new Promise(resolve => {
    let done = false;
    const finish = v => { if (!done) { done = true; clearTimeout(tm); resolve(v); } };
    const im = new Image();
    if (cors) im.crossOrigin = 'anonymous';
    im.decoding = 'async';
    const tm = setTimeout(() => finish({ img: null, error: 'انتهت مهلة تحميل الصورة (' + Math.round(timeout / 1000) + ' ثانية)' }), timeout);
    im.onload = () => {
      let dataUrl = null;
      try {
        const c = document.createElement('canvas');
        c.width = im.naturalWidth; c.height = Math.round(im.naturalHeight * 0.925);
        c.getContext('2d').drawImage(im, 0, 0);
        dataUrl = c.toDataURL('image/png');
      } catch { dataUrl = null; } // canvas ملوث بدون CORS: نحتفظ بالرابط
      finish({ img: im, url: dataUrl || url, dataUrl: !!dataUrl });
    };
    im.onerror = () => finish({ img: null, error: 'رفض الخادم أو فشل تحميل الصورة' });
    im.src = url;
  });
  return attempt(true).then(r => r.img ? r : attempt(false).then(r2 => r2.img ? r2 : { img: null, error: r2.error || r.error }));
}
/* إنشاء صورة واحدة بالموديل المختار فعلياً، وسلسلة بدائل مختلفة مع أسباب واضحة.
   يرجع {url, modelUsed, requested} أو {error, errors[]} — لا يبتلع السبب أبداً. */
/* Sana المجاني مع أسباب واضحة */
async function genFreeChain(prompt, w, h, seed, requested, prepared) {
  const errors = [];
  for (let attempt = 0; attempt < 3; attempt++) {
    const wait = genWait();
    if (wait > 0) {
      toast('الموديلات المجانية تسمح بصورة كل ٤٥ ثانية — أنتظر ' + Math.ceil(wait / 1000) + ' ثانية وأنشئ لك', 'sparkle', Math.min(wait + 1000, 10000));
      await new Promise(r => setTimeout(r, wait));
    }
    markGenAttempt();
    const r = await loadGenImage(pollUrl(prompt, w, h, seed, requested, prepared), 120000);
    if (r.img) return { url: r.url, modelUsed: 'sana', requested: requested || 'sana', errors };
    errors.push(genModelLabel('sana') + ': ' + (r.error || 'فشل التحميل'));
    setGenError('Sana', r.error || 'فشل التحميل');
    if (attempt === 0) toast('تعذّر الإنشاء — أعيد المحاولة بعد الانتظار المسموح', 'sparkle', 5000);
  }
  return { error: errors.join(' | '), errors, requested: requested || 'sana' };
}
/* FLUX.1 Schnell مجاناً عبر Cloudflare Workers AI — بدون مفاتيح.
   عند انتهاء الحصة اليومية يرجع تلقائياً إلى Sana مع إشعار صريح. */
async function genFlux(prompt, w, h, seed, prepared) {
  const full = ((prepared || buildPrompt(prompt)) + GEN_STYLE_SUFFIX.flux).slice(0, 2048);
  let res;
  try {
    res = await httpJson(FLUX_API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: { prompt: full, width: w, height: h, seed: String(seed || '') } });
  } catch (e) { return { error: 'FLUX: ' + ((e && e.message) || e) }; }
  if (!res.ok || !res.data || !res.data.ok || !res.data.image) {
    const quota = res.status === 429 || (res.data && (res.data.error === 'quota' || res.data.error === 'rate_limit'));
    return { error: quota ? 'FLUX: انتهت الحصة المجانية اليومية' : 'FLUX: HTTP ' + res.status, quota };
  }
  const dataUrl = 'data:image/jpeg;base64,' + res.data.image;
  const img = await ensureImage(dataUrl, 60000);
  if (!img) return { error: 'FLUX: وصلت الصورة لكن فشل عرضها' };
  // FLUX يرجّع مربعاً — نقصّ غطاءً على النسبة المطلوبة
  try {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const sc = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    return { url: c.toDataURL('image/jpeg', 0.92), modelUsed: 'flux', requested: 'flux', errors: [] };
  } catch { return { url: dataUrl, modelUsed: 'flux', requested: 'flux', errors: [] }; }
}
async function genOneImage(prompt, w, h, seed, opts) {
  const model = (PRO.genState && PRO.genState.model) || 'flux';
  const prepared = await smartPrompt(prompt); /* Round63: ترجمة أمينة قبل التوليد */
  if (model === 'flux') {
    const r = await genFlux(prompt, w, h, seed, prepared);
    if (r.url) return r;
    toast('⚠️ ' + r.error + ' — أكمّل بموديل Sana المجاني', 'sparkle', 7000);
    const fb = await genFreeChain(prompt, w, h, seed, 'flux', prepared);
    if (fb.url) fb.notice = 'انتهت حصة FLUX اليومية — أُنشئت الصورة بموديل Sana المجاني 🦋';
    return fb;
  }
  return genFreeChain(prompt, w, h, seed, 'sana', prepared);
}
const GEN_MIN_INTERVAL = 46000; // فاصل بين الطلبات المجانية
let genLastTs = +(localStorage.getItem('inam-gen-last') || 0);
function markGenAttempt() { genLastTs = Date.now(); try { localStorage.setItem('inam-gen-last', String(genLastTs)); } catch {} }
function genWait() {
  const wait = GEN_MIN_INTERVAL - (Date.now() - genLastTs);
  return wait > 0 ? wait : 0;
}
async function generateGallery(prompt) {
  if (!prompt || prompt.trim().length < 3) { toast('اكتب وصفاً لما تريد إنشاءه', 'x'); return; }
  if (PRO.genQueue > 0) { toast('جارٍ إنشاء صور سابقة... انتظر', 'x'); return; }
  const badge = $('#apiBadge');
  badge.className = 'api-badge busy'; $('#apiBadgeTxt').textContent = 'Inam AI';
  PRO.gen = [];
  PRO.genQueue = 1;
  renderGen();
  const { model } = PRO.genState;
  const count = 1; /* Round54: صورة واحدة تلقائياً */
  const [w, h] = genSize();
  const genErrors = [];
  for (let i = 0; i < count; i++) {
    const item = { id: uid(), url: null, status: 'loading' };
    PRO.gen.push(item);
    renderGen();
    const wait = model === 'flux' ? 0 : genWait();
    if (wait > 0) {
      $('#genStatusTxt') && ($('#genStatusTxt').textContent = 'انتظار الحد المسموح... ' + Math.round(wait / 1000) + ' ثانية');
      await new Promise(r => setTimeout(r, wait));
    }
    const res = await genOneImage(prompt.trim(), w, h, uid() + i, { quietNotice: i > 0 });
    const url = res && res.url;
    const img = url ? await ensureImage(url, 60000) : null;
    item.url = url; item.modelUsed = res && res.modelUsed; item.requested = res && res.requested; item.notice = res && res.notice;
    item.error = (!img && res && res.error) ? res.error : (!img && url ? 'وصل رابط الصورة لكن فشل عرضها' : null);
    if (item.error) genErrors.push(item.error);
    item.status = img ? 'done' : 'error';
    renderGen();
    if (img) { badge.className = 'api-badge on'; $('#apiBadgeTxt').textContent = 'API متصل'; }
  }
  PRO.genQueue = 0;
  if (!PRO.gen.some(g => g.status === 'done')) {
    showGenError('Inam ' + model, genErrors[0] || 'لم يرجع أي موديل بصورة');
  } else if (genErrors.length) {
    setGenError('Inam ' + model + ' (جزئي)', genErrors[0]);
  }
}
async function generateDesign(prompt) {
  if (!prompt || prompt.trim().length < 3) { toast('اكتب وصفاً للتصميم الذي تريده', 'x'); return; }
  if (PRO.genQueue > 0) { toast('جارٍ إنشاء صور سابقة... انتظر', 'x'); return; }
  const badge = $('#apiBadge');
  badge.className = 'api-badge busy'; $('#apiBadgeTxt').textContent = 'Inam — تصميم';
  toast('جارٍ Inam — تصميم احترافي بذكاء...', 'sparkle');
  const s = PRO.genState;
  const wait = s.model === 'flux' ? 0 : genWait();
  if (wait > 0) await new Promise(r => setTimeout(r, wait));
  const [w, h] = genSize();
  const res = await genOneImage(prompt.trim() + ', professional design background, no text, elegant, clean', w, h, uid());
  const url = res && res.url;
  if (url) toast(res.notice || ('تم إنشاء التصميم بموديل ' + genModelLabel(res.modelUsed)), 'sparkle', res.notice ? 8000 : 4000);
  const img = url ? await ensureImage(url, 60000) : null;
  badge.className = 'api-badge on'; $('#apiBadgeTxt').textContent = 'API متصل';
  if (!img) { showGenError('Inam تصميم ' + s.model, (res && res.error) || 'وصل رابط الصورة لكن فشل عرضها'); return; }

  const canvasW = w;
  const canvasH = h;
  state.canvas = { width: canvasW, height: canvasH, bg: '#ffffff', bgType: 'solid', pattern: 'none', patternColor: '#d4af37',
    gradient: { type: 'linear', angle: 45, stops: [{ color: '#d4af37', pos: 0 }, { color: '#9d5cff', pos: 1 }] } };
  const bg = newImage(url, 0, 0, canvasW, canvasH, 'خلفية Inam');
  state.objects = [bg];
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
  state.pages = [{ id: uid(), name: 'تصميم Inam', objects: state.objects }];
  state.pageIdx = 0;
  state.selection = [];
  zoomFit(); renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
  toast('تم Inam — تصميم كامل احترافي', 'sparkle');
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
  if (!sel.length) { state.canvas.bg = hex; state.canvas.bgType = 'solid'; state.canvas.transparent = false; }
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
    state.canvas.bgType = 'gradient'; state.canvas.transparent = false;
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
  ['بنفسجي ملكي ذهبي', 'gradient', '#2b1055', '#7c3aed', 150, 'none'],
  ['زمردي فخم', 'gradient', '#06281e', '#0f766e', 145, 'none'],
  ['عنابي وردي', 'gradient', '#3d0a1e', '#a4133c', 150, 'none'],
  ['كحلي ذهبي', 'gradient', '#0b1e3a', '#8a6d1f', 155, 'none'],
  ['ورد ذهبي ناعم', 'gradient', '#fdf0e6', '#f5c6d6', 135, 'none'],
  ['شمبين فاخر', 'gradient', '#f7ead1', '#e8cf9f', 140, 'none'],
  ['ليل رمضان', 'gradient', '#042f2e', '#0f5e5c', 160, 'stars'],
  ['نجوم ذهبية', 'solid', '#1b0738', null, 0, 'stars'],
  ['زخرفة متعرجة', 'solid', '#fdf8ee', null, 0, 'zigzag'],
  ['لافندر حالم', 'gradient', '#e9d5ff', '#fbcfe8', 135, 'none'],
  ['خوخ وردي', 'gradient', '#ffe5d9', '#ffb3c6', 130, 'none'],
  ['أسود وذهبي', 'gradient', '#0a0a0f', '#4a3510', 150, 'stars'],
];
const TEXT_EFFECTS = [
  ['نيون وردي', { color: '#ffffff', outline: { enabled: true, color: '#e53170', width: 3 }, shadow: { enabled: true, color: '#e53170', x: 0, y: 0, blur: 26, opacity: .95 } }],
  ['نيون سماوي', { color: '#ffffff', outline: { enabled: true, color: '#22d3ee', width: 3 }, shadow: { enabled: true, color: '#22d3ee', x: 0, y: 0, blur: 26, opacity: .95 } }],
  ['ذهبي فاخر', { color: '#d4af37', outline: { enabled: true, color: '#7a5a12', width: 2 }, shadow: { enabled: true, color: '#5a3d0a', x: 0, y: 5, blur: 14, opacity: .55 } }],
  ['حدود جريئة', { color: '#ffffff', outline: { enabled: true, color: '#16181f', width: 8 }, shadow: { enabled: false, color: '#000', x: 0, y: 0, blur: 0, opacity: 0 } }],
  ['ظل ثلاثي', { color: '#ffffff', outline: { enabled: false, color: '#000', width: 0 }, shadow: { enabled: true, color: '#0f0e17', x: 7, y: 7, blur: 0, opacity: .85 } }],
  ['ظل ناعم', { color: '#16181f', outline: { enabled: false, color: '#000', width: 0 }, shadow: { enabled: true, color: '#000000', x: 0, y: 8, blur: 22, opacity: .3 } }],
  ['أبيض متوهج', { color: '#ffffff', outline: { enabled: false, color: '#000', width: 0 }, shadow: { enabled: true, color: '#ffffff', x: 0, y: 0, blur: 24, opacity: .9 } }],
  ['ذهب ملكي', { color: '#f5d76e', outline: { enabled: true, color: '#8a6d1f', width: 2 }, shadow: { enabled: true, color: '#5a3d0a', x: 0, y: 6, blur: 16, opacity: .6 } }],
  ['ذهب وردي', { color: '#f2c4ce', outline: { enabled: true, color: '#a4133c', width: 2 }, shadow: { enabled: true, color: '#7a1f3d', x: 0, y: 5, blur: 14, opacity: .5 } }],
  ['فضي لامع', { color: '#f1f5f9', outline: { enabled: true, color: '#64748b', width: 2 }, shadow: { enabled: true, color: '#334155', x: 0, y: 5, blur: 14, opacity: .55 } }],
  ['زمردي ذهبي', { color: '#a7f3d0', outline: { enabled: true, color: '#065f46', width: 2 }, shadow: { enabled: true, color: '#d4af37', x: 0, y: 0, blur: 18, opacity: .8 } }],
  ['بنفسجي ملكي', { color: '#e9d5ff', outline: { enabled: true, color: '#4c1d95', width: 3 }, shadow: { enabled: true, color: '#2b1055', x: 0, y: 6, blur: 16, opacity: .6 } }],
  ['عنابي فخم', { color: '#ffe4e6', outline: { enabled: true, color: '#881337', width: 3 }, shadow: { enabled: true, color: '#4c0519', x: 0, y: 6, blur: 16, opacity: .55 } }],
  ['وردي حلوى', { color: '#ff6b9d', outline: { enabled: true, color: '#ffffff', width: 5 }, shadow: { enabled: true, color: '#e53170', x: 0, y: 6, blur: 16, opacity: .45 } }],
];
const STICKERS = [
  ['heart', 'قلب وردي', '#ff6b9d', '#e53170', 'قلوب'],
  ['star', 'نجمة ذهبية', '#ffd43b', '#f5a623', 'ذهبي'],
  ['sparkle', 'لمعة', '#9d5cff', '#e53170', 'نجوم'],
  ['badge', 'شارة عرض', '#e53170', '#ff8906', 'شارات'],
  ['speech', 'بالون كلام', '#4dabf7', '#6d5ef0', 'شارات'],
  ['lightning', 'صاعقة', '#ffd43b', '#ff8906', 'نجوم'],
  ['ribbon', 'شريط', '#e53170', '#9d5cff', 'شرائط'],
  ['frame', 'إطار ذهبي كلاسيكي', '#d4af37', '#f5d76e', 'إطارات ذهبية'],
  ['arch', 'قوس ذهبي', '#d4af37', '#b8860b', 'إطارات ذهبية'],
  ['ellipse', 'إطار بيضاوي ذهبي', '#f5d76e', '#d4af37', 'إطارات ذهبية'],
  ['diamond', 'إطار معين ذهبي', '#d4af37', '#fff3bf', 'إطارات ذهبية'],
  ['hexagon', 'إطار سداسي ذهبي', '#b8860b', '#f5d76e', 'إطارات ذهبية'],
  ['seal', 'ختم ذهبي مزخرف', '#d4af37', '#f5a623', 'إطارات ذهبية'],
  ['splash', 'رشة مائية وردية', '#f783ac', '#e53170', 'مائيات'],
  ['splash', 'رشة مائية بنفسجية', '#9d5cff', '#6d5ef0', 'مائيات'],
  ['splash', 'رشة مائية سماوية', '#4dabf7', '#06b6d4', 'مائيات'],
  ['splash', 'رشة مائية ذهبية', '#f5d76e', '#d4af37', 'مائيات'],
  ['blob', 'بقعة مائية زمردية', '#10b981', '#06b6d4', 'مائيات'],
  ['blob', 'بقعة مائية خوخية', '#ffb3ba', '#ff8906', 'مائيات'],
  ['banner', 'لافتة وردية', '#e53170', '#9d5cff', 'شرائط'],
  ['banner', 'لافتة ذهبية', '#d4af37', '#f5a623', 'شرائط'],
  ['banner', 'لافتة زمردية', '#059669', '#10b981', 'شرائط'],
  ['ribbon', 'شريط جائزة ذهبي', '#d4af37', '#f5d76e', 'شرائط'],
  ['seal', 'شارة خصم حمراء', '#e03131', '#ff8906', 'شارات'],
  ['seal', 'شارة جديد', '#06b6d4', '#6d5ef0', 'شارات'],
  ['badge', 'شارة سعر', '#f5a623', '#e53170', 'شارات'],
  ['pill', 'زر كبسولة بنفسجي', '#6d5ef0', '#9d5cff', 'شارات'],
  ['arrow', 'سهم وردي', '#e53170', '#ff8906', 'أسهم وخطوط'],
  ['chevron', 'شفرون ذهبي', '#d4af37', '#f5a623', 'أسهم وخطوط'],
  ['dashed', 'فاصل متقطع ذهبي', '#d4af37', '#f5d76e', 'أسهم وخطوط'],
  ['dotted', 'فاصل منقط وردي', '#e53170', '#f783ac', 'أسهم وخطوط'],
  ['wavy', 'فاصل متعرج سماوي', '#4dabf7', '#06b6d4', 'أسهم وخطوط'],
  ['doubleline', 'فاصل مزدوج ذهبي', '#d4af37', '#b8860b', 'أسهم وخطوط'],
  ['star4', 'لمعة رباعية ذهبية', '#f5d76e', '#d4af37', 'نجوم'],
  ['star4', 'لمعة رباعية وردية', '#f783ac', '#e53170', 'نجوم'],
  ['sparkle', 'بريق بنفسجي', '#9d5cff', '#38d9a9', 'نجوم'],
  ['star', 'نجمة وردية', '#f783ac', '#e53170', 'نجوم'],
  ['heart', 'قلب ذهبي', '#d4af37', '#f5a623', 'قلوب'],
  ['heart', 'قلب بنفسجي', '#9d5cff', '#6d5ef0', 'قلوب'],
  ['flag', 'علم المدرسة', '#06b6d4', '#6d5ef0', 'مدرسة'],
  ['shield', 'درع التفوق', '#d4af37', '#f5a623', 'مدرسة'],
];
function applyBgPreset(i) {
  const p = BG_PRESETS[i]; if (!p) return;
  state.canvas.bgType = p[1] === 'gradient' ? 'gradient' : 'solid'; state.canvas.transparent = false;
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
    state.canvas.bgType = 'solid'; state.canvas.transparent = false;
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
    startTextEdit(o, { selectAll: true });
  }
}
function addSticker(i) {
  const s = STICKERS[i]; if (!s) return;
  const o = newShape(s[0], state.canvas.width / 2 - 110, state.canvas.height / 2 - 90);
  o.name = s[1];
  o.width = 220; o.height = s[0] === 'butterfly' ? 180 : 200;
  o.fill = { type: 'gradient', gradient: { type: 'linear', angle: 135, stops: [{ color: s[2], pos: 0 }, { color: s[3], pos: 1 }] } };
  o.stroke = { enabled: true, color: '#d4af37', width: 3 };
  if (s[0] === 'frame') { o.fill = { type: 'none', color: 'none' }; o.stroke = { enabled: true, color: s[2], width: 12 }; o.width = 320; o.height = 400; }
  if (['arch','ellipse','diamond','hexagon'].includes(s[0]) && s[4] === 'إطارات ذهبية') { o.fill = { type: 'none', color: 'none' }; o.stroke = { enabled: true, color: s[2], width: 9 }; }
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
      try { document.fonts.load(`${w} 32px '${f.family}'`, f.preview || 'أ ب ج AaBb 123'); } catch {}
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

  const card = (fam, label, luxury, famLabel, preview, weight) => `
    <button class="font-card ${luxury ? 'luxury' : ''} ${isTextSel && sel.fontFamily === fam ? 'active' : ''}" data-font="${fam}">
      <span class="font-preview" style="font-family:'${fam}',sans-serif;font-weight:${weight || 400}">${preview || 'التصميم الفاخر'}</span>
      <span class="font-meta">${label}${luxury ? ' <i class="gold-tag">فخم</i>' : ''}<i class="font-family">${famLabel}</i></span>
    </button>`;

  let html = `<div class="sec-title">خطوط عربية فخمة <span class="hint">${arabic.length} خطوط مدمجة</span></div>
    <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-bottom:12px">اختر أي خط لتطبيقه. إذا كان هناك نص محدد سيُطبّق الخط عليه، وإذا لم يكن هناك نص سيُنشأ نص جديد بهذا الخط. خطوط الزخارف (فراشات 🦋 قلوب ❤️ ورود 🌸 أيقونات أطفال 👶 إيموجي 😊) تظهر رسومها عند كتابة حروف إنجليزية، كل حرف رسمة مختلفة.</p>
    <div class="font-grid">${arabic.map(f => card(f.family, f.label, f.luxury, f.family, f.preview, f.weight)).join('')}</div>`;

  html += `<div class="sec-title" style="margin-top:22px">خطوط النظام</div>
    <div class="font-grid">${sys.map(f => card(f, f, false, f)).join('')}</div>`;

  if (isTextSel) {
    html += `<div class="font-status ok">✓ النص المحدد حالياً بخط: <b>${sel.fontFamily}</b></div>`;
  } else {
    html += `<div class="font-status">ℹ حدد نصاً على اللوحة لتطبيق الخط عليه، أو اضغط على أي خط لإنشاء نص جديد به.</div>`;
  }
  return html;
}
function applyFontChoice(fam) {
  const sel = (state.selection && state.selection[0]) ? state.objects.find(o => o.id === state.selection[0]) : null;
  const _fw = (window.INAM_FONT_LIST || []).find(f => f.family === fam);
  if (sel && sel.type === 'text') {
    sel.fontFamily = fam;
    if (_fw && _fw.weight) sel.fontWeight = _fw.weight;
    recalcTextH(sel);
    pushHistory(); renderRight(); renderFloat(); render();
    toast(`تم تغيير خط النص المحدد إلى ${fam}`, 'check');
  } else {
    const _fe = (window.INAM_FONT_LIST || []).find(f => f.family === fam);
    const _ft = (_fe && _fe.preview && !/[\u0600-\u06FF]/.test(_fe.preview)) ? _fe.preview : 'نص بخط جديد';
    const o = newText(state.canvas.width / 2 - 210, state.canvas.height / 2 - 40, _ft, 48, (_fe && _fe.weight) || 700);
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
let tplCat = 'الكل', tplQuery = '', elemQuery = '', iconQuery = '', elemCat = 'الكل';

/* ---------- pages strip ---------- */
function renderPagesStrip() {
  return `<div class="pages-strip">
    <div class="ps-head"><b>📄 عرض الصفحات (${state.pages.length})</b><span class="ps-ind" data-page-indicator>${state.pageIdx+1} / ${state.pages.length}</span>
      <button class="ps-add ps-wide" data-pages-overview title="عرض كل الصفحات">▦ الكل</button>
      <button class="ps-add" data-page-flip="-1" title="الصفحة السابقة">◀</button>
      <button class="ps-add" data-page-flip="1" title="الصفحة التالية — اقلب لليمين">▶</button>
      <button class="ps-add" data-page-act="add" title="صفحة جديدة بنفس الخلفية">${icon('plus', 'ic-sm')}</button></div>
    <div class="ps-hint">مرّري يمين على التصميم 👉 تنفتح صفحة جديدة بنفس الخلفية</div>
    <div class="ps-list">${state.pages.map(p => `
      <div class="ps-chip ${p.id === state.pages[state.pageIdx].id ? 'active' : ''}" data-page-id="${p.id}" title="${escapeHtml(p.name)} — انقر للانتقال · انقر مزدوج للتعديل">
        <canvas data-pthumb="${p.id}" style="height:54px"></canvas>
        <span class="ps-name">${escapeHtml(p.name)}</span>
        <button class="ps-act" data-page-act="move-prev" title="نقل الصفحة قبل">◀</button>
        <button class="ps-act" data-page-act="move-next" title="نقل الصفحة بعد">▶</button>
        <button class="ps-act" data-page-act="dup" title="تكرار الصفحة">${icon('copy', 'ic-sm')}</button>
        <button class="ps-act" data-page-act="del" title="حذف">${icon('trash', 'ic-sm')}</button>
      </div>`).join('')}</div>
  </div>`;
}
const _thumbIO = window.IntersectionObserver ? new IntersectionObserver(es => {
  es.forEach(en => { if (en.isIntersecting) { _thumbIO.unobserve(en.target); if (en.target._lazyDraw) en.target._lazyDraw(); } });
}, { rootMargin: '240px' }) : null;
function lazyThumb(el, draw) {
  if (_thumbIO) { el._lazyDraw = draw; _thumbIO.observe(el); }
  else requestAnimationFrame(draw);
}
function renderPageThumbs() {
  $$('#leftContent [data-pthumb]').forEach(el => lazyThumb(el, () => {
    const id = el.dataset.pthumb;
    const p = state.pages.find(x => x.id === id);
    if (!p) return;
    const w = 80, h = Math.round(54 * state.canvas.width / state.canvas.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    el.width = w * dpr; el.height = h * dpr;
    const x = el.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.scale(w / state.canvas.width, h / state.canvas.height);
    renderScene(x, p.objects, state.canvas.width, state.canvas.height, state.canvas);
  }));
}

/* ---------- left ---------- */
function renderLeft() {
  const c = $('#leftContent');
  let strip = renderPagesStrip();
  let body = '';
  if (leftTab === 'templates') {
    const q = tplQuery.trim();
    const favs = loadFavTemplates(), recents = loadRecentTemplates();
    let pool = visibleTemplates90();
    if (tplCat === 'المفضلة ⭐') pool = pool.filter(t => favs.includes(t.id));
    else if (tplCat === 'الأخيرة 🕘') pool = recents.map(id => pool.find(t => t.id === id)).filter(Boolean);
    const normAr = v => (v || '').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ٰٟ]/g, '').toLowerCase();
    const nq = normAr(q);
    const list = tplCat === DESIGNER_CAT ? [] : pool.filter(t => (tplCat === 'الكل' || tplCat === 'المفضلة ⭐' || tplCat === 'الأخيرة 🕘' || t.cat === tplCat) && (!nq || normAr(t.name).includes(nq) || normAr(t.cat).includes(nq)));
    body = `<div class="welcome-card">
        <div class="welcome-bfly"><span class="bfly-flap" role="img" aria-label="فراشة ذهبية واقعية ترفرف"><span class="bfly-wing bfly-wing-l"></span><span class="bfly-wing bfly-wing-r"></span><span class="bfly-sparkles" aria-hidden="true"></span></span></div>
        <div><b>أهلاً بك في Inam Almakki Designer</b>
        <p>${visibleTemplates90().length} قالباً احترافياً جاهزاً — اختر قالباً وعدّله على ذوقك، أو ابدأ من الصفر.</p></div>
      </div>
      <button class="btn btn-primary" data-publish-current style="width:100%;min-height:52px;font-size:16px;margin:10px 0">🌐 انشر تصميمي كقالب</button>
      ${ownerHiddenBar90()}
      <input type="search" id="tplSearch" class="lib-search" placeholder="🔍 ابحث عن قالب… مثال: كراسة، زفاف، يوتيوب" value="${escapeHtml(tplQuery)}">
      <div class="cat-chips">${['المفضلة ⭐', 'الأخيرة 🕘', ...TEMPLATE_CATEGORIES].map(cat =>
        `<button class="cat-chip ${tplCat === cat ? 'active' : ''}" data-tplcat="${cat}">${cat}</button>`).join('')}</div>
      ${tplCat === DESIGNER_CAT ? communityTemplatesHtml() + myTemplatesHtml() + onlineTemplatesHtml() : ''}
      <div class="sec-title">${tplCat === DESIGNER_CAT ? '👑 قوالب المصممة' : 'قوالب جاهزة'} <span class="hint">${tplCat === DESIGNER_CAT ? designerTplCount() + ' قالب مرفوع/منشور' : list.length + ' من ' + visibleTemplates90().length + ' قالباً'}</span></div>` +
      (list.length ? list.map(t =>
      `<button class="tpl-card" data-template="${t.id}">
        <span class="fav-star ${favs.includes(t.id) ? 'on' : ''}" data-fav="${t.id}" title="إضافة للمفضلة">${favs.includes(t.id) ? '★' : '☆'}</span>${ownerDelBtn90('templates', t.id, t.name)}
        <canvas data-thumb="${t.id}" style="height:${Math.round(200 * t.h / t.w)}px"></canvas>
        <div class="tpl-meta"><span>${t.name}</span><span>${t.w}×${t.h}</span></div>
        <div class="tpl-cat">${t.cat || ''}</div>
      </button>`).join('') : '<div class="layers-empty"><div>لا توجد قوالب مطابقة لبحثك</div></div>');
  } else if (leftTab === 'elements') {
    const allShapes = ALL_SHAPES;
    const elemCats = ['الكل', ...new Set(STICKERS.map(s => s[4] || 'عام'))];
    const stickersShown = STICKERS.map((s, i) => [s, i]).filter(([s]) => (elemCat === 'الكل' || s[4] === elemCat) && (!elemQuery.trim() || s[1].includes(elemQuery.trim())));
    const shapes = allShapes.filter(s => !elemQuery.trim() || shapeName(s).includes(elemQuery.trim()));
    const bk = loadBrandKit();
    const existingBody = `<div class="sec-title">مائيات ذهبية احترافية 🎨</div>
      <div class="img-grid">${(window.INAM_GALLERY || []).filter(g => g.id.startsWith('wc-')).map(g =>
        `<div class="img-cell" data-gallery="${g.id}"><img src="${g.src}" loading="lazy"><span class="img-name">${g.name}</span><div class="add-ov">${icon('plus')} إضافة</div></div>`).join('')}</div>
      <div class="sec-title" style="margin-top:14px">رسوم احترافية Inam ✨</div>
      <div class="img-grid">${(window.INAM_GALLERY || []).filter(g => g.id.startsWith('art-')).map(g =>
        `<div class="img-cell" data-gallery="${g.id}"><img src="${g.src}" loading="lazy"><span class="img-name">${g.name}</span><div class="add-ov">${icon('plus')} إضافة</div></div>`).join('')}</div>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin:6px 0 4px">اضغط أي رسم لإضافته لتصميمك. الغلاف الذهبي وخلفية الهلال تنضافان بحجم الصفحة كاملاً. صور أكثر في تبويب «خدمات».</p>
      <div class="sec-title" style="margin-top:14px">أدوات احترافية ✨</div>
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
      <div class="sec-title" style="margin-top:18px">عناصر احترافية <span class="hint">${stickersShown.length} من ${STICKERS.length} عنصراً</span></div>
      <div class="cat-chips">${elemCats.map(cat =>
        `<button class="cat-chip ${elemCat === cat ? 'active' : ''}" data-elemcat="${cat}">${cat}</button>`).join('')}</div>
      <div class="sticker-grid">${stickersShown.map(([s, i]) =>
        `<button class="sticker-btn" data-sticker="${i}" title="إضافة ${s[1]}"><canvas class="shape-thumb" data-sticker-thumb="${i}" width="96" height="72"></canvas><span>${s[1]}</span></button>`).join('') || '<div class="layers-empty"><div>لا عناصر مطابقة</div></div>'}</div>
      <div class="sec-title" style="margin-top:20px">خلفيات جاهزة</div>
      <div class="bg-grid">${BG_PRESETS.map((p, i) =>
        `<button class="bg-chip" data-bg-preset="${i}" title="${p[0]}" style="background:${p[1] === 'gradient' ? `linear-gradient(${p[4]}deg,${p[2]},${p[3]})` : p[2]}"><span>${p[0]}</span></button>`).join('')}</div>
      <div class="sec-title" style="margin-top:20px">لوحات ألوان احترافية</div>
      <div class="palette-list">${PALETTE_PRESETS.map((p, i) =>
        `<button class="palette-row" data-palette-preset="${i}" title="تطبيق لوحة ${p[0]}"><span class="palette-name">${p[0]}</span><span class="palette-dots">${p[1].map(col => `<i style="background:${col}"></i>`).join('')}</span></button>`).join('')}</div>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-top:8px">حدّد عناصر على اللوحة ثم اضغط لوحة لتلوينها، أو اضغط دون تحديد لتغيير الخلفية.</p>
      <div class="sec-title" style="margin-top:20px">أشكال أساسية</div>
      <div class="elem-grid">${shapes.map(s =>
        `<button class="elem-btn" data-shape="${s}"><canvas class="shape-thumb" data-shape-thumb="${s}" width="96" height="72"></canvas><span>${shapeName(s)}</span></button>`).join('')}</div>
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
    body = elementsPanelHtml(existingBody, shapes);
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
    body = `<div class="sec-title">🔎 صور مجانية بدون حقوق</div>
      <button class="btn btn-resize" data-action="free-images" style="width:100%;min-height:56px;font-size:17px">🔎 ابحث عن صورة حرة من الإنترنت</button>
      <p class="note" style="font-size:12px;color:var(--mut);line-height:1.7;margin:4px 0 14px">اكتبي شنو تريدين وتلقين صور برخص حرة CC مبينة رخصتها ومبدعها — أضيفيها لتصميمك بضغطة.</p>
      <div class="sec-title">🎨 صورة ← رسم</div>
      <button class="btn btn-resize coloring-big-btn" data-action="coloring" style="width:100%;min-height:56px;font-size:17px">🎨 صورة ← رسم</button>
      <p class="note" style="font-size:12px;color:var(--mut);line-height:1.7;margin:4px 0 14px">اختاري صورة ملونة من هاتفك (أو حددي صورة بالتصميم) وتتحول لرسم أبيض وأسود بخطوط نظيفة جاهز للتلوين والطباعة.</p>
      <div class="sec-title">إرفاق ملف PDF وتعديله 📄</div>
      <button class="btn btn-resize pdf-import-btn" data-action="pdf-import">📄 إرفاق PDF وتعديله</button>
      <label class="dd-check pdf-text-opt"><input type="checkbox" id="pdfTextOpt" ${pdfTextEditable ? 'checked' : ''}> إضافة النص كعناصر قابلة للتعديل</label>
      <p class="note" style="font-size:12px;color:var(--mut);line-height:1.7;margin:4px 0 14px">اختر ملف PDF من هاتفك (حتى 200 صفحة)، وسيُفتح كل صفحة منه كصفحة تصميم: نصوصه تصير قابلة للتعديل (والنص الأصلي يُغطى تلقائياً حتى ما يتكرر)، وتكدر تضيف فوقه نصوص وستيكرات وعناصر وأشكال من شريط الأدوات، ثم صدّره PNG أو JPEG أو PDF من جديد ويا كل إضافاتك.</p>
      <div class="sec-title">رفع صورك</div>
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
      if (t) lazyThumb(el, () => renderThumb(el, t));
    });
  }
  [['tplSearch', v => tplQuery = v], ['elemSearch', v => elemQuery = v], ['iconSearch', v => iconQuery = v]].forEach(([id, set]) => {
    const inp = document.getElementById(id);
    if (inp) inp.addEventListener('input', () => {
      set(inp.value);
      clearTimeout(inp._deb);
      inp._deb = setTimeout(() => {
        const pos = inp.selectionStart;
        renderLeft();
        const again = document.getElementById(id);
        if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch {} }
      }, 180);
    });
  });
  if (leftTab === 'generate') wireGen();
  if (leftTab === 'pro') wirePro();
  if (leftTab === 'elements') { wireBrandKit(); drawShapeThumbs(); }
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
/* Round54: اختيار الموديل بزرّين واضحين فقط */
function genModelToggleHtml(attr) {
  const cur = PRO.genState.model === 'sana' ? 'sana' : 'flux';
  return `<div class="gen-model-row" role="group" aria-label="الموديل">` +
    GEN_MODELS.map(m => `<button type="button" class="gen-model-btn ${cur === m.id ? 'active' : ''}" ${attr}="${m.id}" aria-pressed="${cur === m.id}">${m.id === 'flux' ? 'FLUX' : 'Sana'}<span>مجاني</span></button>`).join('') +
    `</div>`;
}
function wireGenModelToggle(attr) {
  document.querySelectorAll('[' + attr + ']').forEach(b => b.addEventListener('click', () => {
    PRO.genState.model = b.getAttribute(attr) === 'sana' ? 'sana' : 'flux';
    document.querySelectorAll('[' + attr + ']').forEach(x => {
      const on = x.getAttribute(attr) === PRO.genState.model;
      x.classList.toggle('active', on); x.setAttribute('aria-pressed', String(on));
    });
  }));
}
function renderGenBody() {
  const g = PRO.genState;
  return `
    ${typeof designerBotHtml94 === 'function' ? designerBotHtml94('editor') : ''}
    ${typeof chatSectionHtml === 'function' ? chatSectionHtml('editor') : ''}
    <div class="service-card gen-card">
      <h4>${icon('sparkle')} Inam ✨ أنشئ بوصفك</h4>
      <p class="desc">اكتبي وصف الصورة بس، واضغطي إنشاء — الجودة احترافية والحجم على نسبة صفحتك تلقائياً 🦋</p>
      <textarea class="gen-area" id="genPrompt" rows="4" placeholder="مثال: ورد طبيعي دقة عالية...">${escapeHtml(g.prompt)}</textarea>
      ${genModelToggleHtml('data-gen-model')}
      <button class="btn btn-primary gen-go" data-gen="images" id="genImagesBtn">${icon('sparkle', 'ic-sm')} ✨ أنشئ صورة</button>
      <div class="gen-status ${PRO.gen.length ? 'busy' : ''}" id="genStatus"><span class="dot"></span><span id="genStatusTxt">اكتبي الوصف واضغطي إنشاء</span></div>
    </div>
    <div class="service-card">
      <h4>${icon('image')} النتائج</h4>
      <div id="genResults">${genResultsHtml()}</div>
    </div>`;
}
function genResultsHtml() {
  if (!PRO.gen.length) return '<span style="font-size:11.5px;color:var(--mut)">ستظهر صور Inam هنا بعد الإنشاء</span>';
  return `<div class="img-grid">${PRO.gen.map(g =>
    `<div class="img-cell ${g.status === 'done' ? '' : 'loading'}" data-genimg="${g.id}">
      ${g.status === 'done' && g.url ? `<img src="${g.url}">` : ''}
      <span class="img-name">${g.status === 'done' ? 'Inam ✨ ' + escapeHtml(g.modelUsed || '') : (g.status === 'error' ? '❌ ' + escapeHtml((g.error || 'فشل').slice(0, 90)) : 'جارٍ الإنشاء...')}</span>
      <div class="add-ov">${icon('plus')} إضافة</div>
    </div>`).join('')}</div>`;
}
function wireGen() {
  const ta = $('#genPrompt');
  if (ta) ta.addEventListener('input', () => { PRO.genState.prompt = ta.value; });
  wireGenModelToggle('data-gen-model');
}

/* ---------- pro panel ---------- */
function renderProBody() {
  const c = $('#leftContent');
  return `
    <div class="sec-title">خدمات احترافية <span class="hint">API مجانية</span></div>

    <div class="service-card">
      <h4>🎨 صورة ← رسم</h4>
      <span class="api-tag local">بدون إنترنت</span>
      <p class="desc">حوّلي أي صورة ملونة إلى رسم أبيض وأسود بخطوط نظيفة جاهز للتلوين والطباعة، مع التحكم بقوة الخطوط والتفاصيل.</p>
      <button class="btn btn-primary" data-action="coloring" style="width:100%">🎨 صورة ← رسم</button>
    </div>

    <div class="service-card">
      <h4>🔍 رفع الدقة HD</h4>
      <span class="api-tag local">بدون إنترنت</span>
      <p class="desc">حدّدي أي صورة أو ستيكر مكبّر وصارت دقته ضعيفة، واضغطي رفع الدقة: إزالة تشويش وضبابية وحدة حواف حقيقية (مو بس تكبير حجم)، بنفس الحجم والمكان بالتصميم.</p>
      <div style="display:flex;gap:6px">
        <button class="btn btn-primary" data-action="upscale-hd" style="flex:1">🔍 رفع الدقة ×2</button>
        <button class="btn" data-action="upscale-hd4" style="flex:1">🔍 ×4</button>
      </div>
    </div>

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
      <h4>${icon('image')} مكتبة صور Inam</h4>
      <span class="api-tag local">${(window.INAM_GALLERY||[]).length} صور احترافية مدمجة</span>
      <p class="desc">صور AI عالية الجودة للفراشات المائية وصور علامة «Inam Designer» مع فراشات ذهبية، جاهزة للاستخدام في التصاميم دون اتصال بالإنترنت.</p>
      <div class="img-grid">${PRO.gallery.map(s =>
        `<div class="img-cell" data-gallery="${s.id}"><img src="${s.src}"><span class="img-name">${s.name}</span><div class="add-ov">${icon('plus')} إضافة</div></div>`).join('')}</div>
    </div>

    <div class="service-card">
      <h4>${icon('palette')} ألوان متناغمة</h4>
      <span class="api-tag local">خوارزمية احترافية</span>
      <p class="desc">اختر لوناً أساسياً ونمطاً، لإنشاء مزيج ألوان احترافي، ثم انقر اللون لتطبيقه.</p>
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
      <p class="desc">أنشئ أفكار كلمات احترافية ملهمة، وأضف أي كلمة كنص.</p>
      <button class="btn btn-primary" data-pro="words" style="width:100%">${icon('refresh', 'ic-sm')} إنشاء أفكار</button>
      <div class="chip-wrap" id="wordsOut">${PRO.words.length ? PRO.words.map(w =>
        `<div class="chip" data-word="${escapeHtml(w)}" style="background:#f1f0fa;color:#5a4fd0;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;height:auto;padding:8px 12px;border-radius:9px;cursor:pointer;width:auto" data-hex="">${w}</div>`).join('') : '<span style="font-size:11.5px;color:var(--mut)">اضغط لإنشاء أفكار إبداعية</span>'}</div>
    </div>

    <div class="service-card">
      <h4>${icon('pen')} نصوص دعائية احترافية</h4>
      <span class="api-tag local">Inam احترافي</span>
      <p class="desc">أنشئ عبارات دعائية جاهزة للاستخدام، وأضف أي عبارة كنص.</p>
      <button class="btn btn-primary" data-pro="copy" style="width:100%">${icon('sparkle', 'ic-sm')} إنشاء نصوص دعائية</button>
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
  if (!PRO.copied.length) return '<span style="font-size:11.5px;color:var(--mut)">اضغط لإنشاء عبارات دعائية</span>';
  return PRO.copied.map((t, i) =>
    `<div class="copy-line">${icon('pen', 'ic-sm')}<span>${escapeHtml(t)}</span><button data-copy-line="${i}" title="إضافة كنص">${icon('plus')}</button></div>`).join('');
}

function renderPro() {
  if (leftTab === 'pro') renderLeft();
}

/* ---------- projects panel ---------- */
function renderProjectsBody() {
  scheduleThumbUpgrade67();
  const projs = loadProjects(); ensureProjectIds(projs);
  const cards = projs.length ? projs.map(p => `
    <div class="tpl-card" style="${p.id === _curProjId ? 'outline:2px solid #d4af37' : ''}">
      ${p.thumb ? `<img data-proj-thumb67="${p.id}" src="${p.thumb}" style="width:100%;display:block;border-radius:10px;background:#fff" alt="">` : '<div style="font-size:44px;text-align:center;padding:18px">🎨</div>'}
      <div class="tpl-meta"><span>${escapeHtml(p.name || 'تصميم')}${p.id === _curProjId ? ' 👑 الحالي' : ''}</span><span>${new Date(p.updatedAt || p.ts).toLocaleDateString('ar-EG')}</span></div>
      <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
        <button class="btn btn-primary" style="flex:1;font-size:11px" data-proj-open="${p.id}">فتح</button>
        <button class="btn" style="font-size:11px" data-proj-rename="${p.id}">✏️ اسم</button>
        <button class="btn" style="font-size:11px" data-proj-dup="${p.id}">نسخة</button>
        <button class="btn btn-danger" style="font-size:11px" data-proj-del="${p.id}">${icon('trash', 'ic-sm')}</button>
      </div>
    </div>`).join('') : '<div class="layers-empty">' + icon('copy', 'ic-xl') + '<div>لا توجد مشاريع بعد</div></div>';
  return `
    <div class="sec-title">👑 مشاريعي <span class="hint">${projs.length} مشروع — كل واحد ينحفظ تلقائياً</span></div>
    <button class="btn btn-primary" data-proj-new style="width:100%;margin-bottom:10px;min-height:52px;font-size:16px">＋ مشروع جديد</button>
    <button class="btn" data-action="save-project" style="width:100%;margin-bottom:16px;min-height:46px">💾 حفظ / تسمية المشروع الحالي</button>
    ${cards}
    <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-top:12px">كل مشروع مستقل باسمه وصفحاته وينحفظ تلقائياً على جهازك وانتِ تشتغلين.</p>`;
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
    if (txt) txt.textContent = busy ? 'جارٍ إنشاء Inam...' : (PRO.gen.some(g => g.status === 'done') ? 'تم الإنشاء — انقر «إضافة»' : 'اكتبي الوصف واضغطي إنشاء');
  }
}
const _tplThumbCache = new Map();
function renderThumb(el, t) {
  const w = el.clientWidth || 160;  const h = Math.round(t.h * w / t.w);
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  el.width = w * dpr; el.height = h * dpr;
  const x = el.getContext('2d');
  const cached = _tplThumbCache.get(t.id);
  if (cached) { x.drawImage(cached, 0, 0, el.width, el.height); return; }
  const _pendingImgs = t.objs.filter(o => o.type === 'image' && o.src && !imgCache.has(o.src));
  if (_pendingImgs.length) {
    Promise.all(_pendingImgs.map(o => ensureImage(o.src))).then(() => { if (el.isConnected) renderThumb(el, t); });
  }
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.scale(w / t.w, h / t.h);
  renderScene(x, t.objs.map(o => normalizeObj(JSON.parse(JSON.stringify(o)))), t.w, t.h, { ...t.bg, pattern: t.pattern, patternColor: t.patternColor });
  if (!_pendingImgs.length && _tplThumbCache.size < 120) {
    const c = document.createElement('canvas'); c.width = el.width; c.height = el.height;
    c.getContext('2d').drawImage(el, 0, 0);
    _tplThumbCache.set(t.id, c);
  }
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
  startTextEdit(o, { selectAll: true });
}
function addShapeToCanvas(shape) {
  const o = newShape(shape, state.canvas.width / 2 - 110, state.canvas.height / 2 - 80);
  state.objects.push(o);
  state.selection = [o.id];
  renderRight(); renderFloat(); if (viewFitMode) scheduleFit(); render(); pushHistory();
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
  return ensureImage(src).then(img => {
    const ratio = (img && img.naturalWidth) ? img.naturalWidth / img.naturalHeight : 4 / 3;
    let w = Math.min(state.canvas.width * .6, w0 || 480);
    let h = w / ratio;
    if (h > state.canvas.height * .7) { h = state.canvas.height * .7; w = h * ratio; }
    const o = newImage(src, state.canvas.width / 2 - w / 2, state.canvas.height / 2 - h / 2, Math.round(w), Math.round(h), name);
    if (isAnimatedGifSrc76(src)) { o.animated = true; o.fit = 'contain'; o.radius = 0; }
    state.objects.push(o);
    state.selection = [o.id];
    renderRight(); renderFloat(); if (viewFitMode) scheduleFit(); render(); pushHistory();
    return o;
  });
}

function addGalleryFullPage(s) {
  ensureImage(s.src).then(img => {
    const ratio = (img && img.naturalWidth) ? img.naturalWidth / img.naturalHeight : (s.w || 4) / (s.h || 5);
    const cw = state.canvas.width, ch = state.canvas.height;
    let w = cw, h = cw / ratio;
    if (h < ch) { h = ch; w = ch * ratio; }
    const o = newImage(s.src, Math.round((cw - w) / 2), Math.round((ch - h) / 2), Math.round(w), Math.round(h), s.name);
    o.radius = 0;
    state.objects.unshift(o);
    state.selection = [o.id];
    renderRight(); renderFloat(); render(); pushHistory();
    toast('أُضيفت «' + s.name + '» بحجم الصفحة كاملاً', 'image');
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
  const liveDot = (path, col) => {
    container.querySelectorAll('[data-color-path]').forEach(b => {
      if (b.dataset.colorPath === path) { const d = b.querySelector('.dot'); if (d) d.style.background = col === 'none' ? 'transparent' : col; }
    });
    container.querySelectorAll('[data-hex-path]').forEach(i2 => {
      if (i2.dataset.hexPath === path && document.activeElement !== i2) i2.value = String(col || '').replace('#', '');
    });
  };
  container.querySelectorAll('[data-color-path]').forEach(btn => {
    btn.addEventListener('click', () => {
      const path = btn.dataset.colorPath;
      openColorPop(btn, getPath(target, path), col => {
        setPath(target, path, col);
        render(); renderRight();
        pushHistory();
      }, col => { setPath(target, path, col); liveDot(path, col); render(); });
    });
  });
  container.querySelectorAll('[data-hex-path]').forEach(inp => {
    const applyHex = final => {
      let v = inp.value.trim();
      if (/^#?[0-9a-f]{6}$/i.test(v)) {
        if (!v.startsWith('#')) v = '#' + v;
        v = v.toLowerCase();
        setPath(target, inp.dataset.hexPath, v);
        liveDot(inp.dataset.hexPath, v);
        render();
        if (final) { renderRight(); pushHistory(); }
      } else if (final) renderRight();
    };
    inp.addEventListener('input', () => applyHex(false));
    inp.addEventListener('change', () => applyHex(true));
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
      ${colorLine(isGrad ? 'gradient.stops.0.color' : 'bg', 'لون الخلفية', isGrad ? bg.gradient.stops[0].color : bg.bg)}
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
            <option value="checker-pink" ${bg.pattern === 'checker-pink' ? 'selected' : ''}>مربعات وردية مموّجة</option>
            <option value="checker-pastel" ${bg.pattern === 'checker-pastel' ? 'selected' : ''}>مربعات باستيل</option>
            <option value="ruled" ${bg.pattern === 'ruled' ? 'selected' : ''}>مسطر 📏</option>
            <option value="ruled-dotted" ${bg.pattern === 'ruled-dotted' ? 'selected' : ''}>خطوط منقطة</option>
            <option value="ruled-margin" ${bg.pattern === 'ruled-margin' ? 'selected' : ''}>مسطر بهامش أحمر</option>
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
    ${watermarkPropsHtml()}
    <div class="prop-group">
      <h4>معلومات</h4>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin:0">لا يوجد عنصر محدد. اختر عنصراً على اللوحة، أو ارسم مربعاً لتحديد أي منطقة، ثم عدّل الخصائص هنا. استخدم «Inam» و«خدمات» في الجهة اليسرى للإنشاء الذكي.</p>
    </div>`;
  bindPaths(c, state.canvas);
  bindColorLines(c, state.canvas);
  bindWatermarkProps(c);
  $('#bgGradToggle').addEventListener('change', e => {
    state.canvas.bgType = e.target.checked ? 'gradient' : 'solid'; state.canvas.transparent = false;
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

function selActionButtons(o) {
  const locked = o ? o.locked : selObjects().every(x => x.locked);
  const visible = o ? o.visible : selObjects().every(x => x.visible);
  return `<div class="prop-group">
      <h4>إجراءات العنصر</h4>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button class="btn" style="flex:1" data-action="copy">${icon('copy', 'ic-sm')} نسخ</button>
        <button class="btn" style="flex:1" data-action="paste">${icon('copy', 'ic-sm')} لصق</button>
        <button class="btn" style="flex:1" data-action="duplicate">${icon('copy', 'ic-sm')} تكرار</button>
        <button class="btn btn-danger" style="flex:1" data-action="delete">${icon('trash', 'ic-sm')} حذف</button>
        <button class="btn" style="flex:1" data-action="lock-toggle">${icon(locked ? 'lock' : 'unlock', 'ic-sm')} ${locked ? 'فتح القفل' : 'قفل'}</button>
        <button class="btn" style="flex:1" data-action="vis-toggle">${icon(visible ? 'eyeoff' : 'eye', 'ic-sm')} ${visible ? 'إخفاء' : 'إظهار'}</button>
        <button class="btn" style="flex:1" data-action="copy-format">🎨 نسخ التنسيق</button>
        <button class="btn" style="flex:1" data-action="paste-format">🖌️ لصق التنسيق</button>
        <button class="btn" style="flex:1" data-action="aspect-lock">${o && o.lockAspect ? '🔒 النسبة مقفولة' : '🔓 قفل نسبة الأبعاد'}</button>
        ${o && o.type === 'group' ? `<button class="btn" style="flex:1" data-action="ungroup">${icon('group', 'ic-sm')} فك التجميع</button>` : ''}
      </div>
      <h4 style="margin-top:14px">الترتيب (الطبقات)</h4>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button class="btn" style="flex:1" data-action="to-front">⬆ للمقدمة</button>
        <button class="btn" style="flex:1" data-action="bring-forward">↑ تقديم</button>
        <button class="btn" style="flex:1" data-action="send-backward">↓ تأخير</button>
        <button class="btn" style="flex:1" data-action="to-back">⬇ للخلف</button>
      </div>
      <h4 style="margin-top:14px">محاذاة للصفحة</h4>
      <div class="align-grid">
        <button class="abtn" data-align="left" title="يسار الصفحة">${icon('aleft')}</button>
        <button class="abtn" data-align="hcenter" title="وسط أفقي">${icon('acenter')}</button>
        <button class="abtn" data-align="right" title="يمين الصفحة">${icon('aright')}</button>
        <button class="abtn" data-align="top" title="أعلى الصفحة">${icon('atop')}</button>
        <button class="abtn" data-align="vcenter" title="وسط عمودي">${icon('amid')}</button>
        <button class="abtn" data-align="bottom" title="أسفل الصفحة">${icon('abottom')}</button>
      </div>
    </div>`;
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
      <button class="btn btn-primary" data-action="edit-text" style="width:100%;margin-bottom:12px;min-height:48px;font-size:16px">✏️ تعديل النص</button>
      <div class="in" style="margin-bottom:12px"><label>المحتوى</label><textarea data-path="text">${escapeHtml(o.text)}</textarea></div>
      <div class="prop-row">
        <div class="in"><label>الخط</label><select data-path="fontFamily">${fontOptions(o.fontFamily)}</select></div>
        <div class="in"><label>الحجم</label><input type="number" data-path="fontSize" value="${o.fontSize}" min="8" max="400"></div>
      </div>
      <div class="prop-row">
        <div class="in"><label>سمك الخط</label>
          <select data-path="fontWeight">
            ${[[300,'رفيع 300'],[400,'عادي 400'],[500,'متوسط 500'],[600,'شبه غليظ 600'],[700,'غليظ 700'],[800,'غليظ جداً 800'],[900,'أغلظ 900']].map(w=>`<option value="${w[0]}" ${o.fontWeight == w[0] ? 'selected' : ''}>${w[1]}</option>`).join('')}
          </select></div>
        <div class="in"><label>الأسلوب</label>
          <select data-path="fontStyle">
            <option value="normal" ${o.fontStyle === 'normal' ? 'selected' : ''}>مستقيم</option>
            <option value="italic" ${o.fontStyle === 'italic' ? 'selected' : ''}>مائل</option>
          </select></div>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:12px">
        <button class="btn" style="flex:1;font-weight:900;${o.fontWeight >= 700 ? 'background:#f0effe;border-color:var(--brand);color:var(--brand)' : ''}" data-text-toggle="bold" title="غليظ">B غليظ</button>
        <button class="btn" style="flex:1;font-style:italic;${o.fontStyle === 'italic' ? 'background:#f0effe;border-color:var(--brand);color:var(--brand)' : ''}" data-text-toggle="italic" title="مائل">I مائل</button>
        <button class="btn" style="flex:1;text-decoration:underline;${o.underline ? 'background:#f0effe;border-color:var(--brand);color:var(--brand)' : ''}" data-text-toggle="underline" title="خط تحت النص">U تحت خط</button>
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
      ${colorLine(o.fill.type === 'gradient' ? 'fill.gradient.stops.0.color' : 'fill.color', 'لون التعبئة', o.fill.type === 'gradient' ? (o.fill.gradient.stops[0] || {}).color : o.fill.color)}
      ${o.fill.type === 'gradient' ? `
        <div class="grad-row">
          <div class="stop-chip"><button class="swatch-btn" data-color-path="fill.gradient.stops.0.color"><span class="dot" style="background:${(o.fill.gradient.stops[0] || {}).color}"></span></button></div>
          <div class="stop-chip"><button class="swatch-btn" data-color-path="fill.gradient.stops.1.color"><span class="dot" style="background:${(o.fill.gradient.stops[1] || {}).color}"></span></button></div>
        </div>
        <div style="margin-top:10px">${slider('fill.gradient.angle', 'زاوية التدرّج', 0, 360, 1, o.fill.gradient.angle || 45, '°')}</div>` : ''}
      ${o.shape === 'star' ? `<div style="margin-top:10px">${slider('star', 'عدد الأطراف', 3, 12, 1, o.star || 5)}</div>` : ''}
      ${(o.shape === 'rrect' || o.shape === 'rect') ? `<div style="margin-top:10px;margin-bottom:0">${slider('radius', 'استدارة الزوايا', 0, 200, 1, o.radius || 0, 'px')}</div>` : ''}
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
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-bottom:10px">ذكاء اصطناعي يتعرّف على الشخص ويشيل الخلفية عنه — الصورة الأصلية ما تتغيّر، بس الخلفية تصير شفافة.</p>
      <button class="btn btn-primary" data-action="bg-remove" style="width:100%">🤖 إزالة خلفية ذكية</button>
    </div>
    <div class="prop-group">
      <h4>صورة ← رسم 🎨</h4>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-bottom:10px">حوّل هذه الصورة الملونة إلى رسم أبيض وأسود بخطوط نظيفة جاهز للتلوين.</p>
      <button class="btn btn-primary" data-action="coloring" style="width:100%">🎨 صورة ← رسم</button>
    </div>
    <div class="prop-group">
      <h4>أدوات احترافية ✨</h4>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button class="btn" style="flex:1" data-action="enhance-image">✨ تحسين صورة</button>
        <button class="btn btn-primary" style="flex:1" data-action="upscale-hd">🔍 رفع الدقة HD ×2</button>
        <button class="btn" style="flex:1" data-action="upscale-hd4">🔍 HD ×4</button>
        <button class="btn" style="flex:1" data-action="replace-image">🔁 استبدال الصورة</button>
        <button class="btn btn-primary" style="flex:1 1 100%" data-action="convert-template">✨ حوّل لقالب قابل للتعديل</button>
      </div>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin-top:8px">التحسين يرفع الوضوح والتباين تلقائياً. الاستبدال يحافظ على الإطار والحجم والمكان.</p>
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
  if (o.type === 'draw') {
    html += `
    <div class="prop-group">
      <h4>الرسم الحر</h4>
      ${colorLine('color', 'لون الخط', o.color)}
      <div style="margin-bottom:0">${slider('brushSize', 'سمك الفرشاة', 1, 80, 1, o.brushSize || 10, 'px')}</div>
    </div>`;
  } else if (o.type === 'group') {
    html += `
    <div class="prop-group">
      <h4>المجموعة (${o.children.length} عناصر)</h4>
      <button class="btn btn-primary" data-action="ungroup" style="width:100%">${icon('group', 'ic-sm')} فك التجميع</button>
    </div>`;
  }
  html += `
    <div class="prop-group">
      <h4>🎞️ الحركة</h4>
      <div class="in" style="margin-bottom:8px"><label>حركة العنصر</label>
        <select data-anim-sel>
          <option value="none" ${!o.anim || o.anim === 'none' ? 'selected' : ''}>بدون حركة</option>
          <option value="bounce" ${o.anim === 'bounce' ? 'selected' : ''}>قفز</option>
          <option value="spin" ${o.anim === 'spin' ? 'selected' : ''}>دوران</option>
          <option value="pulse" ${o.anim === 'pulse' ? 'selected' : ''}>نبض</option>
          <option value="float" ${o.anim === 'float' ? 'selected' : ''}>طفو</option>
          <option value="wiggle" ${o.anim === 'wiggle' ? 'selected' : ''}>اهتزاز</option>
        </select></div>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin:0">الحركة تظهر داخل المحرر، وعند التصدير PNG/JPEG تُلتقط اللقطة الحالية من الحركة.</p>
    </div>`;
  if (o.type === 'image' && (o.frameKind || o.gridCell)) {
    html += `
    <div class="prop-group">
      <h4>🖼️ إطار صورة</h4>
      <button class="btn btn-primary" data-replace-photo style="width:100%;min-height:48px">📷 استبدل بصورة</button>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin:8px 0 0">أو انقري نقراً مزدوجاً على الإطار لاختيار صورة من هاتفك.</p>
    </div>`;
  }
  if (o.type === 'table') {
    html += `
    <div class="prop-group">
      <h4>📊 الجدول</h4>
      ${colorLine('headerColor', 'لون الترويسة', o.headerColor || '#6d5ef0')}
      ${colorLine('cellColor', 'لون الخلايا', o.cellColor || '#ffffff')}
      <div style="margin-bottom:10px">${slider('fontSize', 'حجم خط الجدول', 12, 72, 1, o.fontSize || 30, 'px')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn" style="flex:1" data-table-act="add-row">＋ صف</button>
        <button class="btn" style="flex:1" data-table-act="add-col">＋ عمود</button>
        <button class="btn" style="flex:1" data-table-act="del-row">− صف</button>
        <button class="btn" style="flex:1" data-table-act="del-col">− عمود</button>
      </div>
      <p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin:8px 0 0">انقري نقراً مزدوجاً على أي خلية لتعديل نصها.</p>
    </div>`;
  }
  if (o.shadow) {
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
  html += pro40PropsHtml(o);
  html += selActionButtons(o);
  c.innerHTML = html;
  bindPro40Props(c, o);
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
  c.querySelectorAll('[data-text-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.textToggle;
      if (t === 'bold') o.fontWeight = o.fontWeight >= 700 ? 400 : 700;
      else if (t === 'italic') o.fontStyle = o.fontStyle === 'italic' ? 'normal' : 'italic';
      else if (t === 'underline') o.underline = !o.underline;
      if (o.autoH) recalcTextH(o);
      render(); renderRight(); pushHistory();
    });
  });
  bindPaths(c, o);
  bindColorLines(c, o);
  const animSel = c.querySelector('[data-anim-sel]');
  if (animSel) animSel.addEventListener('change', () => {
    o.anim = animSel.value; render(); pushHistory(); ensureAnimLoop();
    toast(o.anim === 'none' ? 'أُوقفت حركة العنصر' : '🎞️ حركة العنصر: ' + animSel.options[animSel.selectedIndex].text, 'sparkle');
  });
  c.querySelectorAll('[data-table-act]').forEach(b => b.addEventListener('click', () => tableAction(o, b.dataset.tableAct)));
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
      <button class="btn" style="flex:1" data-action="ungroup">${icon('group', 'ic-sm')} فك التجميع</button>
    </div>
    ${selActionButtons(null)}`;
}

function renderLayers(c) {
  const objs = [...state.objects].filter(o => !o.inGroup).reverse();
  if (!objs.length) { c.innerHTML = `<div class="layers-empty">${icon('layers', 'ic-xl')}<div>لا توجد طبقات في هذه الصفحة</div></div>`; return; }
  c.innerHTML = `<div class="sec-title">🧱 الطبقات (${objs.length}) <span class="hint">الصفحة: ${escapeHtml(state.pages[state.pageIdx].name)} — اضغطي أي طبقة لتحديدها حتى لو مخفية وراء غيرها</span></div>` + objs.map(o => {
    const name = o.name || (o.type === 'shape' ? shapeName(o.shape) : o.type === 'text' ? ('نص: ' + (o.text || '').slice(0, 24)) : o.type === 'image' ? 'صورة' : o.type === 'icon' ? 'أيقونة: ' + o.name : o.type === 'draw' ? 'رسم حر' : o.type === 'table' ? 'جدول' : 'مجموعة');
    const typeAr = { shape: 'شكل', text: 'نص', image: 'صورة/عنصر', icon: 'أيقونة', draw: 'رسم', group: 'مجموعة', table: 'جدول' }[o.type] || o.type;
    const ic = o.type === 'shape' ? 'grid' : o.type === 'text' ? 'type' : o.type === 'image' ? 'image' : o.type === 'icon' ? 'star' : o.type === 'draw' ? 'brush' : 'group';
    const _tc71 = (o.color && typeof o.color === 'string') ? o.color : '#2b1055';
    const _light71 = /^#f/i.test(_tc71) || _tc71 === '#fff' || _tc71 === 'white';
    const preview71 = o.type === 'text'
      ? `<span class="layer-preview layer-text-preview" style="font-family:'${escapeHtml(o.fontFamily || 'Amiri')}',serif;color:${escapeHtml(_tc71)};font-weight:${o.fontWeight || 700};${_light71 ? 'text-shadow:0 0 3px #7c3aed,0 1px 2px #7c3aed;' : ''}">${escapeHtml((o.text || '').trim() || 'نص فارغ')}</span>`
      : o.type === 'image' && o.src
        ? `<span class="layer-preview"><img class="layer-preview-img" src="${o.src}" alt=""></span>`
        : o.type === 'shape'
          ? `<span class="layer-preview"><canvas class="layer-shape-canvas" data-layer-shape="${o.id}" width="160" height="72"></canvas></span>`
          : `<span class="layer-preview layer-preview-ic">${icon(ic, 'ic')}<small>${escapeHtml(name)}</small></span>`;
    return `<div class="layer-item ${state.selection.includes(o.id) ? 'sel' : ''} ${!o.visible ? 'layer-hidden' : ''}" data-layer-id="${o.id}" draggable="true">
      <span class="layer-drag" title="اسحبي لإعادة الترتيب">⠿</span>
      <span class="lname71">${preview71}<small class="ltype">${typeAr}${o.locked ? ' • 🔒 مقفل' : ''}${!o.visible ? ' • مخفي' : ''}</small></span>
      <span class="lic" data-layer-act="lock" title="قفل/فتح">${icon(o.locked ? 'lock' : 'unlock', 'ic-sm')}</span>
      <span class="lic ${!o.visible ? 'off' : ''}" data-layer-act="vis" title="إظهار/إخفاء">${icon(o.visible ? 'eye' : 'eyeoff', 'ic-sm')}</span>
      <span class="lic" data-layer-act="up" title="رفع">${icon('atop', 'ic-sm')}</span>
      <span class="lic" data-layer-act="down" title="خفض">${icon('abottom', 'ic-sm')}</span>
      <span class="lic" data-layer-act="dup" title="تكرار">${icon('copy', 'ic-sm')}</span>
      <span class="lic" data-layer-act="del" title="حذف">${icon('trash', 'ic-sm')}</span>
    </div>`;
  }).join('');
  c.querySelectorAll('[data-layer-shape]').forEach(cv71 => {
    const o71 = state.objects.find(x => x.id === cv71.dataset.layerShape);
    if (!o71) return;
    const x71 = cv71.getContext('2d');
    x71.clearRect(0,0,160,72);
    const w71 = o71.width || 100, h71 = o71.height || 100;
    const sc71 = Math.min(140 / Math.max(w71, 1), 56 / Math.max(h71, 1));
    x71.save(); x71.translate(80 - w71 * sc71 / 2, 36 - h71 * sc71 / 2); x71.scale(sc71, sc71);
    try { shapePath(x71, { shape: o71.shape, x: 0, y: 0, width: w71, height: h71, radius: o71.radius || 0, star: o71.star || 5, id: o71.id });
      const f71 = o71.fill;
      if (f71 && f71.type === 'gradient') { const g71 = x71.createLinearGradient(0,0,w71,h71); g71.addColorStop(0, f71.from || '#7c3aed'); g71.addColorStop(1, f71.to || '#e53170'); x71.fillStyle = g71; }
      else x71.fillStyle = (f71 && f71.color) || o71.color || '#7c3aed';
      x71.fill(['donut','ring','tag','pin','gear','frame'].includes(o71.shape) ? 'evenodd' : 'nonzero');
      if (o71.stroke) { x71.strokeStyle = o71.stroke; x71.lineWidth = 2 / sc71; x71.stroke(); } } catch(e) {}
    x71.restore();
  });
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
    const handle71 = item.querySelector('.layer-drag');
    if (handle71) handle71.addEventListener('pointerdown', e71 => {
      e71.preventDefault(); e71.stopPropagation();
      const fromId71 = item.dataset.layerId;
      item.style.opacity = .6;
      const move71 = ev71 => {
        const t71 = document.elementFromPoint(ev71.clientX, ev71.clientY);
        const row71 = t71 && t71.closest ? t71.closest('.layer-item') : null;
        c.querySelectorAll('.layer-item').forEach(r71 => r71.style.outline = (row71 && r71 === row71 && r71.dataset.layerId !== fromId71) ? '2px dashed #d4af37' : '');
        item._drop71 = row71 ? row71.dataset.layerId : null;
      };
      const up71 = () => {
        document.removeEventListener('pointermove', move71); document.removeEventListener('pointerup', up71);
        item.style.opacity = '';
        const toId71 = item._drop71; item._drop71 = null;
        if (toId71 && toId71 !== fromId71) {
          const from71 = state.objects.findIndex(x => x.id === fromId71);
          const to71 = state.objects.findIndex(x => x.id === toId71);
          if (from71 >= 0 && to71 >= 0) { const [mv71] = state.objects.splice(from71, 1); state.objects.splice(to71, 0, mv71); render(); pushHistory(); }
        }
        renderRight();
      };
      document.addEventListener('pointermove', move71); document.addEventListener('pointerup', up71);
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
  const prevSel = state.selection;
  state.selection = [id];
  reorderSel(dir > 0 ? 'forward' : 'backward');
  state.selection = prevSel;
  render(); renderRight();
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
  } else if (state.selection.length === 1) {
    const o = objById(state.selection[0]);
    if (o) {
      f.classList.remove('hidden');
      const _fonts68 = (window.INAM_FONT_LIST || []);
      const _fontSel68 = (o.type === 'text' && !o.locked && _fonts68.length)
        ? `<span class="float-font-label">خطوط</span><select class="float-font-select" data-float-font title="خطوط النص" aria-label="خطوط النص">${_fonts68.map(ff => `<option value="${ff.family}" ${ff.family === o.fontFamily ? 'selected' : ''} style="font-family:'${ff.family}'">${ff.label || ff.family}</option>`).join('')}</select>` : '';
      /* round73: لون النص بجانب الخطوط — عيّنة لون تفتح لوحة الألوان */
      const _tc73 = /^#[0-9a-f]{6}$/i.test(o.color || '') ? o.color : '#1f2430';
      const _colorSel73 = (o.type === 'text' && !o.locked)
        ? `<span class="float-font-label">لون</span><button class="fbtn float-text-color" data-float-text-color title="لون النص" aria-label="لون النص"><span class="ftc-a" style="color:${_tc73}">A</span><span class="ftc-bar" style="background:${_tc73}"></span></button>` : '';
      /* round73: لون تعبئة الشكل/العنصر بنفس العيّنة واللوحة */
      const _isLine73 = o.type === 'shape' && ['line','arrow','dashed','dotted','wavy','doubleline','line-diamond','line-dots','line-double-arrow'].includes(o.shape);
      const _fillCol73 = o.type === 'draw' ? o.color
        : _isLine73 ? (o.stroke && o.stroke.color)
        : (o.fill && o.fill.type === 'gradient' && o.fill.gradient && o.fill.gradient.stops && o.fill.gradient.stops[0]) ? o.fill.gradient.stops[0].color
        : (o.fill && o.fill.color);
      const _fillBg73 = (o.type === 'shape' && !_isLine73 && o.fill && o.fill.type === 'gradient' && o.fill.gradient && o.fill.gradient.stops && o.fill.gradient.stops.length > 1)
        ? `linear-gradient(135deg,${o.fill.gradient.stops.map(st => st.color).join(',')})`
        : (/^#[0-9a-f]{6}$/i.test(_fillCol73 || '') ? _fillCol73 : 'transparent');
      const _weightSel81 = (o.type === 'text' && !o.locked)
        ? `<span class="float-font-label">سمك</span><select class="float-font-select float-weight-select" data-float-weight title="سمك الخط" aria-label="سمك الخط">${[[300,'رفيع'],[400,'عادي'],[500,'متوسط'],[600,'شبه غليظ'],[700,'غليظ'],[800,'غليظ جداً'],[900,'أغلظ']].map(w=>`<option value="${w[0]}" ${Number(o.fontWeight||400)===w[0]?'selected':''} style="font-weight:${w[0]}">${w[1]} ${w[0]}</option>`).join('')}</select>` : '';
      const _fillSel73 = ((o.type === 'shape' || o.type === 'icon' || o.type === 'draw') && !o.locked)
        ? `<span class="float-font-label">لون</span><button class="fbtn float-text-color float-fill-color" data-float-fill-color title="لون التعبئة" aria-label="لون التعبئة"><span class="ftc-dot" style="background:${_fillBg73}"></span><span class="ftc-bar" style="background:${_fillBg73}"></span></button>` : '';
      f.innerHTML = `${o.type === 'text' && !o.locked ? '<button class="fbtn fbtn-text-act fbtn-text-edit" data-action="edit-text" title="تعديل النص">✏️ تعديل</button><button class="fbtn fbtn-text-act fbtn-text-del" data-action="delete" title="حذف النص">🗑️ حذف</button>' + _fontSel68 + _colorSel73 + _weightSel81 : ''}
        ${o.type === 'image' && !o.locked ? '<button class="fbtn fbtn-hd87" data-action="upscale-hd" title="رفع الدقة HD">🔍 HD</button><button class="fbtn fbtn-hd87" data-action="upscale-hd4" title="رفع الدقة HD ×4">HD ×4</button>' : ''}
        ${_fillSel73}
        ${o.type === 'group' ? `<button class="fbtn" data-action="ungroup" title="فك التجميع">${icon('group')}</button>` : ''}
        <button class="fbtn" data-action="copy" title="نسخ">${icon('copy')}</button>
        <button class="fbtn" data-action="paste" title="لصق">${icon('copy')}</button>
        <button class="fbtn" data-action="duplicate" title="تكرار">${icon('copy')}</button>
        <button class="fbtn" data-action="to-front" title="للمقدمة">${icon('atop')}</button>
        <button class="fbtn" data-action="to-back" title="للخلف">${icon('abottom')}</button>
        <button class="fbtn" data-action="lock-toggle" title="${o.locked ? 'فتح القفل' : 'قفل'}">${icon(o.locked ? 'lock' : 'unlock')}</button>
        ${o.type === 'text' && !o.locked ? '' : `<button class="fbtn" data-action="delete" title="حذف">${icon('trash')}</button>`}`;
    } else { f.classList.add('hidden'); f.innerHTML = ''; }
  } else {
    f.classList.add('hidden');
    f.innerHTML = '';
  }
  /* round69: compact scrollable toolbar with visible < > arrows */
  if (!f.classList.contains('hidden') && f.innerHTML && !f.querySelector('.float-scroll')) {
    f.innerHTML = '<button class="float-arrow" data-float-scroll="-1" title="تمرير" aria-label="تمرير لليسار">‹</button><div class="float-scroll">' + f.innerHTML + '</div><button class="float-arrow" data-float-scroll="1" title="تمرير" aria-label="تمرير لليمين">›</button>';
    f.querySelectorAll('[data-float-scroll]').forEach(b => b.addEventListener('click', ev => {
      ev.stopPropagation();
      const sc = f.querySelector('.float-scroll');
      if (sc) sc.scrollBy({ left: Number(b.dataset.floatScroll) * 140, behavior: 'smooth' });
    }));
  }
  /* round73: أزرار اللون (نص/تعبئة شكل/عنصر) — لوحة ألوان جاهزة + منتقي مخصص، تطبيق مباشر */
  const _bindFloatColor73 = (btn, getCol, applyCol, doneMsg) => {
    if (!btn) return;
    btn.addEventListener('click', ev => {
      ev.stopPropagation();
      const o = state.selection.length === 1 ? objById(state.selection[0]) : null;
      if (!o || o.locked) return;
      const pop = $('#colorPop');
      if (pop && !pop.classList.contains('hidden')) { pop.classList.add('hidden'); popCallback = null; return; }
      const paintSwatch73 = col => {
        const a = btn.querySelector('.ftc-a'), dot = btn.querySelector('.ftc-dot'), bar = btn.querySelector('.ftc-bar');
        if (a) a.style.color = col;
        if (dot) dot.style.background = col;
        if (bar) bar.style.background = col;
      };
      openColorPop(btn, getCol(o), col => {
        if (col) { applyCol(o, col); paintSwatch73(col === 'none' ? 'transparent' : col); }
        render(); renderRight(); pushHistory();
        toast(doneMsg, 'check');
      }, col => {
        if (col) { applyCol(o, col); paintSwatch73(col === 'none' ? 'transparent' : col); render(); }
      });
      /* إبقاء اللوحة داخل الشاشة مهما كان موضع الزر */
      if (pop) {
        const pr = pop.getBoundingClientRect();
        if (pr.left < 6) { pop.style.left = '6px'; pop.style.right = 'auto'; }
        else if (pr.right > window.innerWidth - 6) { pop.style.right = '6px'; pop.style.left = 'auto'; }
      }
    });
  };
  _bindFloatColor73(f.querySelector('[data-float-text-color]'),
    o => o.color,
    (o, col) => { if (col !== 'none') o.color = col; },
    'تم تغيير لون النص 🎨');
  _bindFloatColor73(f.querySelector('[data-float-fill-color]'),
    o => {
      const isLine = o.type === 'shape' && ['line','arrow','dashed','dotted','wavy','doubleline','line-diamond','line-dots','line-double-arrow'].includes(o.shape);
      if (o.type === 'draw') return o.color;
      if (isLine) return o.stroke && o.stroke.color;
      if (o.fill && o.fill.type === 'gradient' && o.fill.gradient && o.fill.gradient.stops && o.fill.gradient.stops[0]) return o.fill.gradient.stops[0].color;
      return o.fill && o.fill.color;
    },
    (o, col) => {
      const isLine = o.type === 'shape' && ['line','arrow','dashed','dotted','wavy','doubleline','line-diamond','line-dots','line-double-arrow'].includes(o.shape);
      if (o.type === 'draw') { if (col !== 'none') o.color = col; return; }
      if (isLine) { if (col !== 'none') { o.stroke = o.stroke || { enabled: true, width: 8 }; o.stroke.color = col; o.stroke.enabled = true; } return; }
      o.fill = o.fill || { type: 'solid', color: '#6d5ef0' };
      if (col === 'none') { o.fill.type = 'none'; o.fill.color = 'none'; return; }
      if (o.type === 'shape' && o.fill.type === 'gradient' && o.fill.gradient && o.fill.gradient.stops && o.fill.gradient.stops[0]) o.fill.gradient.stops[0].color = col;
      else { o.fill.type = 'solid'; o.fill.color = col; }
    },
    'تم تغيير لون التعبئة 🎨');
}

/* =====================================================================
   COLOR POPOVER
   ===================================================================== */
let popCallback = null;
function openColorPop(anchor, color, cb, liveCb) {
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
  pop.onclick = e => {
    if (e.target.dataset.col !== undefined) apply(e.target.dataset.col);
    else if (e.target.hasAttribute('data-cp-ok')) ok();
  };
  const native = $('#cpNative');
  if (native) native.addEventListener('input', () => {
    const hex = $('#colorPop .cp-hex');
    if (hex) hex.value = native.value.replace('#', '');
    if (liveCb) liveCb(native.value.toLowerCase());
  });
  const cpHex = pop.querySelector('.cp-hex');
  if (cpHex) cpHex.addEventListener('input', () => {
    const v = cpHex.value.trim();
    if (liveCb && /^#?[0-9a-f]{6}$/i.test(v)) liveCb((v.startsWith('#') ? v : '#' + v).toLowerCase());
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
  if (!pop.contains(e.target) && !e.target.closest('[data-color-path]') && !e.target.closest('[data-pro-base]') && !e.target.closest('[data-float-text-color]') && !e.target.closest('[data-float-fill-color]')) {
    pop.classList.add('hidden'); popCallback = null;
  }
});

/* =====================================================================
   PRO TOOLS — brush, QR, eyedropper, favorites, brand kit
   ===================================================================== */
const KEY_FAV = 'inam-fav-templates', KEY_RECENT = 'inam-recent-templates', KEY_BRAND = 'inam-brand-kit';
function loadFavTemplates() { try { const v = JSON.parse(localStorage.getItem(KEY_FAV) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; } catch { return []; } }
function loadRecentTemplates() { try { const v = JSON.parse(localStorage.getItem(KEY_RECENT) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; } catch { return []; } }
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
    state.canvas.bgType = 'solid'; state.canvas.transparent = false;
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
      state.canvas.bgType = 'solid'; state.canvas.transparent = false;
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

/* Round 72: زر الشفافية بشريط المحرر السفلي مثل كانفا */
function syncOpacityPop72() {
  const pop = $('#opacityPop'); if (!pop) return;
  const sel = selObjects();
  const v = sel.length ? Math.round((sel[0].opacity ?? 1) * 100) : 100;
  const r = $('#opacityRange72'); if (r) r.value = v;
  const val = $('#opacityVal72'); if (val) val.textContent = v + '%';
  pop.querySelectorAll('[data-op-preset72]').forEach(b =>
    b.classList.toggle('on', +b.dataset.opPreset72 === v));
}
function applyOpacity72(pct, commit) {
  const sel = selObjects(); if (!sel.length) return;
  const v = clamp(pct / 100, 0, 1);
  sel.forEach(o => { o.opacity = v; });
  syncOpacityPop72(); render();
  if (commit) { renderRight(); pushHistory(); }
}
function toggleOpacityPop72(force) {
  const pop = $('#opacityPop'); if (!pop) return;
  const show = force !== undefined ? force : pop.classList.contains('hidden');
  if (show) {
    if (typeof isHomeOpen61 === 'function' && isHomeOpen61()) {
      toast('افتحي تصميم وحدّدي عنصر أو ستيكر أولاً 🫧', 'opacity'); return;
    }
    if (!selObjects().length) {
      toast('حدّدي عنصر أو ستيكر أولاً حتى تتحكمين بشفافيته 🫧', 'opacity'); return;
    }
    closeMobilePanels();
    syncOpacityPop72();
  }
  pop.classList.toggle('hidden', !show);
  const btn = document.querySelector('[data-action="opacity-pop"]');
  if (btn) btn.classList.toggle('active', show);
}
document.addEventListener('input', e => {
  if (e.target.id === 'opacityRange72') applyOpacity72(parseFloat(e.target.value) || 0, false);
});
document.addEventListener('change', e => {
  if (e.target.id === 'opacityRange72') applyOpacity72(parseFloat(e.target.value) || 0, true);
});
document.addEventListener('click', e => {
  const preset = e.target.closest('[data-op-preset72]');
  if (preset) { applyOpacity72(+preset.dataset.opPreset72, true); return; }
  if (e.target.closest('#opacityDone72')) { toggleOpacityPop72(false); return; }
  const pop = $('#opacityPop');
  if (pop && !pop.classList.contains('hidden') &&
      !e.target.closest('#opacityPop') &&
      !e.target.closest('[data-action="opacity-pop"]')) toggleOpacityPop72(false);
});

const ACTIONS = {
  undo, redo,
  'zoom-in': () => { const r = cvRect(); const [x, y] = toCanvas(r.left + r.width / 2, r.top + r.height / 2); zoomAt(x, y, state.zoom * 1.25); },
  'zoom-out': () => { const r = cvRect(); const [x, y] = toCanvas(r.left + r.width / 2, r.top + r.height / 2); zoomAt(x, y, state.zoom / 1.25); },
  'zoom-fit': () => zoomFit(),
  'new-design': () => newProjectDesign(),
  'export-png': () => doExport('png'),
  'export-jpeg': () => doExport('jpeg'),
  'export-sel': () => { if (state.selection.length) doExport('png', true); else toast('حدد عنصراً أولاً', 'x'); },
  'export-all': () => doExportAll(),
  'export-pdf': () => doExportPdf(),
  'export-share': () => doExport('png', false, true),
  'present-open': () => openPresentation(),
  'present-options': () => openPresentOptions(),
  'video-maker': () => openVideoMaker(),
  'video-export': () => exportVideo(),
  'brush-toggle': () => toggleBrush(),
  'opacity-pop': () => toggleOpacityPop72(),
  'kb-sticker77': () => { /* Round77: ستيكر/GIF من لوحة المفاتيح بدون تعديل نص */
    if (window.AndroidBridge && AndroidBridge.openKeyboardStickers) {
      window._kbSticker77 = true;
      try { AndroidBridge.openKeyboardStickers(); toast('اختاري ستيكر أو GIF من لوحة مفاتيحك 📱', 'sparkle'); }
      catch (e) { window._kbSticker77 = false; pickPhotoForTool('upload', true); }
    } else pickPhotoForTool('upload', true); /* متصفح/آيفون: منتقي صور/ستيكرات الاستوديو */
  },
  'paste-clip78': async () => { /* Round78: لصق صورة/ستيكر من الحافظة */
    if (window.AndroidBridge && AndroidBridge.pasteClipboardImage) { AndroidBridge.pasteClipboardImage(); return; }
    try { const items = await navigator.clipboard.read();
      for (const it of items) { const ty = it.types.find(x=>x.startsWith('image/'));
        if (ty) { const b = await it.getType(ty); const r=new FileReader();
          r.onload=()=>window.__inamKeyboardImage(r.result,ty); r.readAsDataURL(b); return; } }
      toast('انسخي صورة أولاً بعدين الصقيها 📋','x');
    } catch(e){ toast('انسخي صورة أولاً بعدين الصقيها 📋','x'); }
  },
  'qr-open': () => openQrModal(),
  'eyedropper': () => startEyedropper(),
  'rulers-toggle': () => { state.showRulers = !state.showRulers; render(); renderRight(); toast(state.showRulers ? 'المساطر ظاهرة' : 'المساطر مخفية', 'ruler'); },
  'copy-image': () => copyImage(),
  'help-toggle': () => $('#helpModal').classList.toggle('hidden'),
  'size-open': () => openSizeModal(),
  'size-close': () => $('#sizeModal').classList.add('hidden'),
  'size-apply': () => applySize(),
  'ai-settings': () => openSettingsModal(),
  'ai-close': () => $('#aiModal').classList.add('hidden'),
  'ai-save': () => applyAISettings(),
  'ai-copy-error': async () => {
    const rec = getGenError();
    const txt = rec ? ('Inam آخر خطأ\n' + rec.label + ' — ' + rec.msg + '\n' + rec.time) : 'لا يوجد خطأ مسجل';
    try { await navigator.clipboard.writeText(txt); toast('تم نسخ آخر خطأ', 'check'); }
    catch {
      const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta);
      ta.select(); try { document.execCommand('copy'); toast('تم نسخ آخر خطأ', 'check'); } catch { toast(txt, 'x', 10000); }
      ta.remove();
    }
  },
  'gen-toggle': () => toggleGenPanel(),
  'ai-gen': () => generateGallery(PRO.genState.prompt),
  'ai-write': () => aiWrite(),
  'ai-copy': () => aiCopy(),
  'bg-remove': () => removeBackground(),
  /* Round 45: editor toolbar — selected image straight to modal; none
     selected opens gallery, photo lands in CURRENT project then modal. */
  'bg-remove-editor': () => {
    const sel = selObjects();
    if (sel.length === 1 && sel[0].type === 'image') removeBackground();
    else { toast('اختاري صورة من الاستوديو لإزالة خلفيتها 🤖', 'image'); pickPhotoForTool('bgremove', true); }
  },
  'coloring': () => openColoringTool(),
  /* Round 56: editor bottom-toolbar — current selected/design image to drawing; none -> pick photo, keep current project. */
  'coloring-editor': () => {
    const sel = selObjects().find(o => o.type === 'image' && o.src);
    const imgs = (state.objects || []).filter(o => o.type === 'image' && o.src && o.visible !== false);
    const cur = sel || imgs.sort((a, b) => (b.w * b.h) - (a.w * a.h))[0];
    if (cur) openColoringTool(cur.src, cur.name || 'صورة ← رسم');
    else { toast('اختاري صورة من الاستوديو لتحويلها لرسم 🎨', 'image'); pickPhotoForTool('coloring', true); }
  },
  'replace-editor': () => {
    const sel = selObjects().find(o => o.type === 'image' && o.src);
    const imgs = (state.objects || []).filter(o => o.type === 'image' && o.src && o.visible !== false);
    const cur = sel || imgs.sort((a, b) => ((b.w||b.width||0) * (b.h||b.height||0)) - ((a.w||a.width||0) * (a.h||a.height||0)))[0];
    if (cur) replacePhoto(cur);
    else toast('ما كو صورة بالتصميم لاستبدالها — ضيفي صورة أولاً ⇄', 'x');
  },
  'free-images': () => { $('#topOverflow')?.removeAttribute('open'); _freeImgFreshPending = false; openFreeImages(); },
  'magic-resize': () => openMagicResize(),
  'edit-text': () => { const o = selObjects().find(x => x.type === 'text'); if (o) { if (isMobile()) closeMobilePanels(); startTextEdit(o); } },
  'pdf-import': () => { $('#topOverflow')?.removeAttribute('open'); $('#pdfInput')?.click(); },
  'publish-template': () => { $('#topOverflow')?.removeAttribute('open'); publishCurrentDesign(); },
  'convert-template': () => { $('#topOverflow')?.removeAttribute('open');
    const sel = selObjects().find(x => x.type === 'image');
    if (sel && sel.src) openConvertTemplate(sel.src, sel.name || 'قالب محوّل ✨'); else pickConvertImage(); },
  'save-as-template': () => { $('#topOverflow')?.removeAttribute('open'); saveAsTemplate46(); },
  'copy-format': () => { const o = selObjects()[0]; if (o) copyFormat(o); },
  'paste-format': () => { const o = selObjects()[0]; if (o) applyFormat(o); },
  'replace-image': () => { const o = selObjects().find(x => x.type === 'image'); if (o) replacePhoto(o); },
  'enhance-image': () => { const o = selObjects().find(x => x.type === 'image'); if (o) enhanceImage(o); },
  'designer-bot94': () => { if (isHomeOpen61()) freshFromHome61('مصمم ذكي 🤖'); openEditor('generate'); setTimeout(() => { const el = document.querySelector('[data-bot94-brief]'); if (el) el.focus(); }, 350); },
  'upscale-hd': () => { const o = selObjects().find(x => x.type === 'image') || (state.objects||[]).filter(x=>x.type==='image'&&x.visible!==false).sort((a,b)=>(b.width*b.height)-(a.width*a.height))[0]; if (o) { state.selection=[o.id]; render(); upscaleImageHD(o, 2); } else toast('ضيفي صورة أو ستيكر أولاً ثم اضغطي رفع الدقة HD 🔍', 'x'); },
  'upscale-hd4': () => { const o = selObjects().find(x => x.type === 'image') || (state.objects||[]).filter(x=>x.type==='image'&&x.visible!==false).sort((a,b)=>(b.width*b.height)-(a.width*a.height))[0]; if (o) { state.selection=[o.id]; render(); upscaleImageHD(o, 4); } else toast('ضيفي صورة أو ستيكر أولاً ثم اضغطي رفع الدقة HD 🔍', 'x'); },
  'aspect-lock': () => { const o = selObjects()[0]; if (o) { o.lockAspect = !o.lockAspect; renderRight(); pushHistory(); toast(o.lockAspect ? '🔒 قُفلت نسبة الأبعاد' : '🔓 فُتح قفل نسبة الأبعاد', 'check'); } },
  'save-project': () => saveProject(),
  duplicate: () => duplicateSel(),
  delete: () => deleteSel(),
  group: () => groupSel(),
  ungroup: () => ungroupSel(),
  copy: () => copySel(),
  paste: () => pasteSel(),
  'lock-toggle': () => toggleLockSel(),
  'vis-toggle': () => toggleVisSel(),
  'to-front': () => reorderSel('front'),
  'to-back': () => reorderSel('back'),
  'bring-forward': () => reorderSel('forward'),
  'send-backward': () => reorderSel('backward'),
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


/* ===== Round 27: coloring-page tool (colored image -> clean B/W outlines) ===== */
/* Round 61: رسم احترافي — تنعيم حافظ للحواف + Sobel + ترقيق (NMS)
   + عتبة تكيّفية محلية + هستيريسيس + إزالة مكوّنات صغيرة (نقط).
   opts: {style:'clean'|'detail'|'soft', strength, detail, smooth,
          despeckle, contrast} كلها 0..100. التوافق القديم:
   coloringFromPixels(data,w,h,strength,detail) يبقى شغالاً. */
const COLORING_STYLES61 = {
  clean:  { label: 'خطوط نظيفة', strength: 52, detail: 45, smooth: 58, despeckle: 68, contrast: 55 },
  detail: { label: 'تفصيلي',     strength: 58, detail: 86, smooth: 26, despeckle: 32, contrast: 60 },
  soft:   { label: 'ناعم',       strength: 50, detail: 30, smooth: 82, despeckle: 78, contrast: 38 },
};
function coloringFromPixels(data, w, h, strength, detail, opts) {
  const o = Object.assign({ style: 'clean', strength: 52, detail: 45, smooth: 58, despeckle: 68, contrast: 55 },
    (strength && typeof strength === 'object') ? strength : (opts || {}));
  if (typeof strength === 'number') o.strength = strength;
  if (typeof detail === 'number') o.detail = detail;
  const clamp100 = v => Math.max(0, Math.min(100, +v || 0));
  o.strength = clamp100(o.strength); o.detail = clamp100(o.detail);
  o.smooth = clamp100(o.smooth); o.despeckle = clamp100(o.despeckle); o.contrast = clamp100(o.contrast);
  const N = w * h;
  /* 1) رمادي + تباين (منحنى S خفيف) */
  let gray = new Float32Array(N);
  const cAmt = (o.contrast - 50) / 50;              /* -1..1 */
  const cF = (259 * (cAmt * 90 + 255)) / (255 * (259 - cAmt * 90));
  for (let i = 0; i < N; i++) {
    const a = data[i * 4 + 3] / 255;
    let g = .299 * data[i * 4] + .587 * data[i * 4 + 1] + .114 * data[i * 4 + 2];
    g = g * a + 255 * (1 - a);
    gray[i] = Math.max(0, Math.min(255, cF * (g - 128) + 128));
  }
  /* 2) وسيط 3×3 (إزالة نقط قبل الحواف) عند طلب إزالة نقط عالية */
  if (o.despeckle > 45 && w > 2 && h > 2) {
    const src = gray, dst = new Float32Array(N), buf = new Float32Array(9);
    dst.set(src);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      buf[0] = src[i - w - 1]; buf[1] = src[i - w]; buf[2] = src[i - w + 1];
      buf[3] = src[i - 1]; buf[4] = src[i]; buf[5] = src[i + 1];
      buf[6] = src[i + w - 1]; buf[7] = src[i + w]; buf[8] = src[i + w + 1];
      const sorted = Array.from(buf).sort((p, q) => p - q);
      dst[i] = sorted[4];
    }
    gray = dst;
  }
  /* 3) تنعيم غاوسي حافظ للحواف تقريباً (bilateral خفيف عند نعومة عالية) */
  const sigma = .35 + (o.smooth / 100) * 1.9 - (o.detail / 100) * .55;
  const rad = Math.max(1, Math.min(6, Math.round(sigma * 2.2)));
  const kern = []; let kSum = 0;
  for (let k = -rad; k <= rad; k++) { const v = Math.exp(-(k * k) / (2 * sigma * sigma)); kern.push(v); kSum += v; }
  for (let k = 0; k < kern.length; k++) kern[k] /= kSum;
  const tmp = new Float32Array(N), blur = new Float32Array(N);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let k = -rad; k <= rad; k++) sum += kern[k + rad] * gray[y * w + Math.min(w - 1, Math.max(0, x + k))];
    tmp[y * w + x] = sum;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let k = -rad; k <= rad; k++) sum += kern[k + rad] * tmp[Math.min(h - 1, Math.max(0, y + k)) * w + x];
    blur[y * w + x] = sum;
  }
  /* مزج: الحواف القوية تبقى من الأصل، المناطق الهادئة من المموّه */
  const sm = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const d = Math.abs(gray[i] - blur[i]);
    const keep = Math.max(0, Math.min(1, (d - 14) / 46));   /* حافة قوية -> أصل */
    sm[i] = blur[i] * (1 - keep * .65) + gray[i] * keep * .65;
  }
  /* 4) Sobel + اتجاه */
  const mag = new Float32Array(N), dir = new Uint8Array(N);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const gx = -sm[i - w - 1] - 2 * sm[i - 1] - sm[i + w - 1] + sm[i - w + 1] + 2 * sm[i + 1] + sm[i + w + 1];
    const gy = -sm[i - w - 1] - 2 * sm[i - w] - sm[i - w + 1] + sm[i + w - 1] + 2 * sm[i + w] + sm[i + w + 1];
    mag[i] = Math.sqrt(gx * gx + gy * gy) / 4;
    let ang = Math.atan2(gy, gx) * 180 / Math.PI; if (ang < 0) ang += 180;
    dir[i] = ang < 22.5 || ang >= 157.5 ? 0 : ang < 67.5 ? 1 : ang < 112.5 ? 2 : 3;
  }
  /* 5) ترقيق: كبت غير الأعظم على اتجاه التدرج -> خطوط بعرض بكسل */
  const thin = new Float32Array(N);
  const NB = [[-1, 1], [-w - 1, w + 1], [-w, w], [-w + 1, w - 1]];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, m = mag[i];
    if (!m) continue;
    const [a, b] = NB[dir[i]];
    if (m >= mag[i + a] && m >= mag[i + b]) thin[i] = m;
  }
  /* 6) عتبة تكيّفية محلية (متوسط+انحراف بنافذة) عبر صورة تكاملية */
  const win = Math.max(15, Math.round(Math.min(w, h) / 22) | 1);
  const half = win >> 1, IW = w + 1;
  const intA = new Float64Array(IW * (h + 1)), intB = new Float64Array(IW * (h + 1));
  for (let y = 0; y < h; y++) {
    let rowA = 0, rowB = 0;
    for (let x = 0; x < w; x++) {
      const v = thin[y * w + x]; rowA += v; rowB += v * v;
      intA[(y + 1) * IW + x + 1] = intA[y * IW + x + 1] + rowA;
      intB[(y + 1) * IW + x + 1] = intB[y * IW + x + 1] + rowB;
    }
  }
  const boxSum = (I, x0, y0, x1, y1) =>
    I[y1 * IW + x1] - I[y0 * IW + x1] - I[y1 * IW + x0] + I[y0 * IW + x0];
  /* قوة أعلى = عتبة أخفض = خطوط أكثر/أغمق؛ تفاصيل أعلى = حساسية أكثر */
  const kStd = 1.55 - (o.strength / 100) * .95 - (o.detail / 100) * .3;
  const base = 26 - (o.strength / 100) * 15 - (o.detail / 100) * 6;
  const strong = new Uint8Array(N), weak = new Uint8Array(N);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, m = thin[i];
    if (!m) continue;
    const x0 = Math.max(0, x - half), x1 = Math.min(w, x + half + 1);
    const y0 = Math.max(0, y - half), y1 = Math.min(h, y + half + 1);
    const cnt = (x1 - x0) * (y1 - y0);
    const mean = boxSum(intA, x0, y0, x1, y1) / cnt;
    const varr = Math.max(0, boxSum(intB, x0, y0, x1, y1) / cnt - mean * mean);
    const thr = Math.max(base, mean + kStd * Math.sqrt(varr));
    if (m >= thr) strong[i] = 1;
    else if (m >= thr * .45 && m >= base * .55) weak[i] = 1;
  }
  /* 7) هستيريسيس: الضعيف يبقى فقط إذا متصل بقوي */
  const line = new Uint8Array(N);
  const stack = [];
  for (let i = 0; i < N; i++) if (strong[i]) { line[i] = 1; stack.push(i); }
  while (stack.length) {
    const i = stack.pop(), x = i % w, y = (i / w) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const j = ny * w + nx;
      if (weak[j] && !line[j]) { line[j] = 1; stack.push(j); }
    }
  }
  /* 8) إزالة النقط: حذف المكوّنات المتصلة الصغيرة */
  const minComp = Math.round((o.despeckle / 100) * (o.despeckle / 100) * 90);
  if (minComp > 1) {
    const seen = new Uint8Array(N);
    for (let s0 = 0; s0 < N; s0++) {
      if (!line[s0] || seen[s0]) continue;
      const comp = [s0]; seen[s0] = 1;
      for (let q = 0; q < comp.length; q++) {
        const i = comp[q], x = i % w, y = (i / w) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = ny * w + nx;
          if (line[j] && !seen[j]) { seen[j] = 1; comp.push(j); }
        }
      }
      if (comp.length < minComp) comp.forEach(i => { line[i] = 0; });
    }
  }
  /* 9) إخراج رمادي مضاد للتعرج: سواد الخط حسب قوة الحافة والتباين */
  const out = new Uint8ClampedArray(N * 4);
  const blackLevel = o.style === 'soft' ? 42 : Math.max(0, 34 - o.contrast * .34);
  const dark = .68 + (o.strength / 100) * .42;
  for (let i = 0; i < N; i++) {
    let v = 255;
    if (line[i]) {
      const t = Math.max(0, Math.min(1, (thin[i] - base * .5) / 90));
      v = 255 - (255 - blackLevel) * Math.min(1, (.45 + .55 * t) * dark + .18);
    } else if (thin[i] > base * .8) {
      v = 242; /* أثر خفيف جداً حول الخطوط القوية فقط */
    }
    out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = v; out[i * 4 + 3] = 255;
  }
  return out;
}
window.__coloringFromPixels = coloringFromPixels;
let _coloring = { src: '', name: 'صورة ← رسم', style: 'clean', strength: 52, detail: 45, smooth: 58, despeckle: 68, contrast: 55, ref: true, result: '', compare: 0 };
function coloringProcess() {
  const cv = $('#coloringPreview'); if (!cv || !_coloring.src) return;
  ensureImage(_coloring.src).then(img => {
    if (!img) { toast('تعذّر تحميل الصورة للتحويل', 'x'); return; }
    const max = 1100, sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(2, Math.round(img.naturalWidth * sc)), h = Math.max(2, Math.round(img.naturalHeight * sc));
    const work = document.createElement('canvas'); work.width = w; work.height = h;
    const wx = work.getContext('2d', { willReadFrequently: true });
    wx.fillStyle = '#fff'; wx.fillRect(0, 0, w, h); wx.drawImage(img, 0, 0, w, h);
    let px;
    try { px = wx.getImageData(0, 0, w, h); } catch { toast('هذه الصورة الخارجية تمنع التحويل — ارفعيها من هاتفك أولاً', 'x', 6000); return; }
    const outPx = coloringFromPixels(px.data, w, h, _coloring);
    cv.width = w; cv.height = h;
    const cx = cv.getContext('2d');
    cx.putImageData(new ImageData(outPx, w, h), 0, 0);
    if (_coloring.ref) { // small colored reference, bottom corner like her example
      const rw = Math.round(w * .22), rh = Math.round(rw * h / w);
      cx.save(); cx.shadowColor = 'rgba(0,0,0,.25)'; cx.shadowBlur = 12;
      cx.fillStyle = '#fff'; cx.fillRect(w - rw - 18, h - rh - 18, rw + 8, rh + 8); cx.restore();
      cx.drawImage(img, w - rw - 14, h - rh - 14, rw, rh);
    }
    _coloring.result = cv.toDataURL('image/png');
    const st = $('#coloringStatus'); if (st) st.textContent = 'جاهزة 🎨 جرّبي الأنماط والمنزلقات، واسحبي «قبل/بعد» للمقارنة';
    const cmpImg = $('#coloringBefore'); if (cmpImg && cmpImg.src !== _coloring.src) cmpImg.src = _coloring.src;
  });
}
function openColoringTool(src, name) {
  const sel = selObjects().find(o => o.type === 'image' && o.src);
  _coloring.src = src || (sel && sel.src) || '';
  _coloring.name = name || (sel && sel.name) || 'صورة ← رسم';
  let m = $('#coloringModal');
  if (!m) {
    m = document.createElement('div');
    m.id = 'coloringModal'; m.className = 'modal hidden';
    m.innerHTML = `<div class="modal-card coloring-card">
      <div class="modal-head"><h3>🎨 صورة ← رسم</h3><button class="btn-icon" data-coloring-close aria-label="إغلاق">✕</button></div>
      <p class="note">حوّلي أي صورة ملونة إلى رسم أبيض وأسود بخطوط نظيفة جاهز للتلوين والطباعة، مثل صورة الدب.</p>
      <div class="coloring-compare" id="coloringCompare">
        <canvas id="coloringPreview" class="coloring-preview"></canvas>
        <img id="coloringBefore" class="coloring-before" alt="الصورة الأصلية">
        <span class="coloring-tag coloring-tag-after">بعد</span>
        <span class="coloring-tag coloring-tag-before">قبل</span>
      </div>
      <label class="coloring-slider">قبل / بعد <input type="range" id="coloringCompareRange" min="0" max="100" value="0"></label>
      <p class="note" id="coloringStatus">اختاري صورة للبدء</p>
      <div class="coloring-styles" role="group" aria-label="نمط الرسم">
        <button type="button" class="cat-chip active" data-coloring-style="clean">✒️ خطوط نظيفة</button>
        <button type="button" class="cat-chip" data-coloring-style="detail">🔍 تفصيلي</button>
        <button type="button" class="cat-chip" data-coloring-style="soft">☁️ ناعم</button>
      </div>
      <label class="coloring-slider">قوة الخطوط <b id="coloringStrengthVal">52</b><input type="range" id="coloringStrength" min="5" max="100" value="52"></label>
      <label class="coloring-slider">التفاصيل <b id="coloringDetailVal">45</b><input type="range" id="coloringDetail" min="5" max="100" value="45"></label>
      <label class="coloring-slider">نعومة <b id="coloringSmoothVal">58</b><input type="range" id="coloringSmooth" min="0" max="100" value="58"></label>
      <label class="coloring-slider">إزالة النقط <b id="coloringDespeckleVal">68</b><input type="range" id="coloringDespeckle" min="0" max="100" value="68"></label>
      <label class="coloring-slider">تباين <b id="coloringContrastVal">55</b><input type="range" id="coloringContrast" min="0" max="100" value="55"></label>
      <label class="dd-check"><input type="checkbox" id="coloringRef" checked> صورة ملونة صغيرة كمرجع بالزاوية</label>
      <div class="gen-actions" style="margin-top:12px">
        <button class="btn" data-coloring-pick>📷 اختر صورة</button>
        <button class="btn btn-primary" data-coloring-add>أضف كعنصر</button>
        <button class="btn btn-primary" data-coloring-page>صفحة جديدة A4</button>
      </div>
      <input type="file" id="coloringInput" accept="image/*" hidden>
    </div>`;
    document.body.appendChild(m);
    let deb = null;
    const re = () => { clearTimeout(deb); deb = setTimeout(coloringProcess, 160); };
    const sliders61 = [['#coloringStrength', 'strength'], ['#coloringDetail', 'detail'],
      ['#coloringSmooth', 'smooth'], ['#coloringDespeckle', 'despeckle'], ['#coloringContrast', 'contrast']];
    const syncColoringUI61 = () => {
      sliders61.forEach(([sel, key]) => {
        const inp = m.querySelector(sel); if (inp) inp.value = _coloring[key];
        const val = m.querySelector(sel + 'Val'); if (val) val.textContent = _coloring[key];
      });
      m.querySelectorAll('[data-coloring-style]').forEach(b =>
        b.classList.toggle('active', b.dataset.coloringStyle === _coloring.style));
    };
    sliders61.forEach(([sel, key]) => m.querySelector(sel).addEventListener('input', e => {
      _coloring[key] = +e.target.value;
      const val = m.querySelector(sel + 'Val'); if (val) val.textContent = e.target.value;
      re();
    }));
    m.querySelectorAll('[data-coloring-style]').forEach(b => b.addEventListener('click', () => {
      const st = COLORING_STYLES61[b.dataset.coloringStyle]; if (!st) return;
      _coloring.style = b.dataset.coloringStyle;
      Object.assign(_coloring, { strength: st.strength, detail: st.detail, smooth: st.smooth,
        despeckle: st.despeckle, contrast: st.contrast });
      syncColoringUI61(); coloringProcess();
    }));
    m.querySelector('#coloringCompareRange').addEventListener('input', e => {
      _coloring.compare = +e.target.value;
      const before = m.querySelector('#coloringBefore');
      if (before) before.style.clipPath = 'inset(0 ' + (100 - _coloring.compare) + '% 0 0)';
    });
    syncColoringUI61();
    m.querySelector('#coloringRef').addEventListener('change', e => { _coloring.ref = e.target.checked; re(); });
    m.querySelector('[data-coloring-close]').addEventListener('click', () => m.classList.add('hidden'));
    m.addEventListener('click', e => { if (e.target === m) m.classList.add('hidden'); });
    m.querySelector('[data-coloring-pick]').addEventListener('click', () => m.querySelector('#coloringInput').click());
    m.querySelector('#coloringInput').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { _coloring.src = r.result; _coloring.name = f.name.replace(/\.[^.]+$/, ''); coloringProcess(); };
      r.readAsDataURL(f); e.target.value = '';
    });
    m.querySelector('[data-coloring-add]').addEventListener('click', () => {
      if (!_coloring.result) { toast('اختاري صورة أولاً', 'x'); return; }
      m.classList.add('hidden'); openEditor();
      addImageToCanvas(_coloring.result, 'رسم: ' + _coloring.name, 900, 900);
      toast('أُضيف الرسم كعنصر 🎨', 'check');
    });
    m.querySelector('[data-coloring-page]').addEventListener('click', () => {
      if (!_coloring.result) { toast('اختاري صورة أولاً', 'x'); return; }
      m.classList.add('hidden');
      homeBlank(1240, 1754, 'صورة ← رسم');
      const src = _coloring.result;
      ensureImage(src).then(img => {
        const ratio = img ? img.naturalWidth / img.naturalHeight : .8;
        let w = 1040, h = w / ratio; if (h > 1500) { h = 1500; w = h * ratio; }
        const o = newImage(src, (1240 - w) / 2, (1754 - h) / 2, Math.round(w), Math.round(h), 'رسم: ' + _coloring.name);
        o.radius = 0; o.fit = 'contain';
        state.objects.push(o); state.selection = [o.id];
        renderRight(); renderFloat(); render(); pushHistory();
        toast('رسم A4 جاهز للطباعة 🎨', 'check');
      });
    });
  }
  m.classList.remove('hidden');
  if (_coloring.src) coloringProcess();
  else { const st = $('#coloringStatus'); if (st) st.textContent = 'اضغطي «اختر صورة» أو حددي صورة بالتصميم أولاً'; }
}


/* ===== Round 37: free-license image search (Wikimedia primary, Openverse secondary) =====
   Only CC / public-domain results: Openverse queried with
   license_type=commercial,modification (excludes NC/ND so images are safe
   even in sold templates); Wikimedia fallback filtered by license name.
   License + creator shown in search UI only; image is added alone,
   never with a credit/rights text layer on the design (round75). */
let _freeImg = { q: '', page: 1, results: [], sel: null, loading: false, hasMore: false, source: '', tab: 'photos', wikiOffset: 0, wikiQuery: '' };
const FREE_IMG_AR_EN = {
  'إطار ذهبي':'golden frame','اطار ذهبي':'golden frame','فراشات':'butterfly','فراشة':'butterfly','فراشه':'butterfly',
  'ورود':'roses','ورد':'roses','زهور':'flowers','زهرة':'flower','رمضان':'ramadan lantern','قهوة':'coffee','قهوه':'coffee',
  'أطفال':'school kids','اطفال':'school kids','كتاب':'book','كتب':'books','مدرسة':'school','مدرسه':'school',
  'قلب':'heart','قلوب':'hearts','نجمة':'star','نجوم':'stars','قمر':'moon','شمس':'sun','بحر':'sea','طبيعة':'nature','طبيعه':'nature',
  'طعام':'food','حيوانات':'animals','طيور':'birds','عيد':'eid','مسجد':'mosque','قرآن':'quran','قران':'quran',
  'فانوس':'ramadan lantern','هلال':'crescent moon','شجرة':'tree','سماء':'sky','غيوم':'clouds','مطر':'rain','ثلج':'snow',
  'قطة':'cat','كلب':'dog','أرنب':'rabbit','عصفور':'bird','تفاح':'apple','فراولة':'strawberry','كيك':'cake','هدية':'gift',
  'بالون':'balloon','قلم':'pencil','أقلام':'pencils','حقيبة':'backpack','معلمة':'teacher','طالب':'student','تخرج':'graduation',
  'زفاف':'wedding','دعوة':'invitation','خلفية':'background','ذهبي':'golden','وردي':'pink','أزرق':'blue','أخضر':'green'
};
function freeImgTranslateQuery(q) {
  let out = ' ' + String(q || '').trim().replace(/[\u064B-\u065F\u0670]/g, '') + ' ';
  Object.keys(FREE_IMG_AR_EN).sort((a,b)=>b.length-a.length).forEach(ar => {
    out = out.split(ar).join(' ' + FREE_IMG_AR_EN[ar] + ' ');
  });
  return out.replace(/\s+/g, ' ').trim();
}
function freeImgLicenseOk(lic) {
  const l = String(lic || '').trim().toLowerCase().replace(/_/g, '-');
  if (!l || /(^|[\s-])(nc|nd)([\s-]|$)/.test(l) || l.includes('gfdl') || l.includes('noncommercial') || l.includes('no derivatives')) return false;
  return l.includes('cc0') || l === 'pdm' || l.includes('public domain') || /^cc[ -]by(?:[ -]sa)?(?:\s|$)/.test(l) || l.includes('cc by-sa') || l.includes('cc by ');
}
function freeImgLicenseAr(lic) {
  const l = String(lic || '').toLowerCase();
  if (l.includes('cc0') || l === 'pdm' || l.includes('public')) return { label: 'CC0 — بدون حقوق', credit: false };
  if (l.includes('by-sa')) return { label: 'CC BY-SA — يلزم ذكر المصدر', credit: true };
  if (l.includes('by')) return { label: 'CC BY — يلزم ذكر المصدر', credit: true };
  return { label: lic || 'رخصة حرة', credit: true };
}
function freeImgNormOpenverse(r) {
  return {
    id: 'ov-' + r.id, title: r.title || 'صورة حرة', thumb: r.thumbnail || r.url,
    url: r.url, width: r.width || 0, height: r.height || 0,
    creator: r.creator || 'غير معروف', license: r.license || '',
    licenseUrl: r.license_url || '', source: r.foreign_landing_url || r.url,
    sourceName: r.source || 'Openverse',
  };
}
function freeImgNormWiki(p) {
  const ii = (p.imageinfo || [])[0] || {};
  const md = ii.extmetadata || {};
  const strip = s => String(s || '').replace(/<[^>]*>/g, '').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#0?39;/g,"'").replace(/&nbsp;/g,' ').trim();
  return {
    id: 'wm-' + p.pageid, title: String(p.title || 'صورة حرة').replace(/^File:/, '').replace(/\.[^.]+$/, ''),
    thumb: ii.thumburl || ii.url, url: ii.url, mime: ii.mime || '', width: ii.width || 0, height: ii.height || 0,
    creator: strip(md.Artist && md.Artist.value) || 'غير معروف',
    license: strip(md.LicenseShortName && md.LicenseShortName.value),
    licenseUrl: strip(md.LicenseUrl && md.LicenseUrl.value),
    source: ii.descriptionurl || ii.url, sourceName: 'Wikimedia Commons',
  };
}
async function freeImgFetchJson(url) {
  if (typeof httpJson === 'function') {
    const r = await httpJson(url, { method: 'GET', headers: { Accept: 'application/json' } });
    if (!r.ok || !r.data) throw new Error('HTTP ' + r.status);
    return r.data;
  }
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}
async function freeImgWikiSearch(q, offset, stickers, preferredQuery) {
  // Wikimedia is primary: Openverse anonymous is rate-limited (429).
  // Commons sometimes answers HTTP 200 with cirrussearch-too-busy, so try
  // progressively simpler queries before giving up.
  const words = q.split(/\s+/).filter(Boolean);
  const firstWord = words[0] || q;
  const rest = words.slice(1).join(' ');
  // intitle: queries succeed far more often when Commons search is busy.
  const variants = stickers
    ? ['intitle:' + firstWord + ' illustration filetype:bitmap',
       'filetype:bitmap ' + q + ' illustration',
       'intitle:' + firstWord + ' filetype:bitmap', 'filetype:bitmap ' + q, q]
    : [(rest ? 'intitle:' + firstWord + ' ' + rest + ' filetype:bitmap' : 'intitle:' + firstWord + ' filetype:bitmap'),
       'intitle:' + firstWord + ' filetype:bitmap',
       'filetype:bitmap ' + q, q, firstWord];
  if (preferredQuery && offset) variants.splice(0, variants.length, preferredQuery);
  const tried = new Set();
  for (const gsrsearch of variants) {
    if (tried.has(gsrsearch)) continue;
    tried.add(gsrsearch);
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const wp = new URLSearchParams({
          action: 'query', format: 'json', origin: '*', generator: 'search',
          gsrsearch, gsrnamespace: '6', gsrlimit: '50', gsroffset: String(offset || 0),
          prop: 'imageinfo', iiprop: 'url|extmetadata|size|mime', iiurlwidth: '600',
        });
        const wd = await freeImgFetchJson('https://commons.wikimedia.org/w/api.php?' + wp.toString());
        if (wd && wd.error) {
          // Search backend busy: brief pause, retry same query once, then simplify.
          if (attempt < 2) { await new Promise(r => setTimeout(r, 700 + attempt * 700)); continue; }
          break;
        }
        const pages = Object.values((wd.query && wd.query.pages) || {})
          .sort((a, b) => (a.index || 9999) - (b.index || 9999));
        const items = pages.map(freeImgNormWiki).filter(it =>
          it.url && it.thumb && (it.mime === 'image/jpeg' || it.mime === 'image/png') &&
          freeImgLicenseOk(it.license));
        if (items.length) {
          return { items, hasMore: !!(wd.continue && wd.continue.gsroffset != null),
                   nextOffset: wd.continue ? wd.continue.gsroffset : null, query: gsrsearch };
        }
        break; // genuinely empty for this variant -> simplify
      } catch (e) {
        if (attempt < 2) { await new Promise(r => setTimeout(r, 700 + attempt * 700)); continue; }
        break;
      }
    }
  }
  return { items: [], hasMore: false, nextOffset: null, query: '' };
}
async function freeImgOpenverseSearch(q, page, type, orient) {
  const params = new URLSearchParams({
    q, page: String(page), page_size: '24',
    license_type: 'commercial,modification', filter_dead: 'false',
  });
  if (type === 'photo') params.set('categories', 'photograph');
  if (type === 'illustration') params.set('categories', 'illustration');
  if (orient === 'wide') params.set('aspect_ratio', 'wide');
  if (orient === 'tall') params.set('aspect_ratio', 'tall');
  if (orient === 'square') params.set('aspect_ratio', 'square');
  const data = await freeImgFetchJson('https://api.openverse.org/v1/images/?' + params.toString());
  return {
    items: (data.results || []).filter(r => r.url && r.thumbnail).map(freeImgNormOpenverse),
    hasMore: page < (data.page_count || 1),
  };
}
async function freeImgSearch(page) {
  const rawQ = _freeImg.q.trim();
  if (!rawQ || _freeImg.loading) return;
  if (_freeImg.tab === 'gifs') return freeImgSearchGifs76();
  if (_freeImg.tab === 'icons') return freeImgSearchIcons();
  if (_freeImg.tab === 'stickers') return freeImgSearchStickers();
  const q = freeImgTranslateQuery(rawQ) || rawQ;
  _freeImg.loading = true;
  const stickers = _freeImg.tab === 'stickers';
  const type = stickers ? 'illustration' : (($('#freeImgType') || {}).value || 'all');
  const orient = ($('#freeImgOrient') || {}).value || 'all';
  const status = $('#freeImgStatus'), moreBtn = $('#freeImgMore');
  if (status) status.textContent = 'جارٍ البحث عن صور حرة… 🔎';
  if (moreBtn) moreBtn.classList.add('hidden');
  let items = [], hasMore = false, sourceName = 'Wikimedia Commons';
  try {
    const offset = page === 1 ? 0 : (_freeImg.wikiOffset || 0);
    if (page > 1 && _freeImg.source === 'Openverse') {
      const ov = await freeImgOpenverseSearch(q, page, type, orient);
      items = ov.items; hasMore = ov.hasMore; sourceName = 'Openverse';
    } else {
    const wiki = await freeImgWikiSearch(q, offset, stickers || type === 'illustration', _freeImg.wikiQuery);
    items = wiki.items; hasMore = wiki.hasMore;
    _freeImg.wikiOffset = wiki.nextOffset; _freeImg.wikiQuery = wiki.query;
    }
    if (!items.length && page === 1) {
      // Secondary source only when Wikimedia has nothing; 429 stays silent.
      try {
        const ov = await freeImgOpenverseSearch(q, 1, type, orient);
        if (ov.items.length) { items = ov.items; hasMore = ov.hasMore; sourceName = 'Openverse'; }
      } catch (e) { /* anonymous Openverse throttling is expected */ }
    }
  } catch (e) { items = []; hasMore = false; }
  if (orient !== 'all') items = items.filter(it => {
    if (!it.width || !it.height) return true;
    const r = it.width / it.height;
    return orient === 'wide' ? r > 1.15 : orient === 'tall' ? r < 0.87 : (r >= 0.87 && r <= 1.15);
  });
  // Avoid duplicates when paging / simplifying.
  const seen = new Set(page === 1 ? [] : _freeImg.results.map(x => x.id));
  items = items.filter(it => !seen.has(it.id));
  _freeImg.page = page; _freeImg.hasMore = hasMore; _freeImg.source = sourceName;
  _freeImg.results = page === 1 ? items : _freeImg.results.concat(items);
  _freeImg.loading = false;
  freeImgRender();
  if (status) status.textContent = _freeImg.results.length
    ? 'لقينا ' + _freeImg.results.length + ' صورة حرة من ' + sourceName + ' — اضغطي أي صورة لمعاينتها ورخصتها'
    : 'ما لقينا نتائج بهذا البحث 😔 جرّبي كلمة ثانية مثل: فراشة، ورد، رمضان';
}
/* Round76: free animated GIF search (Wikimedia Commons GIFs, Openverse fallback) */
async function freeImgSearchGifs76() {
  const rawQ = _freeImg.q.trim(); if (!rawQ || _freeImg.loading) return;
  const q = freeImgTranslateQuery(rawQ) || rawQ;
  _freeImg.loading = true;
  const status = $('#freeImgStatus'), moreBtn = $('#freeImgMore');
  if (status) status.textContent = 'جارٍ البحث عن GIF متحرك… 🎞️';
  if (moreBtn) moreBtn.classList.add('hidden');
  let items = [], sourceName = 'Wikimedia Commons';
  const firstWord = q.split(/\s+/)[0] || q;
  for (const gsrsearch of ['intitle:' + firstWord + ' filetype:gif', 'filetype:gif ' + q, q + ' gif']) {
    try {
      const wp = new URLSearchParams({ action: 'query', format: 'json', origin: '*', generator: 'search',
        gsrsearch, gsrnamespace: '6', gsrlimit: '50', prop: 'imageinfo',
        iiprop: 'url|extmetadata|size|mime', iiurlwidth: '400' });
      const wd = await freeImgFetchJson('https://commons.wikimedia.org/w/api.php?' + wp.toString());
      if (wd && wd.error) continue;
      items = Object.values((wd.query && wd.query.pages) || {}).map(freeImgNormWiki)
        .filter(it => it.url && it.mime === 'image/gif' && freeImgLicenseOk(it.license))
        .map(it => ({ ...it, gif: true, thumb: it.url }));
      if (items.length) break;
    } catch (e) { /* try next variant */ }
  }
  if (!items.length) {
    try {
      const params = new URLSearchParams({ q, page: '1', page_size: '24', license_type: 'commercial,modification', filter_dead: 'false', extension: 'gif' });
      const data = await freeImgFetchJson('https://api.openverse.org/v1/images/?' + params.toString());
      items = (data.results || []).filter(r => r.url && /\.gif(\?|$)/i.test(r.url))
        .map(r => ({ ...freeImgNormOpenverse(r), gif: true, mime: 'image/gif', thumb: r.url }));
      if (items.length) sourceName = 'Openverse';
    } catch (e) { /* throttled */ }
  }
  _freeImg.page = 1; _freeImg.hasMore = false; _freeImg.source = sourceName;
  _freeImg.results = items.slice(0, 48); _freeImg.loading = false;
  freeImgRender();
  if (status) status.textContent = _freeImg.results.length
    ? 'لقينا ' + _freeImg.results.length + ' GIF متحرك من ' + sourceName + ' — اضغطي أي واحد لمعاينته 🎞️'
    : 'ما لقينا GIF بهذا البحث 😔 جرّبي كلمة ثانية مثل: فراشة، قطة، butterfly';
}

function freeImgRender() {
  const grid = $('#freeImgGrid'); if (!grid) return;
  grid.innerHTML = _freeImg.results.map((it, i) => {
    const lic = freeImgLicenseAr(it.license);
    return `<button class="freeimg-cell" data-freeimg="${i}" title="${escapeHtml(it.title)}">
      <img src="${escapeHtml(it.thumb)}" alt="" loading="lazy" class="${it.sticker ? 'freeimg-checker' : ''}">
      <span class="freeimg-badge">${it.gif ? '🎞️ GIF' : escapeHtml(lic.label.split(' —')[0])}</span>
      <span class="freeimg-creator">${escapeHtml(it.creator)}</span></button>`;
  }).join('');
  const moreBtn = $('#freeImgMore');
  if (moreBtn) moreBtn.classList.toggle('hidden', !_freeImg.hasMore);
}
function freeImgPreview(i) {
  const it = _freeImg.results[i]; if (!it) return;
  _freeImg.sel = it;
  const lic = freeImgLicenseAr(it.license);
  const box = $('#freeImgPreview'); if (!box) return;
  box.classList.remove('hidden');
  box.innerHTML = `<img class="freeimg-big ${it.sticker ? 'freeimg-checker' : ''}" src="${escapeHtml(it.thumb)}" alt="">
    <div class="freeimg-meta">
      <b>${escapeHtml(it.title)}</b>
      <span>المصوّر/المبدع: ${escapeHtml(it.creator)}</span>
      <span class="freeimg-lic">⚖️ الرخصة: ${escapeHtml(lic.label)}${it.licenseUrl ? ` — <a href="${escapeHtml(it.licenseUrl)}" target="_blank" rel="noopener">نص الرخصة</a>` : ''}</span>
      <span>المصدر: <a href="${escapeHtml(it.source)}" target="_blank" rel="noopener">${escapeHtml(it.sourceName)}</a>${it.width ? ` • <span dir="ltr">${it.width}×${it.height}</span>` : ''}</span>
      ${lic.credit ? '<span class="freeimg-warn">معلومات الرخصة والمبدع معروضة هنا للمعرفة بس — الصورة تنضاف للتصميم وحدها بدون أي سطر حقوق.</span>' : '<span class="freeimg-ok">بدون حقوق — استخدميها بحرية حتى بالتصاميم اللي تبيعينها ✅</span>'}
      ${it.sticker ? '<span class="freeimg-ok">🌸 ستيكر شفاف — ينقصّ تلقائياً وينضاف بحواف بيضاء وظل خفيف، مو صورة مستطيلة</span>' : ''}
      <button class="btn btn-primary" id="freeImgAdd" style="width:100%;min-height:50px;font-size:16px">${it.gif ? '🎞️ أضف الـGIF المتحرك للتصميم' : it.sticker ? '🌸 أضف الستيكر للتصميم' : '➕ أضف للتصميم'}</button>
    </div>`;
  box.scrollIntoView && box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  $('#freeImgAdd').addEventListener('click', () => freeImgAddToDesign(it));
}
async function freeImgDownloadDataUrl(it) {
  if (it.gif || it.mime === 'image/gif') {
    // Keep original GIF bytes so animation survives (canvas would freeze it).
    for (const u of [it.url, it.thumb]) {
      if (!u) continue;
      try {
        const res = await fetch(u); if (!res.ok) continue;
        const blob = await res.blob();
        if (blob.size > 8 * 1024 * 1024) continue;
        const src = await new Promise((res2, rej) => { const r = new FileReader(); r.onload = () => res2(String(r.result)); r.onerror = rej; r.readAsDataURL(blob); });
        if (/^data:image\/gif/i.test(src)) return { src, w: it.width || 480, h: it.height || 480 };
      } catch (e) { /* next */ }
    }
    return { src: it.url, w: it.width || 480, h: it.height || 480 };
  }
  // 1) fetch blob (CORS-open hosts)  2) Image+canvas  3) thumbnail  4) remote URL
  const toData = async (blobUrl) => {
    const img = await ensureImage(blobUrl);
    if (!img || !img.naturalWidth) throw new Error('load');
    const max = 2048, sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return { src: it.sticker ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .9), w: c.width, h: c.height };
  };
  for (const u of [it.url, it.thumb]) {
    if (!u) continue;
    try {
      const res = await fetch(u);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      try { return await toData(objUrl); } finally { setTimeout(() => URL.revokeObjectURL(objUrl), 4000); }
    } catch (e) { /* try Image element route */ }
    try { return await toData(u); } catch (e) { /* next */ }
  }
  return { src: it.url, w: it.width || 900, h: it.height || 675 };
}
/* Die-cut sticker: transparent corners + white outline border.
   Pure pixel fn (testable): pads, dilates alpha for the white border,
   composites original on top. Input alpha must already be cut out. */
function stickerifyPixels(px, w, h, border) {
  border = Math.max(2, Math.round(border || Math.max(6, Math.max(w, h) * .018)));
  const pad = border + 2, W = w + pad * 2, H = h + pad * 2;
  const alpha = new Float32Array(W * H);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    alpha[(y + pad) * W + x + pad] = px[(y * w + x) * 4 + 3] / 255;
  // dilate: repeated 3x3 max passes (border radius)
  let cur = alpha;
  for (let pass = 0; pass < border; pass++) {
    const nxt = new Float32Array(cur);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      nxt[i] = Math.max(cur[i], cur[i - 1], cur[i + 1], cur[i - W], cur[i + W],
        cur[i - W - 1], cur[i - W + 1], cur[i + W - 1], cur[i + W + 1]);
    }
    cur = nxt;
  }
  const out = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const a = cur[i];
    if (a > .02) { out[i * 4] = 255; out[i * 4 + 1] = 255; out[i * 4 + 2] = 255; out[i * 4 + 3] = Math.round(Math.min(1, a * 1.6) * 255); }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const si = (y * w + x) * 4, di = ((y + pad) * W + x + pad) * 4, sa = px[si + 3] / 255;
    if (sa <= 0) continue;
    out[di] = Math.round(px[si] * sa + out[di] * (1 - sa));
    out[di + 1] = Math.round(px[si + 1] * sa + out[di + 1] * (1 - sa));
    out[di + 2] = Math.round(px[si + 2] * sa + out[di + 2] * (1 - sa));
    out[di + 3] = Math.max(out[di + 3], px[si + 3]);
  }
  return { data: out, width: W, height: H, border };
}
async function freeImgMakeSticker(src) {
  const img = await ensureImage(src);
  if (!img || !img.naturalWidth) throw new Error('load');
  const max = 1024, sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(2, Math.round(img.naturalWidth * sc)), h = Math.max(2, Math.round(img.naturalHeight * sc));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, w, h);
  let px = ctx.getImageData(0, 0, w, h).data;
  // already transparent? (corners + border mostly alpha 0)
  let transparent = 0, borderCount = 0;
  for (let x = 0; x < w; x += 4) { borderCount += 2; if (px[x * 4 + 3] < 16) transparent++; if (px[((h - 1) * w + x) * 4 + 3] < 16) transparent++; }
  if (transparent / Math.max(1, borderCount) < .6) {
    bgRemovePixels(px, w, h, 62, 2); // raster photo/illustration -> cut out (mutates px)
  }
  // trim transparent margins so the subject fills the sticker (no plate)
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    if (px[(y * w + x) * 4 + 3] > 12) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  let tw = w, th = h;
  if (maxX >= minX && maxY >= minY && (minX > 0 || minY > 0 || maxX < w - 1 || maxY < h - 1)) {
    tw = maxX - minX + 1; th = maxY - minY + 1;
    const cropped = new Uint8ClampedArray(tw * th * 4);
    for (let y = 0; y < th; y++) cropped.set(px.subarray(((y + minY) * w + minX) * 4, ((y + minY) * w + maxX + 1) * 4), y * tw * 4);
    px = cropped;
  }
  const st = stickerifyPixels(px, tw, th);
  const oc = document.createElement('canvas'); oc.width = st.width; oc.height = st.height;
  oc.getContext('2d').putImageData(new ImageData(st.data, st.width, st.height), 0, 0);
  return { src: oc.toDataURL('image/png'), w: st.width, h: st.height };
}
async function freeImgAddToDesign(it) {
  const btn = $('#freeImgAdd');
  if (btn) { btn.disabled = true; btn.textContent = 'جارٍ تحميل الصورة… ⏳'; }
  try {
    let { src, w, h } = it.kind === 'icon' ? await freeImgRasterizeIcon(it) : await freeImgDownloadDataUrl(it);
    if (it.sticker) {
      if (btn) btn.textContent = 'دا أقصّ الستيكر الشفاف… ✂️';
      const st = await freeImgMakeSticker(src); src = st.src; w = st.w; h = st.h;
    }
    if (_freeImgFreshPending) { _freeImgFreshPending = false; startFreshProjectForTool(it.gif ? 'GIF متحرك 🎞️' : it.sticker ? 'ستيكر 🌸' : 'صورة مجانية 🔎', 1080, 1350); }
    const lic = freeImgLicenseAr(it.license);
    PRO.uploaded.push({ id: uid(), src, name: it.title.slice(0, 40), w, h });
    $('#freeImgModal')?.classList.add('hidden');
    openEditor();
    const addW = (it.sticker || it.gif) ? Math.round(state.canvas.width * .45) : 900;
    const o = await addImageToCanvas(src, (it.sticker ? 'ستيكر: ' : '') + it.title.slice(0, 40), addW, addW);
    if (o) {
      if (it.sticker) { o.sticker = true; o.radius = 0; o.fit = 'contain'; o.shadow = { enabled: true, color: '#000000', x: 0, y: 8, blur: 16, opacity: .25 }; render(); }
      if (it.gif) { o.animated = true; o.fit = 'contain'; o.radius = 0; render(); } }
    toast(it.gif ? 'أُضيف الـGIF المتحرك لتصميمك 🎞️ يتحرك بالمحرر 🎞️' : it.sticker ? 'أُضيف الستيكر الشفاف بحواف بيضاء 🌸' : 'أُضيفت الصورة الحرة لتصميمك 🔎 ' + lic.label, 'check', 5000);
  } catch (e) {
    toast('تعذّر تحميل الصورة — تأكدي من الإنترنت وجرّبي صورة ثانية', 'x', 5000);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '➕ أضف للتصميم'; }
  }
}

/* Sticker tab: ONLY transparent colourful sticker art (emoji sets).
   No Wikimedia/Openverse raster photos here — those landed as rectangular
   pictures, which is exactly what the user rejected. */
const FREE_IMG_STICKER_PREFIXES = 'fluent-emoji-flat,noto,twemoji,openmoji,emojione,fxemoji,xero-emoji,noto-v1,emojione-v1';
const FREE_IMG_STICKER_SYNONYMS = {
  'ramadan lantern': ['crescent moon', 'mosque', 'lantern', 'star'],
  'ramadan': ['crescent moon', 'mosque', 'lantern', 'star'],
  'eid': ['crescent moon', 'mosque', 'star', 'party popper'],
  'coffee': ['hot beverage', 'cup with straw', 'teacup'],
  'roses': ['rose', 'flower', 'bouquet'],
  'rose': ['rose', 'flower', 'bouquet'],
  'flowers': ['flower', 'rose', 'tulip', 'sunflower'],
  'school kids': ['school', 'backpack', 'pencil', 'books'],
  'golden frame': ['frame', 'star', 'sparkles'],
  'quran': ['book', 'mosque', 'crescent moon'],
  'hearts': ['heart', 'sparkling heart'],
  'stars': ['star', 'sparkles'],
  'pencils': ['pencil', 'crayon'],
  'books': ['book', 'books'],
  'animals': ['cat', 'dog', 'rabbit', 'butterfly'],
  'birds': ['bird', 'dove', 'owl'],
  'food': ['cake', 'strawberry', 'apple'],
  'nature': ['flower', 'tree', 'butterfly', 'sun'],
  'background': ['sparkles', 'star', 'rainbow'],
  'golden': ['star', 'sparkles', 'crown'],
  'pink': ['heart', 'flower', 'ribbon'],
  'graduation': ['graduation cap', 'books', 'star'],
  'wedding': ['ring', 'heart', 'bouquet'],
  'teacher': ['woman teacher', 'books', 'pencil'],
};
function freeImgStickerTerms(q) {
  const terms = [];
  const add = t => { t = String(t || '').trim().toLowerCase(); if (t && !terms.includes(t)) terms.push(t); };
  add(q);
  (FREE_IMG_STICKER_SYNONYMS[q.toLowerCase()] || []).forEach(add);
  const words = q.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  words.forEach(w => { add(w); if (w.endsWith('s')) add(w.slice(0, -1)); else add(w + 's'); });
  words.forEach(w => (FREE_IMG_STICKER_SYNONYMS[w] || []).forEach(add));
  return terms;
}
async function freeImgSearchStickers() {
  const rawQ = _freeImg.q.trim();
  const q = freeImgTranslateQuery(rawQ) || rawQ;
  _freeImg.loading = true;
  const status = $('#freeImgStatus'), moreBtn = $('#freeImgMore');
  if (status) status.textContent = 'جارٍ البحث عن ستيكرات شفافة… 🌸';
  if (moreBtn) moreBtn.classList.add('hidden');
  const seen = new Set();
  let items = [];
  // Broaden progressively until we have a decent sheet of stickers.
  for (const term of freeImgStickerTerms(q)) {
    if (items.length >= 24) break;
    try {
      const data = await freeImgFetchJson('https://api.iconify.design/search?query=' + encodeURIComponent(term) +
        '&limit=64&prefixes=' + FREE_IMG_STICKER_PREFIXES);
      const cols = data.collections || {};
      for (const full of (data.icons || [])) {
        if (seen.has(full)) continue;
        seen.add(full);
        const [prefix, name] = full.split(':');
        const col = cols[prefix] || {};
        items.push({ id: 'stk-' + full, kind: 'icon', sticker: true, title: name.replace(/-/g, ' '),
          thumb: 'https://api.iconify.design/' + prefix + '/' + name + '.svg?height=200',
          url: 'https://api.iconify.design/' + prefix + '/' + name + '.svg?height=1024',
          width: 1024, height: 1024,
          creator: (col.author && col.author.name) || col.name || prefix,
          license: (col.license && col.license.title) || 'رخصة مفتوحة',
          licenseUrl: (col.license && col.license.url) || '',
          source: 'https://icon-sets.iconify.design/' + prefix + '/' + name + '/',
          sourceName: (col.name || prefix) + ' — Iconify' });
      }
    } catch (e) { /* try next broader term */ }
  }
  _freeImg.page = 1; _freeImg.hasMore = false; _freeImg.source = 'ستيكرات شفافة';
  _freeImg.results = items.slice(0, 96); _freeImg.loading = false;
  freeImgRender();
  if (status) status.textContent = items.length
    ? 'لقينا ' + _freeImg.results.length + ' ستيكر شفاف — ينضاف مقصوص بحواف بيضاء، مو صورة مستطيلة 🌸'
    : 'ما لقينا ستيكرات بهذا البحث 😔 جرّبي: فراشة، ورد، قلب، نجمة، قطة';
}
async function freeImgSearchIcons() {
  const q = freeImgTranslateQuery(_freeImg.q.trim()) || _freeImg.q.trim();
  if (!q || _freeImg.loading) return;
  _freeImg.loading = true;
  const status = $('#freeImgStatus'), moreBtn = $('#freeImgMore');
  if (status) status.textContent = 'جارٍ البحث عن أيقونات ورموز حرة… 🔎';
  if (moreBtn) moreBtn.classList.add('hidden');
  let items = [];
  try {
    const data = await freeImgFetchJson('https://api.iconify.design/search?query=' + encodeURIComponent(q) + '&limit=96');
    const cols = data.collections || {};
    items = (data.icons || []).map(full => {
      const [prefix, name] = full.split(':');
      const col = cols[prefix] || {};
      const lic = (col.license && col.license.title) || 'رخصة مفتوحة';
      return {
        id: 'ic-' + full, kind: 'icon', title: name.replace(/-/g, ' '),
        thumb: 'https://api.iconify.design/' + prefix + '/' + name + '.svg?height=160',
        url: 'https://api.iconify.design/' + prefix + '/' + name + '.svg?height=1024',
        width: 1024, height: 1024,
        creator: (col.author && col.author.name) || col.name || prefix,
        license: lic, licenseUrl: (col.license && col.license.url) || '',
        source: 'https://icon-sets.iconify.design/' + prefix + '/' + name + '/',
        sourceName: (col.name || prefix) + ' — Iconify',
      };
    });
  } catch (e) { items = []; }
  _freeImg.page = 1; _freeImg.hasMore = false; _freeImg.source = 'Iconify';
  _freeImg.results = items; _freeImg.loading = false;
  freeImgRender();
  if (status) status.textContent = items.length
    ? 'لقينا ' + items.length + ' أيقونة ورمز برخص مفتوحة — اضغطي أي وحدة لمعاينتها ورخصتها'
    : 'ما لقينا أيقونات بهذا البحث 😔 جرّبي كلمة إنجليزية (مثال: butterfly, star, book)';
}
async function freeImgRasterizeIcon(it) {
  const res = await fetch(it.url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const svg = await res.text();
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = await ensureImage(url);
    if (!img || !img.naturalWidth) throw new Error('load');
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
    const ctx = c.getContext('2d');
    const sc = Math.min(1024 / img.naturalWidth, 1024 / img.naturalHeight);
    const w = img.naturalWidth * sc, h = img.naturalHeight * sc;
    ctx.drawImage(img, (1024 - w) / 2, (1024 - h) / 2, w, h);
    return { src: c.toDataURL('image/png'), w: 1024, h: 1024 };
  } finally { setTimeout(() => URL.revokeObjectURL(url), 4000); }
}
function openFreeImages() {
  let m = $('#freeImgModal');
  if (!m) {
    m = document.createElement('div');
    m.id = 'freeImgModal'; m.className = 'modal hidden';
    m.innerHTML = `<div class="modal-card freeimg-card">
      <div class="modal-head"><h3>🔎 صور مجانية بدون حقوق</h3><button class="btn-icon" data-freeimg-close aria-label="إغلاق">✕</button></div>
      <p class="note">ابحثي بالعربي أو الإنجليزي (الإنجليزي نتائجه أكثر) وتلقين صور برخص حرة CC — كل صورة مبينة رخصتها ومبدعها، وتقدرين تستخدمينها بتصاميمك.</p>
      <div class="freeimg-tabs" role="tablist">
        <button class="freeimg-tab active" data-freeimg-tab="photos">🖼️ صور</button>
        <button class="freeimg-tab" data-freeimg-tab="stickers">🌸 ستيكرات</button>
        <button class="freeimg-tab" data-freeimg-tab="icons">⭐ أيقونات ورموز</button>
        <button class="freeimg-tab" data-freeimg-tab="gifs">🎞️ GIF متحرك</button>
      </div>
      <div class="freeimg-searchrow">
        <input type="search" id="freeImgQuery" placeholder="مثال: فراشة، ورد، butterfly, school kids…" autocomplete="off">
        <button class="btn btn-primary" id="freeImgGo">ابحث 🔎</button>
      </div>
      <div class="freeimg-filters">
        <label>النوع <select id="freeImgType"><option value="all">الكل</option><option value="photo">📷 صور</option><option value="illustration">🎨 رسوم</option></select></label>
        <label>الاتجاه <select id="freeImgOrient"><option value="all">الكل</option><option value="wide">أفقي</option><option value="tall">عمودي</option><option value="square">مربع</option></select></label>
      </div>
      <div class="freeimg-chips">${['butterfly', 'roses', 'ramadan lantern', 'school kids', 'golden frame', 'coffee'].map(c => `<button class="cat-chip" data-freeimg-chip="${c}">${c}</button>`).join('')}</div>
      <p class="note" id="freeImgStatus">اكتبي شنو تريدين واضغطي ابحث</p>
      <div id="freeImgPreview" class="freeimg-preview hidden"></div>
      <div id="freeImgGrid" class="freeimg-grid"></div>
      <button class="btn hidden" id="freeImgMore" style="width:100%;margin-top:12px;min-height:48px">المزيد من الصور ⬇</button>
    </div>`;
    document.body.appendChild(m);
    const go = () => { _freeImg.q = $('#freeImgQuery').value; _freeImg.sel = null; $('#freeImgPreview').classList.add('hidden'); freeImgSearch(1); };
    m.querySelector('#freeImgGo').addEventListener('click', go);
    m.querySelector('#freeImgQuery').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    m.querySelectorAll('[data-freeimg-chip]').forEach(ch => ch.addEventListener('click', () => { $('#freeImgQuery').value = ch.dataset.freeimgChip; go(); }));
    m.querySelectorAll('[data-freeimg-tab]').forEach(tb => tb.addEventListener('click', () => {
      _freeImg.tab = tb.dataset.freeimgTab;
      m.querySelectorAll('[data-freeimg-tab]').forEach(x => x.classList.toggle('active', x === tb));
      const typeSel = $('#freeImgType');
      if (typeSel) typeSel.disabled = _freeImg.tab !== 'photos';
      const orientSel = $('#freeImgOrient'); if (orientSel) orientSel.disabled = _freeImg.tab === 'gifs';
      const st = $('#freeImgStatus');
      if (st && !_freeImg.q) st.textContent = _freeImg.tab === 'gifs' ? 'صور GIF متحركة حرة — اكتبي شنو تريدين واضغطي ابحث 🎞️' : _freeImg.tab === 'icons' ? 'ابحثي بالإنجليزي عن أيقونة أو رمز (مثال: butterfly, star)' : _freeImg.tab === 'stickers' ? 'ستيكرات ورسوم حرة — اكتبي شنو تريدين واضغطي ابحث' : 'اكتبي شنو تريدين واضغطي ابحث';
      if (_freeImg.q) { $('#freeImgPreview').classList.add('hidden'); freeImgSearch(1); }
    }));
    m.querySelector('#freeImgType').addEventListener('change', () => { if (_freeImg.q) freeImgSearch(1); });
    m.querySelector('#freeImgOrient').addEventListener('change', () => { if (_freeImg.q) freeImgSearch(1); });
    m.querySelector('#freeImgMore').addEventListener('click', () => freeImgSearch(_freeImg.page + 1));
    m.querySelector('[data-freeimg-close]').addEventListener('click', () => m.classList.add('hidden'));
    m.addEventListener('click', e => {
      if (e.target === m) { m.classList.add('hidden'); return; }
      const cell = e.target.closest('[data-freeimg]');
      if (cell) freeImgPreview(+cell.dataset.freeimg);
    });
  }
  m.classList.remove('hidden');
  setTimeout(() => { const inp = $('#freeImgQuery'); if (inp && !_freeImg.q) inp.focus(); }, 60);
}
window.__freeImg = { search: freeImgSearch, state: _freeImg, licenseAr: freeImgLicenseAr, licenseOk: freeImgLicenseOk, translate: freeImgTranslateQuery, normOpenverse: freeImgNormOpenverse, normWiki: freeImgNormWiki, wikiSearch: freeImgWikiSearch, searchStickers: freeImgSearchStickers, stickerTerms: freeImgStickerTerms, stickerify: stickerifyPixels };


/* ---------- إزالة الخلفية الاحترافية: فيض من الحواف + تنعيم + إزالة هالة ---------- */
/* Pure pixel algorithm (testable): multi-seed border flood-fill region
   growing. A pixel joins the background only if it is colour-close to its
   already-background neighbour (handles gradient backgrounds) AND close to
   a frequent border colour (protects interior areas that merely share the
   background colour but are not connected to the border). Then: small
   background-coloured islands (white/grey patches) are cleared, the mask
   erodes 1px into bg-like fringe, alpha is feathered, and edge colours are
   unmixed from the background colour (despill) to kill the white halo. */
function bgRemovePixels(px, w, h, strength, feather) {
  const n = w * h;
  const s01 = Math.max(0, Math.min(100, strength == null ? 55 : strength)) / 100;
  const globalThr = 20 + s01 * 75;          // distance to border palette
  const localThr = 10 + s01 * 34;           // distance to bg neighbour (gradient step)
  const dist2 = (i, r, g, b) => {
    const dr = px[i] - r, dg = px[i + 1] - g, db = px[i + 2] - b;
    return dr * dr * .30 + dg * dg * .59 + db * db * .11;
  };
  // --- border colour palette: quantised clusters along all four edges ---
  const clusters = new Map();
  const borderIdx = [];
  const addBorder = idx => {
    borderIdx.push(idx);
    const i = idx * 4;
    const key = ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4);
    let c = clusters.get(key);
    if (!c) { c = { r: 0, g: 0, b: 0, count: 0 }; clusters.set(key, c); }
    c.r += px[i]; c.g += px[i + 1]; c.b += px[i + 2]; c.count++;
  };
  for (let x = 0; x < w; x++) { addBorder(x); addBorder((h - 1) * w + x); }
  for (let y = 1; y < h - 1; y++) { addBorder(y * w); addBorder(y * w + w - 1); }
  const palette = [...clusters.values()]
    .filter(c => c.count >= Math.max(2, borderIdx.length * .004))
    .sort((a, b) => b.count - a.count).slice(0, 40)
    .map(c => ({ r: c.r / c.count, g: c.g / c.count, b: c.b / c.count, count: c.count }));
  if (!palette.length) palette.push({ r: px[0], g: px[1], b: px[2], count: 1 });
  const nearestPal = i => {
    let best = 1e18, bp = palette[0];
    for (const p of palette) { const d = dist2(i, p.r, p.g, p.b); if (d < best) { best = d; bp = p; } }
    return { d: Math.sqrt(best), p: bp };
  };
  // --- multi-seed flood fill from frequent-colour border pixels ---
  const bg = new Uint8Array(n);
  const queue = new Int32Array(n);
  let qh = 0, qt = 0;
  const seedMin = Math.max(3, borderIdx.length * .01);
  for (const idx of borderIdx) {
    if (bg[idx]) continue;
    const { d, p } = nearestPal(idx * 4);
    if (d <= globalThr && p.count >= seedMin) { bg[idx] = 1; queue[qt++] = idx; }
  }
  // If subject covers most of the border, fall back to corner seeds.
  if (qt < 4) for (const idx of [0, w - 1, (h - 1) * w, n - 1]) if (!bg[idx]) { bg[idx] = 1; queue[qt++] = idx; }
  const g2 = globalThr * globalThr, l2 = localThr * localThr;
  while (qh < qt) {
    const idx = queue[qh++], x = idx % w, y = (idx / w) | 0, i = idx * 4;
    const tryPx = j => {
      if (bg[j]) return;
      const k = j * 4;
      if (px[k + 3] < 12) { bg[j] = 1; queue[qt++] = j; return; }
      // close to the background neighbour it grows from (gradient-safe)
      if (dist2(k, px[i], px[i + 1], px[i + 2]) > l2) return;
      // and still recognisably a border/background colour
      let ok = false;
      for (const p of palette) if (dist2(k, p.r, p.g, p.b) <= g2) { ok = true; break; }
      if (ok) { bg[j] = 1; queue[qt++] = j; }
    };
    if (x > 0) tryPx(idx - 1);
    if (x < w - 1) tryPx(idx + 1);
    if (y > 0) tryPx(idx - w);
    if (y < h - 1) tryPx(idx + w);
  }
  // --- clear small bg-coloured islands (leftover white/grey patches) ---
  const seen = new Uint8Array(n);
  const comp = new Int32Array(n);
  for (let start = 0; start < n; start++) {
    if (bg[start] || seen[start]) continue;
    let ch = 0, ct = 0; comp[ct++] = start; seen[start] = 1;
    let palClose = 0;
    while (ch < ct) {
      const idx = comp[ch++], x = idx % w, y = (idx / w) | 0;
      if (nearestPal(idx * 4).d <= globalThr * 1.25) palClose++;
      const nb = [x > 0 ? idx - 1 : -1, x < w - 1 ? idx + 1 : -1, y > 0 ? idx - w : -1, y < h - 1 ? idx + w : -1];
      for (const j of nb) if (j >= 0 && !bg[j] && !seen[j]) { seen[j] = 1; comp[ct++] = j; }
    }
    if (ct <= n * .004 && palClose / ct > .7) for (let t = 0; t < ct; t++) bg[comp[t]] = 1;
  }
  // --- erode 1px into bg-like fringe (halo removal) ---
  const fringe = [];
  for (let idx = 0; idx < n; idx++) {
    if (bg[idx]) continue;
    const x = idx % w, y = (idx / w) | 0;
    const nearBg = (x > 0 && bg[idx - 1]) || (x < w - 1 && bg[idx + 1]) || (y > 0 && bg[idx - w]) || (y < h - 1 && bg[idx + w]);
    if (nearBg && nearestPal(idx * 4).d <= globalThr * .95) fringe.push(idx);
  }
  for (const idx of fringe) bg[idx] = 1;
  // --- alpha mask + feather (separable box blur, radius = feather px) ---
  let alpha = new Float32Array(n);
  for (let idx = 0; idx < n; idx++) alpha[idx] = bg[idx] ? 0 : px[idx * 4 + 3];
  const rad = Math.max(0, Math.min(3, Math.round(feather == null ? 1 : feather)));
  for (let pass = 0; pass < rad; pass++) {
    const tmp = new Float32Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const a = alpha[y * w + Math.max(0, x - 1)], b = alpha[idx], c = alpha[y * w + Math.min(w - 1, x + 1)];
      tmp[idx] = (a + b * 2 + c) / 4;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const a = tmp[Math.max(0, y - 1) * w + x], b = tmp[idx], c = tmp[Math.min(h - 1, y + 1) * w + x];
      alpha[idx] = (a + b * 2 + c) / 4;
    }
  }
  // --- write back with despill unmixing on semi-transparent edges ---
  let removed = 0;
  for (let idx = 0; idx < n; idx++) {
    const i = idx * 4, a = Math.max(0, Math.min(255, alpha[idx]));
    if (bg[idx]) removed++;
    if (a > 4 && a < 250) {
      const { p } = nearestPal(i), af = a / 255;
      px[i]     = Math.max(0, Math.min(255, (px[i]     - (1 - af) * p.r) / af));
      px[i + 1] = Math.max(0, Math.min(255, (px[i + 1] - (1 - af) * p.g) / af));
      px[i + 2] = Math.max(0, Math.min(255, (px[i + 2] - (1 - af) * p.b) / af));
    }
    px[i + 3] = a;
  }
  return { removed, total: n, palette: palette.length };
}
window.__bgRemove = { pixels: bgRemovePixels };


/* ---------- إزالة خلفية ذكية: MediaPipe selfie segmentation ---------- */
/* Real AI person segmentation on-device. Model + runtime load on demand
   from CDN first time (Arabic progress), model bytes cached in
   localStorage, bundle/wasm best-effort Cache API. Only the alpha channel
   changes — original pixels are never recoloured. Falls back to the
   colour flood-fill method if the model cannot load (offline etc.). */
const AI_SEG_BUNDLE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
const AI_SEG_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const AI_SEG_MODEL = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';
const AI_SEG_CACHE_KEY = 'inam-ai-selfie-model-v1';
let _aiSegPromise = null;

function aiMaskToAlpha(px, w, h, mask, mw, mh, strength, feather) {
  // mask = per-pixel PERSON confidence 0..1 (selfie_segmenter single mask).
  // Bilinear-sample to image size, smoothstep the edge, feather, write
  // ONLY alpha. strength 0..100 shifts the cut tighter/looser.
  const shift = ((strength == null ? 55 : strength) - 55) / 100 * 0.3;
  const lo = Math.max(0.02, 0.25 + shift), hi = Math.min(0.98, 0.65 + shift);
  let alpha = new Float32Array(w * h);
  let cover = 0;
  for (let y = 0; y < h; y++) {
    const fy = mh > 1 ? y / (h - 1 || 1) * (mh - 1) : 0;
    const y0 = Math.floor(fy), y1 = Math.min(mh - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = mw > 1 ? x / (w - 1 || 1) * (mw - 1) : 0;
      const x0 = Math.floor(fx), x1 = Math.min(mw - 1, x0 + 1), tx = fx - x0;
      const v = (mask[y0 * mw + x0] * (1 - tx) + mask[y0 * mw + x1] * tx) * (1 - ty)
              + (mask[y1 * mw + x0] * (1 - tx) + mask[y1 * mw + x1] * tx) * ty;
      let t = (v - lo) / (hi - lo); t = Math.max(0, Math.min(1, t));
      const a = t * t * (3 - 2 * t);
      alpha[y * w + x] = a * 255;
      if (a > 0.5) cover++;
    }
  }
  const rad = Math.max(0, Math.min(3, Math.round(feather == null ? 1 : feather)));
  for (let pass = 0; pass < rad; pass++) {
    const tmp = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      tmp[i] = (alpha[y * w + Math.max(0, x - 1)] + alpha[i] * 2 + alpha[y * w + Math.min(w - 1, x + 1)]) / 4;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      alpha[i] = (tmp[Math.max(0, y - 1) * w + x] + tmp[i] * 2 + tmp[Math.min(h - 1, y + 1) * w + x]) / 4;
    }
  }
  for (let i = 0; i < w * h; i++) px[i * 4 + 3] = Math.min(px[i * 4 + 3], alpha[i]);
  return { cover: cover / (w * h) };
}

async function aiSegModelBytes(onProgress) {
  try {
    const saved = localStorage.getItem(AI_SEG_CACHE_KEY);
    if (saved) {
      const bin = atob(saved), bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      if (bytes.length > 50000) return bytes;
    }
  } catch (e) { /* cache miss */ }
  if (onProgress) onProgress('دا أنزّل نموذج الذكاء أول مرة… 🤖');
  const res = await fetch(AI_SEG_MODEL);
  if (!res.ok) throw new Error('model ' + res.status);
  const bytes = new Uint8Array(await res.arrayBuffer());
  try {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    localStorage.setItem(AI_SEG_CACHE_KEY, btoa(bin));
  } catch (e) { /* quota — runs uncached */ }
  return bytes;
}

function loadAiSegmenter(onProgress) {
  if (_aiSegPromise) return _aiSegPromise;
  _aiSegPromise = (async () => {
    if (onProgress) onProgress('دا أنزّل نموذج الذكاء أول مرة… 🤖');
    try { // best-effort offline cache of runtime (may fail on file://)
      const c = await caches.open('inam-ai-v1');
      c.add(AI_SEG_BUNDLE).catch(() => {}); c.add(AI_SEG_MODEL).catch(() => {});
    } catch (e) {}
    const vision = await import(/* @vite-ignore */ AI_SEG_BUNDLE);
    const fileset = await vision.FilesetResolver.forVisionTasks(AI_SEG_WASM);
    const bytes = await aiSegModelBytes(onProgress);
    let lastErr = null;
    for (const delegate of ['GPU', 'CPU']) {
      try {
        return await vision.ImageSegmenter.createFromOptions(fileset, {
          baseOptions: { modelAssetBuffer: bytes.slice(), delegate },
          runningMode: 'IMAGE',
          outputConfidenceMasks: true,
          outputCategoryMask: false,
        });
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error('segmenter init failed');
  })();
  _aiSegPromise.catch(() => { _aiSegPromise = null; }); // allow retry
  return _aiSegPromise;
}

async function aiSegmentCanvas(canvas, onProgress) {
  const seg = await Promise.race([
    loadAiSegmenter(onProgress),
    new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 60000)),
  ]);
  if (onProgress) onProgress('الذكاء دا يتعرّف على الشخص… 🤖');
  const result = seg.segment(canvas);
  try {
    const m = result && result.confidenceMasks && result.confidenceMasks[0];
    if (!m) throw new Error('no mask');
    return { mask: Float32Array.from(m.getAsFloat32Array()), width: m.width, height: m.height };
  } finally {
    try { if (result && result.close) result.close(); } catch (e) {}
  }
}
window.__aiSeg = { maskToAlpha: aiMaskToAlpha, load: loadAiSegmenter, segment: aiSegmentCanvas,
                   urls: { bundle: AI_SEG_BUNDLE, wasm: AI_SEG_WASM, model: AI_SEG_MODEL } };

let _bgRm = { obj: null, canvas: null, strength: 55, feather: 1, resultUrl: '', mode: 'ai', aiMask: null, aiW: 0, aiH: 0, aiState: 'idle', resultCanvas: null, resultData: null, origAlpha: null, manualAlpha: null, manualTouched: null, refine: { on: false, brush: 'erase', size: 70, zoom: 1, panX: 0, panY: 0, undo: [] } };
function bgRmStatus(msg) { const el = $('#bgRmStatus'); if (el) el.textContent = msg || ''; }
function bgRmProcess() {
  const src = _bgRm.canvas; if (!src) return;
  if (_bgRm.mode === 'ai' && !_bgRm.aiMask) { bgRmRunAi(); return; }
  const out = document.createElement('canvas');
  out.width = src.width; out.height = src.height;
  const ctx = out.getContext('2d');
  ctx.drawImage(src, 0, 0);
  const data = ctx.getImageData(0, 0, out.width, out.height);
  if (_bgRm.mode === 'ai' && _bgRm.aiMask) {
    const r = aiMaskToAlpha(data.data, out.width, out.height, _bgRm.aiMask, _bgRm.aiW, _bgRm.aiH, _bgRm.strength, _bgRm.feather);
    bgRmStatus(r.cover < 0.005 ? 'ما لگيت شخص واضح بالصورة — جرّبي «طريقة الألوان» 🎨'
      : r.cover > 0.98 ? 'الشخص مغطي الصورة كلها تقريباً — جرّبي «طريقة الألوان» 🎨'
      : '✅ الذكاء شال الخلفية عن الشخص، والصورة الأصلية ما تغيّرت');
  } else {
    bgRemovePixels(data.data, out.width, out.height, _bgRm.strength, _bgRm.feather);
    if (_bgRm.mode === 'color') bgRmStatus('🎨 طريقة الألوان — تنفع للخلفيات الموحّدة البسيطة');
  }
  // capture original alpha once (for restore brush)
  if (!_bgRm.origAlpha || _bgRm.origAlpha.length !== out.width * out.height) {
    const od = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
    _bgRm.origAlpha = new Uint8ClampedArray(out.width * out.height);
    for (let i = 0; i < _bgRm.origAlpha.length; i++) _bgRm.origAlpha[i] = od[i * 4 + 3];
  }
  // re-apply manual refine edits over fresh AI/colour result
  if (_bgRm.manualTouched && _bgRm.manualAlpha && _bgRm.manualTouched.length === out.width * out.height) {
    for (let i = 0; i < _bgRm.manualTouched.length; i++)
      if (_bgRm.manualTouched[i]) data.data[i * 4 + 3] = _bgRm.manualAlpha[i];
  }
  ctx.putImageData(data, 0, 0);
  _bgRm.resultCanvas = out; _bgRm.resultData = data;
  _bgRm.resultUrl = out.toDataURL('image/png');
  const after = $('#bgRmAfter'); if (after) after.src = _bgRm.resultUrl;
  if (_bgRm.refine && _bgRm.refine.on) bgRefineDraw();
}
async function bgRmRunAi() {
  if (_bgRm.aiState === 'loading') return;
  _bgRm.aiState = 'loading';
  const forCanvas = _bgRm.canvas;
  try {
    const r = await aiSegmentCanvas(forCanvas, bgRmStatus);
    if (_bgRm.canvas !== forCanvas) return; // user opened another image
    _bgRm.aiMask = r.mask; _bgRm.aiW = r.width; _bgRm.aiH = r.height;
    _bgRm.aiState = 'ready';
    if (_bgRm.mode === 'ai') bgRmProcess();
  } catch (e) {
    _bgRm.aiState = 'failed';
    if (_bgRm.canvas !== forCanvas) return;
    _bgRm.mode = 'color'; bgRmSyncMode();
    bgRmStatus('⚠️ ما گدرت أنزّل نموذج الذكاء (يحتاج نت أول مرة) — استخدمت طريقة الألوان بداله');
    bgRmProcess();
  }
}
function bgRmSyncMode() {
  document.querySelectorAll('[data-bgrm-mode]').forEach(b => {
    const on = b.dataset.bgrmMode === _bgRm.mode;
    b.classList.toggle('btn-primary', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const lbl = $('#bgRmStrengthLabel');
  if (lbl) lbl.firstChild.textContent = _bgRm.mode === 'ai' ? 'قوة الحواف ' : 'قوة الإزالة ';
}

/* ---------- تعديل يدوي بعد إزالة الخلفية: فرشاة مسح/استرجاع ---------- */
/* Manual refine: paint alpha by hand over AI/colour result.
   erase = alpha -> 0 (remove leftover wall patch), restore = alpha ->
   original alpha (bring back hand/hair eaten by removal). Soft edge. */
function refinePaintAlpha(px, w, h, origAlpha, cx, cy, radius, mode, manualAlpha, manualTouched) {
  const r = Math.max(1, radius);
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(w - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(h - 1, Math.ceil(cy + r));
  let changed = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d > r) continue;
    let f = d <= r * 0.7 ? 1 : 1 - (d - r * 0.7) / (r * 0.3);
    f = f * f * (3 - 2 * f); // smoothstep soft edge
    if (f <= 0) continue;
    const i = y * w + x, a = px[i * 4 + 3];
    const na = mode === 'restore'
      ? a + (((origAlpha && origAlpha[i] != null) ? origAlpha[i] : 255) - a) * f
      : a * (1 - f);
    px[i * 4 + 3] = na;
    if (manualAlpha && manualTouched) { manualAlpha[i] = na; manualTouched[i] = 1; }
    if (Math.abs(na - a) > 0.5) changed++;
  }
  return changed;
}
window.__bgRefine = { paint: refinePaintAlpha };

function bgRefineEnsureManual() {
  const rc = _bgRm.resultCanvas; if (!rc) return false;
  const n = rc.width * rc.height;
  if (!_bgRm.manualAlpha || _bgRm.manualAlpha.length !== n) {
    _bgRm.manualAlpha = new Uint8ClampedArray(n);
    _bgRm.manualTouched = new Uint8Array(n);
  }
  return true;
}
function bgRefineSnapshot() {
  if (!_bgRm.resultData) return;
  const px = _bgRm.resultData.data, n = px.length / 4;
  const alpha = new Uint8ClampedArray(n);
  for (let i = 0; i < n; i++) alpha[i] = px[i * 4 + 3];
  _bgRm.refine.undo.push({ alpha,
    manualAlpha: _bgRm.manualAlpha ? _bgRm.manualAlpha.slice() : null,
    manualTouched: _bgRm.manualTouched ? _bgRm.manualTouched.slice() : null });
  if (_bgRm.refine.undo.length > 15) _bgRm.refine.undo.shift();
  bgRefineSyncUndo();
}
function bgRefineUndo() {
  const snap = _bgRm.refine.undo.pop();
  if (!snap || !_bgRm.resultData || !_bgRm.resultCanvas) return;
  const px = _bgRm.resultData.data;
  for (let i = 0; i < snap.alpha.length; i++) px[i * 4 + 3] = snap.alpha[i];
  _bgRm.manualAlpha = snap.manualAlpha; _bgRm.manualTouched = snap.manualTouched;
  _bgRm.resultCanvas.getContext('2d').putImageData(_bgRm.resultData, 0, 0);
  bgRefineCommit(); bgRefineSyncUndo();
}
function bgRefineSyncUndo() {
  const b = $('#bgRefineUndo'); if (b) b.disabled = !_bgRm.refine.undo.length;
}
function bgRefineCommit() {
  if (!_bgRm.resultCanvas) return;
  _bgRm.resultUrl = _bgRm.resultCanvas.toDataURL('image/png');
  const after = $('#bgRmAfter'); if (after) after.src = _bgRm.resultUrl;
  bgRefineDraw();
}
function bgRefineTransform(cv) {
  const rc = _bgRm.resultCanvas;
  const fit = Math.min(cv.width / rc.width, cv.height / rc.height);
  const scale = fit * _bgRm.refine.zoom;
  return { scale,
    ox: (cv.width - rc.width * scale) / 2 + _bgRm.refine.panX,
    oy: (cv.height - rc.height * scale) / 2 + _bgRm.refine.panY };
}
let _bgRefineCursor = null;
function bgRefineDraw() {
  const cv = $('#bgRefineCanvas'); if (!cv || !_bgRm.resultCanvas) return;
  const rect = cv.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.max(50, Math.round(rect.width * dpr)), H = Math.round(360 * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const ctx = cv.getContext('2d');
  // checkerboard = transparency
  const cell = 14 * dpr;
  for (let y = 0; y < H / cell; y++) for (let x = 0; x < W / cell; x++) {
    ctx.fillStyle = (x + y) % 2 ? '#cfcfcf' : '#ffffff';
    ctx.fillRect(x * cell, y * cell, cell, cell);
  }
  const t = bgRefineTransform(cv), rc = _bgRm.resultCanvas;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(rc, t.ox, t.oy, rc.width * t.scale, rc.height * t.scale);
  if (_bgRefineCursor) {
    ctx.beginPath();
    ctx.arc(_bgRefineCursor.x, _bgRefineCursor.y, _bgRm.refine.size / 2 * t.scale, 0, Math.PI * 2);
    ctx.strokeStyle = _bgRm.refine.brush === 'erase' ? '#e91e63' : '#2e9e5b';
    ctx.lineWidth = 2 * dpr; ctx.stroke();
  }
  const zl = $('#bgRefineZoomVal');
  if (zl) zl.textContent = Math.round(_bgRm.refine.zoom * 100) + '%';
}
function bgRefineSetBrush(brush) {
  _bgRm.refine.brush = brush;
  document.querySelectorAll('[data-bgrm-brush]').forEach(b => {
    const on = b.dataset.bgrmBrush === brush;
    b.classList.toggle('btn-primary', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  bgRefineDraw();
}
function bgRefineToggle(on) {
  _bgRm.refine.on = on == null ? !_bgRm.refine.on : !!on;
  const panel = $('#bgRefinePanel'), btn = $('#bgRefineToggle');
  if (panel) panel.classList.toggle('hidden', !_bgRm.refine.on);
  if (btn) { btn.classList.toggle('btn-primary', _bgRm.refine.on);
    btn.textContent = _bgRm.refine.on ? '🖌️ إغلاق التعديل اليدوي' : '🖌️ تعديل يدوي — امسحي البقايا بإيدج'; }
  if (_bgRm.refine.on) { bgRefineEnsureManual(); requestAnimationFrame(() => { bgRefineDraw();
    const sc = $('#bgRmScroll'); if (sc && panel) sc.scrollTop = Math.max(0, panel.offsetTop - 8); }); }
}
function bgRefineWire(m) {
  const cv = m.querySelector('#bgRefineCanvas'); if (!cv || cv._wired) return;
  cv._wired = true;
  const pointers = new Map();
  let painting = false, last = null, pinch = null;
  const toCanvas = e => {
    const rect = cv.getBoundingClientRect(), dpr = cv.width / Math.max(1, rect.width);
    return { x: (e.clientX - rect.left) * dpr, y: (e.clientY - rect.top) * dpr };
  };
  const toImage = pt => {
    const t = bgRefineTransform(cv);
    return { x: (pt.x - t.ox) / t.scale, y: (pt.y - t.oy) / t.scale };
  };
  const paintTo = pt => {
    if (!_bgRm.resultData || !_bgRm.resultCanvas) return;
    bgRefineEnsureManual();
    const rc = _bgRm.resultCanvas, px = _bgRm.resultData.data;
    const r = _bgRm.refine.size / 2;
    const from = last || pt;
    const dist = Math.hypot(pt.x - from.x, pt.y - from.y);
    const steps = Math.max(1, Math.ceil(dist / Math.max(2, r / 3)));
    for (let i = 1; i <= steps; i++) {
      refinePaintAlpha(px, rc.width, rc.height, _bgRm.origAlpha,
        from.x + (pt.x - from.x) * i / steps, from.y + (pt.y - from.y) * i / steps,
        r, _bgRm.refine.brush, _bgRm.manualAlpha, _bgRm.manualTouched);
    }
    rc.getContext('2d').putImageData(_bgRm.resultData, 0, 0);
    last = pt; bgRefineDraw();
  };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    pointers.set(e.pointerId, toCanvas(e));
    if (pointers.size === 2) { // pinch zoom/pan, stop painting
      painting = false; last = null;
      const pts = [...pointers.values()];
      pinch = { d: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
        cx: (pts[0].x + pts[1].x) / 2, cy: (pts[0].y + pts[1].y) / 2,
        zoom: _bgRm.refine.zoom, panX: _bgRm.refine.panX, panY: _bgRm.refine.panY };
      return;
    }
    if (!_bgRm.resultCanvas) return;
    bgRefineSnapshot();
    painting = true; last = null;
    const pt = toCanvas(e); _bgRefineCursor = pt;
    paintTo(toImage(pt));
  });
  cv.addEventListener('pointermove', e => {
    const pt = toCanvas(e);
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, pt);
    _bgRefineCursor = pt;
    if (pinch && pointers.size === 2) {
      const pts = [...pointers.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const cx = (pts[0].x + pts[1].x) / 2, cy = (pts[0].y + pts[1].y) / 2;
      _bgRm.refine.zoom = Math.max(0.5, Math.min(6, pinch.zoom * (pinch.d ? d / pinch.d : 1)));
      _bgRm.refine.panX = pinch.panX + (cx - pinch.cx);
      _bgRm.refine.panY = pinch.panY + (cy - pinch.cy);
      bgRefineDraw(); return;
    }
    if (painting) paintTo(toImage(pt)); else bgRefineDraw();
  });
  const end = e => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (painting && pointers.size === 0) { painting = false; last = null; bgRefineCommit(); }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { _bgRefineCursor = null; if (!painting) bgRefineDraw(); });
  cv.addEventListener('wheel', e => {
    e.preventDefault();
    _bgRm.refine.zoom = Math.max(0.5, Math.min(6, _bgRm.refine.zoom * (e.deltaY < 0 ? 1.15 : 0.87)));
    bgRefineDraw();
  }, { passive: false });
}

async function removeBackground() {
  const sel = selObjects();
  if (sel.length !== 1 || sel[0].type !== 'image') { toast('حدد صورة واحدة لإزالة خلفيتها', 'x'); return; }
  const o = sel[0];
  const img = imgCache.get(o.src);
  if (!img || !img.naturalWidth) { toast('الصورة لم تنتهِ من التحميل', 'x'); return; }
  try {
    const sc = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
    const tc = document.createElement('canvas');
    tc.width = Math.max(1, Math.round(img.naturalWidth * sc));
    tc.height = Math.max(1, Math.round(img.naturalHeight * sc));
    tc.getContext('2d').drawImage(img, 0, 0, tc.width, tc.height);
    _bgRm = { obj: o, canvas: tc, strength: 55, feather: 1, resultUrl: '', mode: 'ai', aiMask: null, aiW: 0, aiH: 0, aiState: 'idle', resultCanvas: null, resultData: null, origAlpha: null, manualAlpha: null, manualTouched: null, refine: { on: false, brush: 'erase', size: 70, zoom: 1, panX: 0, panY: 0, undo: [] } };
    let m = $('#bgRmModal');
    if (m && !m.querySelector('#bgRefineToggle')) { m.remove(); m = null; }
    if (!m) {
      m = document.createElement('div');
      m.id = 'bgRmModal'; m.className = 'modal hidden';
      m.innerHTML = `<div class="modal-card" style="max-width:560px;width:94vw;max-height:94dvh;display:flex;flex-direction:column;overflow:hidden;padding:14px">
        <div id="bgRmScroll" style="overflow-y:auto;flex:1 1 auto;min-height:0;padding-inline-end:2px">
        <div class="modal-head"><h3>🤖 إزالة خلفية ذكية</h3><button class="btn-icon" data-bgrm-close aria-label="إغلاق">✕</button></div>
        <div style="display:flex;gap:8px;margin-bottom:8px">
          <button class="btn btn-primary" data-bgrm-mode="ai" style="flex:1;min-height:46px">🤖 إزالة ذكية</button>
          <button class="btn" data-bgrm-mode="color" style="flex:1;min-height:46px">🎨 طريقة الألوان</button>
        </div>
        <p class="note" id="bgRmStatus" style="min-height:20px"></p>
        <div class="bgrm-compare">
          <figure><img id="bgRmBefore" alt=""><figcaption>قبل</figcaption></figure>
          <figure><img id="bgRmAfter" class="bgrm-checker" alt=""><figcaption>بعد</figcaption></figure>
        </div>
        <label class="bgrm-slider" id="bgRmStrengthLabel">قوة الحواف <b id="bgRmStrengthVal">55</b>
          <input type="range" id="bgRmStrength" min="0" max="100" step="1" value="55"></label>
        <label class="bgrm-slider">تنعيم الحواف <b id="bgRmFeatherVal">1</b>
          <input type="range" id="bgRmFeather" min="0" max="3" step="0.5" value="1"></label>
        <div id="bgRefinePanel" class="hidden">
          <div style="display:flex;gap:8px;margin:6px 0">
            <button class="btn btn-primary" data-bgrm-brush="erase" style="flex:1;min-height:48px">🧽 امسح</button>
            <button class="btn" data-bgrm-brush="restore" style="flex:1;min-height:48px">🖌️ استرجع</button>
            <button class="btn" id="bgRefineUndo" style="flex:1;min-height:48px" disabled>↩️ تراجع</button>
          </div>
          <canvas id="bgRefineCanvas" class="bgrm-checker" style="width:100%;height:360px;border-radius:12px;touch-action:none;display:block"></canvas>
          <label class="bgrm-slider">حجم الفرشاة <b id="bgRefineSizeVal">70</b>
            <input type="range" id="bgRefineSize" min="10" max="220" step="2" value="70"></label>
          <div style="display:flex;gap:8px;align-items:center;margin:4px 0 8px">
            <button class="btn" id="bgRefineZoomOut" style="flex:1;min-height:44px">➖ تصغير</button>
            <b id="bgRefineZoomVal" style="min-width:52px;text-align:center">100%</b>
            <button class="btn" id="bgRefineZoomIn" style="flex:1;min-height:44px">➕ تكبير</button>
            <button class="btn" id="bgRefineZoomFit" style="flex:1;min-height:44px">⛶ ملاءمة</button>
          </div>
          <p class="note">🧽 امسح: مرّري إيدج على بقايا الحائط أو الخلفية حتى تختفي. 🖌️ استرجع: رجّعي أي شي انمسح بالغلط مثل الإيد أو الشعر. قرصة إصبعين للتكبير والتحريك.</p>
        </div>
        <p class="note">الإزالة الذكية تتعرّف على الشخص وتشيل الخلفية عنه بدون ما تغيّر الصورة. قوة الحواف: زيديها لقصّ أنظف، قلّليها إذا نقص شي من الشخص. طريقة الألوان للخلفيات الموحّدة بس.</p>
        </div>
        <div id="bgRmFooter" style="flex:0 0 auto;position:sticky;bottom:0;background:inherit;padding-top:10px;border-top:2px solid rgba(212,175,55,.55);z-index:5">
          <button class="btn" id="bgRefineToggle" style="display:block;width:100%;min-height:58px;font-size:18px;font-weight:800;margin:0 0 10px;color:#3b1163;background:linear-gradient(135deg,#ffd54d,#ff7ab6);border:2px solid #d4af37;border-radius:14px;box-shadow:0 6px 18px rgba(233,30,99,.35)">🖌️ تعديل يدوي — امسحي البقايا بإيدج</button>
          <div style="display:flex;gap:10px">
            <button class="btn" data-bgrm-close style="flex:1;min-height:52px">إلغاء</button>
            <button class="btn btn-primary" id="bgRmApply" style="flex:2;min-height:52px;font-size:16px">✅ تطبيق إزالة الخلفية</button>
          </div>
        </div>
      </div>`;
      document.body.appendChild(m);
      let deb = null;
      const reprocess = () => { clearTimeout(deb); deb = setTimeout(bgRmProcess, 120); };
      m.querySelector('#bgRmStrength').addEventListener('input', e => {
        _bgRm.strength = +e.target.value; $('#bgRmStrengthVal').textContent = e.target.value; reprocess();
      });
      m.querySelector('#bgRmFeather').addEventListener('input', e => {
        _bgRm.feather = +e.target.value; $('#bgRmFeatherVal').textContent = e.target.value; reprocess();
      });
      m.querySelectorAll('[data-bgrm-mode]').forEach(b => b.addEventListener('click', () => {
        _bgRm.mode = b.dataset.bgrmMode; bgRmSyncMode(); bgRmProcess();
      }));
      m.querySelector('#bgRefineToggle').addEventListener('click', () => bgRefineToggle());
      m.querySelectorAll('[data-bgrm-brush]').forEach(b => b.addEventListener('click', () => bgRefineSetBrush(b.dataset.bgrmBrush)));
      m.querySelector('#bgRefineSize').addEventListener('input', e => {
        _bgRm.refine.size = +e.target.value; $('#bgRefineSizeVal').textContent = e.target.value; bgRefineDraw();
      });
      m.querySelector('#bgRefineUndo').addEventListener('click', bgRefineUndo);
      m.querySelector('#bgRefineZoomIn').addEventListener('click', () => { _bgRm.refine.zoom = Math.min(6, _bgRm.refine.zoom * 1.3); bgRefineDraw(); });
      m.querySelector('#bgRefineZoomOut').addEventListener('click', () => { _bgRm.refine.zoom = Math.max(0.5, _bgRm.refine.zoom / 1.3); bgRefineDraw(); });
      m.querySelector('#bgRefineZoomFit').addEventListener('click', () => { _bgRm.refine.zoom = 1; _bgRm.refine.panX = 0; _bgRm.refine.panY = 0; bgRefineDraw(); });
      bgRefineWire(m);
      m.querySelectorAll('[data-bgrm-close]').forEach(b => b.addEventListener('click', () => m.classList.add('hidden')));
      m.addEventListener('click', e => { if (e.target === m) m.classList.add('hidden'); });
      m.querySelector('#bgRmApply').addEventListener('click', async () => {
        if (!_bgRm.obj || !_bgRm.resultUrl) return;
        const target = _bgRm.obj;
        imgCache.delete(target.src);
        target.src = _bgRm.resultUrl;
        await ensureImage(target.src);
        m.classList.add('hidden');
        render(); renderRight(); pushHistory();
        toast(_bgRm.mode === 'ai' ? 'تمت الإزالة الذكية 🤖' : 'تمت إزالة الخلفية 🪄', 'check');
      });
    }
    $('#bgRmBefore').src = o.src;
    $('#bgRmStrength').value = 55; $('#bgRmStrengthVal').textContent = '55';
    $('#bgRmFeather').value = 1; $('#bgRmFeatherVal').textContent = '1';
    bgRmSyncMode(); bgRmStatus('');
    bgRefineToggle(false); bgRefineSetBrush('erase');
    const _rs = $('#bgRefineSize'); if (_rs) { _rs.value = 70; $('#bgRefineSizeVal').textContent = '70'; }
    bgRefineSyncUndo();
    m.classList.remove('hidden');
    bgRmProcess();
  } catch (e) {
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
    { name: 'صورة ← رسم A4', w: 2480, h: 3508 },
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
  askName('اسم المشروع', currentProjectName(), name => {
    const projs = loadProjects(); ensureProjectIds(projs);
    let p = projs.find(x => x.id === _curProjId);
    if (!p) { p = { id: uid(), ts: Date.now() }; projs.unshift(p); _curProjId = p.id;
      try { localStorage.setItem(KEY_CUR_PROJ, _curProjId); } catch {} }
    p.name = name;
    saveProjectsList(projs);
    syncCurrentProject(snap(), true);
    if (leftTab === 'projects') renderLeft();
    if (typeof renderHomeApp === 'function' && homePage === 'designs') renderHomeApp();
    toast('تم حفظ المشروع: ' + name + ' 👑', 'check');
  });
}
function loadProject(idx) {
  try {
    const projs = loadProjects(); ensureProjectIds(projs);
    const p = projs[idx];
    if (!p) return;
    if (p.id) { openProjectById(p.id); return; }
    state.canvas = p.canvas;
    state.pages = normalizePages(p.pages, p.canvas);
    state.pageIdx = clamp(p.pageIdx || 0, 0, state.pages.length - 1);
    state.objects = state.pages[state.pageIdx].objects;
    state.selection = [];
    localStorage.setItem(KEY_STORE, JSON.stringify({ canvas: p.canvas, pages: pdfStripPages(p.pages), pageIdx: state.pageIdx }));
    zoomFit(); renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
    toast('تم فتح المصنف', 'check');
  } catch { toast('تعذّر فتح المصنف', 'x'); }
}
function deleteProject(idx) {
  const projs = loadProjects(); ensureProjectIds(projs);
  const p = projs[idx];
  if (p && p.id) deleteProjectById(p.id);
}

/* =====================================================================
   MOBILE BOTTOM SHEETS (Canva-style, phone-first)
   ===================================================================== */
const TAB_TITLES = { templates: 'قوالب', elements: 'عناصر', icons: 'أيقونات', generate: 'Inam ✨', uploads: 'رفع وPDF', text: 'نص', fonts: 'خطوط', pro: 'خدمات', projects: 'مصنفاتي', props: 'الخصائص', layers: 'الطبقات' };
let sheetKey = null; // 'left:templates' | 'right:props' | null
function isMobile() { return window.matchMedia('(max-width: 820px)').matches; }
function syncSheetUI() {
  $$('#left .side-tabs button').forEach(x => x.classList.toggle('active', x.dataset.tab === leftTab));
  $$('#right .side-tabs button').forEach(x => x.classList.toggle('active', x.dataset.rtab === rightTab));
  const lt = $('#leftSheetTitle'); if (lt) lt.textContent = TAB_TITLES[leftTab] || 'أدوات';
  const rt = $('#rightSheetTitle'); if (rt) rt.textContent = TAB_TITLES[rightTab] || 'الخصائص';
  $$('#mobileBar .mb-btn').forEach(b => {
    const on = (b.dataset.mtab && sheetKey === 'left:' + b.dataset.mtab) ||
               (b.dataset.mlayers && sheetKey === 'right:layers') ||
               (b.dataset.msheet && sheetKey && sheetKey.startsWith(b.dataset.msheet + ':'));
    b.classList.toggle('active', !!on);
  });
}
function openSheet(which, tab) {
  if (which === 'left' && tab) { leftTab = tab; renderLeft(); }
  if (which === 'right' && tab) { rightTab = tab; renderRight(); }
  $('#left').classList.toggle('open', which === 'left');
  $('#right').classList.toggle('open', which === 'right');
  $('#left').style.transform = ''; $('#right').style.transform = '';
  sheetKey = which + ':' + (which === 'left' ? leftTab : rightTab);
  $('#backdrop').classList.remove('hidden');
  syncSheetUI();
}
function openMobilePanel(which) { openSheet(which); }
function closeMobilePanels() {
  $('#left').classList.remove('open');
  $('#right').classList.remove('open');
  $('#left').style.transform = ''; $('#right').style.transform = '';
  $('#backdrop').classList.add('hidden');
  sheetKey = null;
  syncSheetUI();
}
document.addEventListener('click', e => {
  const mt = e.target.closest('[data-mtab]');
  if (mt) {
    /* Round 61: من الرئيسية = تصميم جديد (عدا مصنفاتي: إدارة المشاريع) */
    if (isHomeOpen61()) {
      if (mt.dataset.mtab === 'projects') { openEditor(); openSheet('left', 'projects'); return; }
      const names61 = { templates: 'قالب جديد 🎨', elements: 'تصميم جديد 🦋', text: 'نص جديد ✍️',
        uploads: 'رفع جديد 📷', icons: 'أيقونات ⭐', generate: 'صورة Inam ✨', fonts: 'خطوط 🔤', pro: 'خدمات 🧰' };
      freshFromHome61(names61[mt.dataset.mtab] || 'تصميم جديد 🦋');
      openSheet('left', mt.dataset.mtab);
      return;
    }
    const key = 'left:' + mt.dataset.mtab;
    if (sheetKey === key) closeMobilePanels(); else openSheet('left', mt.dataset.mtab);
    return;
  }
  const ml = e.target.closest('[data-mlayers]');
  if (ml) {
    if (isHomeOpen61()) { freshFromHome61('تصميم جديد 🦋'); openSheet('right', 'layers'); return; }
    if (sheetKey === 'right:layers') closeMobilePanels(); else openSheet('right', 'layers');
    return;
  }
  const ms = e.target.closest('[data-msheet]');
  if (ms) {
    if (isHomeOpen61()) { freshFromHome61('تصميم جديد 🦋'); openSheet(ms.dataset.msheet); return; }
    if (sheetKey && sheetKey.startsWith(ms.dataset.msheet + ':')) closeMobilePanels();
    else openSheet(ms.dataset.msheet);
    return;
  }
  const p = e.target.closest('[data-panel]');
  if (p) {
    const which = p.dataset.panel;
    if (sheetKey && sheetKey.startsWith(which + ':')) closeMobilePanels(); else openSheet(which);
    return;
  }
  if (e.target.closest('[data-sheet-close]')) { closeMobilePanels(); return; }
  if (e.target.id === 'backdrop') closeMobilePanels();
  const ov = $('#topOverflow');
  if (ov && ov.hasAttribute('open') && !ov.contains(e.target)) ov.removeAttribute('open');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && sheetKey) closeMobilePanels();
});
/* drag sheet handle down to close */
['left', 'right'].forEach(id => {
  const head = document.querySelector('#' + id + ' .sheet-head');
  if (!head) return;
  let startY = null;
  head.addEventListener('pointerdown', e => {
    if (e.target.closest('[data-sheet-close]')) return;
    startY = e.clientY;
    head.setPointerCapture(e.pointerId);
  });
  head.addEventListener('pointermove', e => {
    if (startY === null) return;
    const dy = Math.max(0, e.clientY - startY);
    $('#' + id).style.transform = `translateY(${dy}px)`;
  });
  const end = e => {
    if (startY === null) return;
    const dy = e.clientY - startY;
    startY = null;
    $('#' + id).style.transform = '';
    if (dy > 70) closeMobilePanels();
  };
  head.addEventListener('pointerup', end);
  head.addEventListener('pointercancel', end);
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
  { g: 'كراسات وكتب ومذكرات', name: 'صورة ← رسم A4', w: 2480, h: 3508, note: 'للطباعة' },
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
  if (el && ACTIONS[el.dataset.action]) {
    /* Round 61: أزرار شريط المحرر من الرئيسية تبدأ تصميماً جديداً */
    if (isHomeOpen61() && el.closest('#mobileBar')) {
      const act61 = el.dataset.action;
      if (act61 === 'free-images') { _freeImgFreshPending = true; openFreeImages(); return; }
      if (act61 === 'replace-editor') {
        freshFromHome61('صورة جديدة 📷');
        toast('اختاري صورة من الاستوديو لتصميمك الجديد 📷', 'image');
        pickPhotoForTool('upload', true); return;
      }
      const names61 = { 'bg-remove-editor': 'إزالة خلفية 🤖', 'coloring-editor': 'صورة ← رسم 🎨',
        'pdf-import': 'ملف PDF 📄', 'magic-resize': 'تصميم جديد 🦋', 'brush-toggle': 'رسم حر ✏️',
        'export-png': 'تصميم جديد 🦋', 'kb-sticker77': 'ستيكر من الهاتف 📱', 'opacity-pop': 'تصميم جديد 🦋' };
      if (names61[act61]) freshFromHome61(names61[act61]);
    }
    ACTIONS[el.dataset.action](); return;
  }
  const al = e.target.closest('[data-align]');
  if (al) { alignSel(al.dataset.align); return; }
  const di = e.target.closest('[data-distribute]');
  if (di) { distribute(di.dataset.distribute); return; }
  const sh = e.target.closest('[data-shape]');
  if (sh) { addShapeToCanvas(sh.dataset.shape); if (isMobile()) closeMobilePanels(); return; }
  const ic = e.target.closest('[data-icon]');
  if (ic) { addIconToCanvas(+ic.dataset.icon); if (isMobile()) closeMobilePanels(); return; }
  const tx = e.target.closest('[data-text]');
  if (tx) { if (isMobile()) closeMobilePanels(); addTextPreset(tx.dataset.text); return; }
  const fn = e.target.closest('[data-font]');
  if (fn) { applyFontChoice(fn.dataset.font); return; }
  const fv = e.target.closest('[data-fav]');
  if (fv) { toggleFavTemplate(fv.dataset.fav); return; }
  const tp = e.target.closest('[data-template]');
  if (tp) { const t = TEMPLATES.find(x => x.id === tp.dataset.template); if (t) { loadTemplate(t); if (isMobile()) closeMobilePanels(); } return; }
  const tc = e.target.closest('[data-tplcat]');
  if (tc) { tplCat = tc.dataset.tplcat; renderLeft(); return; }
  const ec = e.target.closest('[data-elemcat]'); if (ec) { elemCat = ec.dataset.elemcat; renderLeft(); return; }
  const bgp = e.target.closest('[data-bg-preset]');
  if (bgp) { applyBgPreset(+bgp.dataset.bgPreset); return; }
  const pp = e.target.closest('[data-palette-preset]');
  if (pp) { applyPalettePreset(+pp.dataset.palettePreset); return; }
  const fx = e.target.closest('[data-text-effect]');
  if (fx) { if (isMobile()) closeMobilePanels(); applyTextEffect(+fx.dataset.textEffect); return; }
  const lt = e.target.closest('[data-letter]');
  if (lt) { addLetterPreset(lt.dataset.letter); if (isMobile()) closeMobilePanels(); return; }
  const stk = e.target.closest('[data-sticker]');
  if (stk) { addSticker(+stk.dataset.sticker); if (isMobile()) closeMobilePanels(); return; }
  const pgAdd = e.target.closest('[data-page-act="add"]');
  if (pgAdd && !e.target.closest('[data-page-id]')) { addPage(); return; }
  const pg = e.target.closest('[data-page-id]');
  if (pg) {
    const act = e.target.closest('[data-page-act]');
    const id = pg.dataset.pageId;
    if (act) {
      const a = act.dataset.pageAct;
      if (a === 'add') addPage();
      else if (a === 'dup') dupPage(id);
      else if (a === 'move-prev') movePage46(id, -1);
      else if (a === 'move-next') movePage46(id, 1);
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
    if (s && s.full) addGalleryFullPage(s);
    else if (s) addImageToCanvas(s.src, s.name, s.w || 1000, s.h || 1000);
    return;
  }
  const ap = e.target.closest('[data-apiphoto]');
  if (ap) {
    const s = PRO.apiPhotos.find(x => x.id === ap.dataset.apiphoto);
    if (s) addImageToCanvas(s.url, s.name, 900, 675);
    return;
  }
  const gi = e.target.closest('[data-genimg]');
  if (gi && !gi.closest('#inamResults')) {
    const s = PRO.gen.find(x => x.id === gi.dataset.genimg);
    if (s && s.url) addImageToCanvas(s.url, 'صورة Inam', 900, 900);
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
    const ta = $('#genPrompt'); if (ta) PRO.genState.prompt = ta.value;
    generateGallery(PRO.genState.prompt);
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
  leftTab = b.dataset.tab;
  syncSheetUI();
  renderLeft();
}));
$$('#right .side-tabs button').forEach(b => b.addEventListener('click', () => {
  rightTab = b.dataset.rtab;
  syncSheetUI();
  renderRight();
}));
// pages strip double-click to rename
document.addEventListener('dblclick', e => {
  const chip = e.target.closest('[data-page-id]');
  if (chip && !e.target.closest('[data-page-act]')) renamePage(chip.dataset.pageId);
});
document.addEventListener('change', e => {
  if (e.target.matches && e.target.matches('[data-float-font]')) { applyFontChoice(e.target.value); return; }
  if (e.target.matches && e.target.matches('[data-float-weight]')) { const o = state.selection.length === 1 ? objById(state.selection[0]) : null; if (o && o.type === 'text' && !o.locked) { o.fontWeight = Number(e.target.value); render(); renderRight(); pushHistory(); toast('سمك الخط ' + e.target.value + ' ✍️', 'check'); } return; }
  if (e.target.id === 'pdfTextOpt') { pdfTextEditable = e.target.checked; return; }
  if (e.target.id === 'pdfInput') {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (f) importPdfFile(f);
    return;
  }
  if (e.target.id === 'quickToolInput') {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (f) handleQuickToolFile(f); else _quickToolPending = null;
    return;
  }
  if (e.target.id === 'fileInput') {
    Array.from(e.target.files).forEach(f => {
      const reader = new FileReader();
      reader.onload = () => {
        const im = new Image();
        im.onload = () => {
          const item = { id: uid(), src: reader.result, name: f.name.slice(0, 24), w: im.naturalWidth, h: im.naturalHeight };
          PRO.uploaded.push(item);
          addImageToCanvas(item.src, item.name);
          if (leftTab === 'uploads') renderLeft();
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
  invalidateCvRect();               // قياس طازج دائماً: مستطيل قديم = صفحة صغيرة منزاحة
  const r = cvRect();
  if (!r.width || !r.height) return;
  state.zoom = fitZoomFor(r);
  state.panX = (r.width - state.canvas.width * state.zoom) / 2;
  state.panY = (r.height - state.canvas.height * state.zoom) / 2;
  viewFitMode = true;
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
   PDF IMPORT — attach a PDF from the phone and edit it
   Each PDF page becomes an app page (locked page image + editable
   text objects extracted from the PDF), then re-export PNG/JPEG/PDF.
   ===================================================================== */
let pdfTextEditable = true;
let pdfWorkerReady = null;
function pdfProgress(show, title, txt, pct) {
  const el = $('#pdfProgress');
  if (!el) return;
  el.classList.toggle('hidden', !show);
  if (title) $('#pdfProgressTitle').textContent = title;
  if (txt !== undefined) $('#pdfProgressTxt').textContent = txt;
  if (pct !== undefined) $('#pdfBarFill').style.width = Math.round(pct * 100) + '%';
}
let _pdfLibPromise = null;
function ensurePdfLib() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (!_pdfLibPromise) _pdfLibPromise = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'pdf.min.js';
    s.onload = () => res(window.pdfjsLib);
    s.onerror = () => { _pdfLibPromise = null; rej(new Error('pdf-lib-load')); };
    document.head.appendChild(s);
  });
  return _pdfLibPromise;
}
async function setupPdfWorker() {
  if (pdfWorkerReady) return pdfWorkerReady;
  pdfWorkerReady = (async () => {
    const lib = window.pdfjsLib;
    if (!lib) throw new Error('pdfjs-missing');
    /* Prefer a Blob worker: works from file:// (Android WebView) and http.
       Fall back to the local worker file, then to main-thread fake worker. */
    try {
      const res = await fetch('pdf.worker.min.js');
      if (res.ok) {
        const code = await res.text();
        lib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
        return;
      }
      throw new Error('worker-fetch');
    } catch {
      lib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';
    }
  })();
  return pdfWorkerReady;
}
async function openPdfDocument(data) {
  const lib = window.pdfjsLib;
  await setupPdfWorker();
  const opts = { data, useSystemFonts: true, disableFontFace: false };
  try {
    return await lib.getDocument(opts).promise;
  } catch (e) {
    if (e && (e.name === 'PasswordException' || /password/i.test(e.message || ''))) throw e;
    /* worker failed (common on file://): retry on main thread */
    return await lib.getDocument({ data: data.slice(0), disableWorker: true, useSystemFonts: true }).promise;
  }
}
function pdfTextObjects(tc, viewport, scaleX, scaleY, sampleBg) {
  /* Group extracted items into lines -> editable text objects */
  const items = [];
  for (const it of tc.items) {
    if (!it.str || !it.str.trim()) continue;
    const tr = it.transform;
    const fontPt = Math.hypot(tr[2], tr[3]) || it.height || 12;
    const [vx, vy] = viewport.convertToViewportPoint(tr[4], tr[5]);
    items.push({ str: it.str, x: vx * scaleX, yBase: vy * scaleY, w: (it.width || 0) * scaleX, font: fontPt * scaleY });
  }
  items.sort((a, b) => (a.yBase - b.yBase) || (a.x - b.x));
  const lines = [];
  for (const it of items) {
    const line = lines.find(l => Math.abs(l.yBase - it.yBase) < Math.max(3, it.font * .45));
    if (line) { line.parts.push(it); line.font = Math.max(line.font, it.font); }
    else lines.push({ yBase: it.yBase, font: it.font, parts: [it] });
  }
  const objs = [];
  for (const line of lines.slice(0, 300)) {
    line.parts.sort((a, b) => a.x - b.x);
    let text = '';
    let lastEnd = null;
    for (const part of line.parts) {
      if (lastEnd !== null && part.x - lastEnd > line.font * .25 && !text.endsWith(' ') && !part.str.startsWith(' ')) text += ' ';
      text += part.str;
      lastEnd = part.x + part.w;
    }
    text = text.trim();
    if (!text) continue;
    const x = Math.min(...line.parts.map(q => q.x));
    const endX = Math.max(...line.parts.map(q => q.x + q.w));
    const fontSize = clamp(Math.round(line.font), 8, 220);
    const o = newText(Math.round(x), Math.round(line.yBase - fontSize), text, fontSize, 400);
    o.name = 'نص PDF';
    o.width = Math.max(40, Math.round(endX - x) + fontSize);
    o.align = 'left';
    o.color = '#16181f';
    o.fontFamily = 'Amiri';
    o.pdfText = true;
    recalcTextH(o);
    /* cover the original printed text with a patch sampled from the page
       background around the line, so editing/moving/deleting the editable
       text never leaves double text behind */
    let patchCol = '#ffffff';
    try { if (sampleBg) patchCol = sampleBg(x, line.yBase - fontSize, endX - x, fontSize * 1.35) || patchCol; } catch {}
    const patch = newShape('rect', Math.round(x - fontSize * .18), Math.round(line.yBase - fontSize * 1.12));
    patch.name = 'تغطية نص PDF';
    patch.width = Math.round((endX - x) + fontSize * .5);
    patch.height = Math.round(fontSize * 1.42);
    patch.fill = { type: 'solid', color: patchCol };
    patch.stroke = { enabled: false, color: patchCol, width: 0 };
    patch.shadow.enabled = false;
    patch.pdfPatch = true;
    patch.radius = 0;
    objs.push(patch, o);
  }
  return objs;
}
/* ---- lazy PDF session: up to 200 pages without rendering them all ----
   Pages start as correctly-sized placeholders; a page image is rendered
   only when the page is shown (or exported), text is extracted then too,
   and rendered images live in a small LRU cache so a 200-page file does
   not exhaust phone memory. Edits/objects stay on the page when its
   image is evicted back to a placeholder. */
const PDF_MAX_PAGES = 200;
const PDF_MAX_BYTES = 200 * 1024 * 1024;
const PDF_CACHE_MAX = 6; /* round69: fewer, sharper pages in memory */
const PDF_PLACEHOLDER_SRC = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
let pdfSession = null;      // { doc, total, count, cw, ch, longEdge, textEditable, meta:Map, cache:Map, inflight:Map }
let pdfImporting = false;
let pdfCancelRequested = false;
document.addEventListener('click', e => {
  if (e.target && e.target.id === 'pdfCancelBtn') pdfCancelRequested = true;
});
function pdfRenderLongEdge(count) {
  return count <= 30 ? 3200 : count <= 80 ? 2600 : count <= 140 ? 2200 : 1900; /* round69 hi-res */
}
function pdfStripPages(pages) {
  /* Never serialize rendered PDF page images (history/autosave/projects):
     placeholders keep snapshots tiny; images re-render from the session. */
  return (pages || []).map(p => ({
    ...p,
    objects: (p.objects || []).map(o => (o && o.pdfPage) ? { ...o, src: PDF_PLACEHOLDER_SRC }
      : (o && o.galId && o.src && typeof _galSrc === 'function' && o.src === _galSrc(o.galId)) ? { ...o, src: '' } : o),
  }));
}
function pdfObjOf(pageObj) {
  return pageObj ? (pageObj.objects || []).find(o => o && o.pdfPage) : null;
}
function pdfSetSrcEverywhere(num, src) {
  for (const p of state.pages)
    for (const o of (p.objects || []))
      if (o && o.pdfPage === num) o.src = src;
}
function pdfEvictCache(keepNum) {
  if (!pdfSession) return;
  const curObj = pdfObjOf(state.pages[state.pageIdx]);
  const curNum = curObj ? curObj.pdfPage : -1;
  while (pdfSession.cache.size > PDF_CACHE_MAX) {
    let evicted = false;
    for (const [num, entry] of pdfSession.cache) {
      if (num === keepNum || num === curNum) continue;
      pdfSession.cache.delete(num);
      imgCache.delete(entry.src);
      pdfSetSrcEverywhere(num, PDF_PLACEHOLDER_SRC);
      evicted = true;
      break;
    }
    if (!evicted) break;
  }
}
async function ensurePdfPageRendered(pageIndex) {
  const sess = pdfSession;
  if (!sess) return false;
  const pageObj = state.pages[pageIndex];
  const imgObj = pdfObjOf(pageObj);
  if (!imgObj) return true;
  const num = imgObj.pdfPage;
  const hit = sess.cache.get(num);
  if (hit) {
    sess.cache.delete(num); sess.cache.set(num, hit);   // LRU touch
    if (imgObj.src !== hit.src) pdfSetSrcEverywhere(num, hit.src);
    await ensureImage(hit.src);
    pdfEvictCache(num);
    if (pageIndex === state.pageIdx) render();
    return true;
  }
  if (sess.inflight.has(num)) return sess.inflight.get(num);
  const job = (async () => {
    let pg = null;
    try {
      pg = await sess.doc.getPage(num);
      if (pdfSession !== sess) return false;
      const vpPt = pg.getViewport({ scale: 1 });
      const renderScale = clamp(sess.longEdge / Math.max(vpPt.width, vpPt.height), .4, 6);
      const vp = pg.getViewport({ scale: renderScale });
      const c = document.createElement('canvas');
      c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      const cx = c.getContext('2d');
      cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, c.width, c.height);
      cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
      await pg.render({ canvasContext: cx, viewport: vp, intent: 'print' }).promise;
      if (pdfSession !== sess) return false;
      const src = c.toDataURL('image/jpeg', sess.count > 80 ? .94 : .97); /* round69 */
      sess.cache.set(num, { src });
      pdfSetSrcEverywhere(num, src);
      /* correct the fit geometry if the placeholder used estimated size
         and the user has not moved/resized the (locked) page image */
      const meta = sess.meta.get(num);
      if (meta && imgObj.pdfGeom &&
          imgObj.x === imgObj.pdfGeom.x && imgObj.y === imgObj.pdfGeom.y &&
          imgObj.width === imgObj.pdfGeom.w && imgObj.height === imgObj.pdfGeom.h) {
        const fit = Math.min(sess.cw / c.width, sess.ch / c.height);
        imgObj.width = Math.round(c.width * fit);
        imgObj.height = Math.round(c.height * fit);
        imgObj.x = Math.round((sess.cw - imgObj.width) / 2);
        imgObj.y = Math.round((sess.ch - imgObj.height) / 2);
        imgObj.pdfGeom = { x: imgObj.x, y: imgObj.y, w: imgObj.width, h: imgObj.height };
      }
      await ensureImage(src);
      /* lazy editable-text extraction, once per page image object */
      if (sess.textEditable && !imgObj.pdfTextDone) {
        imgObj.pdfTextDone = true;
        try {
          const tc = await pg.getTextContent();
          if (pdfSession === sess && state.pages.includes(pageObj)) {
            const sx = imgObj.width / vpPt.width, sy = imgObj.height / vpPt.height;
            const sampleBg = (lx, ly, lw, lh) => {
              try {
                const cx2 = c.getContext('2d');
                const px = (lx + imgObj.x * 0) / sx * (c.width / vpPt.width) / (imgObj.width / vpPt.width) * sx; // lx is in canvas units
                const rx = lx / sx * (c.width / vpPt.width), ry = ly / sy * (c.height / vpPt.height);
                const rw = Math.max(2, lw / sx * (c.width / vpPt.width)), rh = Math.max(2, lh / sy * (c.height / vpPt.height));
                const pts = [[rx - 4, ry + rh / 2], [rx + rw + 4, ry + rh / 2], [rx + rw / 2, ry - 4], [rx + rw / 2, ry + rh + 4],
                             [rx - 4, ry - 4], [rx + rw + 4, ry + rh + 4]];
                let r = 0, g2 = 0, b = 0, n = 0;
                for (const [qx, qy] of pts) {
                  const ix = clamp(Math.round(qx), 0, c.width - 1), iy = clamp(Math.round(qy), 0, c.height - 1);
                  const d = cx2.getImageData(ix, iy, 1, 1).data;
                  r += d[0]; g2 += d[1]; b += d[2]; n++;
                }
                const hex = v => Math.round(v / n).toString(16).padStart(2, '0');
                return '#' + hex(r) + hex(g2) + hex(b);
              } catch { return '#ffffff'; }
            };
            const texts = pdfTextObjects(tc, vpPt, sx, sy, sampleBg);
            texts.forEach(t => { t.x += imgObj.x; t.y += imgObj.y; });
            const at = pageObj.objects.indexOf(imgObj);
            pageObj.objects.splice(at + 1, 0, ...texts);
            if (pageIndex === state.pageIdx) renderRight();
          }
        } catch { /* scanned/image PDF: no text layer */ }
      }
      pdfEvictCache(num);
      if (pageIndex === state.pageIdx) render();
      return true;
    } catch {
      imgObj.pdfFailedAt = Date.now();
      return false;
    } finally {
      sess.inflight.delete(num);
      if (pg) { try { pg.cleanup(); } catch {} }
    }
  })();
  sess.inflight.set(num, job);
  return job;
}
function pdfPrefetchNeighbors(idx) {
  const sess = pdfSession;
  if (!sess) return;
  setTimeout(() => {
    if (pdfSession !== sess) return;
    if (idx + 1 < state.pages.length) ensurePdfPageRendered(idx + 1);
    if (idx - 1 >= 0) ensurePdfPageRendered(idx - 1);
  }, 60);
}
function pdfMaybeRenderCurrent() {
  if (!pdfSession || pdfImporting) return;
  const imgObj = pdfObjOf(state.pages[state.pageIdx]);
  if (!imgObj || imgObj.src !== PDF_PLACEHOLDER_SRC) return;
  if (pdfSession.inflight.has(imgObj.pdfPage)) return;
  if (imgObj.pdfFailedAt && Date.now() - imgObj.pdfFailedAt < 5000) return;
  const idx = state.pageIdx;
  ensurePdfPageRendered(idx).then(() => pdfPrefetchNeighbors(idx));
}
async function ensurePdfPagesForExport(indices, quiet) {
  const needed = indices.filter(i => pdfObjOf(state.pages[i]));
  if (!needed.length) return;
  if (!pdfSession) {
    toast('صفحات PDF غير محمّلة — أعد إرفاق الملف لتصديرها كاملة', 'x');
    return;
  }
  const missing = needed.filter(i => {
    const o = pdfObjOf(state.pages[i]);
    return o && !pdfSession.cache.has(o.pdfPage);
  });
  if (!missing.length) {
    for (const i of needed) await ensurePdfPageRendered(i);
    return;
  }
  pdfCancelRequested = false;
  if (!quiet) pdfProgress(true, 'جارٍ تجهيز صفحات PDF للتصدير…', '', .02);
  try {
    for (let k = 0; k < needed.length; k++) {
      if (pdfCancelRequested) throw new Error('pdf-cancel');
      if (!quiet) pdfProgress(true,
        `جارٍ تجهيز صفحات PDF للتصدير… ${k + 1} من ${needed.length}`, '',
        .02 + .96 * k / needed.length);
      await ensurePdfPageRendered(needed[k]);
    }
  } finally {
    if (!quiet) pdfProgress(false);
  }
}
async function importPdfFile(file) {
  if (!file || pdfImporting) return;
  if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
    toast('اختر ملف PDF صحيحاً', 'x'); return;
  }
  if (file.size > PDF_MAX_BYTES) { toast('ملف PDF كبير جداً (الحد 200MB)', 'x'); return; }
  try { await ensurePdfLib(); } catch { toast('تعذّر تحميل مكتبة PDF — حاول مجدداً', 'x'); return; }
  closeMobilePanels();
  pdfImporting = true;
  pdfCancelRequested = false;
  pdfProgress(true, 'جارٍ فتح ملف PDF…', file.name, .03);
  let pdf = null, committed = false;
  try {
    const data = new Uint8Array(await file.arrayBuffer());
    if (pdfCancelRequested) throw new Error('pdf-cancel');
    pdf = await openPdfDocument(data);
    const total = pdf.numPages;
    const count = Math.min(total, PDF_MAX_PAGES);
    const first = await pdf.getPage(1);
    const vp1 = first.getViewport({ scale: 1 });
    /* canvas size from first page aspect; slightly smaller for big files */
    const canvasLong = count <= 30 ? 2800 : count <= 80 ? 2480 : 2100; /* round69 above A4 canvas */
    const cScale = canvasLong / Math.max(vp1.width, vp1.height);
    const cw = Math.max(200, Math.round(vp1.width * cScale));
    const ch = Math.max(200, Math.round(vp1.height * cScale));
    const baseName = file.name.replace(/\.pdf$/i, '').slice(0, 26) || 'PDF';
    /* placeholders only: read each page's size (no rendering), so even a
       200-page file opens fast and light; images render on demand */
    const meta = new Map();
    const newPages = [];
    for (let i = 1; i <= count; i++) {
      if (pdfCancelRequested) throw new Error('pdf-cancel');
      pdfProgress(true, `جارٍ تجهيز صفحات PDF… ${i} من ${count}`, baseName,
        .05 + .85 * (i - 1) / count);
      const pg = i === 1 ? first : await pdf.getPage(i);
      const vpPt = pg.getViewport({ scale: 1 });
      meta.set(i, { w: vpPt.width, h: vpPt.height });
      const fit = Math.min(cw / vpPt.width, ch / vpPt.height);
      const iw = Math.round(vpPt.width * fit), ih = Math.round(vpPt.height * fit);
      const ix = Math.round((cw - iw) / 2), iy = Math.round((ch - ih) / 2);
      const img = newImage(PDF_PLACEHOLDER_SRC, ix, iy, iw, ih, 'صفحة PDF ' + i);
      img.locked = true; img.radius = 0; img.fit = 'contain';
      img.shadow.enabled = false;
      img.pdfPage = i;
      img.pdfGeom = { x: ix, y: iy, w: iw, h: ih };
      newPages.push({ id: uid(), name: `${baseName} — ${i}`, objects: [img] });
      pg.cleanup();
      if (i % 10 === 0) await new Promise(r => setTimeout(r, 0));
    }
    if (pdfCancelRequested) throw new Error('pdf-cancel');
    /* commit: keep the document alive for lazy rendering */
    if (pdfSession && pdfSession.doc !== pdf) {
      const old = pdfSession; pdfSession = null;
      try { await old.doc.destroy(); } catch {}
    }
    pdfSession = {
      doc: pdf, total, count, cw, ch,
      longEdge: pdfRenderLongEdge(count),
      textEditable: pdfTextEditable,
      meta, cache: new Map(), inflight: new Map(),
    };
    committed = true;
    state.canvas = { width: cw, height: ch, bg: '#ffffff', bgType: 'solid', pattern: 'none', patternColor: '#6d5ef0',
      gradient: { type: 'linear', angle: 45, stops: [{ color: '#6d5ef0', pos: 0 }, { color: '#9d5cff', pos: 1 }] } };
    state.pages = newPages;
    state.pageIdx = 0;
    state.objects = newPages[0].objects;
    state.selection = [];
    pdfProgress(true, 'جارٍ عرض أول صفحة…', baseName, .95);
    await ensurePdfPageRendered(0);
    zoomFit(); renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
    pdfProgress(false);
    toast(total > PDF_MAX_PAGES
      ? `تم فتح أول ${PDF_MAX_PAGES} صفحة من PDF (الملف فيه ${total} صفحة) — عدّل وصدّر`
      : `تم فتح PDF: ${count} صفحة جاهزة للتعديل 📄`, 'file');
    pdfPrefetchNeighbors(0);
  } catch (e) {
    pdfProgress(false);
    if (e && e.message === 'pdf-cancel')
      toast('تم إلغاء فتح ملف PDF', 'x');
    else if (e && (e.name === 'PasswordException' || /password/i.test(e.message || '')))
      toast('ملف PDF محمي بكلمة سر — أزل الحماية ثم حاول مجدداً', 'lock');
    else
      toast('تعذّر فتح ملف PDF — قد يكون تالفاً أو غير مدعوم', 'x');
  } finally {
    pdfImporting = false;
    if (pdf && !committed) { try { await pdf.destroy(); } catch {} }
  }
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
  $('#btnMagic').innerHTML = icon('resize') + '<span class="btn-label">تغيير حجم الملف</span>';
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
  const _ddShare = $('#ddShare'); if (_ddShare) _ddShare.innerHTML = icon('share') + ' مشاركة التصميم';
  $('#ddCopy').innerHTML = icon('copy') + ' نسخ كصورة';
  setIcon('zZoomOut', 'zoomout'); setIcon('zZoomIn', 'zoomin'); setIcon('zZoomFit', 'fit');
  setIcon('helpIcon', 'keyboard');
  setIcon('btnAI', 'sparkle');
  setIcon('aiIcon', 'sparkle');
  document.querySelectorAll('#mobileBar [data-micon]').forEach(el => setIconEl(el, el.dataset.micon));
  wireBrushBar();
  setIcon('sizeIcon', 'layout');

  // fonts
  initFonts();


  if (!loadLocal()) {
    state.canvas = { width: 1080, height: 1080, bg: '#ffffff', bgType: 'solid', pattern: 'none', patternColor: '#d4af37',
      gradient: { type: 'linear', angle: 45, stops: [{ color: '#d4af37', pos: 0 }, { color: '#9d5cff', pos: 1 }] } };
    state.pages = [{ id: uid(), name: 'الصفحة 1', objects: [] }];
    state.pageIdx = 0;
    state.objects = state.pages[0].objects;
  }
  history = []; hi = -1;
  pushHistory();
  zoomFit();
  flushRender();
  _idle(() => { renderLeft(); renderRight(); renderFloat(); });
  _idle(() => PRO.gallery.forEach(s => ensureImage(s.src)));
  let lastWinW = window.innerWidth, _rszQueued = false;
  window.addEventListener('resize', () => {
    invalidateCvRect();
    if (_rszQueued) return; _rszQueued = true;
    requestAnimationFrame(() => {
      _rszQueued = false;
      lastWinW = window.innerWidth;   // ResizeObserver يعيد التركيز/يحفظ المركز حسب الوضع
      render();
    });
  }, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(() => { invalidateCvRect(); zoomFit(); }, 250));
  if (isMobile()) requestAnimationFrame(() => zoomFit());
  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('page-hidden', document.hidden);
  });
  window.addEventListener('beforeunload', () => { flushSave(); });
}

/* =====================================================================
   HOME / NAVIGATION (round 14) — Canva-inspired arrangement, original
   luxury purple/gold Inam theme. Pages: الرئيسية، تصاميمك، القوالب،
   Inam (AI image generation), المزيد. Editor untouched underneath.
   ===================================================================== */
let homePage = 'home';
const HOME_START = [
  { id:'a4', label:'مستند A4', sub:'2480×3508', w:2480, h:3508, ic:'file', grad:'linear-gradient(160deg,#3b82f6,#06b6d4)', shape:'portrait', tpl:'pro-nb-gold', cat:'كراسات تعليمية' },
  { id:'planner', label:'مخطط', sub:'مفكرة ومنظم', w:1240, h:1754, ic:'layout', grad:'linear-gradient(160deg,#7c3aed,#e53170)', shape:'portrait', tpl:'pro-planner-week', cat:'مذكرات ومخططات' },
  { id:'post', label:'منشور Instagram', sub:'1080×1350', w:1080, h:1350, ic:'image', grad:'linear-gradient(160deg,#f59e0b,#ec4899)', shape:'post', tpl:'pro-ig-quote', cat:'سوشيال ميديا' },
  { id:'story', label:'قصتك', sub:'1080×1920', w:1080, h:1920, ic:'sparkle', grad:'linear-gradient(160deg,#8b5cf6,#06b6d4)', shape:'tall', tpl:'pro-story-quote', cat:'ستوري وريلز' },
  { id:'upload', label:'تحميل', sub:'صورة من هاتفك', ic:'upload', grad:'linear-gradient(160deg,#a78bfa,#7c3aed)', shape:'square', action:'upload' },
  { id:'book', label:'غلاف كتاب', sub:'1200×1800', w:1200, h:1800, ic:'book', grad:'linear-gradient(160deg,#14532d,#d4af37)', shape:'portrait', tpl:'pro-book-novel', cat:'أغلفة كتب' },
  { id:'notebook', label:'كراسة تعليمية', sub:'A4 للطباعة', w:1240, h:1754, ic:'pen', grad:'linear-gradient(160deg,#e53170,#ff8906)', shape:'portrait', tpl:'pro-nb-kids', cat:'كراسات تعليمية' },
  { id:'slides', label:'عرض تقديمي', sub:'1920×1080', w:1920, h:1080, ic:'monitor', grad:'linear-gradient(160deg,#f97316,#e53170)', shape:'landscape', tpl:'pres-floral-53', cat:'عروض تقديمية' },
  { id:'video', label:'فيديو أفقي', sub:'1920×1080', w:1920, h:1080, ic:'video', grad:'linear-gradient(160deg,#ec4899,#8b5cf6)', shape:'landscape', tpl:'pro-yt-thumb', cat:'يوتيوب' },
  { id:'videophone', label:'فيديو للهاتف', sub:'1080×1920', w:1080, h:1920, ic:'play', grad:'linear-gradient(160deg,#d946ef,#6366f1)', shape:'tall', tpl:'pro-story-sale', cat:'ستوري وريلز' },
  { id:'logo', label:'شعار', sub:'1000×1000', w:1000, h:1000, ic:'sparkle', grad:'linear-gradient(160deg,#06b6d4,#7c3aed)', shape:'square', tpl:'pro-logo', cat:'أعمال' },
  { id:'sheet', label:'جدول بيانات', sub:'جدول منظم', w:1754, h:1240, ic:'grid', grad:'linear-gradient(160deg,#0ea5e9,#2563eb)', shape:'landscape', tpl:'pro-sheet', cat:'أعمال' },
  { id:'whiteboard', label:'سبورة بيضاء', sub:'1920×1080', w:1920, h:1080, ic:'pen', grad:'linear-gradient(160deg,#10b981,#0f766e)', shape:'landscape', tpl:'pro-whiteboard', cat:'عروض تقديمية' },
  { id:'social', label:'سوشيال ميديا', sub:'1640×924', w:1640, h:924, ic:'heart', grad:'linear-gradient(160deg,#ef4444,#f59e0b)', shape:'landscape', tpl:'pro-social-banner', cat:'سوشيال ميديا' },
  { id:'email', label:'بريد إلكتروني', sub:'1200×800', w:1200, h:800, ic:'mail', grad:'linear-gradient(160deg,#2563eb,#06b6d4)', shape:'landscape', tpl:'pro-email', cat:'أعمال' },
  { id:'website', label:'الموقع الإلكتروني', sub:'1920×1080', w:1920, h:1080, ic:'globe', grad:'linear-gradient(160deg,#1d4ed8,#7c3aed)', shape:'landscape', tpl:'pro-website', cat:'أعمال' },
  { id:'cv', label:'سيرة ذاتية', sub:'CV احترافي A4', w:1240, h:1754, ic:'file', grad:'linear-gradient(160deg,#7c3aed,#d4af37)', shape:'portrait', tpl:'cv-modern', cat:'📄 سيرة ذاتية' },
  { id:'wedding', label:'دعوة زفاف', sub:'دعوات فاخرة', w:1080, h:1350, ic:'heart', grad:'linear-gradient(160deg,#e53170,#d4af37)', shape:'post', tpl:'wed-gold-arch', cat:'💍 دعوات زفاف' },
  { id:'grad', label:'دعوة تخرج', sub:'حفل التخرج', w:1080, h:1350, ic:'sparkle', grad:'linear-gradient(160deg,#2b1055,#d4af37)', shape:'post', tpl:'grad-gold-cap', cat:'🎓 دعوات تخرج' },
  { id:'videomaker', label:'فيديو قصير', sub:'صور بانتقالات 🎬', ic:'video', grad:'linear-gradient(160deg,#e53170,#7c3aed)', shape:'tall', action:'videomaker' },
  { id:'custom', label:'حجم مخصص', sub:'px / إنش / سم', ic:'resize', grad:'linear-gradient(160deg,#312e81,#7c3aed)', shape:'square', action:'custom' },
  { id:'pdf', label:'تحميل PDF', sub:'لحد 200 صفحة', ic:'upload', grad:'linear-gradient(160deg,#0f766e,#22c55e)', shape:'portrait', action:'pdf' },
];
const HOME_TOOLS = [
  { id: 'coloring', label: '🎨 صورة ← رسم', ic: 'palette', grad: 'linear-gradient(160deg,#111827,#f59e0b)' },
  { id: 'freeimages', label: '🔎 صور مجانية', ic: 'search', grad: 'linear-gradient(160deg,#0ea5e9,#7c3aed)' },
  { id: 'bgremove', label: 'إزالة ذكية 🤖', ic: 'image', grad: 'linear-gradient(160deg,#f59e0b,#ef4444)' },
  { id: 'eraser', label: 'الممحاة', ic: 'eraser', grad: 'linear-gradient(160deg,#38bdf8,#818cf8)' },
  { id: 'photoedit', label: 'تعديل الصور', ic: 'sliders', grad: 'linear-gradient(160deg,#a78bfa,#ec4899)' },
  { id: 'layers', label: 'الطبقات', ic: 'layers', grad: 'linear-gradient(160deg,#7c3aed,#312e81)' },
  { id: 'qr', label: 'رمز QR', ic: 'qr', grad: 'linear-gradient(160deg,#0f766e,#d4af37)' },
  { id: 'draw', label: 'رسم حر', ic: 'pen', grad: 'linear-gradient(160deg,#e53170,#ff8906)' },
];
/* Round 33: home quick tools that work on a photo must open the phone
   gallery IMMEDIATELY on tap (student feedback: tapping «احذف الخلفية»
   from home only toasted «حدد صورة»). The hidden #quickToolInput lives
   in index.html (always in DOM) and is clicked synchronously inside the
   tap handler — no setTimeout, no editor switch first — so the WebView
   user-gesture chain stays intact. The chosen photo is then routed into
   the tool. Non-image tools (layers/qr/draw) open their panel directly. */
const QUICK_IMAGE_TOOLS = new Set(['coloring', 'bgremove', 'photoedit', 'eraser', 'upload']);
let _quickToolPending = null;
let _quickToolInEditor = false;
let _freeImgFreshPending = false;
/* Round 61: الدخول من الرئيسية = تصميم جديد دائماً (القديم يبقى بمشاريعي).
   شريط أدوات المحرر ظاهر فوق الرئيسية، فبدون هذا كانت عناصر/قوالب/نص
   تفتح على التصميم القديم ويُضاف العنصر إليه. */
function isHomeOpen61() {
  const h = document.getElementById('homeApp');
  return !!h && !h.classList.contains('hidden');
}
function currentIsBlank61() {
  return state.pages.length === 1 && !(state.pages[0].objects || []).length;
}
/* مشروع جديد فارغ من الرئيسية؛ إذا الحالي فارغ أصلاً نعيد استعماله
   حتى لا تتكدس مشاريع فارغة بكل ضغطة. */
function freshFromHome61(name, w, h) {
  if (currentIsBlank61()) {
    try { flushSave(); } catch (e) {}
    openEditor(); zoomFit(); renderLeft(); renderRight(); renderFloat(); render();
    return null;
  }
  return startFreshProjectForTool(name || 'تصميم جديد 🦋', w || 1080, h || 1080);
}
/* فصل المشروع الحالي وفتح سجل مشروع جديد قبل تحميل قالب/تصميم من
   الرئيسية، حتى لا يُكتب القالب فوق المشروع القديم بالحفظ التلقائي. */
function detachToNewProject61(name) {
  try { flushSave(); syncCurrentProject(snap(), true); } catch (e) {}
  _curProjId = null;
  const projs = loadProjects();
  const proj = { id: uid(), name: name || 'تصميم جديد 🦋', ts: Date.now(), updatedAt: Date.now(),
    canvas: state.canvas, pages: pdfStripPages(state.pages), pageIdx: 0, thumb: '' };
  projs.unshift(proj); _curProjId = proj.id;
  try { localStorage.setItem(KEY_CUR_PROJ, _curProjId); } catch (e) {}
  saveProjectsList(projs.slice(0, 40));
  return proj;
}
/* Home tools start a NEW project (old design stays saved in مشاريعي);
   editor-internal tools keep the current design. */
function startFreshProjectForTool(name, w, h) {
  try { flushSave(); syncCurrentProject(snap(), true); } catch (e) {}
  state.canvas = { width: w || 1080, height: h || 1080, bg: '#ffffff', bgType: 'solid', pattern: 'none', patternColor: '#d4af37',
    gradient: { type: 'linear', angle: 45, stops: [{ color: '#d4af37', pos: 0 }, { color: '#9d5cff', pos: 1 }] } };
  state.pages = [{ id: uid(), name: 'الصفحة 1', objects: [] }];
  state.pageIdx = 0; state.objects = state.pages[0].objects; state.selection = [];
  _curProjId = null;
  var projs = loadProjects();
  var proj = { id: uid(), name: name || 'مشروع جديد', ts: Date.now(), updatedAt: Date.now(),
    canvas: state.canvas, pages: pdfStripPages(state.pages), pageIdx: 0, thumb: '' };
  projs.unshift(proj); _curProjId = proj.id;
  try { localStorage.setItem(KEY_CUR_PROJ, _curProjId); } catch (e) {}
  saveProjectsList(projs.slice(0, 40));
  history = []; hi = -1;
  openEditor(); zoomFit(); renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
  toast('مشروع جديد: ' + proj.name + ' 👑 (تصميمك السابق محفوظ بمشاريعي)', 'plus', 4500);
  return proj;
}
function pickPhotoForTool(id, inEditor) {
  _quickToolPending = id;
  _quickToolInEditor = !!inEditor;
  const inp = $('#quickToolInput');
  if (!inp) { _quickToolPending = null; _quickToolInEditor = false; openEditor('uploads'); return; }
  inp.value = '';
  inp.click();
}
function handleQuickToolFile(file) {
  const tool = _quickToolPending;
  const inEditor = _quickToolInEditor;
  _quickToolPending = null;
  _quickToolInEditor = false;
  if (!file || !tool) return;
  const reader = new FileReader();
  reader.onload = async () => {
    const src = reader.result;
    const name = (file.name || 'صورة').replace(/\.[^.]+$/, '').slice(0, 24) || 'صورة';
    PRO.uploaded.push({ id: uid(), src, name, w: 0, h: 0 });
    if (tool === 'coloring') {
      if (!inEditor) startFreshProjectForTool('صورة ← رسم 🎨', 1240, 1754);
      openColoringTool(src, name); return;
    }
    const img = await ensureImage(src).catch(() => null);
    let cw = 1080, ch = 1080;
    if (img && img.naturalWidth) {
      const sc = 1600 / Math.max(img.naturalWidth, img.naturalHeight);
      cw = Math.max(320, Math.round(img.naturalWidth * sc));
      ch = Math.max(320, Math.round(img.naturalHeight * sc));
    }
    const toolNames = { bgremove: 'إزالة خلفية 🤖', photoedit: 'تعديل صورة 📷', eraser: 'ممحاة 🧽', upload: 'صورة جديدة 📷' };
    /* Round 45: editor toolbar keeps the current project/design. */
    if (!inEditor) startFreshProjectForTool(toolNames[tool] || 'مشروع جديد', cw, ch);
    addImageToCanvas(src, name, cw, ch).then(o => {
      if (!o) return;
      if (tool === 'bgremove') removeBackground();
      else if (tool === 'photoedit') {
        if (isMobile()) openSheet('right', 'props'); else { rightTab = 'props'; renderRight(); }
        toast('عدّلي صورتك من الخصائص: فلاتر وقص وإطارات 📷', 'sliders');
      } else if (tool === 'eraser') {
        toggleBrush(true); brushEraser = true; $('#brushEraser')?.classList.add('on');
        toast('الممحاة جاهزة فوق صورتك — مرّري لمسح الرسم', 'brush');
      } else toast('أُضيفت الصورة لتصميمك 📷', 'check');
    });
  };
  reader.readAsDataURL(file);
}
function homeProjects() { try { const v = JSON.parse(localStorage.getItem(KEY_PROJECTS) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
function homeTplCard(t) {
  return `<button class="home-tpl" data-home-template="${t.id}">${ownerDelBtn90('templates', t.id, t.name)}
    <canvas data-home-thumb="${t.id}" style="height:${Math.min(190, Math.round(150 * t.h / t.w))}px"></canvas>
    <span class="home-tpl-name">${escapeHtml(t.name)}</span><span class="home-tpl-cat">${escapeHtml(t.cat || '')}</span></button>`;
}
function homeWireThumbs(root) {
  root.querySelectorAll('[data-home-thumb]').forEach(el => {
    const t = TEMPLATES.find(x => x.id === el.dataset.homeThumb);
    if (t) lazyThumb(el, () => renderThumb(el, t));
  });
}
function homeRecentHtml() {
  const projs = homeProjects();
  const cards = [];
  cards.push(`<button class="home-recent" data-home-open-editor>
    <span class="home-recent-art">🦋</span>
    <span class="home-recent-name">تصميمي الحالي</span><span class="home-recent-sub"><span class="sz" dir="ltr">${state.canvas.width}×${state.canvas.height}</span> • اضغط للمتابعة</span></button>`);
  ensureProjectIds(projs); projs.slice(0, 8).forEach((p, i) => cards.push(`<button class="home-recent" data-proj-open="${p.id}">
    ${p.thumb ? `<img data-proj-thumb67="${p.id}" src="${p.thumb}" alt="">` : '<span class="home-recent-art">🎨</span>'}
    <span class="home-recent-name">${escapeHtml(p.name || 'تصميم')}</span>
    <span class="home-recent-sub">${p.ts ? new Date(p.ts).toLocaleDateString('ar-EG') : ''}</span></button>`));
  return cards.join('');
}
function renderHomePage() {
  const like = visibleTemplates90().filter(t => /فراشة|ذهبي|كراسة|غلاف|هلال/.test(t.name + t.cat)).slice(0, 10);
  const likeList = (like.length >= 6 ? like : visibleTemplates90().slice(0, 10));
  return `
  <div class="home-hero">
    <div class="home-hero-bfly"><span class="bfly-flap" aria-hidden="true"><span class="bfly-wing bfly-wing-l"></span><span class="bfly-wing bfly-wing-r"></span><span class="bfly-sparkles"></span></span></div>
    <div><h1>Inam Almakki <i>Designer</i></h1><p>أهلاً ${escapeHtml((designerName() || '').split(' ')[0])} 🦋 شنو تريدين تصممين اليوم؟</p></div>
  </div>
  <label class="home-search">${icon('search')}<input type="search" id="homeSearch" placeholder="ما الذي ترغب في إنشائه؟ ابحثي عن قالب…"></label>
  <div class="home-sec-head"><h2>ما تم فتحه مؤخراً</h2><button data-home-nav="designs">عرض الكل</button></div>
  <div class="home-row">${homeRecentHtml()}</div>
  <div class="home-sec-head"><h2>البدء في التصميم</h2></div>
  <div class="home-start-grid">${HOME_START.map(s => `
    <button class="home-start" data-home-start="${s.id}">
      <span class="home-start-ic hs-${s.shape || 'square'}" style="background:${s.grad}">${icon(s.ic, 'ic-lg')}</span>
      <span class="home-start-name">${s.label}</span><span class="home-start-sub">${/^\d+×\d+$/.test(s.sub)?`<span class="sz" dir="ltr">${s.sub}</span>`:s.sub}</span></button>`).join('')}
  </div>
  <div class="home-sec-head"><h2>أدوات سريعة</h2></div>
  <div class="home-row home-tools">${HOME_TOOLS.map(s => `
    <button class="home-tool" data-home-tool="${s.id}">
      <span class="home-tool-ic" style="background:${s.grad}">${icon(s.ic, 'ic-lg')}</span>
      <span>${s.label}</span></button>`).join('')}
  </div>
  <div class="home-sec-head"><h2>قوالب قد تنال إعجابك</h2><button data-home-nav="templates">عرض الكل</button></div>
  <div class="home-row">${likeList.map(homeTplCard).join('')}</div>
  <div class="home-sec-head"><h2>استعراض فئات القوالب</h2></div>
  <div class="home-cat-grid">${TEMPLATE_CATEGORIES.filter(c => c !== 'الكل').map(c =>
    `<button class="home-cat" data-home-cat="${escapeHtml(c)}">${escapeHtml(c)}<span>${c === DESIGNER_CAT ? designerTplCount() : visibleTemplates90().filter(t => t.cat === c).length} قالب</span></button>`).join('')}
  </div>`;
}
let _projQuery46 = '';
let _projType59 = 'الكل', _projFolder59 = 'الكل', _projSort59 = 'recent';
let _projView59 = 'list';
try { _projView59 = localStorage.getItem('inam-proj-view') || 'list'; _projSort59 = localStorage.getItem('inam-proj-sort') || 'recent'; } catch (e) {}
function projType59(p) {
  const w = (p.canvas && p.canvas.width) || 0, h = (p.canvas && p.canvas.height) || 0;
  const name = p.name || '', pages = (p.pages || []).length;
  if (/pdf/i.test(name)) return 'PDF';
  if (pages > 1 && w > h) return 'عرض تقديمي';
  if (w && h && Math.abs(w / h - 210 / 297) < .04) return 'مستند A4';
  if (w && h && Math.abs(w / h - 9 / 16) < .04) return 'قصة';
  if (w === h && w) return 'منشور مربع';
  if (pages > 1) return 'متعدد الصفحات';
  return 'تصميم';
}
function projDate59(p) {
  const t = p.updatedAt || p.ts; if (!t) return '';
  try { return new Date(t).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; }
}
function projMenu59(id) {
  const p = homeProjects().find(x => x.id === id); if (!p) return;
  let m = $('#projMenuModal');
  if (!m) { m = document.createElement('div'); m.id = 'projMenuModal'; m.className = 'modal hidden'; document.body.appendChild(m); }
  const folders = [...new Set(homeProjects().map(x => x.folder).filter(Boolean))];
  m.innerHTML = `<div class="box proj-menu-box">
    <h3>${escapeHtml(p.name || 'تصميم')}</h3>
    <p class="note">${escapeHtml(projType59(p))} • خاص 🔒 • ${projDate59(p)}${p.folder ? ' • 📁 ' + escapeHtml(p.folder) : ''}</p>
    <div class="proj-menu-list">
      <button class="btn btn-primary" data-pm="open">📂 فتح</button>
      <button class="btn" data-pm="rename">✏️ إعادة تسمية</button>
      <button class="btn" data-pm="dup">📋 نسخ المشروع</button>
      <button class="btn" data-pm="publish">🌐 نشر كقالب</button>
      <button class="btn" data-pm="folder">📁 نقل إلى مجلد…</button>
      ${folders.map(f => `<button class="btn" data-pm-folder="${escapeHtml(f)}">📁 ${escapeHtml(f)}</button>`).join('')}
      ${p.folder ? '<button class="btn" data-pm="nofolder">📁 إخراج من المجلد</button>' : ''}
      <button class="btn btn-danger" data-pm="del">🗑️ حذف</button>
      <button class="btn" data-pm="close">إلغاء</button>
    </div></div>`;
  m.classList.remove('hidden');
  const close = () => m.classList.add('hidden');
  m.onclick = e => { if (e.target === m) close(); };
  m.querySelectorAll('[data-pm],[data-pm-folder]').forEach(b => b.addEventListener('click', () => {
    const act = b.dataset.pm, fol = b.dataset.pmFolder;
    close();
    if (fol) { setProjFolder59(id, fol); return; }
    if (act === 'open') openProjectById(id);
    else if (act === 'rename') renameProjectById(id);
    else if (act === 'dup') duplicateProjectById(id);
    else if (act === 'del') deleteProjectById(id);
    else if (act === 'nofolder') setProjFolder59(id, '');
    else if (act === 'folder') askName('اسم المجلد', p.folder || '', name => setProjFolder59(id, name));
    else if (act === 'publish') {
      const q = homeProjects().find(x => x.id === id); if (!q) return;
      openPublishDialog((name, cat) => ({
        inamTemplate: 1, id: tplSlug(name) + '-' + Date.now().toString(36), name, cat, ts: Date.now(),
        canvas: q.canvas, pages: JSON.parse(JSON.stringify(pdfStripPages(q.pages))), pageIdx: 0, thumb: q.thumb || '',
      }), q.name || 'قالب Inam');
    }
  }));
}
function setProjFolder59(id, folder) {
  const projs = loadProjects(); const p = projs.find(x => x.id === id); if (!p) return;
  if (folder) p.folder = folder; else delete p.folder;
  saveProjectsList(projs);
  toast(folder ? 'اننقل إلى مجلد: ' + folder + ' 📁' : 'طلع من المجلد 📁', 'check');
  if (typeof renderHomeApp === 'function') renderHomeApp();
}
function projRow59(p) {
  const cur = p.id === _curProjId;
  if (_projView59 === 'grid') return `
    <div class="home-design proj-card59" style="${cur ? 'outline:2px solid #d4af37' : ''}">
      <button class="home-design-open" data-proj-open="${p.id}">
        ${p.thumb ? `<img data-proj-thumb67="${p.id}" src="${p.thumb}" alt="">` : '<span class="home-recent-art">🎨</span>'}
        <span class="home-recent-name">${escapeHtml(p.name || 'تصميم')}${cur ? ' 👑' : ''}</span>
        <span class="home-recent-sub">${escapeHtml(projType59(p))} • خاص 🔒</span>
        <span class="home-recent-sub">${projDate59(p)} • ${(p.pages || []).length} صفحة${p.folder ? ' • 📁 ' + escapeHtml(p.folder) : ''}</span></button>
      <button class="btn proj-dots59" data-proj-menu="${p.id}" aria-label="خيارات المشروع">•••</button>
    </div>`;
  return `
    <div class="proj-row59" style="${cur ? 'outline:2px solid #d4af37' : ''}">
      <button class="proj-row-main59" data-proj-open="${p.id}">
        ${p.thumb ? `<img data-proj-thumb67="${p.id}" class="proj-thumb59" src="${p.thumb}" alt="">` : '<span class="proj-thumb59 proj-thumb-empty59">🎨</span>'}
        <span class="proj-row-txt59">
          <b>${escapeHtml(p.name || 'تصميم')}${cur ? ' 👑' : ''}</b>
          <small>${escapeHtml(projType59(p))} • خاص 🔒${p.folder ? ' • 📁 ' + escapeHtml(p.folder) : ''}</small>
          <small>${projDate59(p)} • ${(p.pages || []).length} صفحة</small>
        </span></button>
      <button class="proj-dots59" data-proj-menu="${p.id}" aria-label="خيارات المشروع">•••</button>
    </div>`;
}
function renderDesignsPage() {
  scheduleThumbUpgrade67();
  const allProjs = homeProjects(); ensureProjectIds(allProjs);
  const q = _projQuery46.trim();
  const types = ['الكل', ...new Set(allProjs.map(projType59))];
  const folders = ['الكل', ...new Set(allProjs.map(p => p.folder).filter(Boolean)), 'بدون مجلد'];
  let projs = allProjs.filter(p =>
    (!q || matchSearch40((p.name || '') + ' ' + (p.folder || '') + ' ' + projType59(p), q)) &&
    (_projType59 === 'الكل' || projType59(p) === _projType59) &&
    (_projFolder59 === 'الكل' || (_projFolder59 === 'بدون مجلد' ? !p.folder : p.folder === _projFolder59)));
  projs = projs.slice().sort((a, b) =>
    _projSort59 === 'oldest' ? (a.updatedAt || a.ts || 0) - (b.updatedAt || b.ts || 0)
    : _projSort59 === 'name' ? String(a.name || '').localeCompare(String(b.name || ''), 'ar')
    : (b.updatedAt || b.ts || 0) - (a.updatedAt || a.ts || 0));
  const filtering = q || _projType59 !== 'الكل' || _projFolder59 !== 'الكل';
  const recent = filtering ? [] : allProjs.slice().sort((a, b) => (b.updatedAt || b.ts || 0) - (a.updatedAt || a.ts || 0)).slice(0, 5);
  const opt = (v, cur) => `<option value="${escapeHtml(v)}" ${v === cur ? 'selected' : ''}>${escapeHtml(v)}</option>`;
  return `<div class="home-page-head"><h1>جميع المشروعات 📁</h1><p>${allProjs.length} مشروع — كل واحد ينحفظ تلقائياً</p></div>
  <button class="btn btn-primary home-wide" data-home-open-editor>🦋 متابعة: ${escapeHtml(currentProjectName())}</button>
  <div class="proj-actions59">
    <button class="btn" data-proj-new>＋ مشروع جديد</button>
    <button class="btn" data-home-save>💾 حفظ / تسمية الحالي</button>
    <button class="btn" data-publish-current>🌐 انشر الحالي كقالب</button>
  </div>
  <label class="home-search">${icon('search')}<input type="search" id="projSearch46" placeholder="ابحث عن التصاميم والمجلدات والتحميلات…" value="${escapeHtml(_projQuery46)}"></label>
  <div class="proj-filters59">
    <label>النوع<select id="projType59">${types.map(t => opt(t, _projType59)).join('')}</select></label>
    <label>الفئة<select id="projFolder59">${folders.map(f => opt(f, _projFolder59)).join('')}</select></label>
    <label>تاريخ التعديل<select id="projSort59">
      <option value="recent" ${_projSort59 === 'recent' ? 'selected' : ''}>الأحدث أولاً</option>
      <option value="oldest" ${_projSort59 === 'oldest' ? 'selected' : ''}>الأقدم أولاً</option>
      <option value="name" ${_projSort59 === 'name' ? 'selected' : ''}>حسب الاسم</option></select></label>
    <button class="btn proj-view59" id="projView59" aria-label="تبديل العرض">${_projView59 === 'grid' ? '☰ قائمة' : '⊞ شبكة'}</button>
  </div>
  ${recent.length ? `<div class="home-sec-head"><h2>الأنشطة الأحدث</h2></div>
  <div class="proj-list59">${recent.map(projRow59).join('')}</div>
  <div class="home-sec-head"><h2>جميع العناصر</h2><span class="home-count">${projs.length} مشروع</span></div>` : ''}
  ${projs.length
    ? (_projView59 === 'grid'
      ? `<div class="home-design-grid">${projs.map(projRow59).join('')}</div>`
      : `<div class="proj-list59">${projs.map(projRow59).join('')}</div>`)
    : `<div class="home-empty">🎨<b>${allProjs.length ? 'لا توجد مشاريع مطابقة' : 'لا توجد مشاريع بعد'}</b><span>${allProjs.length ? 'جرّبي بحث أو فلتر ثاني' : 'اضغطي مشروع جديد وابدئي'}</span></div>`}`;
}
document.addEventListener('click', e => {
  const pm = e.target.closest('[data-proj-menu]');
  if (pm) { e.preventDefault(); e.stopPropagation(); projMenu59(pm.dataset.projMenu); }
}, true);
function renderTemplatesPage() {
  const q = tplQuery.trim();
  const normAr = v => (v || '').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
  const nq = normAr(q);
  const list = tplCat === DESIGNER_CAT ? [] : visibleTemplates90().filter(t => (tplCat === 'الكل' || t.cat === tplCat) &&
    (!nq || matchSearch40(t.name + ' ' + t.cat, q)));
  return `<div class="home-page-head"><h1>القوالب</h1><p>${visibleTemplates90().length} قالباً احترافياً جاهزاً</p></div>
  ${ownerHiddenBar90()}
  <label class="home-search">${icon('search')}<input type="search" id="homeTplSearch" placeholder="ابحث في القوالب…" value="${escapeHtml(tplQuery)}"></label>
  ${templateActionsHtml()}
  ${communityTemplatesHtml()}
  ${onlineTemplatesHtml()}
  ${designerGalleryHtml()}
  ${myTemplatesHtml()}
  <div class="cat-chips home-chips">${TEMPLATE_CATEGORIES.map(c =>
    `<button class="cat-chip ${tplCat === c ? 'active' : ''}" data-home-tplcat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}</div>
  <div class="home-sec-head"><h2>${tplCat === DESIGNER_CAT ? '👑 قوالب المصممة — مرفوعة ومحوّلة ومنشورة تلقائياً فوك' : 'استكشاف القوالب'}</h2><span class="home-count">${list.length} قالب</span></div>
  <div class="home-cat-grid">${TEMPLATE_CATEGORIES.filter(c => c !== 'الكل').map(c =>
    `<button class="home-cat ${tplCat === c ? 'active' : ''}" data-home-tplcat="${escapeHtml(c)}">${escapeHtml(c)}<span>${c === DESIGNER_CAT ? designerTplCount() : visibleTemplates90().filter(t => t.cat === c).length} قالب</span></button>`).join('')}</div>
  ${list.length ? `<div class="home-tpl-grid">${list.map(homeTplCard).join('')}</div>`
    : '<div class="home-empty">🔍<b>لا توجد قوالب مطابقة</b><span>جرّبي كلمة ثانية</span></div>'}`;
}


/* ---------- Round60: محادثة Inam المجانية (Cloudflare Workers AI) ---------- */
const CHAT_API = 'https://inam-community.designerinam.workers.dev/chat';
const CHAT_QUICK = [
  ['🤖 صمّم لي', 'صمّم لي دعوة زفاف وردية فخمة'],
  ['💡 فكرة تصميم', 'اعطيني فكرة تصميم احترافية لمنشور إنستغرام، باختصار وبنقاط واضحة'],
  ['✍️ نص إعلان', 'اكتبي نص إعلان قصير وجذاب لخدمة تصميم، مع عنوان قوي'],
  ['🎨 ألوان', 'اقترحي لوحة ألوان فخمة لتصميم بنفسجي وذهبي، مع أكواد الألوان'],
  ['🖼️ وصف صورة', 'اكتبي وصف صورة واحد مفصّل جاهز للتوليد: فراشة ذهبية فوق ورد بنفسجي فخم'],
];
let _chat60 = { msgs: [], busy: false };
function chatBubblesHtml() {
  if (!_chat60.msgs.length) return '<div class="chat-bubble chat-ai">🦋 أهلاً! أنا Inam، أكدر أساعدج بأفكار التصميم ونصوص الإعلانات والألوان ووصف الصور. شنو تريدين اليوم؟</div>';
  return _chat60.msgs.map((m, i) => m.role === 'user'
    ? `<div class="chat-bubble chat-user">${escapeHtml(m.content).replace(/\n/g, '<br>')}</div>`
    : `<div class="chat-bubble chat-ai">${escapeHtml(m.content).replace(/\n/g, '<br>')}
        <div class="chat-actions">
          <button type="button" data-chat-design94="${i}">🤖 صمّم من هذا</button>
          <button type="button" data-chat-gen="${i}">✨ ولّد صورة من هذا</button>
          <button type="button" data-chat-copy="${i}">📋 انسخ</button>
          <button type="button" data-chat-text="${i}">🅰️ ضيف كنص بالتصميم</button>
        </div></div>`).join('') +
    (_chat60.busy ? '<div class="chat-bubble chat-ai chat-typing">Inam تكتب… 🦋</div>' : '');
}
function chatSectionHtml(where) {
  const w = where || 'home';
  return `<div class="inam-chat chat60" data-chat-section="${w}">
    <h3 class="chat-title">💬 محادثة Inam <span>مجانية</span></h3>
    <div class="chat-quick">${CHAT_QUICK.map((q, i) => `<button type="button" data-chat-quick="${i}">${q[0]}</button>`).join('')}</div>
    <div class="chat-log" data-chat-log>${chatBubblesHtml()}</div>
    <div class="chat-input-row">
      <textarea data-chat-input rows="2" placeholder="اسألي Inam… مثال: فكرة تصميم دعوة زفاف"></textarea>
      <button type="button" class="chat-send" data-chat-send ${_chat60.busy ? 'disabled' : ''}>إرسال 💬</button>
    </div>
  </div>`;
}
function refreshChat60() {
  document.querySelectorAll('[data-chat-log]').forEach(log => { log.innerHTML = chatBubblesHtml(); log.scrollTop = log.scrollHeight; });
  document.querySelectorAll('[data-chat-send]').forEach(btn => { btn.disabled = _chat60.busy; });
}
async function sendChat60(text) {
  const content = String(text || '').trim();
  if (!content || _chat60.busy) return;
  /* Round94: طلب تصميم/ترتيب بالمحادثة يروح للمصمم الذكي مباشرة */
  if (/^(صمّم|صمم|صمّمي|صممي|رتّب|رتب|رتّبي|رتبي)\b/.test(content) && typeof botRun94 === 'function') {
    _chat60.msgs.push({ role: 'user', content });
    if (/^(رتّب|رتب)/.test(content) && !isHomeOpen61()) { botArrange94(); _chat60.msgs.push({ role: 'assistant', content: '🤖 رتّبت تصميمج الحالي باحتراف — شوفيه بالمحرر، وتراجع ↩ يرجع القديم إذا ما عجبج.' }); }
    else { const d = botRun94(content); _chat60.msgs.push({ role: 'assistant', content: d ? ('🤖 صممت لج: ' + d.summary + ' — كل طبقة قابلة للتعديل بالمحرر 🦋') : 'اكتبي وصف أوضح وأصمم لج فوراً 🤖' }); }
    refreshChat60(); return;
  }
  _chat60.msgs.push({ role: 'user', content });
  _chat60.busy = true; refreshChat60();
  try {
    const r = await fetch(CHAT_API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: _chat60.msgs.slice(-12) }) });
    const d = await r.json().catch(() => null);
    if (!r.ok || !d || !d.ok) throw new Error(d && d.error === 'rate_limit' || d && d.error === 'quota'
      ? 'خلصت حصة المحادثة المجانية اليوم، جرّبي باجر 🦋' : 'ما وصل رد، تأكدي من النت وجرّبي مرة ثانية');
    _chat60.msgs.push({ role: 'assistant', content: d.reply });
  } catch (e) {
    _chat60.msgs.push({ role: 'assistant', content: '⚠️ ' + (e.message || 'صار خطأ بالاتصال') });
  }
  _chat60.busy = false; refreshChat60();
}
function chatAddAsText60(txt) {
  if (isHomeOpen61()) freshFromHome61('نص Inam 💬');
  const o = newText(state.canvas.width / 2 - 260, state.canvas.height / 2 - 60, String(txt).slice(0, 600), 40, 700);
  o.width = 520; o.align = 'center'; recalcTextH(o);
  state.objects.push(o); state.selection = [o.id];
  openEditor(); renderRight(); renderFloat(); render(); pushHistory();
  toast('انضاف كنص بالتصميم 🅰️', 'type');
}
document.addEventListener('click', e => {
  const q = e.target.closest('[data-chat-quick]');
  if (q) { sendChat60(CHAT_QUICK[+q.dataset.chatQuick][1]); return; }
  if (e.target.closest('[data-chat-send]')) {
    const sec = e.target.closest('[data-chat-section]');
    const ta = sec ? sec.querySelector('[data-chat-input]') : document.querySelector('[data-chat-input]');
    const v = ta ? ta.value : ''; if (ta) ta.value = '';
    sendChat60(v); return;
  }
  const cg = e.target.closest('[data-chat-gen]');
  if (cg) { const m = _chat60.msgs[+cg.dataset.chatGen]; if (m) { PRO.genState.prompt = m.content; PRO.genState.model = 'flux'; generateGallery(m.content); } return; }
  const cc = e.target.closest('[data-chat-copy]');
  if (cc) { const m = _chat60.msgs[+cc.dataset.chatCopy];
    if (m && navigator.clipboard) navigator.clipboard.writeText(m.content).then(() => toast('اننسخ 📋', 'copy')).catch(() => toast('ما كدرت أنسخ', 'x'));
    return; }
  const ct = e.target.closest('[data-chat-text]');
  if (ct) { const m = _chat60.msgs[+ct.dataset.chatText]; if (m) chatAddAsText60(m.content); return; }
});
document.addEventListener('keydown', e => {
  if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-chat-input') && e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault(); const v = e.target.value; e.target.value = ''; sendChat60(v);
  }
});


/* ===== Round 94: 🤖 مصمم Inam الذكي — بوت اختصاص تصميمات محترف =====
   يفهم الوصف (مناسبة/أسلوب/نص)، يختار لوحة ألوان وخطوطاً متناسقة من
   خطوط التطبيق، ويرتّب عناصر حقيقية من مكتبة التطبيق (653 عنصراً)
   بتخطيط احترافي: هوامش، تسلسل بصري، توازن زوايا، تباين مقروء.
   النتيجة طبقات قابلة للتعديل بالكامل — مو صورة مسطّحة.
   ويرتّب أيضاً التصميم الحالي: يصنّف العناوين/النصوص/الصور ويعيد
   توزيعها وتلوينها وتخطيطها باحتراف مع الحفاظ على المحتوى. */
const BOT94_STYLES = {
  gold:   { label: '👑 فخم ذهبي',    bg: ['#1b0738', '#4a0e2e'], dark: true,  ink: '#ffffff', sub: '#e9d5ff', accent: '#d4af37', accent2: '#f5d76e', card: 'rgba(255,255,255,.94)', cardInk: '#2b1055' },
  rose:   { label: '🌸 وردي ناعم',   bg: ['#fff5f7', '#ffe3ec'], dark: false, ink: '#831843', sub: '#be185d', accent: '#d4af37', accent2: '#e53170', card: 'rgba(255,255,255,.95)', cardInk: '#831843' },
  royal:  { label: '🌙 داكن ملكي',   bg: ['#0f0e17', '#2b1055'], dark: true,  ink: '#ffffff', sub: '#cbb8ff', accent: '#d4af37', accent2: '#9d5cff', card: 'rgba(255,255,255,.94)', cardInk: '#1b0738' },
  emerald:{ label: '🌿 أخضر زمردي',  bg: ['#06231c', '#0f4a3a'], dark: true,  ink: '#ffffff', sub: '#c8f7e3', accent: '#d4af37', accent2: '#7ee8c7', card: 'rgba(255,255,255,.95)', cardInk: '#06231c' },
  cream:  { label: '📜 كريمي كلاسيك',bg: ['#fffaf2', '#f7ead2'], dark: false, ink: '#3d2c07', sub: '#8a6d1f', accent: '#b8860b', accent2: '#d4af37', card: 'rgba(255,255,255,.96)', cardInk: '#3d2c07' },
  bold:   { label: '⚡ عصري جريء',   bg: ['#7c3aed', '#e53170'], dark: true,  ink: '#ffffff', sub: '#ffe3ec', accent: '#ffd43b', accent2: '#ff8906', card: 'rgba(255,255,255,.96)', cardInk: '#2b1055' },
  navy:   { label: '💙 كحلي احترافي',bg: ['#0b2a4a', '#0e5a7a'], dark: true,  ink: '#ffffff', sub: '#dbeafe', accent: '#f5d76e', accent2: '#7dd3fc', card: 'rgba(255,255,255,.96)', cardInk: '#0b2a4a' },
};
/* مناسبات: كلمات مفتاحية، عنوان/نص افتراضي، خطوط، عناصر من المكتبة، أسلوب مفضل */
const BOT94_OCCASIONS = [
  { id: 'wedding', label: 'دعوة زفاف', re: /زفاف|عرس|خطوبة|ملكة|عروس/, style: 'rose', headFont: 'DG Jory', bodyFont: 'Amiri',
    title: 'العروس  ♥  العريس', sub: 'بكل الحب والفرح ندعوكم لحضور حفل زفافنا', details: 'يوم ............................  الساعة ............................\nقاعة ............................', pill: '💌 تأكيد الحضور',
    kinds: ['roseframe', 'roses', 'bfly', 'gframe'], frame: 'roseframe' },
  { id: 'grad', label: 'دعوة تخرج', re: /تخرج|خريج|نجاح|تفوق/, style: 'royal', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Amiri',
    title: 'مبروك التخرج 🎓', sub: 'يسعدنا دعوتكم لمشاركتنا فرحة التخرج والنجاح', details: 'الاسم: ............................\nيوم ............................  قاعة ............................', pill: '🎓 دفعة 2026',
    kinds: ['gschool', 'gold85', 'gglitter', 'gframe'], frame: 'gframe' },
  { id: 'ramadan', label: 'تهنئة رمضان', re: /رمضان|صيام|إفطار|سحور|هلال/, style: 'emerald', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Amiri Quran',
    title: 'رمضان كريم 🌙', sub: 'تقبل الله طاعتكم وصيامكم\nوجعل أيامكم نوراً وبركة', details: 'من: ............................\nإلى أغلى الناس', pill: '🌙 كل عام وأنتم بخير',
    kinds: ['ramadan79', 'gislamic', 'rameid', 'gframe'], frame: 'gframe' },
  { id: 'eid', label: 'تهنئة عيد', re: /عيد|أضحى|فطر/, style: 'gold', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Amiri',
    title: 'عيدكم مبارك ✨', sub: 'كل عام وأنتم بخير وصحة وسعادة', details: 'من: ............................', pill: '🎉 عيد سعيد',
    kinds: ['eid', 'rameid', 'gislamic', 'gold85'], frame: 'gframe' },
  { id: 'birthday', label: 'عيد ميلاد', re: /ميلاد|birthday/, style: 'bold', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Cairo',
    title: 'عيد ميلاد سعيد 🎂', sub: 'ندعوكم للاحتفال معنا بيوم مميز لا يُنسى', details: 'يوم ............................  الساعة ............................\nالمكان: ............................', pill: '🎈 بانتظاركم',
    kinds: ['anim', 'gglitter', '3d', 'bfly'], frame: null },
  { id: 'cert', label: 'شهادة تقدير', re: /شهادة|تقدير|شكر|تكريم/, style: 'cream', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Amiri',
    title: 'شهادة تقدير', sub: 'تتقدم الإدارة بخالص الشكر والتقدير إلى', details: 'الاسم الكريم\nتقديراً لجهودها المتميزة وإبداعها الراقي', pill: '🏆 مع أطيب التمنيات',
    kinds: ['gframe', 'lux', 'gold85', 'gschool'], frame: 'gframe' },
  { id: 'book', label: 'غلاف كتاب/كراسة', re: /غلاف|كتاب|كراسة|دفتر|ملزمة|مذكرة/, style: 'gold', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Amiri',
    title: 'عنوان الكتاب', sub: 'وصف قصير يلخص محتوى الكتاب وأهدافه', details: 'الاسم: ............................\nالصف: ............................', pill: '📚 Designer Inam',
    kinds: ['gframe', 'gnature', 'lux', 'bfly'], frame: 'gframe' },
  { id: 'subject', label: 'غلاف مادة دراسية', re: /كيمياء|فيزياء|أحياء|تشريح|عربي|رياضيات|إنجليزي|محاسبة|إدارة/, style: 'navy', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Cairo',
    title: 'ملزمة المادة', sub: 'شرح مبسط وأسئلة وزارية محلولة', details: 'الأستاذ/ة: ............................\nالصف: ............................', pill: '📚 طبعة جديدة',
    kinds: ['chem85', 'phys85', 'bio85', 'arab85', 'acct85', 'mgmt85', 'gschool'], frame: 'gframe' },
  { id: 'sale', label: 'إعلان/تخفيضات', re: /تخفيض|عرض|خصم|إعلان|منتج|متجر|بيع|تسوق/, style: 'bold', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Cairo',
    title: 'تخفيضات كبرى', sub: 'خصم حتى 50% على جميع التصاميم والكراسات', details: 'توصيل سريع • دفع عند الاستلام\nراسلنا خاص للطلب 💌', pill: '🛍️ اطلب الآن',
    kinds: ['gglitter', '3d', 'social', 'business'], frame: null },
  { id: 'food', label: 'مطعم/قهوة', re: /مطعم|قهوة|كافيه|أكل|حلويات|مشروب/, style: 'cream', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Amiri',
    title: 'نكهات لا تُنسى', sub: 'أشهى الأطباق والمشروبات بأجواء راقية', details: 'العنوان: ............................\nللحجز: ............................', pill: '☕ زورونا اليوم',
    kinds: ['roses', 'lux', 'women', 'gframe'], frame: 'roseframe' },
  { id: 'school', label: 'تصميم مدرسي', re: /مدرسة|طالب|معلم|درس|تعليم|أطفال/, style: 'navy', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Cairo',
    title: 'نتعلم ونبدع', sub: 'أنشطة تعليمية ممتعة لكل الطلاب', details: 'المدرسة: ............................\nالصف: ............................', pill: '🎒 عام دراسي سعيد',
    kinds: ['school', 'gschool', 'supplies', 'eng3d'], frame: null },
  { id: 'quote', label: 'اقتباس ملهم', re: /اقتباس|عبارة|حكمة|تحفيز|إلهام/, style: 'royal', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Amiri',
    title: 'الإبداع يبدأ\nبخطوة صغيرة', sub: 'كل يوم فرصة جديدة للنمو والجمال', details: '@2ask4  •  Designer Inam', pill: '🦋 احفظ وشارك',
    kinds: ['bfly', 'gnature', 'gglitter', 'roses'], frame: null },
  { id: 'cv', label: 'سيرة ذاتية', re: /سيرة ذاتية|وظيفة|cv/i, style: 'navy', headFont: 'Cairo', bodyFont: 'Cairo',
    title: 'الاسم الكامل', sub: 'مصممة جرافيك احترافية', details: 'الخبرة: ............................\nالمهارات: تصميم • هوية بصرية • سوشيال ميديا\nللتواصل: ............................', pill: '📄 جاهزة للعمل',
    kinds: ['business', 'acct85', 'mgmt85', 'social'], frame: null },
  { id: 'baby', label: 'مولود جديد', re: /مولود|بيبي|ولادة/, style: 'rose', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Amiri',
    title: 'أهلاً بالمولود 👶', sub: 'رزقنا الله بمولود جميل، الحمد لله على تمام النعمة', details: 'الاسم: ............................\nالتاريخ: ............................', pill: '🍼 باركوا لنا',
    kinds: ['hijabi', 'roses', 'bfly', 'anim'], frame: 'roseframe' },
  { id: 'general', label: 'تصميم احترافي', re: /./, style: 'gold', headFont: 'AL-Gemah-Alhoda', bodyFont: 'Amiri',
    title: 'تصميم يليق بذوقك', sub: 'تفاصيل مدروسة بعناية وألوان متناغمة', details: 'Designer Inam  •  @2ask4', pill: '✨ اطلب تصميمك',
    kinds: ['gnature', 'lux', 'bfly', 'gglitter'], frame: 'gframe' },
];
let _bot94 = { brief: '', style: 'auto', size: 'post', seed: 1, last: null, busy: false };
function _botRng94(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function _botPick94(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
function _botArtPool94(kinds) {
  const all = window.INAM_ELEMENT_ART || [];
  const pool = all.filter(a => kinds.includes(a.kind));
  return pool.length ? pool : all.filter(a => ['gnature', 'lux', 'bfly'].includes(a.kind));
}
function _botParse94(brief) {
  const t = String(brief || '').trim();
  const occ = (/ميلاد|birthday/i.test(t) ? BOT94_OCCASIONS.find(o => o.id === 'birthday') : /كيمياء|فيزياء|أحياء|تشريح|محاسبة|إدارة/.test(t) ? BOT94_OCCASIONS.find(o => o.id === 'subject') : BOT94_OCCASIONS.find(o => o.re.test(t))) || BOT94_OCCASIONS[BOT94_OCCASIONS.length - 1];
  let style = occ.style;
  if (/ذهبي|فخم|ملكي/.test(t)) style = /وردي|ناعم/.test(t) ? 'rose' : 'gold';
  else if (/وردي|ناعم|بناتي/.test(t)) style = 'rose';
  else if (/أخضر|زمردي/.test(t)) style = 'emerald';
  else if (/كريمي|كلاسيك|بيج/.test(t)) style = 'cream';
  else if (/كحلي|أزرق/.test(t)) style = 'navy';
  else if (/عصري|جريء|ملون/.test(t)) style = 'bold';
  else if (/داكن|أسود|بنفسجي/.test(t)) style = 'royal';
  /* نص صريح بين علامات أو بعد عنوان/اسم/مكتوب */
  let title = '';
  const q = t.match(/[«"“]([^»"”]{2,80})[»"”]/) || t.match(/(?:العنوان|عنوانه|مكتوب عليه|باسم|اسمها|اسمه)\s*[:：]?\s*([^\n،.]{2,60})/);
  if (q) title = q[1].trim();
  let size = null;
  if (/ستوري|story/i.test(t)) size = 'story';
  else if (/مربع|انستغرام|إنستغرام|منشور/.test(t)) size = 'post';
  else if (/a4|كراسة|ملزمة/i.test(t)) size = 'a4';
  else if (/غلاف كتاب/.test(t)) size = 'book';
  else if (/عرضي|عرض تقديمي|يوتيوب/.test(t)) size = 'wide';
  return { occ, style, title, size };
}
/* بناء تصميم كامل بطبقات: يرجع {w,h,bg,objs,summary} */
function botDesign94(brief, opts) {
  opts = opts || {};
  const seed = opts.seed || _bot94.seed || 1;
  const rng = _botRng94(seed * 97 + String(brief || '').length * 13 + 7);
  const parsed = _botParse94(brief);
  const occ = parsed.occ;
  const styleKey = (opts.style && opts.style !== 'auto') ? opts.style : parsed.style;
  const st = BOT94_STYLES[styleKey] || BOT94_STYLES.gold;
  const sizes = { post: [1080, 1350], square: [1080, 1080], story: [1080, 1920], a4: [1240, 1754], book: [1200, 1800], wide: [1920, 1080] };
  const sizeKey = opts.size || parsed.size || (occ.id === 'cert' ? 'wide' : occ.id === 'book' || occ.id === 'subject' || occ.id === 'cv' ? 'a4' : 'post');
  const [W, H] = sizes[sizeKey] || sizes.post;
  const landscape = W > H;
  const title = parsed.title || occ.title;
  const layouts = landscape ? ['frame', 'split', 'banner'] : ['arch', 'frame', 'hero', 'split', 'banner', 'card', 'minimal'];
  const layout = layouts[(seed - 1) % layouts.length];
  let pool = _botArtPool94(occ.kinds).filter(a => a.kind !== 'gframe' && a.kind !== 'roseframe');
  if (occ.id === 'subject') { const sk = /كيمياء/.test(brief) ? 'chem85' : /فيزياء/.test(brief) ? 'phys85' : /أحياء/.test(brief) ? 'bio85' : /تشريح/.test(brief) ? 'anat85' : /محاسبة/.test(brief) ? 'acct85' : /إدارة/.test(brief) ? 'mgmt85' : /عربي/.test(brief) ? 'arab85' : null;
    if (sk) { const sp = (window.INAM_ELEMENT_ART || []).filter(a => a.kind === sk); if (sp.length) pool = sp.concat(pool.filter(a => a.kind === 'gschool')); } }
  const frames = (window.INAM_ELEMENT_ART || []).filter(a => a.kind === occ.frame);
  const objs = [];
  const M = Math.round(Math.min(W, H) * .07); /* هامش احترافي */
  const cx = W / 2;
  /* توهج خلفي ناعم */
  objs.push(_sh('ellipse', W * .68, -H * .14, W * .62, W * .62, _gr(st.accent2, st.accent), { op: st.dark ? .18 : .12 }));
  objs.push(_sh('ellipse', -W * .24, H * .8, W * .55, W * .55, _gr(st.accent, st.accent2), { op: st.dark ? .14 : .1 }));
  const addArt = (a, x, y, w, o) => { if (a) objs.push(_art(a.id, Math.round(x), Math.round(y), Math.round(w), o || {})); };
  const pickArt = kind => { const p = kind ? pool.filter(a => a.kind === kind) : pool; return p.length ? _botPick94(rng, p) : null; };
  /* إطار/قوس حسب التخطيط */
  if (layout === 'frame' && frames.length) {
    const f = _botPick94(rng, frames);
    const fw = W * .92, fh = fw * (f.h || 1) / (f.w || 1);
    addArt(f, cx - fw / 2, Math.max(M * .4, (H - fh) / 2), fw);
  } else if (layout === 'arch' || layout === 'hero') {
    objs.push(_sh('rrect', W * .13, H * .07, W * .74, H * .86, 'none', { rad: Math.round(W * .37), stroke: { enabled: true, color: st.accent, width: Math.max(4, W * .006) } }));
    objs.push(_sh('rrect', W * .16, H * .09, W * .68, H * .82, 'none', { rad: Math.round(W * .34), stroke: { enabled: true, color: st.dark ? 'rgba(212,175,55,.5)' : 'rgba(184,134,11,.5)', width: 2 } }));
  } else {
    objs.push(..._fr(W, H, Math.round(M * .62), st.accent));
  }
  if (layout === 'banner') objs.unshift(_sh('rrect', 0, 0, W, H * .32, _gr(st.dark ? st.bg[0] : st.ink, st.accent2, 135), { op: .96 }));
  if (layout === 'split' && !landscape) objs.push(_sh('rrect', 0, H * .62, W, H * .38, st.dark ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.55)', {}));
  if (layout === 'split' && landscape) objs.push(_sh('rrect', W * .62, 0, W * .38, H, st.dark ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.55)', {}));
  /* عناصر متوازنة بالزوايا (مرآة) */
  const decorSize = Math.min(W, H) * (layout === 'minimal' ? .2 : .21);
  const d1 = pickArt(), d2 = pickArt();
  if (layout !== 'minimal') {
    addArt(d1, M * .35, M * .35, decorSize);
    addArt(d2, W - M * .35 - decorSize, M * .35, decorSize, { r: 6 });
    addArt(pickArt(), M * .4, H - M * .4 - decorSize * .8, decorSize * .8, { r: -6 });
    addArt(pickArt(), W - M * .4 - decorSize * .8, H - M * .4 - decorSize * .8, decorSize * .8);
  } else {
    addArt(d1, cx - decorSize / 2, H * .08, decorSize);
    addArt(d2, M * .4, H - M * .4 - decorSize * .7, decorSize * .7, { r: -6 });
    addArt(pickArt(), W - M * .4 - decorSize * .7, H - M * .4 - decorSize * .7, decorSize * .7, { r: 6 });
  }
  if (layout === 'hero') { const hero = pickArt(); const hs = Math.min(W, H) * .32; addArt(hero, cx - hs / 2, H * .04, hs); }
  /* لمعات ذهبية متناثرة بتوازن */
  [[.14,.2],[.86,.24],[.1,.58],[.9,.62],[.2,.86],[.8,.88]].forEach((pt,i)=>{
    const ss = Math.min(W,H)*(i%2?.035:.05);
    objs.push(_sh('star4', W*pt[0]-ss/2, H*pt[1]-ss/2, ss, ss, _gr('#f5d76e','#d4af37'), {op:.9})); });
  /* بطاقة تفاصيل */
  const cardW = Math.min(W * .78, landscape ? W * .56 : W * .8);
  const cardX = landscape && layout === 'split' ? M : cx - cardW / 2;
  const cardY = H * (landscape ? .62 : .66);
  const cardH = H * (landscape ? .24 : .17);
  if (layout === 'card' || layout === 'frame' || layout === 'arch')
    objs.push(_sh('rrect', cardX, cardY, cardW, cardH, st.card, { rad: 36, shadow: _soft }));
  /* نصوص: تسلسل بصري واضح */
  const textX = landscape && layout === 'split' ? M : (layout === 'frame' || layout === 'arch') ? W * .19 : W * .12;
  const textW = landscape && layout === 'split' ? W * .52 : (layout === 'frame' || layout === 'arch') ? W * .62 : W * .76;
  const titleFs = Math.round(Math.min(W, H) * (title.length > 22 ? .08 : title.length > 10 ? .095 : .11));
  const titleY = H * (layout === 'banner' ? .13 : layout === 'hero' ? .4 : landscape ? .22 : .31);
  const titleInk = layout === 'banner' ? '#ffffff' : st.ink;
  objs.push(_tx(occ.label, textX, titleY - titleFs * .85, textW, Math.round(titleFs * .34), st.accent, { font: 'Cairo', w: 800, ls: 2 }));
  const headFont94 = /^[\x00-\x7F\s&♥]+$/.test(title) ? (['wedding','baby'].includes(occ.id) ? 'Great Vibes' : ['cert','book'].includes(occ.id) ? 'Cinzel' : ['sale','birthday'].includes(occ.id) ? 'Bebas Neue' : 'Playfair Display') : occ.headFont;
  objs.push(_tx(title, textX, titleY, textW, titleFs, titleInk, { font: headFont94, w: 700, lh: 1.25,
    shadow: st.dark || layout === 'banner' ? { enabled: true, color: 'rgba(0,0,0,.45)', x: 0, y: 4, blur: 18, opacity: .55 } : { ...NO_SHADOW } }));
  /* فاصل ذهبي بمعين */
  const divY = titleY + titleFs * (title.includes('\n') ? 2.5 : 1.45);
  const divW = Math.min(W, H) * .3, divX = (landscape && layout === 'split') ? textX : cx - divW / 2;
  objs.push(_sh('line', divX, divY, divW, 3, 'none', { stroke: { enabled: true, color: st.accent, width: 3 } }));
  objs.push(_sh('diamond', divX + divW / 2 - 13, divY - 12, 26, 26, _gr(st.accent2, st.accent)));
  objs.push(_tx(occ.sub, textX, divY + titleFs * .32, textW, Math.round(titleFs * .42), st.sub, { font: occ.bodyFont, w: 600, lh: 1.6 }));
  const detInk = (layout === 'card' || layout === 'frame' || layout === 'arch' || layout === 'split') ? st.cardInk : st.sub;
  objs.push(_tx(occ.details, cardX + 30, cardY + cardH * .16, cardW - 60, Math.round(titleFs * .36), detInk, { font: 'Cairo', w: 700, lh: 1.65 }));
  /* زر/كبسولة */
  const pillW = Math.min(W * .52, 560), pillH = Math.round(titleFs * .95);
  const pillX = landscape && layout === 'split' ? M : cx - pillW / 2;
  const pillY = Math.min(H - M - pillH, cardY + cardH + H * .035);
  objs.push(_sh('pill', pillX, pillY, pillW, pillH, _gr(st.accent, st.accent2), { shadow: _soft }));
  objs.push(_tx(occ.pill, pillX, pillY + pillH * .24, pillW, Math.round(titleFs * .42), st.dark ? '#1b0738' : '#ffffff', { font: 'Cairo', w: 900 }));
  objs.push(_tx('Designer Inam 🦋', W * .3, H * .958, W * .4, Math.round(titleFs * .28), st.sub, { font: 'Amiri', w: 600 }));
  return { w: W, h: H, bg: _bgG(st.bg[0], st.bg[1], 160), objs,
    summary: occ.label + ' • أسلوب ' + st.label + ' • تخطيط ' + ({ arch: 'قوس مركزي', frame: 'إطار فخم', hero: 'عنصر بطل', split: 'تقسيم متوازن', banner: 'شريط علوي', card: 'بطاقة تفاصيل', minimal: 'بسيط أنيق' })[layout] +
      ' • خط العنوان ' + (typeof headFont94 !== 'undefined' ? headFont94 : occ.headFont) + ' • ' + objs.filter(o => o.type === 'image').length + ' عناصر من المكتبة' };
}
function botApply94(design, name) {
  detachToNewProject61(name || 'تصميم المصمم الذكي 🤖');
  state.canvas = { width: design.w, height: design.h, bg: design.bg.bg || '#ffffff',
    bgType: 'gradient', pattern: 'none', patternColor: '#d4af37',
    gradient: JSON.parse(JSON.stringify(design.bg.gradient)) };
  const objs = design.objs.map(o => normalizeObj(Object.assign({ id: uid(), locked: false, visible: true }, JSON.parse(JSON.stringify(o)))));
  objs.forEach(o => { if (o.type === 'text') recalcTextH(o); });
  state.pages = [{ id: uid(), name: name || 'تصميم ذكي', objects: objs }];
  state.pageIdx = 0; state.objects = objs; state.selection = [];
  history = []; hi = -1;
  openEditor(); zoomFit(); scheduleFit();
  objs.filter(o => o.type === 'image' && o.src).forEach(o => ensureImage(o.src).then(() => render()));
  renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
}
/* ترتيب التصميم الحالي باحتراف مع الحفاظ على المحتوى */
function botArrange94() {
  const objs = (state.objects || []).filter(o => o.visible !== false && !o.locked);
  if (!objs.length) { toast('التصميم فارغ — ضيفي عناصر ونصوص أولاً ثم اضغطي رتّب تصميمي 🤖', 'x'); return null; }
  const W = state.canvas.width, H = state.canvas.height, M = Math.round(Math.min(W, H) * .07);
  const texts = objs.filter(o => o.type === 'text' && (o.text || '').trim())
    .sort((a, b) => (b.fontSize || 0) - (a.fontSize || 0));
  const images = objs.filter(o => o.type === 'image');
  const shapes = objs.filter(o => o.type === 'shape');
  const st = BOT94_STYLES[_bot94.style !== 'auto' ? _bot94.style : 'gold'];
  /* خلفية متناسقة إذا كانت بيضاء/فاتحة بلا هوية */
  state.canvas.bgType = 'gradient';
  state.canvas.gradient = { type: 'linear', angle: 160, stops: [{ color: st.bg[0], pos: 0 }, { color: st.bg[1], pos: 1 }] };
  /* صور: أكبر صورة بطل أعلى/وسط، والباقي صف متوازن أسفل */
  const sortedImgs = images.slice().sort((a, b) => (b.width * b.height) - (a.width * a.height));
  sortedImgs.forEach((o, i) => {
    const ar = (o.width || 1) / (o.height || 1);
    if (i === 0 && sortedImgs.length <= 3) {
      o.width = Math.round(W * .62); o.height = Math.round(o.width / ar);
      if (o.height > H * .34) { o.height = Math.round(H * .34); o.width = Math.round(o.height * ar); }
      o.x = Math.round((W - o.width) / 2); o.y = Math.round(H * .06); o.rotation = 0;
    } else {
      const cols = Math.min(4, sortedImgs.length - (sortedImgs.length <= 3 ? 1 : 0) || 1);
      const idx = sortedImgs.length <= 3 ? i - 1 : i;
      const cellW = (W - M * 2) / cols;
      o.width = Math.round(cellW * .86); o.height = Math.round(o.width / ar);
      if (o.height > H * .2) { o.height = Math.round(H * .2); o.width = Math.round(o.height * ar); }
      o.x = Math.round(M + idx * cellW + (cellW - o.width) / 2);
      o.y = Math.round(H * .78); o.rotation = idx % 2 ? 3 : -3;
    }
  });
  /* نصوص: عنوان أكبر، ثم فرعي، ثم تفاصيل — محاذاة وسط وخطوط متناسقة */
  let y = H * (sortedImgs.length ? .44 : .16);
  texts.forEach((o, i) => {
    o.width = Math.round(W * .8); o.x = Math.round(W * .1); o.align = 'center'; o.rotation = 0;
    if (i === 0) { o.fontFamily = 'AL-Gemah-Alhoda'; o.fontSize = Math.round(Math.min(W, H) * .11); o.fontWeight = 700; o.color = st.ink; o.lineHeight = 1.25; }
    else if (i === 1) { o.fontFamily = 'Amiri'; o.fontSize = Math.round(Math.min(W, H) * .05); o.fontWeight = 600; o.color = st.sub; o.lineHeight = 1.6; }
    else { o.fontFamily = 'Cairo'; o.fontSize = Math.round(Math.min(W, H) * .042); o.fontWeight = 700; o.color = st.sub; o.lineHeight = 1.65; }
    o.y = Math.round(y); recalcTextH(o);
    y += (o.height || o.fontSize * 1.4) + H * .028;
  });
  /* أشكال زخرفية للزوايا بتوازن */
  shapes.forEach((o, i) => {
    const s = Math.min(W, H) * .12;
    o.width = Math.round(s); o.height = Math.round(s);
    o.x = i % 2 ? W - M - s : M; o.y = i < 2 ? M : H - M - s; o.rotation = 0;
  });
  /* إطار ذهبي إذا ما موجود */
  if (!objs.some(o => o.goldFrame)) {
    const fr = _fr(W, H, Math.round(M * .62), st.accent).map(o => normalizeObj(Object.assign({ id: uid() }, o)));
    state.objects.unshift(...fr);
    if (state.pages[state.pageIdx]) state.pages[state.pageIdx].objects = state.objects;
  }
  state.selection = [];
  renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
  toast('🤖 رتّبت تصميمج باحتراف: عنوان واضح، توازن، ألوان وخطوط متناسقة — تراجع ↩ يرجع القديم', 'sparkle', 6000);
  return { texts: texts.length, images: images.length, shapes: shapes.length };
}
function designerBotHtml94(where) {
  const w = where || 'editor';
  return `<div class="service-card bot94" data-bot94="${w}">
    <h4>🤖 مصمم Inam الذكي <span class="api-tag local">خبير تصميم وتخطيط</span></h4>
    <p class="desc">اكتبي شنو تريدين (مثال: دعوة زفاف وردية باسم سارة وعلي، أو غلاف ملزمة كيمياء ذهبي) وهو يختار العناصر والخطوط والألوان من التطبيق ويرتّبها بتصميم احترافي قابل للتعديل 🦋</p>
    <textarea class="gen-area" data-bot94-brief rows="3" placeholder="مثال: دعوة تخرج فخمة ذهبية باسم نور…">${escapeHtml(_bot94.brief)}</textarea>
    <div class="bot94-row">
      <select data-bot94-style aria-label="الأسلوب">
        <option value="auto" ${_bot94.style === 'auto' ? 'selected' : ''}>🎨 الأسلوب: تلقائي ذكي</option>
        ${Object.entries(BOT94_STYLES).map(([k, v]) => `<option value="${k}" ${_bot94.style === k ? 'selected' : ''}>${v.label}</option>`).join('')}
      </select>
      <select data-bot94-size aria-label="المقاس">
        ${[['post', '📱 منشور 1080×1350'], ['story', '📲 ستوري 1080×1920'], ['square', '⬛ مربع 1080×1080'], ['a4', '📄 A4 / كراسة'], ['book', '📚 غلاف كتاب'], ['wide', '🖥️ عرضي / شهادة']].map(([k, v]) => `<option value="${k}" ${_bot94.size === k ? 'selected' : ''}>${v}</option>`).join('')}
      </select>
    </div>
    <button type="button" class="btn btn-primary gen-go" data-bot94-design>🤖✨ صمّم لي الآن</button>
    <div class="bot94-row">
      <button type="button" class="btn" data-bot94-arrange style="flex:1">🎨 رتّب تصميمي الحالي</button>
      <button type="button" class="btn" data-bot94-variation style="flex:1">🔀 نسخة ثانية مختلفة</button>
    </div>
    <div class="gen-status" data-bot94-status><span class="dot"></span><span>${_bot94.last ? escapeHtml(_bot94.last) : 'جاهز يصمم من عناصر وخطوط التطبيق'}</span></div>
  </div>`;
}
function botRun94(brief, variation) {
  const b = String(brief || _bot94.brief || '').trim();
  if (!b) { toast('اكتبي وصف التصميم أولاً 🤖 مثال: دعوة زفاف وردية', 'x'); return null; }
  _bot94.brief = b;
  if (variation) _bot94.seed = (_bot94.seed || 1) + 1;
  const design = botDesign94(b, { style: _bot94.style, size: _bot94.size, seed: _bot94.seed });
  botApply94(design, '🤖 ' + design.summary.split(' • ')[0]);
  _bot94.last = '✅ صممت: ' + design.summary;
  document.querySelectorAll('[data-bot94-status] span:last-child').forEach(el => { el.textContent = _bot94.last; });
  toast('🤖 ' + _bot94.last + ' — كل طبقة قابلة للتعديل', 'sparkle', 6500);
  return design;
}
document.addEventListener('click', e => {
  const card = e.target.closest('[data-bot94]');
  if (e.target.closest('[data-bot94-design]') && card) {
    const ta = card.querySelector('[data-bot94-brief]');
    _bot94.style = card.querySelector('[data-bot94-style]').value;
    _bot94.size = card.querySelector('[data-bot94-size]').value;
    botRun94(ta ? ta.value : ''); return;
  }
  if (e.target.closest('[data-bot94-variation]') && card) {
    const ta = card.querySelector('[data-bot94-brief]');
    _bot94.style = card.querySelector('[data-bot94-style]').value;
    _bot94.size = card.querySelector('[data-bot94-size]').value;
    botRun94(ta && ta.value.trim() ? ta.value : _bot94.brief, true); return;
  }
  if (e.target.closest('[data-bot94-arrange]')) {
    if (isHomeOpen61()) { toast('افتحي تصميمج أولاً ثم اضغطي رتّب تصميمي 🤖', 'x'); return; }
    if (card) _bot94.style = card.querySelector('[data-bot94-style]').value;
    botArrange94(); return;
  }
  const cd = e.target.closest('[data-chat-design94]');
  if (cd) { const m = _chat60.msgs[+cd.dataset.chatDesign94]; if (m) botRun94(m.content); return; }
});
document.addEventListener('input', e => {
  if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-bot94-brief')) _bot94.brief = e.target.value;
});


function renderInamPage() {
  const g = PRO.genState;
  return `<div class="home-page-head inam-head">
    <div class="home-hero-bfly"><span class="bfly-flap" aria-hidden="true"><span class="bfly-wing bfly-wing-l"></span><span class="bfly-wing bfly-wing-r"></span><span class="bfly-sparkles"></span></span></div>
    <div><h1>Inam <i>AI</i></h1><p>محادثة أفكار ونصوص 💬 وتوليد صور ✨</p></div></div>
  <div class="inam-chat">
    <div class="inam-msg">🦋 أهلاً! أنا Inam، أكدر أنشئ لك صورة احترافية. شنو تريدين اليوم؟</div>
    <div id="inamResults">${genResultsHtml()}</div>
    <div class="gen-status" id="inamStatus"><span class="dot"></span><span id="inamStatusTxt">${PRO.gen.some(x => x.status === 'loading') ? 'جارٍ إنشاء Inam...' : 'جاهزة للإنشاء'}</span></div>
  </div>
  ${chatSectionHtml()}
  ${designerBotHtml94('home')}
  <div class="inam-controls">
    <textarea id="inamPrompt" rows="3" placeholder="صفي الصورة… مثال: ورد طبيعي دقة عالية">${escapeHtml(g.prompt)}</textarea>
    ${genModelToggleHtml('data-inam-model')}
    <button class="btn btn-primary gen-go" data-inam-generate>${icon('sparkle', 'ic-sm')} ✨ أنشئ صورة</button>
    <p class="note inam-note">صورة واحدة بجودة احترافية وحجم على نسبة صفحتك تلقائياً. اضغطي الصورة لإضافتها لتصميمك 🦋</p>
  </div>`;
}
function renderMorePage() {
  return `<div class="home-page-head"><h1>المزيد</h1></div>
  <div class="more-profile">
    <div class="home-hero-bfly"><span class="bfly-flap" aria-hidden="true"><span class="bfly-wing bfly-wing-l"></span><span class="bfly-wing bfly-wing-r"></span><span class="bfly-sparkles"></span></span></div>
    <div><b>Inam Almakki Designer</b><span>مصممة تطبيقات ومواقع وكراسات وفيديوهات 🦋</span></div>
  </div>
  <div class="more-list">
    <button data-more="account"><span>👤 حساب المصممة</span><i>‹</i></button>
    ${typeof isOwner80 === 'function' && isOwner80() ? '<button data-open-moderation style="background:linear-gradient(135deg,#f5d76e,#d4af37);color:#2a1454;font-weight:900"><span>👑 موافقة المسؤولة — مراجعة أعمال المجتمع</span><i>‹</i></button>' : ''}
    <button data-more="brand"><span>🦋 العلامة التجارية</span><i>‹</i></button>
    <button data-more="ai"><span>✨ الإعدادات</span><i>‹</i></button>
    <button data-more="inam"><span>🎨 Inam — إنشاء الصور بالذكاء</span><i>‹</i></button>
    <button data-more="projects"><span>📁 تصاميمك</span><i>‹</i></button>
    <button data-more="pdf"><span>📄 إرفاق PDF وتعديله</span><i>‹</i></button>
    <button data-more="help"><span>❓ المساعدة والاختصارات</span><i>‹</i></button>
    <button data-more="theme"><span>🌙 الموضوع: بنفسجي فخم ذهبي</span><i>✓</i></button>
  </div>
  <p class="app-version home-version">إصدار 2026-12-31 • مصمم ذكي 🤖</p>`;
}
function renderHomeApp() {
  const body = $('#homeBody'); if (!body) return;
  body.innerHTML = homePage === 'designs' ? renderDesignsPage()
    : homePage === 'templates' ? renderTemplatesPage()
    : homePage === 'inam' ? renderInamPage()
    : homePage === 'more' ? renderMorePage()
    : renderHomePage();
  $$('#homeNav [data-home-nav]').forEach(b => b.classList.toggle('active', b.dataset.homeNav === homePage));
  homeWireThumbs(body);
  wireInamPage();
  const hs = $('#homeSearch');
  if (hs) hs.addEventListener('keydown', e => {
    if (e.key === 'Enter') { tplQuery = hs.value; tplCat = 'الكل'; showHomePage('templates'); }
  });
  const ps46 = $('#projSearch46');
  if (ps46) { let deb = null; ps46.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(() => {
    _projQuery46 = ps46.value; const pos = ps46.selectionStart; renderHomeApp();
    const n = $('#projSearch46'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} } }, 220); }); }
  const pt59 = $('#projType59'); if (pt59) pt59.addEventListener('change', () => { _projType59 = pt59.value; renderHomeApp(); });
  const pf59 = $('#projFolder59'); if (pf59) pf59.addEventListener('change', () => { _projFolder59 = pf59.value; renderHomeApp(); });
  const pso59 = $('#projSort59'); if (pso59) pso59.addEventListener('change', () => { _projSort59 = pso59.value; try { localStorage.setItem('inam-proj-sort', _projSort59); } catch (e) {} renderHomeApp(); });
  const pv59 = $('#projView59'); if (pv59) pv59.addEventListener('click', () => { _projView59 = _projView59 === 'grid' ? 'list' : 'grid'; try { localStorage.setItem('inam-proj-view', _projView59); } catch (e) {} renderHomeApp(); });
  const ts = $('#homeTplSearch');
  if (ts) {
    let deb = null;
    ts.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(() => {
      tplQuery = ts.value; const pos = ts.selectionStart; renderHomeApp();
      const n = $('#homeTplSearch'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} }
    }, 220); });
  }
  body.scrollTop = 0;
}
function showHomePage(pageName) {
  homePage = pageName || 'home';
  try { closeMobilePanels(); } catch (e) {}
  $('#homeApp').classList.remove('hidden');
  document.body.classList.add('home-open');
  renderHomeApp();
}
function openEditor(tab) {
  $('#homeApp').classList.add('hidden');
  document.body.classList.remove('home-open');
  invalidateCvRect();
  scheduleFit();
  if (tab && isMobile()) openSheet('left', tab);
  else if (tab) { leftTab = tab; renderLeft(); }
}
function homeBlank(w, h, name) {
  /* Round 61: سجل مشروع جديد حتى لا يُكتب فوق القديم */
  detachToNewProject61(name || 'تصميم جديد 🦋');
  state.canvas = { width: w, height: h, bg: '#ffffff', bgType: 'solid', pattern: 'none', patternColor: '#d4af37',
    gradient: { type: 'linear', angle: 45, stops: [{ color: '#d4af37', pos: 0 }, { color: '#9d5cff', pos: 1 }] } };
  state.pages = [{ id: uid(), name: name || 'الصفحة 1', objects: [] }];
  state.pageIdx = 0; state.objects = state.pages[0].objects; state.selection = [];
  history = []; hi = -1;
  openEditor(); zoomFit(); renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
  toast('تصميم جديد: ' + (name || w + '×' + h) + ' (السابق محفوظ بمشاريعي)', 'plus');
}
function wireInamPage() {
  const ta = $('#inamPrompt'); if (!ta) return;
  ta.addEventListener('input', () => { PRO.genState.prompt = ta.value; });
  wireGenModelToggle('data-inam-model');
}
/* keep Inam page results live while generating */
const _renderGenOrig = renderGen;
renderGen = function () {
  _renderGenOrig();
  const r = $('#inamResults');
  if (r) {
    r.innerHTML = genResultsHtml();
    const busy = PRO.gen.some(g => g.status === 'loading');
    const txt = $('#inamStatusTxt');
    if (txt) txt.textContent = busy ? 'جارٍ إنشاء Inam...' : (PRO.gen.some(g => g.status === 'done') ? 'تم الإنشاء — اضغطي صورة لإضافتها لتصميمك' : 'جاهزة للإنشاء');
    const st = $('#inamStatus'); if (st) st.className = 'gen-status ' + (busy ? 'busy' : '');
  }
};
document.addEventListener('click', e => {
  const nav = e.target.closest('[data-home-nav]');
  if (nav && nav.closest('#homeApp')) { showHomePage(nav.dataset.homeNav); return; }
  if (e.target.closest('[data-home-open-editor]')) { openEditor(); return; }
  const st = e.target.closest('[data-home-start]');
  if (st) {
    const s = HOME_START.find(x => x.id === st.dataset.homeStart);
    if (!s) return;
    if (s.action === 'custom') { freshFromHome61('حجم مخصص 📐'); openSizeModal(); }
    else if (s.action === 'pdf') { freshFromHome61('ملف PDF 📄'); $('#pdfInput')?.click(); }
    else if (s.action === 'videomaker') { freshFromHome61('فيديو قصير 🎬'); openVideoMaker(); }
    else if (s.action === 'upload') pickPhotoForTool('upload');
    else {
      const t = s.tpl && TEMPLATES.find(x => x.id === s.tpl);
      if (t) { detachToNewProject61(t.name); loadTemplate(t);
        if (s.w && (state.canvas.width !== s.w || state.canvas.height !== s.h)) {
          const sx = s.w / state.canvas.width, sy = s.h / state.canvas.height;
          state.objects.forEach(o => { o.x *= sx; o.y *= sy; o.width *= sx; if (o.height) o.height *= sy; if (o.fontSize) o.fontSize *= Math.min(sx, sy); });
          state.canvas.width = s.w; state.canvas.height = s.h; zoomFit(); render();
        }
        openEditor(); toast('بدأنا بـ' + s.label + ' — عدّلي النصوص والعناصر، أو افتحي القوالب للمزيد', 'layout', 5000); }
      else homeBlank(s.w || 1080, s.h || 1080, s.label); /* Round77: كل زر بداية يفتح تصميماً جديداً بمقاسه — لا صفحة قوالب */
    }
    return;
  }
  const tool = e.target.closest('[data-home-tool]');
  if (tool) {
    const id = tool.dataset.homeTool;
    if (QUICK_IMAGE_TOOLS.has(id)) pickPhotoForTool(id);
    else if (id === 'layers') { freshFromHome61('تصميم جديد 🦋'); if (isMobile()) openSheet('right', 'layers'); else { rightTab = 'layers'; renderRight(); } }
    else if (id === 'freeimages') { _freeImgFreshPending = true; openFreeImages(); }
    else if (id === 'qr') { startFreshProjectForTool('رمز QR', 1080, 1080); openQrModal(); }
    else if (id === 'draw') { startFreshProjectForTool('رسم حر ✏️', 1240, 1754); toggleBrush(true); }
    return;
  }
  const ht = e.target.closest('[data-home-template]');
  if (ht) {
    const t = TEMPLATES.find(x => x.id === ht.dataset.homeTemplate);
    if (t) { detachToNewProject61(t.name); loadTemplate(t); openEditor(); }
    return;
  }
  const cat = e.target.closest('[data-home-cat]');
  if (cat) { tplCat = cat.dataset.homeCat; tplQuery = ''; showHomePage('templates'); return; }
  const tc = e.target.closest('[data-home-tplcat]');
  if (tc) { tplCat = tc.dataset.homeTplcat; renderHomeApp(); return; }
  const hp = e.target.closest('[data-home-project]');
  if (hp) { loadProject(+hp.dataset.homeProject); openEditor(); return; }
  const hd = e.target.closest('[data-home-project-del]');
  if (hd) { deleteProject(+hd.dataset.homeProjectDel); renderHomeApp(); return; }
  if (e.target.closest('[data-inam-generate]')) {
    const ta = $('#inamPrompt'); if (ta) PRO.genState.prompt = ta.value;
    generateGallery(PRO.genState.prompt); return;
  }
  const gi = e.target.closest('#inamResults [data-genimg]');
  if (gi) {
    const s = PRO.gen.find(x => x.id === gi.dataset.genimg);
    if (s && s.url) { freshFromHome61('صورة Inam ✨'); addImageToCanvas(s.url, 'صورة Inam', 900, 900); openEditor(); }
    return;
  }
  const more = e.target.closest('[data-more]');
  if (more) {
    const id = more.dataset.more;
    if (id === 'account') openDesignerAccount();
    else if (id === 'brand') { freshFromHome61('تصميم جديد 🦋'); openEditor('elements'); }
    else if (id === 'ai') openSettingsModal();
    else if (id === 'inam') showHomePage('inam');
    else if (id === 'projects') showHomePage('designs');
    else if (id === 'pdf') { freshFromHome61('ملف PDF 📄'); $('#pdfInput')?.click(); }
    else if (id === 'help') $('#helpModal').classList.remove('hidden');
    else if (id === 'theme') toast('الموضوع الحالي: بنفسجي فخم وذهبي 🦋', 'sparkle');
    return;
  }
  if (e.target.closest('[data-home-fab]')) { pickPhotoForTool('upload'); return; }
  if (e.target.closest('[data-home-save]')) { saveProject(); setTimeout(() => { if (homePage === 'designs') renderHomeApp(); }, 600); return; }
  if (e.target.closest('[data-go-home]')) { flushSave(); showHomePage('home'); return; }
});

/* Round 55: draggable home FAB — drag anywhere, position remembered,
   tap (no drag) still opens the gallery via the existing click handler. */
(function initFabDrag(){
  const fab=document.getElementById('homeFabAdd'); if(!fab) return;
  const KEY='inam-fab-pos';
  const clamp=(x,y)=>{const w=fab.offsetWidth||48,h=fab.offsetHeight||48;
    return [Math.max(6,Math.min(x,innerWidth-w-6)),Math.max(6,Math.min(y,innerHeight-h-6))];};
  const place=(x,y)=>{const [cx,cy]=clamp(x,y);
    fab.style.left=cx+'px';fab.style.top=cy+'px';
    fab.style.right='auto';fab.style.bottom='auto';fab.style.insetInlineEnd='auto';};
  try{const p=JSON.parse(localStorage.getItem(KEY)||'null');
    if(p&&isFinite(p.x)&&isFinite(p.y)) place(p.x,p.y);}catch(e){}
  let sx=0,sy=0,ox=0,oy=0,dragging=false,moved=false,suppress=false;
  fab.addEventListener('pointerdown',e=>{
    const r=fab.getBoundingClientRect();
    sx=e.clientX;sy=e.clientY;ox=r.left;oy=r.top;dragging=true;moved=false;
    try{fab.setPointerCapture(e.pointerId)}catch(err){}
  });
  fab.addEventListener('pointermove',e=>{
    if(!dragging) return;
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(!moved&&Math.hypot(dx,dy)<8) return;
    moved=true;fab.classList.add('dragging');e.preventDefault();
    place(ox+dx,oy+dy);
  },{passive:false});
  const end=e=>{
    if(!dragging) return; dragging=false;fab.classList.remove('dragging');
    if(moved){suppress=true;const r=fab.getBoundingClientRect();
      try{localStorage.setItem(KEY,JSON.stringify({x:Math.round(r.left),y:Math.round(r.top)}))}catch(err){}
      setTimeout(()=>{suppress=false},350);}
  };
  fab.addEventListener('pointerup',end);
  fab.addEventListener('pointercancel',end);
  fab.addEventListener('click',e=>{
    if(suppress){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();suppress=false;}
  },true);
  fab.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('resize',()=>{const r=fab.getBoundingClientRect();
    if(fab.style.left) place(r.left,r.top);});
})();

function initHomeNav() {
  /* home button in editor: topbar + mobile bar */
  const top = $('#topbar');
  if (top && !$('#btnHome')) {
    const b = document.createElement('button');
    b.className = 'btn-icon btn-home'; b.id = 'btnHome'; b.dataset.goHome = '1';
    b.title = 'الصفحة الرئيسية'; b.setAttribute('aria-label', 'الصفحة الرئيسية');
    b.innerHTML = icon('home') || '🏠';
    top.insertBefore(b, top.firstChild);
  }
  const mb = $('#mobileBar');
  if (mb && !mb.querySelector('[data-go-home]')) {
    const b = document.createElement('button');
    b.className = 'mb-btn'; b.dataset.goHome = '1';
    b.innerHTML = `<span class="mb-ic">${icon('home')}</span><span class="mb-tx">الرئيسية</span>`;
    mb.insertBefore(b, mb.firstChild);
  }
  showHomePage('home');
}

/* =====================================================================
   ONLINE TEMPLATES (round 21) — publish/import templates via her own
   GitHub repo (jojhylo-ctrl/designer-inam) as free template cloud.
   Token stored on device only, never embedded/logged.
   ===================================================================== */
const GH_REPO = 'jojhylo-ctrl/designer-inam';
const GH_API = 'https://api.github.com/repos/' + GH_REPO + '/contents/';
const GH_PAGES = 'https://jojhylo-ctrl.github.io/designer-inam/';
const KEY_GH_TOKEN = 'inam-gh-publish-token';
const KEY_MY_TEMPLATES = 'inam-my-templates';
const KEY_ONLINE_CACHE = 'inam-online-templates-cache';
let onlineTpls = null;       /* null=not loaded, []=empty */
let onlineTplState = 'idle'; /* idle|loading|ok|error */
let onlineTplMsg = '';
let _onlineFetchStarted = false;

function getGhToken() { try { return cleanApiKey(localStorage.getItem(KEY_GH_TOKEN) || ''); } catch { return ''; } }
function setGhToken(v) { try { localStorage.setItem(KEY_GH_TOKEN, cleanApiKey(v)); } catch {} }
function b64EncodeUtf8(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function b64DecodeUtf8(b64) {
  const bin = atob(String(b64 || '').replace(/\s/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
function tplSlug(name) {
  const s = String(name || 'template').trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, '');
  return (s || 'template').slice(0, 40);
}
/* Round 67: مصغّرات عالية الدقة (كانت 240px وتتعرض بعرض الشاشة فتبكسل) */
function hiResThumb67(canvas, objects) {
  try {
    if (!canvas || !canvas.width || !canvas.height) return '';
    const longest = 880;
    const scale = Math.min(1, longest / Math.max(canvas.width, canvas.height));
    const w = Math.max(40, Math.round(canvas.width * scale));
    const h = Math.max(40, Math.round(canvas.height * scale));
    const tc = document.createElement('canvas');
    tc.width = w; tc.height = h;
    const ctx = tc.getContext('2d');
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
    ctx.scale(w / canvas.width, h / canvas.height);
    renderScene(ctx, objects || [], canvas.width, canvas.height, canvas);
    let url = tc.toDataURL('image/jpeg', 0.86);
    if (url.length > 200000) url = tc.toDataURL('image/jpeg', 0.76);
    if (url.length > 200000) { /* صغّر للنصف حتى ما تثقل الذاكرة */
      const tc2 = document.createElement('canvas');
      tc2.width = Math.round(w * 0.7); tc2.height = Math.round(h * 0.7);
      const c2 = tc2.getContext('2d');
      c2.imageSmoothingEnabled = true; c2.imageSmoothingQuality = 'high';
      c2.drawImage(tc, 0, 0, tc2.width, tc2.height);
      url = tc2.toDataURL('image/jpeg', 0.8);
    }
    return url;
  } catch { return ''; }
}
function makeDesignThumb(canvas, objects) { return hiResThumb67(canvas, objects); }
/* تجديد مصغّرات المشاريع القديمة من بيانات التصميم نفسها */
const _thumbUpgrade67 = new Set();
let _thumbUpgrading67 = false;
async function upgradeProjectThumbs67() {
  if (_thumbUpgrading67) return;
  _thumbUpgrading67 = true;
  try {
    const projs = loadProjects();
    const todo = projs.filter(p => p && p.canvas && p.pages && p.pages[0] && p.thumbV !== 67 && !_thumbUpgrade67.has(p.id));
    let changed = false;
    for (const p of todo.slice(0, 12)) {
      _thumbUpgrade67.add(p.id);
      const objs = JSON.parse(JSON.stringify((p.pages[0] || {}).objects || []));
      objs.forEach(o => { if (!o.src && o.galId && typeof _galSrc === 'function') o.src = _galSrc(o.galId); });
      const srcs = [...new Set(objs.filter(o => o.type === 'image' && o.src && !imgCache.has(o.src)).map(o => o.src))].slice(0, 14);
      if (srcs.length && typeof ensureImage === 'function')
        await Promise.all(srcs.map(src => ensureImage(src, 9000).catch(() => null)));
      const url = hiResThumb67(p.canvas, objs);
      if (url && url.length > 2000) {
        p.thumb = url; p.thumbV = 67; changed = true;
        document.querySelectorAll('img[data-proj-thumb67="' + p.id + '"]').forEach(im => { im.src = url; });
      }
    }
    if (changed) saveProjectsList(projs);
  } catch (e) {}
  _thumbUpgrading67 = false;
}
function scheduleThumbUpgrade67() { setTimeout(() => { upgradeProjectThumbs67(); }, 350); }
const KEY_DESIGNER_NAME = 'inam-designer-name';
function designerName() { try { return localStorage.getItem(KEY_DESIGNER_NAME) || 'Designer Inam'; } catch { return 'Designer Inam'; } }
function setDesignerName(v) { try { localStorage.setItem(KEY_DESIGNER_NAME, String(v || '').trim() || 'Designer Inam'); } catch {} }
/* ---- 👤 حساب المصممة: تسجيل بالاسم والإيميل (هوية وتواصل، بدون كلمة سر) ---- */
const KEY_DESIGNER_EMAIL = 'inam-designer-email';
const KEY_MY_PUBLISHED = 'inam-my-published-count';
function designerEmail() { try { return localStorage.getItem(KEY_DESIGNER_EMAIL) || ''; } catch { return ''; } }
function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); }
function myPublishedCount() { try { return +(localStorage.getItem(KEY_MY_PUBLISHED) || 0); } catch { return 0; } }
function bumpMyPublished() { try { localStorage.setItem(KEY_MY_PUBLISHED, String(myPublishedCount() + 1)); } catch {} }
let _accountResolve = null;
function openDesignerAccount(welcome) {
  const old = $('#designerAccountModal'); if (old) old.remove();
  const registered = validEmail(designerEmail());
  const m = document.createElement('div');
  m.id = 'designerAccountModal';
  if (welcome) { m.className = 'splash74'; m.dataset.gate = '1'; } else m.className = 'modal';
  const bfly74 = '<div class="splash74-bfly"><span class="bfly-flap" role="img" aria-label="فراشة Inam الذهبية ترفرف"><span class="bfly-wing bfly-wing-l"></span><span class="bfly-wing bfly-wing-r"></span><span class="bfly-sparkles" aria-hidden="true"></span></span></div>';
  if (welcome) {
    const savedName74 = (localStorage.getItem(KEY_DESIGNER_NAME) || '').trim();
    m.innerHTML = `<div class="splash74-inner">
      ${bfly74}
      <h1>Inam Almakki <i>Designer</i></h1>
      <p class="splash74-sub">أهلاً بيج بعالم التصميم 🦋<br>شنو تحب يكون اسمك داخل التطبيق؟</p>
      <div class="splash74-card">
        <label for="accName">شنو تحب يكون اسمك داخل التطبيق؟ 👑</label>
        <input type="text" id="accName" autocomplete="name" placeholder="مثال: إنعام" value="${escapeHtml(savedName74)}">
        <label for="accEmail" style="margin-top:14px">الإيميل 📧</label>
        <input type="email" id="accEmail" dir="ltr" autocomplete="email" placeholder="name@example.com" value="${escapeHtml(designerEmail())}">
        <button class="splash74-enter" id="accSave">🦋 دخول التطبيق</button>
        <button class="splash74-google" id="accGoogle">🔵 الدخول بحساب Google</button>
        <p class="splash74-note">التسجيل للهوية والتواصل فقط — بدون كلمة سر وبدون رمز تحقق، وإيميلج ما يظهر للعامة.</p>
      </div>
      <p class="splash74-version">إصدار 2026-12-31 • مصمم ذكي 🤖</p>
    </div>`;
  } else {
  m.innerHTML = `<div class="box">
    <button class="btn btn-icon close-x" data-acc-close>✕</button>
    <h3>👤 حساب المصممة</h3>
    ${registered ? `<p class="size-note">👑 <b>${escapeHtml(designerName())}</b><br>📧 ${escapeHtml(designerEmail())}<br>🏆 أعمال أرسلتيها للنشر: <b>${myPublishedCount()}</b></p>` : ''}
    <p class="size-note">${registered ? 'عدّلي اسمج أو إيميلج:' : 'سجّلي اسمج وإيميلج حتى تنشرين أعمالج بمعرض المصممين باسمج 👑'} التسجيل للهوية والتواصل فقط — بدون كلمة سر وبدون رمز تحقق، وإيميلج ما يظهر للعامة، يوصل بس لصاحبة التطبيق ويا عملج للمراجعة.</p>
    <button class="btn" id="accGoogle" style="width:100%;min-height:52px;margin-bottom:12px;font-weight:800">🔵 التسجيل بحساب Google</button>
    <div class="size-field" style="margin-bottom:12px"><label>اسم المصممة 👑</label>
      <input type="text" id="accName" value="${escapeHtml(designerName())}"></div>
    <div class="size-field" style="margin-bottom:14px"><label>الإيميل 📧</label>
      <input type="email" id="accEmail" dir="ltr" placeholder="name@example.com" value="${escapeHtml(designerEmail())}"></div>
    <div style="display:flex;gap:10px">
      <button class="btn" style="flex:1" data-acc-close>إلغاء</button>
      ${registered ? '<button class="btn btn-danger" style="flex:1" id="accLogout">تسجيل خروج</button>' : ''}
      <button class="btn btn-primary" style="flex:1.4" id="accSave">${registered ? 'حفظ التعديل' : '✅ تسجيل'}</button>
    </div></div>`;
  }
  document.body.appendChild(m);
  const done = v => { if (m.classList.contains('splash74')) { m.classList.add('splash74-out'); setTimeout(() => m.remove(), 420); } else m.remove(); try { localStorage.setItem('inam-welcome-seen', '1'); } catch {}
    if (typeof renderHomeApp === 'function') try { renderHomeApp(); } catch {}
    if (_accountResolve) { const r = _accountResolve; _accountResolve = null; r(v); } };
  m.querySelectorAll('[data-acc-close]').forEach(b => b.addEventListener('click', () => done(false)));
  const lo = m.querySelector('#accLogout');
  if (lo) lo.addEventListener('click', () => {
    try { localStorage.removeItem(KEY_DESIGNER_EMAIL); } catch {}
    toast('تم تسجيل الخروج 👤', 'check'); done(false); setTimeout(() => openDesignerAccount(true), 350);
  });
  m.querySelectorAll('#accName,#accEmail').forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); m.querySelector('#accSave').click(); } }));
  m.querySelector('#accSave').addEventListener('click', () => {
    const name = m.querySelector('#accName').value.trim();
    const email = m.querySelector('#accEmail').value.trim().toLowerCase();
    if (!name) { toast('اكتبي اسم المصممة 👑', 'x'); return; }
    if (!validEmail(email)) { toast('الإيميل غير صحيح — تأكدي منه 📧', 'x'); return; }
    setDesignerName(name);
    try { localStorage.setItem(KEY_DESIGNER_EMAIL, email); } catch {}
    toast('🎉 أهلاً بيج ' + name + '! حسابج جاهز للنشر 👑', 'check', 6000);
    done(true);
  });
  m.querySelector('#accGoogle').addEventListener('click', () => {
    const bridge = window.AndroidBridge;
    if (!bridge || typeof bridge.getGoogleAccount !== 'function') {
      toast('اختيار حساب Google يشتغل داخل التطبيق — أو اكتبي إيميلج يدوياً 📧', 'x', 6000); return;
    }
    toast('اختاري حساب Google من القائمة 🔵', 'sparkle', 5000);
    const id = 'g' + Date.now() + '_' + Math.floor(Math.random() * 1e9);
    window.__inamGoogleCbs = window.__inamGoogleCbs || {};
    window.__inamGoogleCb = (cbId, email) => {
      const cb = window.__inamGoogleCbs[cbId]; delete window.__inamGoogleCbs[cbId];
      if (cb) cb(email || '');
    };
    window.__inamGoogleCbs[id] = email => {
      if (!validEmail(email)) { toast('ما اخترتي حساب — اكتبي إيميلج يدوياً 📧', 'x', 6000); return; }
      m.querySelector('#accEmail').value = email.toLowerCase();
      const nameEl = m.querySelector('#accName');
      if (!nameEl.value.trim() || nameEl.value.trim() === 'Designer Inam') {
        // keep owner's brand name if already set; otherwise derive from email
        if (designerName() === 'Designer Inam' && !localStorage.getItem(KEY_DESIGNER_NAME)) nameEl.value = email.split('@')[0];
      }
      m.querySelector('#accSave').click();
    };
    try { bridge.getGoogleAccount(id); } catch (e) { toast('تعذّر فتح قائمة حسابات Google — اكتبي إيميلج يدوياً 📧', 'x', 6000); }
  });
  setTimeout(() => { const i = m.querySelector(welcome || registered ? '#accName' : '#accEmail'); if (i) i.focus(); }, 60);
}

/* round74: شاشة ترحيب سريعة للمسجّلات — تختفي وحدها أو بلمسة */
function showSplashGreeting74() {
  if (document.getElementById('splashGreet74')) return;
  const first = (designerName() || '').trim().split(' ')[0];
  const d = document.createElement('div');
  d.id = 'splashGreet74'; d.className = 'splash74';
  d.innerHTML = `<div class="splash74-inner">
    <div class="splash74-bfly"><span class="bfly-flap" role="img" aria-label="فراشة Inam الذهبية ترفرف"><span class="bfly-wing bfly-wing-l"></span><span class="bfly-wing bfly-wing-r"></span><span class="bfly-sparkles" aria-hidden="true"></span></span></div>
    <h1>Inam Almakki <i>Designer</i></h1>
    <p class="splash74-greet">أهلاً بيج ${escapeHtml(first)} 🦋</p>
    <p class="splash74-version">إصدار 2026-12-31 • مصمم ذكي 🤖</p>
  </div>`;
  document.body.appendChild(d);
  const hide = () => { d.classList.add('splash74-out'); setTimeout(() => d.remove(), 420); };
  d.addEventListener('click', hide);
  setTimeout(hide, 1500);
}
function ensureDesignerAccount() {
  if (validEmail(designerEmail())) return Promise.resolve(true);
  toast('👤 سجّلي حساب المصممة أول مرة حتى تنشرين عملج باسمج', 'sparkle', 6000);
  return new Promise(resolve => { _accountResolve = resolve; openDesignerAccount(); });
}
function serializeCurrentDesign(name, cat) {
  const pages = JSON.parse(JSON.stringify(pdfStripPages(state.pages)));
  return {
    inamTemplate: 1,
    id: tplSlug(name) + '-' + Date.now().toString(36),
    name: name || 'قالب Inam', cat: cat || 'عام', ts: Date.now(), designer: designerName(),
    canvas: JSON.parse(JSON.stringify(state.canvas)),
    pages, pageIdx: 0,
    thumb: makeDesignThumb(state.canvas, state.objects),
  };
}
/* Accept: our format, {canvas,pages}, builtin-like {name,w,h,bg,objs}, {template:{...}} */
function normalizeTemplateData(d) {
  if (!d || typeof d !== 'object') return null;
  if (d.template && typeof d.template === 'object') d = d.template;
  if (Array.isArray(d.objs) && d.w && d.h) {
    const bg = d.bg || {};
    return {
      inamTemplate: 1, id: d.id || (tplSlug(d.name) + '-' + Date.now().toString(36)),
      name: d.name || 'قالب مستورد', cat: d.cat || 'عام', ts: d.ts || Date.now(), designer: d.designer || '',
      canvas: { width: d.w, height: d.h, bg: bg.bg || '#ffffff',
        bgType: bg.type === 'gradient' ? 'gradient' : 'solid',
        pattern: d.pattern || 'none', patternColor: d.patternColor || 'rgba(212,175,55,.35)',
        gradient: bg.gradient ? JSON.parse(JSON.stringify(bg.gradient)) : { type: 'linear', angle: 45, stops: [{ color: '#6d5ef0', pos: 0 }, { color: '#9d5cff', pos: 1 }] } },
      pages: [{ id: uid(), name: d.name || 'صفحة 1', objects: JSON.parse(JSON.stringify(d.objs)) }],
      pageIdx: 0, thumb: d.thumb || '',
    };
  }
  if (d.canvas && Array.isArray(d.pages) && d.pages.length) {
    return {
      inamTemplate: 1, id: d.id || (tplSlug(d.name) + '-' + Date.now().toString(36)),
      name: d.name || 'قالب مستورد', cat: d.cat || 'عام', ts: d.ts || Date.now(), designer: d.designer || '',
      canvas: d.canvas, pages: d.pages, pageIdx: 0, thumb: d.thumb || '',
    };
  }
  return null;
}
function loadDesignData(d) {
  const t = normalizeTemplateData(d);
  if (!t) { toast('ملف القالب غير صالح', 'x'); return false; }
  state.canvas = JSON.parse(JSON.stringify(t.canvas));
  state.pages = normalizePages(JSON.parse(JSON.stringify(pdfStripPages(t.pages))), state.canvas);
  state.pageIdx = 0;
  state.objects = state.pages[0].objects;
  state.selection = [];
  state.objects.filter(o => o.type === 'image' && o.src).forEach(o => ensureImage(o.src).then(() => render()));
  zoomFit(); renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
  toast('تم فتح القالب: ' + t.name, 'layout');
  return true;
}
/* ---- my templates (local) ---- */
function loadMyTemplates() { try { const v = JSON.parse(localStorage.getItem(KEY_MY_TEMPLATES) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
function saveMyTemplates(list) {
  try { localStorage.setItem(KEY_MY_TEMPLATES, JSON.stringify(list)); return true; }
  catch { toast('تعذّر الحفظ — مساحة الجهاز ممتلئة (القالب كبير؟)', 'x', 6000); return false; }
}
function addMyTemplate(data) {
  const t = normalizeTemplateData(data);
  if (!t) { toast('ملف القالب غير صالح', 'x'); return null; }
  if (!t.thumb) t.thumb = makeDesignThumb(t.canvas, (t.pages[0] || {}).objects);
  const list = loadMyTemplates().filter(x => x.id !== t.id);
  list.unshift(t);
  if (!saveMyTemplates(list.slice(0, 60))) return null;
  return t;
}
/* ---- GitHub publish ---- */
function ghHeaders(token) {
  return { 'Authorization': 'Bearer ' + token, 'Accept': 'application/vnd.github+json',
    'Content-Type': 'application/json', 'X-GitHub-Api-Version': '2022-11-28' };
}
function ghErrorAr(status, body) {
  const m = apiErrText(body);
  if (status === 401) return 'مفتاح النشر غير صحيح أو منتهي (401) — أنشئي مفتاحاً جديداً من GitHub';
  if (status === 403) return 'المفتاح لا يملك صلاحية الكتابة (403) — تأكدي أن Contents = Read and write لمستودع designer-inam';
  if (status === 404) return 'المستودع أو الفرع غير موجود (404) — تأكدي أن المفتاح مخصص لمستودع designer-inam';
  if (status === 409) return 'تعارض أثناء النشر (409) — حاولي مرة ثانية';
  if (status === 422) return 'GitHub رفض الطلب (422): ' + m.slice(0, 140);
  if (status >= 500) return 'عطل مؤقت عند GitHub (' + status + ') — حاولي بعد قليل';
  return 'خطأ GitHub (' + status + '): ' + m.slice(0, 140);
}
async function ghGetFile(path, token) {
  const res = await httpJson(GH_API + path.split('/').map(encodeURIComponent).join('/') + '?ref=main', { method: 'GET', headers: ghHeaders(token) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(ghErrorAr(res.status, res.body));
  return res.data; /* {sha, content(base64), ...} */
}
async function ghPutFile(path, text, message, token, sha) {
  const body = { message, content: b64EncodeUtf8(text), branch: 'main' };
  if (sha) body.sha = sha;
  const res = await httpJson(GH_API + path.split('/').map(encodeURIComponent).join('/'), { method: 'PUT', headers: ghHeaders(token), body });
  if (!res.ok) throw new Error(ghErrorAr(res.status, res.body));
  return res.data;
}
async function publishTemplateData(data) {
  const t = normalizeTemplateData(data);
  if (!t) { toast('بيانات القالب غير صالحة', 'x'); return false; }
  const token = getGhToken();
  if (!token) {
    toast('نشر GitHub خاص بصاحبة التطبيق 🔑 — انشري عملج للمجتمع 🏆', 'x', 7000);
    openSettingsModal();
    return false;
  }
  const json = JSON.stringify(t);
  const mb = json.length / 1048576;
  if (mb > 8) { toast('القالب كبير جداً (' + mb.toFixed(1) + 'MB) — قلّلي الصور الكبيرة قبل النشر', 'x', 8000); return false; }
  if (mb > 2) toast('⚠️ القالب كبير (' + mb.toFixed(1) + 'MB) — النشر قد يأخذ وقتاً', 'x', 5000);
  toast('🌐 جارٍ نشر القالب «' + t.name + '»...', 'upload', 6000);
  try {
    const file = 'templates/' + t.id + '.json';
    const existing = await ghGetFile(file, token);
    await ghPutFile(file, json, 'Publish Inam template: ' + t.name, token, existing && existing.sha);
    /* update index (retry once on conflict) */
    let done = false, lastErr = null;
    for (let attempt = 0; attempt < 2 && !done; attempt++) {
      try {
        const idxFile = await ghGetFile('templates/index.json', token);
        let idx = { templates: [] };
        if (idxFile && idxFile.content) {
          try { const p = JSON.parse(b64DecodeUtf8(idxFile.content)); idx = Array.isArray(p) ? { templates: p } : p; } catch {}
        }
        if (!Array.isArray(idx.templates)) idx.templates = [];
        const entry = { id: t.id, name: t.name, cat: t.cat, ts: t.ts, designer: t.designer || designerName(), file,
          thumb: (t.thumb && t.thumb.length < 60000) ? t.thumb : '' };
        idx.templates = [entry, ...idx.templates.filter(x => x && x.id !== t.id)];
        await ghPutFile('templates/index.json', JSON.stringify(idx, null, 1),
          'Update Inam templates index: ' + t.name, token, idxFile && idxFile.sha);
        done = true;
      } catch (e) { lastErr = e; if (!/409|تعارض/.test(e.message || '')) throw e; }
    }
    if (!done) throw lastErr || new Error('تعذّر تحديث فهرس القوالب');
    toast('🎉 مبروك ' + (t.designer || designerName()) + '! نُشر قالبج «' + t.name + '» أونلاين — يظهر بمعرض المصممين بعد دقيقة تقريباً 🏆', 'check', 9000);
    confettiCelebrate();
    _onlineFetchStarted = false;
    return true;
  } catch (e) {
    toast('تعذّر النشر — ' + ((e && e.message) || e), 'x', 10000);
    return false;
  }
}
/* publish dialog: name + category */
function openPublishDialog(getData, defaultName) {
  const old = $('#publishTplModal'); if (old) old.remove();
  const m = document.createElement('div');
  m.id = 'publishTplModal'; m.className = 'modal';
  const cats = TEMPLATE_CATEGORIES.filter(c => c !== 'الكل');
  m.innerHTML = `<div class="box">
    <button class="btn btn-icon close-x" data-pub-close>✕</button>
    <h3>🌐 انشر كقالب أونلاين</h3>
    <p class="size-note">🏆 «انشر عملك للمجتمع»: أي مصممة تكدر تنشر بدون أي مفتاح — العمل يوصل لصاحبة التطبيق للمراجعة، وبعد الموافقة يظهر بمعرض المصممين للجميع. نشر GitHub خاص بصاحبة الموقع.</p>
    <div class="size-field" style="margin-bottom:12px"><label>اسم القالب</label>
      <input type="text" id="pubTplName" value="${escapeHtml(defaultName || 'قالب Inam')}"></div>
    <div class="size-field" style="margin-bottom:12px"><label>اسم المصممة 👑 (يظهر على القالب: بتصميم…)</label>
      <input type="text" id="pubDesigner" value="${escapeHtml(designerName())}"></div>
    <div class="size-field" style="margin-bottom:14px"><label>الفئة</label>
      <select id="pubTplCat">${cats.map(c => `<option>${escapeHtml(c)}</option>`).join('')}<option>عام</option></select></div>
    <div style="display:flex;gap:10px">
      <button class="btn" style="flex:1" data-pub-close>إلغاء</button>
      <button class="btn btn-primary" style="flex:1.4" id="pubTplGo">🏆 انشر عملك للمجتمع</button>
      ${getGhToken() ? '<button class="btn" style="flex:1" id="pubTplGithub">🌐 نشر GitHub (الموقع)</button>' : ''}
    </div></div>`;
  document.body.appendChild(m);
  m.querySelectorAll('[data-pub-close]').forEach(b => b.addEventListener('click', () => m.remove()));
  m.querySelector('#pubTplGo').addEventListener('click', async () => {
    if (!(await ensureDesignerAccount())) return;
    const name = m.querySelector('#pubTplName').value.trim() || 'قالب Inam';
    const cat = m.querySelector('#pubTplCat').value;
    setDesignerName(m.querySelector('#pubDesigner').value);
    m.remove();
    const data = getData(name, cat);
    if (data) await submitCommunityTemplate(data);
  });
  const ghBtn = m.querySelector('#pubTplGithub'); if (ghBtn) ghBtn.addEventListener('click', async () => {
    const name = m.querySelector('#pubTplName').value.trim() || 'قالب Inam';
    const cat = m.querySelector('#pubTplCat').value;
    setDesignerName(m.querySelector('#pubDesigner').value);
    m.remove();
    const data = getData(name, cat);
    if (data) await publishTemplateData(data);
  });
  setTimeout(() => { const i = m.querySelector('#pubTplName'); i.focus(); i.select(); }, 30);
}
function publishCurrentDesign() {
  maybeOfferConvertBeforePublish();
  const wm = watermarkSettings();
  if (wm.on) toast('🦋 علامتك المائية مفعّلة — تظهر على التصدير، والقالب المنشور يبقى نظيفاً للطالبات', 'check', 6000);
  openPublishDialog((name, cat) => serializeCurrentDesign(name, cat),
    (state.pages[state.pageIdx] && state.pages[state.pageIdx].name) || 'قالب Inam');
}
/* ---- online templates fetch ---- */
async function fetchOnlineTemplates(force) {
  if (onlineTplState === 'loading') return;
  if (!force && onlineTpls) return;
  onlineTplState = 'loading'; onlineTplMsg = '';
  try {
    const res = await httpJson(GH_PAGES + 'templates/index.json?t=' + Date.now(), { method: 'GET' });
    if (res.status === 404) { onlineTpls = []; onlineTplState = 'ok'; onlineTplMsg = 'لا توجد قوالب منشورة بعد — انشري أول قالب 🌐'; }
    else if (!res.ok) throw new Error('HTTP ' + res.status);
    else {
      const p = res.data;
      onlineTpls = Array.isArray(p) ? p : ((p && p.templates) || []);
      onlineTplState = 'ok';
      try { localStorage.setItem(KEY_ONLINE_CACHE, JSON.stringify(onlineTpls)); } catch {}
    }
  } catch (e) {
    onlineTplState = 'error';
    onlineTplMsg = 'تعذّر جلب القوالب أونلاين — تأكدي من الإنترنت ثم اضغطي تحديث';
    if (!onlineTpls) {
      try { onlineTpls = JSON.parse(localStorage.getItem(KEY_ONLINE_CACHE) || '[]'); } catch { onlineTpls = []; }
      if (onlineTpls.length) onlineTplMsg += ' (عرض آخر نسخة محفوظة)';
    }
  }
  if (homePage === 'templates' && !$('#homeApp').classList.contains('hidden')) renderHomeApp();
  if (typeof leftTab !== 'undefined' && leftTab === 'templates') renderLeft();
}
async function openOnlineTemplate(id) {
  const entry = (onlineTpls || []).find(x => x.id === id);
  if (!entry) return;
  toast('🌐 جارٍ تحميل القالب «' + entry.name + '»...', 'download', 5000);
  try {
    const url = GH_PAGES + (entry.file || ('templates/' + entry.id + '.json')).split('/').map(encodeURIComponent).join('/') + '?t=' + Date.now();
    const res = await httpJson(url, { method: 'GET' });
    if (!res.ok || !res.data) throw new Error('HTTP ' + res.status);
    if (loadDesignData(res.data)) openEditor();
  } catch (e) { toast('تعذّر تحميل القالب — تأكدي من الإنترنت (' + ((e && e.message) || e) + ')', 'x', 8000); }
}
/* ---- import file / link ---- */
function importTemplateFile() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.json,application/json,image/*';
  inp.addEventListener('change', () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    if (/^image\//.test(f.type || '')) {
      const ri = new FileReader();
      ri.onload = () => openConvertTemplate(String(ri.result), f.name.replace(/\.[^.]+$/, ''));
      ri.readAsDataURL(f); return;
    }
    const r = new FileReader();
    r.onload = () => {
      try {
        const t = addMyTemplate(JSON.parse(String(r.result || '')));
        if (t) { toast('✅ أُضيف القالب «' + t.name + '» إلى قوالبي', 'check', 5000); if (homePage === 'templates') renderHomeApp(); }
      } catch { toast('الملف ليس قالب Inam صالحاً (JSON)', 'x', 6000); }
    };
    r.readAsText(f);
  });
  inp.click();
}
function importTemplateLink() {
  askName('رابط القالب (JSON)', 'https://', async url => {
    url = String(url || '').trim();
    if (!/^https?:\/\//i.test(url)) { toast('الرابط غير صالح', 'x'); return; }
    toast('🌐 جارٍ جلب القالب من الرابط...', 'download', 5000);
    try {
      const res = await httpJson(url, { method: 'GET' });
      if (!res.ok || !res.data) throw new Error('HTTP ' + res.status);
      const t = addMyTemplate(res.data);
      if (t) { toast('✅ أُضيف القالب «' + t.name + '» إلى قوالبي', 'check', 5000); if (homePage === 'templates') renderHomeApp(); }
    } catch (e) { toast('تعذّر جلب القالب من الرابط — ' + ((e && e.message) || e), 'x', 8000); }
  });
}
function exportMyTemplate(t) {
  try {
    const blob = new Blob([JSON.stringify(t)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = t.id + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('تم تصدير ملف القالب', 'download');
  } catch { toast('تعذّر التصدير', 'x'); }
}
/* ---- UI sections for templates page ---- */

function confettiCelebrate() {
  try {
    const c = document.createElement('canvas');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    c.width = window.innerWidth || 400; c.height = window.innerHeight || 700;
    document.body.appendChild(c);
    const x = c.getContext('2d');
    const cols = ['#d4af37','#f5d76e','#e53170','#7c3aed','#38d9a9','#ff8906'];
    const parts = Array.from({ length: 140 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * .4,
      w: 6 + Math.random() * 8, h: 8 + Math.random() * 10, vy: 2.2 + Math.random() * 3.4, vx: -1.4 + Math.random() * 2.8,
      r: Math.random() * Math.PI, vr: -.12 + Math.random() * .24, col: cols[Math.floor(Math.random() * cols.length)] }));
    const t0 = performance.now();
    (function frame(t) {
      x.clearRect(0, 0, c.width, c.height);
      parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.r += p.vr;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.col; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); });
      if (t - t0 < 3200) requestAnimationFrame(frame); else c.remove();
    })(t0);
  } catch (e) {}
}
async function shareTemplate(id) {
  const t = (onlineTpls || []).find(x => x.id === id) || loadMyTemplates().find(x => x.id === id);
  const name = t ? t.name : 'قالب Inam';
  const designer = (t && t.designer) || designerName();
  const url = GH_PAGES + 'templates/' + encodeURIComponent(id) + '.json';
  const text = '👑 قالب «' + name + '» بتصميم ' + designer + ' — من تطبيق Inam Designer 🦋\n' + url;
  try {
    if (navigator.share) { await navigator.share({ title: name, text, url }); return; }
    throw new Error('no-share');
  } catch (e) {
    try { await navigator.clipboard.writeText(text); toast('📤 نُسخ نص المشاركة والرابط — الصقيه وين ما تحبين', 'check', 6000); }
    catch (e2) { toast(text, 'sparkle', 9000); }
  }
}

/* ---- 🛡️ لوحة صاحبة التطبيق المخفية: ضغطة مطوّلة (ثانيتين) على رقم الإصدار + رمز PIN ----
   مفاتيح النشر/الإشراف ما تظهر بالإعدادات العادية أبداً حتى ما يوصلها أي مصمم.
   القيم المحفوظة أصلاً على هاتف صاحبة التطبيق تبقى تشتغل كما هي. */
const KEY_OWNER_PIN = 'inam-owner-pin-hash';
async function ownerPinHash(pin) {
  const s = 'inam-owner::' + String(pin);
  try {
    if (crypto && crypto.subtle && crypto.subtle.digest) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {}
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) { h1 = Math.imul(h1 ^ s.charCodeAt(i), 0x01000193) >>> 0; h2 = Math.imul(h2 + s.charCodeAt(i) * (i + 7), 0x85ebca6b) >>> 0; }
  return 'fnv' + h1.toString(16) + h2.toString(16);
}
function ownerPinIsSet() { try { return !!localStorage.getItem(KEY_OWNER_PIN); } catch { return false; } }
async function ownerPinCheck(pin) {
  try { const saved = localStorage.getItem(KEY_OWNER_PIN); return !!saved && saved === await ownerPinHash(pin); } catch { return false; }
}
async function ownerPinSet(pin) { try { localStorage.setItem(KEY_OWNER_PIN, await ownerPinHash(pin)); } catch {} }
function openOwnerPanel() {
  const old = $('#ownerModal'); if (old) old.remove();
  const m = document.createElement('div');
  m.id = 'ownerModal'; m.className = 'modal';
  m.innerHTML = `<div class="box"><button class="btn btn-icon close-x" data-owner-close>✕</button>
    <h3>🛡️ لوحة صاحبة التطبيق</h3>
    <p class="size-note">هاي اللوحة مخفية عن المصممات. المفاتيح تنحفظ على هاتفج فقط.</p>
    <div class="size-field" style="margin:14px 0 6px"><label>🌐 مفتاح نشر القوالب (GitHub)</label>
      <input type="password" id="aiGhToken" placeholder="الصقي مفتاح GitHub هنا (github_pat_…)" autocomplete="off"></div>
    <p class="size-note">لنشر قوالبج على موقعج: <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">github.com/settings/personal-access-tokens/new</a>
      ← <b>Only select repositories</b> ← <b>designer-inam</b> ← <b>Contents: Read and write</b> ← Generate.</p>
    <div class="size-field" style="margin:14px 0 6px"><label>🛡️ مفتاح الإشراف</label>
      <input type="password" id="aiAdminSecret" placeholder="الصقي مفتاح الإشراف هنا" autocomplete="off"></div>
    <button class="btn btn-primary" style="width:100%;margin-bottom:8px" data-open-moderation>🛡️ مراجعة أعمال المجتمع (موافقة / رفض)</button>
    <button class="btn" style="width:100%;margin-bottom:8px" data-owner-changepin>🔢 تغيير رمز PIN</button>
    <div style="display:flex;gap:10px">
      <button class="btn" style="flex:1" data-owner-close>إغلاق</button>
      <button class="btn btn-primary" style="flex:1.4" data-owner-save>حفظ المفاتيح</button>
    </div></div>`;
  document.body.appendChild(m);
  const gt = m.querySelector('#aiGhToken'); gt.value = getGhToken();
  const adm = m.querySelector('#aiAdminSecret'); adm.value = getAdminSecret();
  m.querySelectorAll('[data-owner-close]').forEach(b => b.addEventListener('click', () => m.remove()));
  m.querySelector('[data-owner-save]').addEventListener('click', () => {
    setGhToken(gt.value); gt.value = getGhToken();
    setAdminSecret(adm.value); adm.value = getAdminSecret();
    toast('🛡️ انحفظت المفاتيح على هاتفج', 'check', 6000);
  });
  m.querySelector('[data-owner-changepin]').addEventListener('click', () => { m.remove(); openOwnerPinPrompt(true); });
}
function openOwnerPinPrompt(changePin) {
  const old = $('#ownerPinModal'); if (old) old.remove();
  const firstTime = !ownerPinIsSet();
  const m = document.createElement('div');
  m.id = 'ownerPinModal'; m.className = 'modal';
  m.innerHTML = `<div class="box"><button class="btn btn-icon close-x" data-pin-close>✕</button>
    <h3>🛡️ ${changePin ? 'تغيير رمز PIN' : firstTime ? 'عيّني رمز PIN لصاحبة التطبيق' : 'رمز صاحبة التطبيق'}</h3>
    <p class="size-note">${firstTime || changePin ? 'اختاري رمز من 4 إلى 8 أرقام، واكتبيه مرتين. هذا الرمز يفتح لوحة المفاتيح والإشراف المخفية.' : 'اكتبي رمزج حتى تنفتح لوحة صاحبة التطبيق.'}</p>
    <div class="size-field" style="margin:12px 0"><label>الرمز</label>
      <input type="password" id="ownerPin1" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="••••"></div>
    ${(firstTime || changePin) ? '<div class="size-field" style="margin:12px 0"><label>أعيدي الرمز</label><input type="password" id="ownerPin2" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="••••"></div>' : ''}
    <div style="display:flex;gap:10px">
      <button class="btn" style="flex:1" data-pin-close>إلغاء</button>
      <button class="btn btn-primary" style="flex:1.4" data-pin-go>${firstTime || changePin ? 'حفظ الرمز وفتح اللوحة' : 'فتح'}</button>
    </div></div>`;
  document.body.appendChild(m);
  const inp = m.querySelector('#ownerPin1'); setTimeout(() => inp.focus(), 30);
  m.querySelectorAll('[data-pin-close]').forEach(b => b.addEventListener('click', () => m.remove()));
  const go = async () => {
    const pin = inp.value.trim();
    if (firstTime || changePin) {
      const pin2 = m.querySelector('#ownerPin2').value.trim();
      if (!/^\d{4,8}$/.test(pin)) { toast('الرمز لازم 4 إلى 8 أرقام', 'x'); return; }
      if (pin !== pin2) { toast('الرمزان مو متطابقين — عيدي الكتابة', 'x'); return; }
      await ownerPinSet(pin); m.remove();
      toast('🛡️ انحفظ رمزج — اللوحة مخفية عن المصممات', 'check', 6000);
      openOwnerPanel(); return;
    }
    if (await ownerPinCheck(pin)) { m.remove(); openOwnerPanel(); }
    else { inp.value = ''; inp.focus(); }
  };
  m.querySelector('[data-pin-go]').addEventListener('click', go);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
}
/* ضغطة مطوّلة ثانيتين على رقم الإصدار (⋯ / المساعدة / المزيد) تفتح رمز صاحبة التطبيق */
let _ownerPressTimer = null;
function ownerPressTarget(e) { return e.target && e.target.closest ? e.target.closest('.dd-version, .app-version') : null; }
function ownerPressStart(e) {
  if (!ownerPressTarget(e)) return;
  e.preventDefault();
  if (window.getSelection) { try { window.getSelection().removeAllRanges(); } catch {} }
  clearTimeout(_ownerPressTimer);
  _ownerPressTimer = setTimeout(() => { _ownerPressTimer = null; openOwnerPinPrompt(false); }, 1200);
}
function ownerPressCancel() { if (_ownerPressTimer) { clearTimeout(_ownerPressTimer); _ownerPressTimer = null; } }
function ownerPressBlock(e) { if (ownerPressTarget(e)) e.preventDefault(); }
document.addEventListener('pointerdown', ownerPressStart);
document.addEventListener('touchstart', ownerPressBlock, { passive: false });
document.addEventListener('contextmenu', ownerPressBlock, true);
document.addEventListener('selectstart', ownerPressBlock, true);
document.addEventListener('pointerup', ownerPressCancel);
document.addEventListener('pointercancel', ownerPressCancel);
document.addEventListener('pointerleave', ownerPressCancel, true);
/* ---- 🏆 نشر مجتمعي: أي مصممة تنشر، وصاحبة التطبيق تراجع قبل الظهور ---- */
const COMMUNITY_API = 'https://inam-community.designerinam.workers.dev';
let communityTpls = null, communityState = '', _communityStarted = false;
const KEY_ADMIN_SECRET = 'inam-admin-secret';
function getAdminSecret() { try { return localStorage.getItem(KEY_ADMIN_SECRET) || ''; } catch { return ''; } }
/* Round80: صاحبة التطبيق = مفتاح الإشراف محفوظ على هاتفها. إلها زر موافقة ظاهر،
   ونشرها هي يُعتمد مباشرة بدون انتظار موافقة نفسها. غيرها ما يشوف الزر أبداً. */
function isOwner80() { return !!getAdminSecret(); }

/* Round90: حذف المسؤولة — صاحبة التطبيق (مفتاح الإشراف محفوظ على هاتفها) تكدر تحذف
   أي قالب/عنصر ما يعجبها من داخل التطبيق بزر 🗑️👑 على البطاقة. الحذف ينحفظ
   على هاتفها فوراً، وإذا مفتاح GitHub محفوظ هم ينشر قائمة المحذوفات
   (owner-hidden.json) حتى تنحذف عند الكل. الاسترجاع من زر «محذوفات المسؤولة». */
const KEY_OWNER_HIDDEN90 = 'inam-owner-hidden90';
let _hiddenRemote90 = { templates: [], elements: [] };
function loadHidden90() {
  try { const v = JSON.parse(localStorage.getItem(KEY_OWNER_HIDDEN90) || '{}');
    return { templates: Array.isArray(v.templates) ? v.templates : [], elements: Array.isArray(v.elements) ? v.elements : [] };
  } catch { return { templates: [], elements: [] }; }
}
function saveHidden90(h) { try { localStorage.setItem(KEY_OWNER_HIDDEN90, JSON.stringify(h)); } catch {} }
function hiddenIds90(kind) { const h = loadHidden90(); return new Set([...(h[kind] || []), ...(_hiddenRemote90[kind] || [])]); }
function isHidden90(kind, id) { return hiddenIds90(kind).has(id); }
function visibleTemplates90() { const hid = hiddenIds90('templates'); return TEMPLATES.filter(t => !hid.has(t.id)); }
function ownerDelBtn90(kind, id, name) {
  return isOwner80() ? `<span class="owner-del90" data-owner-del="${kind}:${escapeHtml(id)}" data-owner-del-name="${escapeHtml(name || '')}" title="حذف المسؤولة 👑">🗑️</span>` : '';
}
function ownerHiddenBar90() {
  if (!isOwner80()) return '';
  const h = loadHidden90(); const n = h.templates.length + h.elements.length;
  return `<button class="btn" data-owner-hidden-open style="width:100%;min-height:48px;margin:8px 0;font-weight:900;background:linear-gradient(135deg,#f5d76e,#d4af37);color:#2a1454">👑 حذف المسؤولة — المحذوفات والاسترجاع (${n})</button>`;
}
async function syncHidden90() {
  const token = (typeof getGhToken === 'function') ? getGhToken() : '';
  if (!token) return false;
  try {
    const h = loadHidden90();
    const existing = await ghGetFile('owner-hidden.json', token);
    await ghPutFile('owner-hidden.json', JSON.stringify({ templates: h.templates, elements: h.elements, ts: Date.now() }, null, 1),
      'Owner hidden list update', token, existing && existing.sha);
    return true;
  } catch (e) { return false; }
}
let _hiddenFetch90 = false;
function fetchHidden90() {
  if (_hiddenFetch90) return; _hiddenFetch90 = true;
  httpJson(GH_PAGES + 'owner-hidden.json?t=' + Date.now(), { method: 'GET' }).then(res => {
    if (res.ok && res.data) {
      _hiddenRemote90 = { templates: Array.isArray(res.data.templates) ? res.data.templates : [],
        elements: Array.isArray(res.data.elements) ? res.data.elements : [] };
      if (_hiddenRemote90.templates.length || _hiddenRemote90.elements.length) {
        try { renderLeft(); } catch (e) {}
        try { if (typeof renderHomeApp === 'function') renderHomeApp(); } catch (e) {}
      }
    }
  }).catch(() => {});
}
function refreshAfterHidden90() {
  try { renderLeft(); } catch (e) {}
  try { if (typeof renderHomeApp === 'function') renderHomeApp(); } catch (e) {}
}
function ownerDelete90(kind, id, name) {
  if (!isOwner80()) { toast('الحذف خاص بصاحبة التطبيق 👑', 'x'); return; }
  const old = $('#ownerDelModal90'); if (old) old.remove();
  const m = document.createElement('div');
  m.id = 'ownerDelModal90'; m.className = 'modal';
  m.innerHTML = `<div class="box"><button class="btn btn-icon close-x" data-od90-close>✕</button>
    <h3>🗑️👑 حذف المسؤولة</h3>
    <p class="size-note">تحذفين ${kind === 'templates' ? 'القالب' : 'العنصر'} «<b>${escapeHtml(name || id)}</b>» من التطبيق؟<br>
    ينحذف من هاتفج فوراً، وإذا مفتاح GitHub محفوظ ينحذف عند الكل هم. وتكدرين تسترجعينه بأي وقت من زر «👑 حذف المسؤولة — المحذوفات والاسترجاع».</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
      <button class="btn" style="flex:1;min-height:52px" data-od90-close>إلغاء</button>
      <button class="btn btn-danger" style="flex:1.4;min-height:52px;font-weight:900" data-od90-confirm>🗑️ أي، احذفيه</button>
    </div></div>`;
  document.body.appendChild(m);
  m.querySelectorAll('[data-od90-close]').forEach(b => b.addEventListener('click', () => m.remove()));
  m.querySelector('[data-od90-confirm]').addEventListener('click', async () => {
    const h = loadHidden90();
    if (!h[kind].includes(id)) h[kind].push(id);
    saveHidden90(h); m.remove(); refreshAfterHidden90();
    toast('🗑️👑 انحذف «' + (name || id) + '» من التطبيق', 'trash', 6000);
    if (await syncHidden90()) toast('🌐 وانحذف عند الكل هم — تحدّثت قائمة المحذوفات', 'check', 6000);
  });
}
function openOwnerHidden90() {
  if (!isOwner80()) return;
  const old = $('#ownerHiddenModal90'); if (old) old.remove();
  const m = document.createElement('div');
  m.id = 'ownerHiddenModal90'; m.className = 'modal';
  const render = () => {
    const h = loadHidden90();
    const row = (kind, id) => {
      const item = kind === 'templates' ? TEMPLATES.find(t => t.id === id) : elementArt().find(a => a.id === id);
      const nm = item ? item.name : id;
      return `<div style="display:flex;gap:10px;align-items:center;margin:8px 0">
        <span style="flex:1;min-width:120px"><b>${kind === 'templates' ? '🧩' : '✨'} ${escapeHtml(nm)}</b></span>
        <button class="btn btn-primary" style="min-height:48px;font-weight:900" data-oh90-restore="${kind}:${escapeHtml(id)}">♻️ استرجاع</button></div>`;
    };
    m.innerHTML = `<div class="box"><button class="btn btn-icon close-x" data-oh90-close>✕</button>
      <h3>👑 محذوفات المسؤولة</h3>
      <p class="size-note">هاي القوالب والعناصر اللي حذفتيها من التطبيق. اضغطي ♻️ استرجاع حتى ترجع تظهر. الحذف الجديد: زر 🗑️ على أي قالب أو عنصر وإنتِ المسؤولة.</p>
      ${(h.templates.length || h.elements.length)
        ? h.templates.map(id => row('templates', id)).join('') + h.elements.map(id => row('elements', id)).join('')
          + `<button class="btn" style="width:100%;min-height:52px;margin-top:10px;font-weight:900" data-oh90-restore-all>♻️ استرجاع الكل</button>`
        : '<p class="size-note">🎉 ماكو محذوفات بعد.</p>'}
    </div>`;
    m.querySelector('[data-oh90-close]').addEventListener('click', () => m.remove());
    m.querySelectorAll('[data-oh90-restore]').forEach(b => b.addEventListener('click', async () => {
      const [kind, ...rest] = b.dataset.oh90Restore.split(':'); const id = rest.join(':');
      const hh = loadHidden90(); hh[kind] = hh[kind].filter(x => x !== id); saveHidden90(hh);
      _hiddenRemote90[kind] = (_hiddenRemote90[kind] || []).filter(x => x !== id);
      render(); refreshAfterHidden90(); toast('♻️ رجع يظهر بالتطبيق', 'check', 5000); syncHidden90();
    }));
    const all = m.querySelector('[data-oh90-restore-all]');
    if (all) all.addEventListener('click', async () => {
      saveHidden90({ templates: [], elements: [] }); _hiddenRemote90 = { templates: [], elements: [] };
      render(); refreshAfterHidden90(); toast('♻️ رجع الكل يظهر بالتطبيق', 'check', 5000); syncHidden90();
    });
  };
  document.body.appendChild(m); render();
}
document.addEventListener('click', e => {
  const del = e.target.closest('[data-owner-del]');
  if (del) {
    e.preventDefault(); e.stopPropagation();
    const [kind, ...rest] = del.dataset.ownerDel.split(':');
    ownerDelete90(kind, rest.join(':'), del.dataset.ownerDelName);
    return;
  }
  if (e.target.closest('[data-owner-hidden-open]')) { openOwnerHidden90(); return; }
}, true);
setTimeout(fetchHidden90, 1200);
function ownerModerationBtn80() {
  return isOwner80() ? '<button class="btn btn-primary" data-open-moderation style="width:100%;min-height:56px;margin:10px 0;font-size:17px;font-weight:900;background:linear-gradient(135deg,#f5d76e,#d4af37);color:#2a1454">👑 موافقة المسؤولة — مراجعة أعمال المجتمع (موافقة / رفض)</button>' : '';
}
function setAdminSecret(v) { try { localStorage.setItem(KEY_ADMIN_SECRET, String(v || '').trim()); } catch {} }
async function submitCommunityTemplate(data) {
  const t = normalizeTemplateData(data);
  if (!t) { toast('بيانات القالب غير صالحة', 'x'); return false; }
  const payload = { designer: t.designer || designerName(), email: designerEmail(), title: t.name, cat: t.cat, thumb: (t.thumb || '').slice(0, 380000), template: t };
  const mb = JSON.stringify(payload).length / 1048576;
  if (mb > 2.8) { toast('القالب كبير جداً للنشر المجتمعي (' + mb.toFixed(1) + 'MB، الحد 3MB) — قلّلي الصور الكبيرة', 'x', 8000); return false; }
  toast('🏆 جارٍ إرسال عملج للمجتمع...', 'upload', 6000);
  try {
    const res = await httpJson(COMMUNITY_API + '/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload });
    if (!res.ok || !res.data || !res.data.ok) throw new Error(res.status === 429 ? 'وصلتي حد النشر اليومي (10) — جرّبي باجر' : 'HTTP ' + res.status);
    bumpMyPublished();
    if (isOwner80() && res.data.id) {
      /* 👑 هي المسؤولة نفسها: اعتماد فوري لعملها بدون انتظار */
      try {
        const ap = await httpJson(COMMUNITY_API + '/moderate', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-secret': getAdminSecret() }, body: { action: 'approve', id: res.data.id } });
        if (ap.ok && ap.data && ap.data.ok) {
          try { addMyTemplate(t); } catch (e) {}
          _communityStarted = true; communityTpls = null; fetchCommunityTemplates(true); fetchOnlineTemplates(true);
          toast('👑 نُشر قالبج «' + t.name + '» مباشرة بمعرض المصممين — إنتِ المسؤولة، ما يحتاج موافقة 🎉', 'check', 10000);
          confettiCelebrate();
          if (homePage === 'templates' && !$('#homeApp').classList.contains('hidden')) renderHomeApp();
          if (typeof leftTab !== 'undefined' && leftTab === 'templates') renderLeft();
          return true;
        }
      } catch (e) {}
      toast('👑 وصل قالبج «' + t.name + '» — اضغطي زر «موافقة المسؤولة» حتى توافقين عليه بنفسج', 'check', 10000);
      confettiCelebrate();
      return true;
    }
    toast('🎉 مبروك ' + payload.designer + '! وصل عملج «' + t.name + '» — يظهر بمعرض المصممين بعد مراجعة صاحبة التطبيق والموافقة 🏆', 'check', 10000);
    confettiCelebrate();
    return true;
  } catch (e) { toast('تعذّر الإرسال — تأكدي من الإنترنت (' + ((e && e.message) || e) + ')', 'x', 9000); return false; }
}
async function fetchCommunityTemplates(force) {
  if (communityState === 'loading') return;
  if (!force && communityTpls) return;
  communityState = 'loading';
  try {
    const res = await httpJson(COMMUNITY_API + '/templates?t=' + Date.now(), { method: 'GET' });
    if (!res.ok || !res.data) throw new Error('HTTP ' + res.status);
    communityTpls = res.data.items || []; communityState = 'ok';
  } catch (e) { communityState = 'error'; if (!communityTpls) communityTpls = []; }
  if (homePage === 'templates' && !$('#homeApp').classList.contains('hidden')) renderHomeApp();
  if (typeof leftTab !== 'undefined' && leftTab === 'templates') renderLeft();
}
async function openCommunityTemplate(id) {
  toast('🏆 جارٍ تحميل قالب المجتمع...', 'download', 5000);
  try {
    const res = await httpJson(COMMUNITY_API + '/templates/' + encodeURIComponent(id), { method: 'GET' });
    if (!res.ok || !res.data || !res.data.template) throw new Error('HTTP ' + res.status);
    if (loadDesignData(res.data.template)) openEditor();
  } catch (e) { toast('تعذّر تحميل القالب — تأكدي من الإنترنت (' + ((e && e.message) || e) + ')', 'x', 8000); }
}
function communityTemplatesHtml() {
  if (!_communityStarted) { _communityStarted = true; setTimeout(() => fetchCommunityTemplates(false), 80); }
  const list = communityTpls || [];
  let inner;
  if (communityState === 'loading' && !communityTpls) inner = '<div class="home-empty">🏆<b>جارٍ جلب أعمال المصممين...</b></div>';
  else if (list.length) inner = `<div class="home-tpl-grid">${list.map(t => `
      <div class="home-tpl" style="cursor:default"><button data-community-template="${escapeHtml(t.id)}" style="all:unset;cursor:pointer;display:block;width:100%">
        ${t.thumb ? `<img src="${t.thumb}" alt="" style="width:100%;height:150px;object-fit:cover;border-radius:10px">` : '<span class="home-recent-art">🏆</span>'}
        <span class="home-tpl-name">${escapeHtml(t.title || 'قالب')}</span>
        <span class="home-tpl-cat">👑 بتصميم: ${escapeHtml(t.designer || '')} • ${escapeHtml(t.cat || '')}</span></button></div>`).join('')}</div>`;
  else inner = '<div class="home-empty">🏆<b>أعمال المجتمع تظهر هنا بعد الموافقة</b><span>أي مصممة تكدر تنشر عملها بزر «انشر عملك للمجتمع»</span></div>';
  return `<div class="home-sec-head"><h2>🏆 أعمال المصممين — المجتمع</h2><button data-community-refresh>🔄 تحديث</button></div>${ownerModerationBtn80()}${inner}`;
}
async function openModerationPanel() {
  const secret = getAdminSecret();
  const old = $('#moderationModal'); if (old) old.remove();
  const m = document.createElement('div');
  m.id = 'moderationModal'; m.className = 'modal';
  m.innerHTML = `<div class="box"><button class="btn btn-icon close-x" data-mod-close>✕</button>
    <h3>👑 موافقة المسؤولة — أعمال المجتمع</h3>
    <p class="size-note">إنتِ المسؤولة 👑 هاي قائمة الأعمال المرسلة من المصممات وتنتظر موافقتج هنا قبل ما تظهر بالمعرض للجميع.</p>
    <button class="btn" style="width:100%;min-height:48px;margin-bottom:10px" data-mod-refresh>🔄 تحديث القائمة</button>
    <div id="modList">جارٍ الجلب...</div></div>`;
  document.body.appendChild(m);
  m.querySelector('[data-mod-close]').addEventListener('click', () => m.remove());
  m.querySelector('[data-mod-refresh]').addEventListener('click', () => render());
  const render = async () => {
    const box = m.querySelector('#modList');
    if (!secret) { box.innerHTML = '<p class="size-note">⚠️ مفتاح الإشراف مو محفوظ على هذا الهاتف. اضغطي مطوّلاً ثانيتين على رقم الإصدار بأسفل «المزيد» وافتحي لوحة صاحبة التطبيق وأضيفي المفتاح واحفظي — بعدها يظهر زر «👑 موافقة المسؤولة» دائماً بالمزيد والقوالب.</p>'; return; }
    try {
      const res = await httpJson(COMMUNITY_API + '/moderate', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-secret': secret }, body: { action: 'list' } });
      if (res.status === 401) { box.innerHTML = '<p class="size-note">⚠️ مفتاح الإشراف غير صحيح.</p>'; return; }
      if (!res.ok || !res.data) throw new Error('HTTP ' + res.status);
      const items = res.data.items || [];
      box.innerHTML = items.length ? `<p class="size-note"><b>${items.length} عمل ينتظر موافقتج 👑</b></p>
        <button class="btn btn-primary" style="width:100%;min-height:52px;margin-bottom:8px;font-weight:900" data-mod-approve-all>✅ موافقة على الكل (${items.length})</button>` + items.map(t => `<div style="display:flex;gap:10px;align-items:center;margin:10px 0;flex-wrap:wrap">
        ${t.thumb ? `<img src="${t.thumb}" style="width:72px;height:72px;object-fit:cover;border-radius:8px">` : '<span style="font-size:36px">🏆</span>'}
        <span style="flex:1;min-width:140px"><b>${escapeHtml(t.title || 'قالب')}</b><br><small>👑 ${escapeHtml(t.designer || '')} • ${escapeHtml(t.cat || '')}${t.email ? '<br>📧 ' + escapeHtml(t.email) : ''}${t.ts ? '<br>🕐 ' + new Date(t.ts).toLocaleDateString('ar') : ''}</small></span>
        <button class="btn btn-primary" style="min-height:52px;min-width:96px;font-weight:900" data-mod-approve="${escapeHtml(t.id)}">✅ موافقة</button>
        <button class="btn btn-danger" style="min-height:52px;min-width:76px" data-mod-reject="${escapeHtml(t.id)}">رفض</button></div>`).join('')
        : '<p class="size-note">🎉 ماكو أعمال تنتظر المراجعة — كل شي معتمد.</p>';
      const allBtn = box.querySelector('[data-mod-approve-all]');
      if (allBtn) allBtn.addEventListener('click', async () => {
        allBtn.disabled = true; let done = 0;
        for (const t of items) {
          try { const r = await httpJson(COMMUNITY_API + '/moderate', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-secret': secret }, body: { action: 'approve', id: t.id } }); if (r.ok && r.data && r.data.ok) done++; } catch (e) {}
        }
        toast('✅ اعتمدتي ' + done + ' عمل — صارت بمعرض المصممين 👑', 'check', 7000);
        _communityStarted = false; communityTpls = null; render();
      });
      box.querySelectorAll('[data-mod-approve],[data-mod-reject]').forEach(b => b.addEventListener('click', async () => {
        const action = b.dataset.modApprove ? 'approve' : 'reject';
        const id = b.dataset.modApprove || b.dataset.modReject;
        b.disabled = true;
        const r = await httpJson(COMMUNITY_API + '/moderate', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-secret': secret }, body: { action, id } });
        if (r.ok && r.data && r.data.ok) { toast(action === 'approve' ? '✅ نُشر العمل بمعرض المصممين' : 'تم رفض العمل', 'check', 6000); _communityStarted = false; communityTpls = null; render(); }
        else { toast('تعذّر — HTTP ' + r.status, 'x'); b.disabled = false; }
      }));
    } catch (e) { box.innerHTML = '<p class="size-note">تعذّر الجلب — تأكدي من الإنترنت.</p>'; }
  };
  render();
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-community-refresh]')) { fetchCommunityTemplates(true); return; }
  const ct = e.target.closest('[data-community-template]');
  if (ct) { openCommunityTemplate(ct.dataset.communityTemplate); return; }
  if (e.target.closest('[data-open-moderation]')) { const om = $('#ownerModal'); if (om) om.remove(); openModerationPanel(); return; }
  const mc = e.target.closest('[data-my-template-community]');
  if (mc) { const t = loadMyTemplates().find(x => x.id === mc.dataset.myTemplateCommunity); if (t) ensureDesignerAccount().then(ok => { if (ok) submitCommunityTemplate(t); }); return; }
});
function designerGalleryHtml() {
  const list = onlineTpls || [];
  if (!list.length) return `<div class="home-sec-head"><h2>🏆 معرض المصممين</h2></div>
    <div class="home-empty">🏆<b>المعرض ينتظر أول قالب منشور</b><span>انشري قالبج واسمج يظهر هنا بتصميمج 👑</span></div>`;
  const byDesigner = {};
  list.forEach(t => { const d = t.designer || 'Designer Inam'; (byDesigner[d] = byDesigner[d] || []).push(t); });
  const groups = Object.entries(byDesigner).sort((a, b) => b[1].length - a[1].length);
  return `<div class="home-sec-head"><h2>🏆 معرض المصممين</h2><span class="home-count">${list.length} قالب منشور • ${groups.length} مصممة</span></div>` +
    groups.map(([d, ts]) => `<div class="sec-title" style="margin-top:14px">👑 ${escapeHtml(d)} <span class="hint">${ts.length} قالب منشور</span></div>
      <div class="home-tpl-grid">${ts.map(t => `
        <div class="home-tpl" style="cursor:default"><button data-online-template="${escapeHtml(t.id)}" style="all:unset;cursor:pointer;display:block;width:100%">
          ${t.thumb ? `<img src="${t.thumb}" alt="" style="width:100%;height:150px;object-fit:cover;border-radius:10px">` : '<span class="home-recent-art">🏆</span>'}
          <span class="home-tpl-name">${escapeHtml(t.name || 'قالب')}</span>
          <span class="home-tpl-cat">👑 بتصميم: ${escapeHtml(d)}</span></button>
          <button class="btn" style="width:100%;margin-top:6px;padding:6px 2px;font-size:12px" data-share-template="${escapeHtml(t.id)}">📤 شارك قالبي</button></div>`).join('')}</div>`).join('');
}
document.addEventListener('click', e => {
  const sh = e.target.closest('[data-share-template]');
  if (sh) { shareTemplate(sh.dataset.shareTemplate); }
});

function onlineTemplatesHtml() {
  if (!_onlineFetchStarted) { _onlineFetchStarted = true; setTimeout(() => fetchOnlineTemplates(false), 60); }
  let inner = '';
  if (onlineTplState === 'loading' && !onlineTpls) inner = '<div class="home-empty">🌐<b>جارٍ جلب القوالب أونلاين...</b></div>';
  else if (onlineTpls && onlineTpls.length) {
    inner = `<div class="home-tpl-grid">${onlineTpls.map(t => `
      <div class="home-tpl" style="cursor:default"><button data-online-template="${escapeHtml(t.id)}" style="all:unset;cursor:pointer;display:block;width:100%">
        ${t.thumb ? `<img src="${t.thumb}" alt="" style="width:100%;height:150px;object-fit:cover;border-radius:10px">` : '<span class="home-recent-art">🌐</span>'}
        <span class="home-tpl-name">${escapeHtml(t.name || 'قالب')}</span>
        <span class="home-tpl-cat">👑 بتصميم: ${escapeHtml(t.designer || 'Designer Inam')} • ${escapeHtml(t.cat || '')}</span></button>
      <button class="btn" style="width:100%;margin-top:6px;padding:6px 2px;font-size:12px" data-share-template="${escapeHtml(t.id)}">📤 شارك قالبي</button></div>`).join('')}</div>`;
  } else inner = `<div class="home-empty">🌐<b>${escapeHtml(onlineTplMsg || 'لا توجد قوالب منشورة بعد')}</b><span>انشري قالباً من تصميمك وسيظهر هنا</span></div>`;
  return `<div class="home-sec-head"><h2>👑 قوالب المصممة — المنشورة أونلاين 🌐</h2>
    <button data-online-refresh>🔄 تحديث</button></div>${inner}`;
}
function myTemplatesHtml() {
  const list = loadMyTemplates();
  if (!list.length) return '';
  return `<div class="home-sec-head"><h2>👑 قوالب المصممة — المرفوعة والمحوّلة</h2><span class="home-count">${list.length} قالب</span></div>
  <div class="home-tpl-grid">${list.map(t => `
    <div class="home-tpl" style="cursor:default">
      <button data-my-template-open="${escapeHtml(t.id)}" style="all:unset;cursor:pointer;display:block;width:100%">
        ${t.thumb ? `<img src="${t.thumb}" alt="" style="width:100%;height:130px;object-fit:cover;border-radius:10px">` : '<span class="home-recent-art">🎨</span>'}
        <span class="home-tpl-name">${escapeHtml(t.name)}</span>
        <span class="home-tpl-cat">${escapeHtml(t.cat || '')}</span></button>
      <span style="display:flex;gap:6px;margin-top:8px">
        <button class="btn" style="flex:1;padding:6px 2px;font-size:12px" data-my-template-community="${escapeHtml(t.id)}">🏆 مجتمع</button>
        <button class="btn" style="flex:1;padding:6px 2px;font-size:12px" data-my-template-publish="${escapeHtml(t.id)}">🌐 GitHub</button>
        <button class="btn" style="flex:1;padding:6px 2px;font-size:12px" data-my-template-export="${escapeHtml(t.id)}">⬇ ملف</button>
        <button class="btn btn-danger" style="flex:1;padding:6px 2px;font-size:12px" data-my-template-del="${escapeHtml(t.id)}">حذف</button>
      </span></div>`).join('')}</div>`;
}
function templateActionsHtml() {
  return `<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
    <button class="btn btn-primary" style="flex:1.3" data-publish-current>🏆 انشر عملك للمجتمع</button>
    <button class="btn" style="flex:1" data-import-template-file>📥 استيراد قالب (ملف)</button>
    <button class="btn" style="flex:1" data-import-template-link>🔗 استيراد من رابط</button>
    <button class="btn btn-primary" style="flex:1.3" data-convert-template>✨ حوّل صورة لقالب قابل للتعديل</button>
    <button class="btn btn-primary" style="flex:1.3" data-convert-multi>📖 قالب متعدد الصفحات (غلاف أمامي + خلفي)</button>
  </div>`;
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-publish-current]')) { publishCurrentDesign(); return; }
  if (e.target.closest('[data-import-template-file]')) { importTemplateFile(); return; }
  if (e.target.closest('[data-convert-template]')) { pickConvertImage(); return; }
  if (e.target.closest('[data-convert-multi]')) { pickConvertMulti(); return; }
  if (e.target.closest('[data-import-template-link]')) { importTemplateLink(); return; }
  if (e.target.closest('[data-online-refresh]')) { fetchOnlineTemplates(true); return; }
  const ot = e.target.closest('[data-online-template]');
  if (ot) { openOnlineTemplate(ot.dataset.onlineTemplate); return; }
  const mo = e.target.closest('[data-my-template-open]');
  if (mo) { const t = loadMyTemplates().find(x => x.id === mo.dataset.myTemplateOpen); if (t && loadDesignData(t)) openEditor(); return; }
  const mp = e.target.closest('[data-my-template-publish]');
  if (mp) { const t = loadMyTemplates().find(x => x.id === mp.dataset.myTemplatePublish); if (t) publishTemplateData(t); return; }
  const me = e.target.closest('[data-my-template-export]');
  if (me) { const t = loadMyTemplates().find(x => x.id === me.dataset.myTemplateExport); if (t) exportMyTemplate(t); return; }
  const md = e.target.closest('[data-my-template-del]');
  if (md) { saveMyTemplates(loadMyTemplates().filter(x => x.id !== md.dataset.myTemplateDel)); toast('تم حذف القالب من قوالبي', 'trash'); renderHomeApp(); return; }
  const pp = e.target.closest('[data-publish-project]');
  if (pp) {
    const p = homeProjects()[+pp.dataset.publishProject];
    if (p) openPublishDialog((name, cat) => ({
      inamTemplate: 1, id: tplSlug(name) + '-' + Date.now().toString(36), name, cat, ts: Date.now(),
      canvas: p.canvas, pages: JSON.parse(JSON.stringify(pdfStripPages(p.pages))), pageIdx: 0, thumb: p.thumb || '',
    }), p.name || 'قالب Inam');
    return;
  }
});

/* =====================================================================
   PROFESSIONAL ELEMENTS (round 25) — Canva-style categories: shapes,
   graphics, 3D, animated, frames, grids, tables, golden + publish
   graphic/animated elements online via her GitHub repo.
   ===================================================================== */
const ALL_SHAPES = ['line','dashed','dotted','doubleline','wavy','arrow','line-diamond','line-dots','line-double-arrow',
  'rect','rrect','ellipse','triangle','triangle-down','triangle-right','diamond','trapezoid','parallelogram','semicircle','quarter-circle',
  'poly5','poly6','poly7','poly8','poly9','poly10','pentagon','hexagon','octagon',
  'star4','star','hexagram','star8','star12','star16','burst','seal','badge','sparkle',
  'arrow-right','arrow-left','arrow-up','arrow-down','arrow-double','arrow-bent','arrow-curved','chevron',
  'flow-process','flow-decision','flow-terminator','flow-document','flow-database','flow-cloud','flow-manual','flow-delay',
  'heart','blob','speech','lightning','ribbon','shield','drop','flag','pill','frame','arch','banner','splash','plus','cross',
  'donut','ring','x-mark','check-mark','wave-block','zigzag','stairs','cylinder','cube','cone','pyramid','sphere','tag','bookmark','pin','gear'];
const SHAPE_GROUPS = [
  ['الخطوط والفواصل', ['line','dashed','dotted','doubleline','wavy','arrow','line-diamond','line-dots','line-double-arrow']],
  ['الأشكال الأساسية', ['rect','rrect','ellipse','triangle','triangle-down','triangle-right','diamond','trapezoid','parallelogram','semicircle','quarter-circle']],
  ['المضلعات', ['poly5','poly6','poly7','poly8','poly9','poly10','pentagon','hexagon','octagon']],
  ['النجوم', ['star4','star','hexagram','star8','star12','star16','burst','seal','badge','sparkle']],
  ['الأسهم', ['arrow-right','arrow-left','arrow-up','arrow-down','arrow-double','arrow-bent','arrow-curved','chevron']],
  ['أشكال مخطط التدفق', ['flow-process','flow-decision','flow-terminator','flow-document','flow-database','flow-cloud','flow-manual','flow-delay']],
  ['أشكال زخرفية ومجسمة', ['heart','blob','speech','lightning','ribbon','shield','drop','flag','pill','frame','arch','banner','splash','plus','cross','donut','ring','x-mark','check-mark','wave-block','zigzag','stairs','cylinder','cube','cone','pyramid','sphere','tag','bookmark','pin','gear']],
];
let elemMainCat = 'all';
const ELEM_MAIN_CATS = [
  ['all','⭐ الكل'], ['shapes','🔷 الأشكال'], ['graphics','🎨 تصاميم جرافيك'], ['gold','✨ الذهبيات'],
  ['ramadan','🌙 رمضان'], ['books','📚 أغلفة كتب'], ['school','🎒 مدرسة'], ['business','💼 أعمال وتصميم'], ['women','👑 أناقة نسائية'],
  ['social','📱 مواقع التواصل'], ['planners','🌸 مخططات'], ['hijabi','🧕 محجبة'], ['letters','🔤 حروف'],
  ['3d','🧊 ثلاثية الأبعاد'], ['anim','🎞️ رسوم متحركة'], ['frames','🖼️ الإطارات'],
  ['grids','▦ الشبكات'], ['tables','📊 الجداول'], ['fav','⭐ مفضلة'], ['more','🌸 المزيد'],
];
function kindSection46(kinds, title) { const g = artGridHtml(kinds, elemQuery.trim()); return g ? `<div class="sec-title">${title}</div>` + g : ''; }
const GOLD_KINDS = ['gold85','lux','gframe','gschool','gislamic','gnature','gglitter'];
function elementArt() { return window.INAM_ELEMENT_ART || []; }

/* ---------- animation engine (rAF only when needed & visible) ---------- */
let _animRaf = 0;
function hasAnimated() { return (state.objects || []).some(o => o.visible && o.anim && o.anim !== 'none'); }
function ensureAnimLoop() {
  if (_animRaf || !hasAnimated() || document.hidden) return;
  const tick = () => {
    _animRaf = 0;
    if (document.hidden || !hasAnimated()) return;
    flushRender();
    _animRaf = requestAnimationFrame(tick);
  };
  _animRaf = requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) ensureAnimLoop(); });
function applyAnimTransform(c, o, cx, cy) {
  const t = performance.now() / 1000 + ((o.id || '').length % 7) * .37;
  c.translate(cx, cy);
  if (o.anim === 'bounce') c.translate(0, -Math.abs(Math.sin(t * 3.2)) * Math.max(10, o.height * .09));
  else if (o.anim === 'spin') c.rotate((t * 70 % 360) * DEG);
  else if (o.anim === 'pulse') { const s = 1 + Math.sin(t * 3.6) * .09; c.scale(s, s); }
  else if (o.anim === 'float') { c.translate(0, Math.sin(t * 1.8) * Math.max(6, o.height * .045)); c.rotate(Math.sin(t * 1.8) * 3 * DEG); }
  else if (o.anim === 'wiggle') c.rotate(Math.sin(t * 7) * 7 * DEG);
  c.translate(-cx, -cy);
}

/* ---------- placeholder landscape for frames/grids ---------- */
let _placeholderSrc = '';
function placeholderSrc() {
  if (_placeholderSrc) return _placeholderSrc;
  try {
    const c = document.createElement('canvas'); c.width = 640; c.height = 480;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 480);
    g.addColorStop(0, '#bfe7ff'); g.addColorStop(.62, '#e8f7ff'); g.addColorStop(.63, '#8ed081'); g.addColorStop(1, '#4e9b47');
    x.fillStyle = g; x.fillRect(0, 0, 640, 480);
    x.fillStyle = 'rgba(255,255,255,.95)';
    [[150,110,52],[205,100,40],[455,85,46],[505,78,34]].forEach(([cx,cy,r]) => { x.beginPath(); x.arc(cx,cy,r,0,Math.PI*2); x.fill(); });
    x.fillStyle = '#ffd43b'; x.beginPath(); x.arc(555, 80, 38, 0, Math.PI*2); x.fill();
    x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '700 34px Tahoma'; x.textAlign = 'center';
    x.fillText('📷 صورتك هنا', 320, 262);
    _placeholderSrc = c.toDataURL('image/png');
  } catch { _placeholderSrc = ''; }
  return _placeholderSrc;
}

/* ---------- frames ---------- */
const FRAME_DEFS = [
  ['film','شريط فيلم','rect',560,340], ['polaroid','بولارويد','rect',380,460],
  ['phone','هاتف','rrect',300,600], ['laptop','لابتوب','rect',620,420],
  ['tablet','تابلت','rrect',460,600], ['monitor','شاشة كمبيوتر','rect',620,440],
  ['torn','ورق ممزق','blob',520,400], ['flower-frame','إطار زهرة','flower',440,440],
  ['blob-frame','إطار انسيابي','blob',460,460], ['arch-frame','إطار قوس','arch',420,560],
  ['circle-frame','إطار دائري','ellipse',460,460], ['heart-frame','إطار قلب','heart',480,460],
  ['star-frame','إطار نجمة','star',480,480], ['gold-ornate','إطار ذهبي مزخرف 👑','rect',460,580],
  ['gold-arch','إطار قوس ذهبي 👑','arch',420,560], ['gold-oval','إطار بيضاوي ذهبي 👑','ellipse',460,560],
  ['hex-frame','إطار سداسي','hexagon',480,480], ['shield-frame','إطار درع','shield',440,520],
  ['gold-frame','إطار ذهبي','rect',460,580], ['rounded-frame','إطار مدور','rrect',520,420],
];
function addFrameElement(id) {
  const d = FRAME_DEFS.find(f => f[0] === id); if (!d) return;
  const scale = Math.min(1, (state.canvas.width * .72) / d[3], (state.canvas.height * .72) / d[4]);
  const w = Math.round(d[3] * scale), h = Math.round(d[4] * scale);
  const o = newImage(placeholderSrc(), Math.round(state.canvas.width/2 - w/2), Math.round(state.canvas.height/2 - h/2), w, h, d[1]);
  o.frameKind = d[0]; o.mask = d[2] === 'rect' || d[2] === 'rrect' ? 'none' : d[2];
  o.radius = d[0] === 'phone' || d[0] === 'tablet' ? 36 : d[0] === 'rounded-frame' ? 42 : 6;
  o.placeholder = true;
  state.objects.push(o); state.selection = [o.id];
  ensureImage(o.src);
  renderRight(); renderFloat(); render(); pushHistory();
  toast('🖼️ أُضيف ' + d[1] + ' — انقري عليه مرتين لاستبداله بصورتك', 'image', 5000);
}
function drawFrameOverlay(c, o) {
  const { x, y, width: w, height: h } = o;
  c.save();
  if (o.frameKind === 'film') {
    c.fillStyle = '#14141c';
    c.fillRect(x, y, w, h * .13); c.fillRect(x, y + h * .87, w, h * .13);
    c.fillStyle = '#fff';
    for (let i = 0; i < 8; i++) {
      const hx = x + w * (i + .18) / 8;
      roundRectPath(c, hx, y + h * .035, w * .055, h * .06, 4); c.fill();
      roundRectPath(c, hx, y + h * .905, w * .055, h * .06, 4); c.fill();
    }
  } else if (o.frameKind === 'polaroid') {
    c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(10, w * .055);
    c.strokeRect(x + c.lineWidth/2, y + c.lineWidth/2, w - c.lineWidth, h - c.lineWidth);
    c.fillStyle = '#ffffff'; c.fillRect(x, y + h * .82, w, h * .18);
  } else if (o.frameKind === 'phone' || o.frameKind === 'tablet') {
    c.strokeStyle = '#17171f'; c.lineWidth = Math.max(8, w * .045);
    roundRectPath(c, x + c.lineWidth/2, y + c.lineWidth/2, w - c.lineWidth, h - c.lineWidth, o.radius || 36); c.stroke();
    c.fillStyle = '#17171f';
    roundRectPath(c, x + w * .38, y + h * .015, w * .24, Math.max(10, h * .022), 8); c.fill();
  } else if (o.frameKind === 'laptop' || o.frameKind === 'monitor') {
    c.strokeStyle = '#17171f'; c.lineWidth = Math.max(8, w * .028);
    c.strokeRect(x + c.lineWidth/2, y + c.lineWidth/2, w - c.lineWidth, h * .88);
    c.fillStyle = '#2b2b36';
    if (o.frameKind === 'laptop') { c.beginPath(); c.moveTo(x - w*.04, y + h); c.lineTo(x + w*1.04, y + h); c.lineTo(x + w*.96, y + h*.9); c.lineTo(x + w*.04, y + h*.9); c.closePath(); c.fill(); }
    else { c.fillRect(x + w*.44, y + h*.88, w*.12, h*.08); c.fillRect(x + w*.3, y + h*.96, w*.4, h*.04); }
  } else if (['gold-frame','gold-ornate','gold-arch','gold-oval'].includes(o.frameKind)) {
    c.strokeStyle = '#d4af37'; c.lineWidth = Math.max(6, w * .022);
    if (o.frameKind === 'gold-arch' || o.frameKind === 'gold-oval') { shapePath(c, { shape: o.mask, x: x + 4, y: y + 4, width: w - 8, height: h - 8, radius: 0, star: 5 }); c.stroke(); }
    else c.strokeRect(x + 4, y + 4, w - 8, h - 8);
    c.strokeStyle = '#f5d76e'; c.lineWidth = 2.5;
    if (o.frameKind === 'gold-arch' || o.frameKind === 'gold-oval') { shapePath(c, { shape: o.mask, x: x + w*.045, y: y + h*.035, width: w*.91, height: h*.93, radius: 0, star: 5 }); c.stroke(); }
    else c.strokeRect(x + w*.045, y + h*.035, w*.91, h*.93);
    c.fillStyle = '#d4af37';
    [[x,y],[x+w,y],[x,y+h],[x+w,y+h]].forEach(([cx,cy]) => { c.beginPath(); c.arc(cx, cy, Math.max(7, w*.025), 0, Math.PI*2); c.fill(); });
  } else if (o.frameKind === 'torn') {
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = Math.max(5, w * .016); c.setLineDash([14, 7]);
    shapePath(c, { shape: 'blob', x, y, width: w, height: h, id: o.id }); c.stroke(); c.setLineDash([]);
  } else if (o.mask && o.mask !== 'none') {
    c.strokeStyle = '#d4af37'; c.lineWidth = Math.max(4, w * .014);
    shapePath(c, { shape: o.mask, x, y, width: w, height: h, radius: o.radius || 0, star: 5 }); c.stroke();
  }
  c.restore();
}
function replacePhoto(o) {
  if (!o || o.type !== 'image') return;
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*';
  inp.addEventListener('change', () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      o.src = String(r.result || ''); o.placeholder = false; delete o.galId;
      ensureImage(o.src).then(() => render());
      state.selection = [o.id];
      renderRight(); renderFloat(); render(); pushHistory();
      toast('📷 تم استبدال الصورة داخل الإطار', 'check');
    };
    r.readAsDataURL(f);
  });
  inp.click();
}

/* ---------- grids (شبكات) ---------- */
const GRID_DEFS = [
  ['grid-2col','شبكة صورتين جنباً',[[0,0,.5,1],[.5,0,.5,1]]],
  ['grid-2row','شبكة صورتين فوق بعض',[[0,0,1,.5],[0,.5,1,.5]]],
  ['grid-3col','شبكة ٣ أعمدة',[[0,0,1/3,1],[1/3,0,1/3,1],[2/3,0,1/3,1]]],
  ['grid-3row','شبكة ٣ صفوف',[[0,0,1,1/3],[0,1/3,1,1/3],[0,2/3,1,1/3]]],
  ['grid-big2','كبيرة + صورتين',[[0,0,.62,1],[.62,0,.38,.5],[.62,.5,.38,.5]]],
  ['grid-2big','صورتين + كبيرة',[[0,0,.38,.5],[0,.5,.38,.5],[.38,0,.62,1]]],
  ['grid-2x2','شبكة ٢×٢ (٤ صور)',[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]]],
  ['grid-top3','كبيرة فوق + ٣ تحت',[[0,0,1,.58],[0,.58,1/3,.42],[1/3,.58,1/3,.42],[2/3,.58,1/3,.42]]],
  ['grid-3x2','شبكة ٣×٢ (٦ صور)',[[0,0,1/3,.5],[1/3,0,1/3,.5],[2/3,0,1/3,.5],[0,.5,1/3,.5],[1/3,.5,1/3,.5],[2/3,.5,1/3,.5]]],
  ['grid-2x3','شبكة ٢×٣ (٦ صور)',[[0,0,.5,1/3],[.5,0,.5,1/3],[0,1/3,.5,1/3],[.5,1/3,.5,1/3],[0,2/3,.5,1/3],[.5,2/3,.5,1/3]]],
];
function addGridElement(id) {
  const d = GRID_DEFS.find(g => g[0] === id); if (!d) return;
  const mx = state.canvas.width * .06, my = state.canvas.height * .06;
  const aw = state.canvas.width - mx * 2, ah = state.canvas.height - my * 2, gap = Math.max(8, state.canvas.width * .012);
  const cells = d[2].map(([fx, fy, fw, fh], i) => {
    const o = newImage(placeholderSrc(),
      Math.round(mx + fx * aw + gap/2), Math.round(my + fy * ah + gap/2),
      Math.round(fw * aw - gap), Math.round(fh * ah - gap), d[1] + ' — خلية ' + (i + 1));
    o.gridCell = true; o.frameKind = 'grid'; o.radius = 10; o.placeholder = true;
    return o;
  });
  cells.forEach(o => state.objects.push(o));
  state.selection = cells.map(o => o.id);
  ensureImage(placeholderSrc());
  renderRight(); renderFloat(); render(); pushHistory();
  toast('▦ أُضيفت ' + d[1] + ' (' + cells.length + ' خلايا) — انقري مرتين على أي خلية لاستبدالها بصورة', 'layout', 6000);
  return cells;
}

/* ---------- tables (جداول) ---------- */
const TABLE_DEFS = [
  ['tbl-simple','جدول بسيط ٣×٣','#6d5ef0',[['العنوان ١','العنوان ٢','العنوان ٣'],['','',''],['','','']]],
  ['tbl-compare','مقارنة إيجابيات/سلبيات','#059669',[['الإيجابيات','السلبيات'],['',''],['',''],['','']]],
  ['tbl-week','جدول أسبوعي','#e53170',[['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء'],['','','','',''],['','','','','']]],
  ['tbl-tasks','متتبع مهام','#f59e0b',[['المهمة','الحالة','الموعد'],['مهمة ١','قيد التنفيذ',''],['مهمة ٢','تمت ✓',''],['مهمة ٣','','']]],
  ['tbl-grades','جدول درجات وتقييم','#0ea5e9',[['المادة','الدرجة','التقدير'],['رياضيات','',''],['عربي','',''],['إنجليزي','',''],['علوم','','']]],
  ['tbl-classes','جدول حصص','#7c3aed',[['الحصة','المادة','المعلمة'],['الأولى','',''],['الثانية','',''],['الثالثة','',''],['الرابعة','','']]],
  ['tbl-price','جدول أسعار','#d4af37',[['الخدمة','السعر'],['',''],['',''],['','']]],
  ['tbl-habits','متتبع عادات','#db2777',[['العادة','السبت','الأحد','الاثنين','الثلاثاء'],['قراءة','','','',''],['رياضة','','','','']]],
];
function newTable(def, x, y, w, h) {
  return { id: uid(), type: 'table', name: def[1], x, y, width: w, height: h,
    rotation: 0, opacity: 1, locked: false, visible: true, flipH: false, flipV: false,
    rows: JSON.parse(JSON.stringify(def[3])), headerColor: def[2], cellColor: '#ffffff',
    textColor: '#16181f', headerTextColor: '#ffffff', fontSize: 30, fontFamily: 'Noto Naskh Arabic',
    shadow: { enabled: true, color: '#000000', x: 0, y: 8, blur: 20, opacity: .2 } };
}
function addTableElement(id) {
  const d = TABLE_DEFS.find(t => t[0] === id); if (!d) return;
  const w = Math.round(state.canvas.width * .82);
  const h = Math.round(Math.min(state.canvas.height * .62, 110 * d[3].length));
  const o = newTable(d, Math.round(state.canvas.width/2 - w/2), Math.round(state.canvas.height/2 - h/2), w, h);
  state.objects.push(o); state.selection = [o.id];
  renderRight(); renderFloat(); render(); pushHistory();
  toast('📊 أُضيف ' + d[1] + ' — انقري مرتين على أي خلية لتعديل نصها', 'layout', 6000);
  return o;
}
function drawTableBody(c, o) {
  const rows = o.rows || [], cols = Math.max(1, ...rows.map(r => r.length));
  const cw = o.width / cols, ch = o.height / Math.max(1, rows.length);
  c.save();
  if (o.shadow && o.shadow.enabled && !perfFast) {
    c.shadowColor = shadowRgba(o); c.shadowBlur = o.shadow.blur;
    c.shadowOffsetX = o.shadow.x; c.shadowOffsetY = o.shadow.y;
  }
  c.fillStyle = o.cellColor || '#fff'; c.fillRect(o.x, o.y, o.width, o.height);
  c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0;
  rows.forEach((row, r) => {
    row.forEach((val, col) => {
      const cx = o.x + col * cw, cy = o.y + r * ch;
      if (r === 0) { c.fillStyle = o.headerColor || '#6d5ef0'; c.fillRect(cx, cy, cw, ch); }
      else if (r % 2 === 0) { c.fillStyle = 'rgba(109,94,240,.07)'; c.fillRect(cx, cy, cw, ch); }
      c.strokeStyle = 'rgba(22,24,31,.28)'; c.lineWidth = 1.6; c.strokeRect(cx, cy, cw, ch);
      c.fillStyle = r === 0 ? (o.headerTextColor || '#fff') : (o.textColor || '#16181f');
      c.font = `${r === 0 ? 800 : 600} ${o.fontSize || 30}px ${o.fontFamily || 'Noto Naskh Arabic'}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      const lines = wrapText(c, String(val || ''), cw - 18).slice(0, 3);
      const lh = (o.fontSize || 30) * 1.25;
      lines.forEach((ln, i) => c.fillText(ln, cx + cw/2, cy + ch/2 + (i - (lines.length - 1)/2) * lh));
    });
  });
  c.strokeStyle = o.headerColor || '#6d5ef0'; c.lineWidth = 3.5; c.strokeRect(o.x, o.y, o.width, o.height);
  c.restore();
}
function editTableCell(o, r, col, value) {
  if (!o || o.type !== 'table' || !o.rows[r]) return false;
  o.rows[r][col] = String(value ?? '');
  render(); pushHistory();
  return true;
}
function tableAction(o, act) {
  if (!o || o.type !== 'table') return;
  const cols = Math.max(...o.rows.map(r => r.length));
  if (act === 'add-row') o.rows.push(Array(cols).fill(''));
  else if (act === 'add-col') o.rows.forEach(r => r.push(''));
  else if (act === 'del-row' && o.rows.length > 1) o.rows.pop();
  else if (act === 'del-col' && cols > 1) o.rows.forEach(r => r.pop());
  else return;
  render(); renderRight(); pushHistory();
}
function openTableCellEditor(o, r, col) {
  const old = $('#tableCellModal'); if (old) old.remove();
  const m = document.createElement('div');
  m.id = 'tableCellModal'; m.className = 'modal';
  m.innerHTML = `<div class="box">
    <button class="btn btn-icon close-x" data-tc-close>✕</button>
    <h3>📊 تعديل خلية الجدول</h3>
    <div class="size-field" style="margin-bottom:14px"><label>نص الخلية</label>
      <input type="text" id="tcInput" value="${escapeHtml(o.rows[r][col] || '')}"></div>
    <div style="display:flex;gap:10px">
      <button class="btn" style="flex:1" data-tc-close>إلغاء</button>
      <button class="btn btn-primary" style="flex:1.4" id="tcGo">✓ حفظ</button>
    </div></div>`;
  document.body.appendChild(m);
  m.querySelectorAll('[data-tc-close]').forEach(b => b.addEventListener('click', () => m.remove()));
  const go = () => { const v = m.querySelector('#tcInput').value; m.remove(); editTableCell(o, r, col, v); };
  m.querySelector('#tcGo').addEventListener('click', go);
  m.querySelector('#tcInput').addEventListener('keydown', e => { if (e.key === 'Enter') go(); e.stopPropagation(); });
  setTimeout(() => { const i = m.querySelector('#tcInput'); i.focus(); i.select(); }, 30);
}
cv.addEventListener('dblclick', e => {
  const [px, py] = toCanvas(e.clientX, e.clientY);
  const hit = hitObject(px, py);
  if (!hit || hit.locked) return;
  if (hit.type === 'table') {
    const cols = Math.max(...hit.rows.map(r => r.length));
    const col = clamp(Math.floor((px - hit.x) / (hit.width / cols)), 0, cols - 1);
    const r = clamp(Math.floor((py - hit.y) / (hit.height / hit.rows.length)), 0, hit.rows.length - 1);
    openTableCellEditor(hit, r, col);
  } else if (hit.type === 'image' && (hit.frameKind || hit.gridCell)) {
    replacePhoto(hit);
  }
});

/* ---------- sliced art elements ---------- */
function addArtElement(id) {
  const a = elementArt().find(x => x.id === id); if (!a) return null;
  const ratio = (a.w || 256) / (a.h || 256);
  let w = state.canvas.width * (['gframe','roseframe'].includes(a.kind) ? .52 : .28);
  let h = w / ratio;
  if (h > state.canvas.height * .55) { h = state.canvas.height * .55; w = h * ratio; }
  const o = newImage(a.src, Math.round(state.canvas.width/2 - w/2), Math.round(state.canvas.height/2 - h/2),
    Math.round(w), Math.round(h), a.name);
  o.radius = 0; o.fit = 'contain';
  if (a.anim) o.anim = a.anim;
  if (a.kind === 'gframe' || a.kind === 'roseframe') o.goldFrame = true;
  state.objects.push(o); state.selection = [o.id];
  ensureImage(a.src);
  renderRight(); renderFloat(); render(); pushHistory(); ensureAnimLoop();
  toast((a.anim ? '🎞️ أُضيف العنصر المتحرك: ' : '✨ أُضيف: ') + a.name, 'sparkle');
  return o;
}
function artGridHtml(kinds, query) {
  const q = (query || '').trim();
  const list = elementArt().filter(a => kinds.includes(a.kind) && !isHidden90('elements', a.id) && matchSearch40(a.name, q));
  if (!list.length) return '';
  return `<div class="art-grid">${list.map(a => `
    <button class="art-cell" data-art="${a.id}" title="إضافة ${escapeHtml(a.name)}">
      <img src="${a.src}" loading="lazy" alt="">
      ${a.anim ? '<span class="art-badge">🎞️</span>' : ['3d','eng3d'].includes(a.kind) ? '<span class="art-badge">3D</span>' : ''}
      <span class="art-fav ${favElements().includes(a.id) ? 'on' : ''}" data-fav-art="${a.id}" title="المفضلة">⭐</span>${ownerDelBtn90('elements', a.id, a.name)}
      <span class="art-name">${escapeHtml(a.name)}</span>
    </button>`).join('')}</div>`;
}
function drawShapeThumbs() {
  $$('#leftContent [data-shape-thumb]').forEach(el => lazyThumb(el, () => drawShapeThumb(el)));
  $$('#leftContent [data-frame-thumb]').forEach(el => lazyThumb(el, () => drawFrameThumb(el)));
  $$('#leftContent [data-grid-thumb]').forEach(el => lazyThumb(el, () => drawGridThumb(el)));
  $$('#leftContent [data-table-thumb]').forEach(el => lazyThumb(el, () => drawTableThumb(el)));
  $$('#leftContent [data-sticker-thumb]').forEach(el => lazyThumb(el, () => drawStickerThumb(el)));
}
function _thumbScene(c, x, y, w, h) {
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#aee3ff'); g.addColorStop(.62, '#eaf9ff'); g.addColorStop(.63, '#9ed68a'); g.addColorStop(1, '#4e9b47');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(x + w * .82, y + h * .2, Math.min(w, h) * .11, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.95)';
  [[.28,.24,.13],[.4,.2,.1]].forEach(([fx,fy,fr]) => { c.beginPath(); c.arc(x + w * fx, y + h * fy, Math.min(w, h) * fr, 0, Math.PI * 2); c.fill(); });
  c.fillStyle = '#3f7d5a';
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w * .38, y + h * .48); c.lineTo(x + w * .62, y + h); c.closePath(); c.fill();
  c.fillStyle = '#2f6b4c';
  c.beginPath(); c.moveTo(x + w * .42, y + h); c.lineTo(x + w * .74, y + h * .55); c.lineTo(x + w, y + h); c.closePath(); c.fill();
}
function drawFrameThumb(el) {
  const d = FRAME_DEFS.find(f => f[0] === el.dataset.frameThumb); if (!d) return;
  const c = el.getContext('2d'); if (!c) return;
  c.clearRect(0, 0, 96, 72);
  const scale = Math.min(84 / d[3], 60 / d[4]);
  const w = d[3] * scale, h = d[4] * scale, x = (96 - w) / 2, y = (72 - h) / 2;
  const mask = d[2];
  c.save();
  if (mask !== 'rect' && mask !== 'rrect') { shapePath(c, { shape: mask, x, y, width: w, height: h, radius: 0, star: 5, id: 'fthumb-' + d[0] }); c.clip(); }
  else if (mask === 'rrect') { roundRectPath(c, x, y, w, h, Math.min(10, w * .16)); c.clip(); }
  _thumbScene(c, x, y, w, h);
  c.restore();
  drawFrameOverlay(c, { frameKind: d[0], mask: mask === 'rect' || mask === 'rrect' ? 'none' : mask, x, y, width: w, height: h, radius: Math.min(10, w * .16), id: 'fthumb-' + d[0] });
}
function drawGridThumb(el) {
  const d = GRID_DEFS.find(g => g[0] === el.dataset.gridThumb); if (!d) return;
  const c = el.getContext('2d'); if (!c) return;
  c.clearRect(0, 0, 96, 72);
  const hues = [['#aee3ff','#4e9b47'],['#ffd6e8','#e53170'],['#fff3bf','#f59e0b'],['#d3f9d8','#2b8a3e'],['#e5dbff','#7c3aed'],['#ffe8cc','#e8590c']];
  d[2].forEach(([fx, fy, fw, fh], i) => {
    const x = 8 + fx * 80 + 1.5, y = 6 + fy * 60 + 1.5, w = fw * 80 - 3, h = fh * 60 - 3;
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, hues[i % hues.length][0]); g.addColorStop(1, hues[i % hues.length][1]);
    c.fillStyle = g; roundRectPath(c, x, y, w, h, 4); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x + w * .78, y + h * .26, Math.min(w, h) * .13, 0, Math.PI * 2); c.fill();
  });
}
function drawTableThumb(el) {
  const d = TABLE_DEFS.find(t => t[0] === el.dataset.tableThumb); if (!d) return;
  const c = el.getContext('2d'); if (!c) return;
  c.clearRect(0, 0, 96, 72);
  const rows = d[3].length, cols = Math.max(...d[3].map(r => r.length));
  const x = 8, y = 8, w = 80, h = 56, cw = w / cols, ch = h / rows;
  for (let r = 0; r < rows; r++) for (let col = 0; col < cols; col++) {
    c.fillStyle = r === 0 ? d[2] : (r % 2 ? '#ffffff' : 'rgba(109,94,240,.12)');
    c.fillRect(x + col * cw, y + r * ch, cw, ch);
    c.strokeStyle = 'rgba(22,24,31,.35)'; c.lineWidth = 1; c.strokeRect(x + col * cw, y + r * ch, cw, ch);
    c.fillStyle = r === 0 ? 'rgba(255,255,255,.9)' : 'rgba(22,24,31,.45)';
    c.fillRect(x + col * cw + cw * .22, y + r * ch + ch * .42, cw * .56, Math.max(2, ch * .16));
  }
}
function drawStickerThumb(el) {
  const s = STICKERS[+el.dataset.stickerThumb]; if (!s) return;
  const c = el.getContext('2d'); if (!c) return;
  c.clearRect(0, 0, 96, 72);
  const isFrame = ['frame','arch','ellipse','diamond','hexagon'].includes(s[0]) && s[4] === 'إطارات ذهبية';
  const o = { shape: s[0], x: isFrame ? 26 : 14, y: isFrame ? 6 : 10, width: isFrame ? 44 : 68, height: isFrame ? 60 : 52, radius: 0, star: 5, id: 'sthumb-' + s[0] + s[1] };
  shapePath(c, o);
  if (isFrame) { c.strokeStyle = s[2]; c.lineWidth = 5; c.stroke(); }
  else {
    const g = c.createLinearGradient(0, 0, 96, 72); g.addColorStop(0, s[2]); g.addColorStop(1, s[3]);
    c.fillStyle = g; c.fill(['donut','ring','tag','pin','gear','frame'].includes(s[0]) ? 'evenodd' : 'nonzero');
    c.strokeStyle = '#d4af37'; c.lineWidth = 2; c.stroke();
  }
}
function drawShapeThumb(el) {
  {
    const shape = el.dataset.shapeThumb;
    const c = el.getContext('2d'); if (!c) return;
    c.clearRect(0, 0, 96, 72);
    const isLine = ['line','arrow','dashed','dotted','wavy','doubleline','line-diamond','line-dots','line-double-arrow'].includes(shape);
    const o = { shape, x: 10, y: isLine ? 28 : 8, width: 76, height: isLine ? 16 : 56, radius: shape === 'rrect' ? 12 : 0, star: 5, id: 'thumb-' + shape };
    shapePath(c, o);
    if (isLine) { c.strokeStyle = '#7c3aed'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke(); }
    else {
      const g = c.createLinearGradient(0, 0, 96, 72);
      g.addColorStop(0, '#7c3aed'); g.addColorStop(.65, '#e53170'); g.addColorStop(1, '#ff8906');
      c.fillStyle = g; c.fill(['donut','ring','tag','pin','gear','frame'].includes(shape) ? 'evenodd' : 'nonzero');
      c.strokeStyle = '#d4af37'; c.lineWidth = 2; c.stroke();
    }
  }
}
function shapesSectionHtml(shapes) {
  const q = elemQuery.trim();
  let html = `<div class="sec-title">🔷 الأشكال <span class="hint">${shapes.length} شكلاً — كلها قابلة للتلوين والتدرّج</span></div>`;
  SHAPE_GROUPS.forEach(([title, list]) => {
    const shown = list.filter(s => shapes.includes(s) && matchSearch40(shapeName(s), q));
    if (!shown.length) return;
    html += `<div class="sec-title" style="margin-top:14px;font-size:14px">${title}</div>
      <div class="elem-grid">${shown.map(s =>
        `<button class="elem-btn" data-shape="${s}"><canvas class="shape-thumb" data-shape-thumb="${s}" width="96" height="72"></canvas><span>${shapeName(s)}</span></button>`).join('')}</div>`;
  });
  return html;
}
function framesSectionHtml() {
  const q = elemQuery.trim();
  const list = FRAME_DEFS.filter(f => matchSearch40(f[1], q));
  let html = '';
  if (list.length) html += `<div class="sec-title">🖼️ إطارات الصور <span class="hint">انقري مرتين على الإطار لاستبداله بصورتك</span></div>
    <div class="elem-grid">${list.map(f =>
      `<button class="elem-btn frame-btn" data-frame="${f[0]}"><canvas class="shape-thumb" data-frame-thumb="${f[0]}" width="96" height="72"></canvas><span>${f[1]}</span></button>`).join('')}</div>`;
  const gold = artGridHtml(['gframe'], q);
  if (gold) html += `<div class="sec-title" style="margin-top:16px">✨ إطارات ذهبية مزخرفة <span class="hint">شفافة الوسط — ضعيها فوق صورتك أو تصميمك</span></div>` + gold;
  const rose = artGridHtml(['roseframe'], q);
  if (rose) html += `<div class="sec-title" style="margin-top:16px">🌹 إطارات ورد <span class="hint">شفافة الوسط — ضعيها فوق صورتك أو تصميمك</span></div>` + rose;
  return html;
}
function gridsSectionHtml() {
  const q = elemQuery.trim();
  const list = GRID_DEFS.filter(g => matchSearch40(g[1], q));
  if (!list.length) return '';
  return `<div class="sec-title">▦ الشبكات <span class="hint">تملأ الصفحة — كل خلية تُستبدل بصورة بنقرتين</span></div>
    <div class="elem-grid">${list.map(g =>
      `<button class="elem-btn frame-btn" data-grid="${g[0]}"><canvas class="shape-thumb" data-grid-thumb="${g[0]}" width="96" height="72"></canvas><span>${g[1]}</span></button>`).join('')}</div>`;
}
function tablesSectionHtml() {
  const q = elemQuery.trim();
  const list = TABLE_DEFS.filter(t => matchSearch40(t[1], q));
  if (!list.length) return '';
  return `<div class="sec-title">📊 الجداول <span class="hint">قابلة للتعديل — نقرتان على الخلية</span></div>
    <div class="elem-grid">${list.map(t =>
      `<button class="elem-btn frame-btn" data-table="${t[0]}"><canvas class="shape-thumb" data-table-thumb="${t[0]}" width="96" height="72"></canvas><span>${t[1]}</span></button>`).join('')}</div>`;
}

/* ===== Round 79: Ramadan phrases (editable text) + book-cover elements ===== */
const RAMADAN_PHRASES79 = [
 'رمضان كريم 🌙','مبارك عليكم الشهر','تقبّل الله صيامكم وقيامكم','اللهم بلّغنا رمضان',
 'أهلاً رمضان ✨','رمضان يجمعنا','صوماً مقبولاً وإفطاراً شهياً','كل عام وأنتم بخير',
 'عساكم من عوّاده','ليلة القدر خيرٌ من ألف شهر','اللهم إنك عفوٌّ تحب العفو فاعفُ عنّا',
 'يا باغي الخير أقبل','رمضان شهر القرآن 📖','رمضان شهر الرحمة والمغفرة','إفطار صائم',
 'سحور مبارك 🌙','دعاءٌ مستجاب بإذن الله','قيام الليل','ختمة مباركة','صدقة جارية',
 'زكاة الفطر','وداعاً رمضان','عيدكم مبارك 🎉','من العايدين الفايزين'];
const _phraseStyles79 = [
 {font:'AL-Gemah-Alhoda',color:'#b8860b',size:64},{font:'Amiri',color:'#065f46',size:56},
 {font:'Reem Kufi',color:'#6d28d9',size:54},{font:'Cairo',color:'#be185d',size:50}];
function ramadanPhrasesHtml79() {
 const q = elemQuery.trim();
 const list = RAMADAN_PHRASES79.map((t,i)=>[t,i]).filter(([t]) => matchSearch40(t + ' رمضان عبارة عبارات', q));
 if (!list.length) return '';
 return `<div class="sec-title">✍️ عبارات رمضانية جاهزة <span class="hint">نص قابل للتعديل — اضغطي العبارة وتنضاف للتصميم</span></div>
  <div class="phrase-grid79">${list.map(([t,i]) => { const st=_phraseStyles79[i%4];
   return `<button class="phrase-cell79" data-ram-phrase="${i}" style="font-family:'${st.font}';color:${st.color}">${escapeHtml(t)}</button>`; }).join('')}</div>`;
}
function addRamadanPhrase79(i) {
 const txt = RAMADAN_PHRASES79[i]; if (!txt) return null;
 const st = _phraseStyles79[i % 4];
 const w = Math.min(state.canvas.width * .84, 900);
 const size = Math.max(30, Math.round(st.size * state.canvas.width / 1080));
 const o = newText(Math.round(state.canvas.width/2 - w/2), Math.round(state.canvas.height/2 - size), txt, size, 700);
 o.width = Math.round(w); o.fontFamily = st.font; o.color = st.color; o.align = 'center'; o.name = 'عبارة رمضانية';
 o.shadow = { enabled: true, color: '#000000', x: 0, y: 4, blur: 14, opacity: .18 };
 recalcTextH(o); o.y = Math.round(state.canvas.height/2 - (o.height || size) / 2);
 state.objects.push(o); state.selection = [o.id];
 renderRight(); renderFloat(); render(); pushHistory();
 toast('🌙 أُضيفت العبارة — اضغطي عليها مرتين لتعديلها', 'sparkle');
 return o;
}
function bookCoverSectionsHtml79() {
 const q = elemQuery.trim(); let html = '';
 const groups = [['arab85','✍️ لغة عربية — ستيكرات'],['chem85','🧪 كيمياء — ستيكرات'],
                 ['phys85','⚛️ فيزياء — ستيكرات'],['bio85','🧬 أحياء — ستيكرات'],['anat85','🫀 تشريح — ستيكرات'],
                 ['arabic79','✍️ لغة عربية — أغلفة كتب'],['chem79','🧪 كيمياء — أغلفة كتب'],
                 ['phys79','⚛️ فيزياء — أغلفة كتب'],['bio79','🧬 أحياء — أغلفة كتب']];
 groups.forEach(([kind,title]) => { const g = artGridHtml([kind], q);
   if (g) html += `<div class="sec-title" style="margin-top:16px">${title}</div>` + g; });
 return html;
}
function graphicsSectionHtml() {
  const q = elemQuery.trim();
  let html = '';
  const ram79 = artGridHtml(['ramadan79'], q);
  if (ram79) html += `<div class="sec-title">🌙 رمضان جديد — عناصر جرافيك</div>` + ram79 + ramadanPhrasesHtml79();
  html += bookCoverSectionsHtml79();
  const rameid = artGridHtml(['rameid'], q);
  if (rameid) html += `<div class="sec-title">🌙 رمضان وعيد</div>` + rameid;
  const school46 = artGridHtml(['school'], q);
  if (school46) html += `<div class="sec-title" style="margin-top:16px">🎒 مدرسة</div>` + school46;
  const business46 = artGridHtml(['business'], q);
  if (business46) html += `<div class="sec-title" style="margin-top:16px">💼 أعمال وتصميم</div>` + business46;
  const acct85 = artGridHtml(['acct85'], q);
  if (acct85) html += `<div class="sec-title" style="margin-top:16px">🧮 محاسبة — ستيكرات احترافية</div>` + acct85;
  const mgmt85 = artGridHtml(['mgmt85'], q);
  if (mgmt85) html += `<div class="sec-title" style="margin-top:16px">📊 إدارة — ستيكرات احترافية</div>` + mgmt85;
  const women46 = artGridHtml(['women'], q);
  if (women46) html += `<div class="sec-title" style="margin-top:16px">👑 أناقة نسائية</div>` + women46;
  const social46 = artGridHtml(['social'], q);
  if (social46) html += `<div class="sec-title" style="margin-top:16px">📱 مواقع التواصل</div>` + social46;
  const flat = artGridHtml(['flat'], q);
  if (flat) html += `<div class="sec-title">🎨 تصاميم جرافيك لطيفة</div>` + flat;
  const lux = artGridHtml(['lux'], q);
  if (lux) html += `<div class="sec-title" style="margin-top:16px">👑 زخارف ذهبية ملكية</div>` + lux;
  const roses = artGridHtml(['roses'], q);
  if (roses) html += `<div class="sec-title" style="margin-top:16px">🌹 ورد متنوع</div>` + roses;
  const bfly = artGridHtml(['bfly'], q);
  if (bfly) html += `<div class="sec-title" style="margin-top:16px">🦋 فراشات</div>` + bfly;
  const hijabi = artGridHtml(['hijabi'], q);
  if (hijabi) html += `<div class="sec-title" style="margin-top:16px">🧕 بنات محجبة <span class="hint">لأغلفة المذكرات والكراسات</span></div>` + hijabi;
  const ramadan = artGridHtml(['ramadan'], q);
  if (ramadan) html += `<div class="sec-title" style="margin-top:16px">🌙 رمضان</div>` + ramadan;
  const eid = artGridHtml(['eid'], q);
  if (eid) html += `<div class="sec-title" style="margin-top:16px">🎉 العيد</div>` + eid;
  const planner = artGridHtml(['planner'], q);
  if (planner) html += `<div class="sec-title" style="margin-top:16px">🌸 مخططات لطيفة <span class="hint">ملصقات للمخططات والمذكرات</span></div>` + planner;
  const supplies = artGridHtml(['supplies'], q);
  if (supplies) html += `<div class="sec-title" style="margin-top:16px">📎 أدوات مخططات <span class="hint">دبابيس ومشابك وأشرطة وأوراق مسطرة ومربعات شفافة</span></div>` + supplies;
  const writebox = artGridHtml(['writebox'], q);
  if (writebox) html += `<div class="sec-title" style="margin-top:16px">📝 مربعات كتابة وملاحظات <span class="hint">فارغة من الوسط — اكتبي فوقها</span></div>` + writebox;
  const ideas = artGridHtml(['ideas'], q);
  if (ideas) html += `<div class="sec-title" style="margin-top:16px">💡 أقلام وأفكار <span class="hint">أقلام مبتسمة ومصابيح أفكار وعقل لطيف للكراسات التعليمية</span></div>` + ideas;
  html += plannerBlocksHtml(q);
  return html;
}
function goldSectionHtml() {
  const q = elemQuery.trim();
  const groups = [['gold85','✨ ذهبي جديد — تعليم وتفوق'],['gframe','🖼️ إطارات ذهبية'],['gschool','🎓 ذهبي مدرسي'],['gislamic','🕌 ذهبي إسلامي'],['gnature','🦋 ذهبي طبيعة وفراشات'],['lux','👑 زخارف ذهبية ملكية'],['gglitter','✨ رذاذ ذهبي']];
  let html = `<div class="sec-title">✨ الذهبيات <span class="hint">كل العناصر الذهبية بمكان واحد</span></div>`;
  groups.forEach(([kind, title]) => {
    const g = artGridHtml([kind], q);
    if (g) html += `<div class="sec-title" style="margin-top:14px;font-size:14px">${title}</div>` + g;
  });
  return html;
}
function elementsPanelHtml(existingBody, shapes) {
  const q = elemQuery.trim();
  const chips = `<div class="elem-main-cats">${ELEM_MAIN_CATS.map(([id, label]) =>
    `<button class="elem-main-chip ${elemMainCat === id ? 'active' : ''}" data-elemmaincat="${id}">${label}</button>`).join('')}</div>`;
  const head = `<input type="search" id="elemSearch" class="lib-search" placeholder="🔍 ابحث عن عنصر… مثال: فراشة ذهبية، جدول، إطار" value="${escapeHtml(elemQuery)}">
    ${chips}
    <button class="btn btn-primary" data-publish-element style="width:100%;min-height:52px;font-size:16px;margin:10px 0">🌐 انشر عنصر (جرافيك / متحرك)</button>
    ${ownerHiddenBar90()}`;
  const online = onlineElementsHtml();
  const sec3d = (() => { const g = artGridHtml(['3d'], q); const e = artGridHtml(['eng3d'], q);
    return (g ? `<div class="sec-title">🧊 عناصر ثلاثية الأبعاد</div>` + g : '') +
           (e ? `<div class="sec-title" style="margin-top:16px">🔤 حروف إنجليزية 3D</div>` + e : ''); })();
  const secAnim = (() => { const g = artGridHtml(['anim'], q);
    return g ? `<div class="sec-title">🎞️ رسوم متحركة <span class="hint">تتحرك داخل المحرر — غيّري الحركة من الخصائص</span></div>` + g : ''; })();
  switch (elemMainCat) {
    case 'shapes': return head + shapesSectionHtml(shapes);
    case 'graphics': return head + favElementsHtml() + online + graphicsSectionHtml();
    case 'gold': return head + online + goldSectionHtml();
    case '3d': return head + sec3d;
    case 'anim': return head + online + secAnim;
    case 'frames': return head + framesSectionHtml();
    case 'grids': return head + gridsSectionHtml();
    case 'tables': return head + tablesSectionHtml();
    case 'ramadan': return head + kindSection46(['ramadan79'], '🌙 رمضان جديد — عناصر جرافيك') + ramadanPhrasesHtml79() + kindSection46(['rameid','ramadan','eid','gislamic'], '🌙 رمضان وعيد');
    case 'books': return head + bookCoverSectionsHtml79();
    case 'school': return head + kindSection46(['phys85'], '⚛️ فيزياء — ستيكرات') + kindSection46(['chem85'], '🧪 كيمياء — ستيكرات') + kindSection46(['bio85'], '🧬 أحياء — ستيكرات') + kindSection46(['anat85'], '🫀 تشريح — ستيكرات') + kindSection46(['arab85'], '✍️ لغة عربية — ستيكرات') + kindSection46(['school','gschool','ideas'], '🎒 مدرسة');
    case 'business': return head + kindSection46(['acct85'], '🧮 محاسبة — ستيكرات احترافية') + kindSection46(['mgmt85'], '📊 إدارة — ستيكرات احترافية') + kindSection46(['business'], '💼 أعمال وتصميم');
    case 'women': return head + kindSection46(['women'], '👑 أناقة نسائية');
    case 'social': return head + kindSection46(['social'], '📱 مواقع التواصل') + plannerBlocksHtml(q);
    case 'planners': return head + kindSection46(['planner','supplies','writebox'], '🌸 مخططات') + plannerBlocksHtml(q);
    case 'hijabi': return head + kindSection46(['hijabi'], '🧕 بنات محجبة');
    case 'letters': return head + kindSection46(['eng3d'], '🔤 حروف إنجليزية 3D');
    case 'fav': return head + favElementsHtml();
    case 'more': return head + existingBody;
    default:
      return head + favElementsHtml() + online + graphicsSectionHtml() + goldSectionHtml() + sec3d + secAnim +
        framesSectionHtml() + gridsSectionHtml() + tablesSectionHtml() + shapesSectionHtml(shapes) + existingBody;
  }
}

/* ---------- publish graphic / animated elements online ---------- */
const KEY_ONLINE_ELEM_CACHE = 'inam-online-elements-cache';
let onlineElems = null, onlineElemState = 'idle', onlineElemMsg = '', _onlineElemFetchStarted = false;
function serializeSelectedElement(name, cat, anim) {
  const sel = selObjects();
  if (!sel.length) return null;
  const objs = [];
  sel.forEach(o => {
    objs.push(JSON.parse(JSON.stringify(o)));
    if (o.type === 'group') (o.children || []).forEach(cid => {
      const co = state.objects.find(x => x.id === cid);
      if (co) objs.push(JSON.parse(JSON.stringify(co)));
    });
  });
  objs.forEach(o => { delete o.inGroup; if (anim && anim !== 'keep') o.anim = anim === 'none' ? 'none' : anim; });
  const minX = Math.min(...objs.map(o => o.x)), minY = Math.min(...objs.map(o => o.y));
  const maxX = Math.max(...objs.map(o => o.x + o.width)), maxY = Math.max(...objs.map(o => o.y + o.height));
  objs.forEach(o => { o.x -= minX; o.y -= minY; });
  const single = objs.length === 1 ? objs[0] : null;
  return { inamElement: 1, id: tplSlug(name) + '-' + Date.now().toString(36), name, cat, ts: Date.now(),
    anim: anim && anim !== 'keep' ? anim : (single && single.anim) || 'none',
    width: Math.round(maxX - minX), height: Math.round(maxY - minY), objects: objs,
    thumb: single && single.type === 'image' && single.src && single.src.length < 140000 ? single.src : '' };
}
async function publishElementData(data) {
  if (!data || !data.objects || !data.objects.length) { toast('بيانات العنصر غير صالحة', 'x'); return false; }
  const token = getGhToken();
  if (!token) {
    toast('نشر GitHub خاص بصاحبة التطبيق 🔑 — انشري عملج للمجتمع 🏆', 'x', 7000);
    openSettingsModal();
    return false;
  }
  const json = JSON.stringify(data);
  const mb = json.length / 1048576;
  if (mb > 8) { toast('العنصر كبير جداً (' + mb.toFixed(1) + 'MB) — قلّلي حجم الصورة قبل النشر', 'x', 8000); return false; }
  if (mb > 2) toast('⚠️ العنصر كبير (' + mb.toFixed(1) + 'MB) — النشر قد يأخذ وقتاً', 'x', 5000);
  toast('🌐 جارٍ نشر العنصر «' + data.name + '»...', 'upload', 6000);
  try {
    const file = 'elements/' + data.id + '.json';
    const existing = await ghGetFile(file, token);
    await ghPutFile(file, json, 'Publish Inam element: ' + data.name, token, existing && existing.sha);
    let done = false, lastErr = null;
    for (let attempt = 0; attempt < 2 && !done; attempt++) {
      try {
        const idxFile = await ghGetFile('elements/index.json', token);
        let idx = { elements: [] };
        if (idxFile && idxFile.content) {
          try { const p = JSON.parse(b64DecodeUtf8(idxFile.content)); idx = Array.isArray(p) ? { elements: p } : p; } catch {}
        }
        if (!Array.isArray(idx.elements)) idx.elements = [];
        const entry = { id: data.id, name: data.name, cat: data.cat, anim: data.anim || 'none', ts: data.ts, file,
          thumb: (data.thumb && data.thumb.length < 140000) ? data.thumb : '' };
        idx.elements = [entry, ...idx.elements.filter(x => x && x.id !== data.id)];
        await ghPutFile('elements/index.json', JSON.stringify(idx, null, 1),
          'Update Inam elements index: ' + data.name, token, idxFile && idxFile.sha);
        done = true;
      } catch (e) { lastErr = e; if (!/409|تعارض/.test(e.message || '')) throw e; }
    }
    if (!done) throw lastErr || new Error('تعذّر تحديث فهرس العناصر');
    toast('✅ نُشر العنصر «' + data.name + '» أونلاين — يظهر بقسم عناصر أونلاين بعد دقيقة تقريباً', 'check', 8000);
    _onlineElemFetchStarted = false;
    return true;
  } catch (e) {
    toast('تعذّر النشر — ' + ((e && e.message) || e), 'x', 10000);
    return false;
  }
}
function publishElementDialog() {
  const sel = selObjects();
  const old = $('#publishElemModal'); if (old) old.remove();
  const m = document.createElement('div');
  m.id = 'publishElemModal'; m.className = 'modal';
  const cats = ['تصاميم جرافيك','رسوم متحركة','الذهبيات','الأشكال','الإطارات','ثلاثية الأبعاد','عام'];
  m.innerHTML = `<div class="box">
    <button class="btn btn-icon close-x" data-pe-close>✕</button>
    <h3>🌐 انشر عنصر أونلاين</h3>
    <p class="size-note">${sel.length
      ? 'سينشر العنصر المحدد حالياً على موقعك (GitHub) ويظهر بقسم «عناصر أونلاين» بالتطبيق.'
      : 'لا يوجد عنصر محدد — حدّدي عنصراً على اللوحة أولاً، أو ارفعي صورة/GIF من هاتفك وانشريها مباشرة.'}</p>
    <div class="size-field" style="margin-bottom:12px"><label>اسم العنصر</label>
      <input type="text" id="peName" value="${escapeHtml(sel.length ? (sel[0].name || 'عنصر Inam') : 'عنصر Inam')}"></div>
    <div class="size-field" style="margin-bottom:12px"><label>الفئة</label>
      <select id="peCat">${cats.map(c => `<option>${c}</option>`).join('')}</select></div>
    <div class="size-field" style="margin-bottom:14px"><label>الحركة (للرسوم المتحركة)</label>
      <select id="peAnim">
        <option value="keep">كما هي في العنصر</option>
        <option value="none">بدون حركة</option>
        <option value="bounce">قفز</option><option value="spin">دوران</option>
        <option value="pulse">نبض</option><option value="float">طفو</option><option value="wiggle">اهتزاز</option>
      </select></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn" style="flex:1" data-pe-close>إلغاء</button>
      <label class="btn" style="flex:1.2;text-align:center">📁 رفع صورة/GIF ونشرها
        <input type="file" id="peFile" accept="image/*,.gif" class="hidden"></label>
      ${sel.length ? '<button class="btn btn-primary" style="flex:1.4" id="peGo">🌐 نشر المحدد</button>' : ''}
    </div></div>`;
  document.body.appendChild(m);
  m.querySelectorAll('[data-pe-close]').forEach(b => b.addEventListener('click', () => m.remove()));
  const go = m.querySelector('#peGo');
  if (go) go.addEventListener('click', async () => {
    const name = m.querySelector('#peName').value.trim() || 'عنصر Inam';
    const cat = m.querySelector('#peCat').value, anim = m.querySelector('#peAnim').value;
    m.remove();
    await publishElementData(serializeSelectedElement(name, cat, anim));
  });
  const fileInp = m.querySelector('#peFile');
  fileInp.addEventListener('change', () => {
    const f = fileInp.files && fileInp.files[0]; if (!f) return;
    const name = m.querySelector('#peName').value.trim() || f.name.replace(/\.[^.]+$/, '') || 'عنصر Inam';
    const cat = m.querySelector('#peCat').value, anim = m.querySelector('#peAnim').value;
    const r = new FileReader();
    r.onload = async () => {
      m.remove();
      const src = String(r.result || '');
      const img = await ensureImage(src);
      const w = img && img.naturalWidth ? Math.min(480, img.naturalWidth) : 400;
      const h = img && img.naturalWidth ? Math.round(w * img.naturalHeight / img.naturalWidth) : 400;
      const o = newImage(src, 0, 0, w, h, name);
      o.radius = 0; o.fit = 'contain';
      if (anim !== 'keep') o.anim = anim;
      await publishElementData({ inamElement: 1, id: tplSlug(name) + '-' + Date.now().toString(36),
        name, cat, ts: Date.now(), anim: o.anim || 'none', width: w, height: h, objects: [o],
        thumb: src.length < 140000 ? src : '' });
    };
    r.readAsDataURL(f);
  });
  setTimeout(() => { const i = m.querySelector('#peName'); i.focus(); i.select(); }, 30);
}
async function fetchOnlineElements(force) {
  if (onlineElemState === 'loading') return;
  if (!force && onlineElems) return;
  onlineElemState = 'loading'; onlineElemMsg = '';
  try {
    const res = await httpJson(GH_PAGES + 'elements/index.json?t=' + Date.now(), { method: 'GET' });
    if (res.status === 404) { onlineElems = []; onlineElemState = 'ok'; onlineElemMsg = 'لا توجد عناصر منشورة بعد — انشري أول عنصر 🌐'; }
    else if (!res.ok) throw new Error('HTTP ' + res.status);
    else {
      const p = res.data;
      onlineElems = Array.isArray(p) ? p : ((p && p.elements) || []);
      onlineElemState = 'ok';
      try { localStorage.setItem(KEY_ONLINE_ELEM_CACHE, JSON.stringify(onlineElems)); } catch {}
    }
  } catch (e) {
    onlineElemState = 'error';
    onlineElemMsg = 'تعذّر جلب العناصر أونلاين — تأكدي من الإنترنت ثم اضغطي تحديث';
    if (!onlineElems) {
      try { onlineElems = JSON.parse(localStorage.getItem(KEY_ONLINE_ELEM_CACHE) || '[]'); } catch { onlineElems = []; }
      if (onlineElems.length) onlineElemMsg += ' (عرض آخر نسخة محفوظة)';
    }
  }
  if (leftTab === 'elements') renderLeft();
}
function onlineElementsHtml() {
  if (!_onlineElemFetchStarted) { _onlineElemFetchStarted = true; setTimeout(() => fetchOnlineElements(false), 60); }
  let inner = '';
  if (onlineElemState === 'loading' && !onlineElems) inner = '<div class="layers-empty"><div>🌐 جارٍ جلب العناصر أونلاين...</div></div>';
  else if (onlineElems && onlineElems.length) {
    inner = `<div class="art-grid">${onlineElems.map(t => `
      <button class="art-cell" data-online-element="${escapeHtml(t.id)}" title="إضافة ${escapeHtml(t.name || 'عنصر')}">
        ${t.thumb ? `<img src="${t.thumb}" loading="lazy" alt="">` : '<span class="frame-ico">🌐</span>'}
        ${t.anim && t.anim !== 'none' ? '<span class="art-badge">🎞️</span>' : ''}
        <span class="art-name">${escapeHtml(t.name || 'عنصر')}</span>
      </button>`).join('')}</div>`;
  } else inner = `<div class="layers-empty"><div>🌐 ${escapeHtml(onlineElemMsg || 'لا توجد عناصر منشورة بعد')}</div></div>`;
  return `<div class="sec-title">🌐 عناصر أونلاين (منشورة)
    <button class="cat-chip" data-online-elem-refresh style="margin-inline-start:8px">🔄 تحديث</button></div>${inner}`;
}
async function addOnlineElement(id) {
  const entry = (onlineElems || []).find(x => x.id === id);
  if (!entry) return;
  toast('🌐 جارٍ تحميل العنصر «' + entry.name + '»...', 'download', 5000);
  try {
    const url = GH_PAGES + (entry.file || ('elements/' + entry.id + '.json')).split('/').map(encodeURIComponent).join('/') + '?t=' + Date.now();
    const res = await httpJson(url, { method: 'GET' });
    if (!res.ok || !res.data || !Array.isArray(res.data.objects)) throw new Error('HTTP ' + res.status);
    const data = res.data;
    const idMap = {};
    const objs = data.objects.map(o => {
      const c = normalizeObj(JSON.parse(JSON.stringify(o)));
      idMap[o.id] = uid(); c.id = idMap[o.id];
      return c;
    });
    objs.forEach(o => { if (o.type === 'group') o.children = (o.children || []).map(cid => idMap[cid]).filter(Boolean); });
    const minX = Math.min(...objs.map(o => o.x)), minY = Math.min(...objs.map(o => o.y));
    const maxX = Math.max(...objs.map(o => o.x + o.width)), maxY = Math.max(...objs.map(o => o.y + o.height));
    const dx = state.canvas.width/2 - (minX + maxX)/2, dy = state.canvas.height/2 - (minY + maxY)/2;
    objs.forEach(o => { o.x += dx; o.y += dy; state.objects.push(o); });
    state.selection = objs.filter(o => !o.inGroup).map(o => o.id);
    objs.filter(o => o.type === 'image' && o.src).forEach(o => ensureImage(o.src).then(() => render()));
    if (isMobile()) closeMobilePanels();
    renderRight(); renderFloat(); render(); pushHistory(); ensureAnimLoop();
    toast('✅ أُضيف العنصر «' + (data.name || entry.name) + '»', 'check');
  } catch (e) { toast('تعذّر تحميل العنصر — تأكدي من الإنترنت (' + ((e && e.message) || e) + ')', 'x', 8000); }
}
document.addEventListener('click', e => {
  const mc = e.target.closest('[data-elemmaincat]');
  if (mc) { elemMainCat = mc.dataset.elemmaincat; renderLeft(); return; }
  if (e.target.closest('[data-publish-element]')) { publishElementDialog(); return; }
  if (e.target.closest('[data-online-elem-refresh]')) { fetchOnlineElements(true); return; }
  const oe = e.target.closest('[data-online-element]');
  if (oe) { addOnlineElement(oe.dataset.onlineElement); return; }
  const rp = e.target.closest('[data-ram-phrase]');
  if (rp) { addRamadanPhrase79(+rp.dataset.ramPhrase); if (isMobile()) closeMobilePanels(); return; }
  const art = e.target.closest('[data-art]');
  if (art) { addArtElement(art.dataset.art); if (isMobile()) closeMobilePanels(); return; }
  const fr = e.target.closest('[data-frame]');
  if (fr) { addFrameElement(fr.dataset.frame); if (isMobile()) closeMobilePanels(); return; }
  const gr = e.target.closest('[data-grid]');
  if (gr) { addGridElement(gr.dataset.grid); if (isMobile()) closeMobilePanels(); return; }
  const pb = e.target.closest('[data-planner-block]');
  if (pb) { addPlannerBlock(pb.dataset.plannerBlock); if (isMobile()) closeMobilePanels(); return; }
  const tb = e.target.closest('[data-table]');
  if (tb) { addTableElement(tb.dataset.table); if (isMobile()) closeMobilePanels(); return; }
  if (e.target.closest('[data-replace-photo]')) {
    const o = selObjects().find(x => x.type === 'image');
    if (o) replacePhoto(o);
    return;
  }
});

/* ===== Round 58: presentation slideshow (Canva-like) + short video maker ===== */
const KEY_PRESENT = 'inam-present-settings';
let _present = (() => { try { return { transition: 'fade', duration: 5, auto: false, ...JSON.parse(localStorage.getItem(KEY_PRESENT) || '{}') }; } catch { return { transition: 'fade', duration: 5, auto: false }; } })();
function savePresentSettings() { try { localStorage.setItem(KEY_PRESENT, JSON.stringify(_present)); } catch {} }
let _pres = null; // {idx,playing,timer,raf,snaps,annots,draw,hidden,menu,startedAt,resize}
function pageSnapshot(i, maxW) {
  const scale = Math.min(1, (maxW || 1080) / state.canvas.width);
  return renderToCanvas(state.pages[i].objects, scale);
}
function presSlideDuration(i) {
  const p = state.pages[i == null ? (_pres ? _pres.idx : state.pageIdx) : i] || {};
  return Math.max(1, Math.min(30, +p.duration || +_present.duration || 5));
}
function presSlideTransition(i) {
  const p = state.pages[i == null ? (_pres ? _pres.idx : state.pageIdx) : i] || {};
  return p.transition || _present.transition || 'fade';
}
function drawPresFrame(c, W, H, cur, prev, t, transition, dir) {
  c.fillStyle = '#0b0618'; c.fillRect(0, 0, W, H);
  const fit = (img, dx, dy, sc, alpha) => {
    const s = Math.min(W / img.width, H / img.height) * (sc || 1);
    const w = img.width * s, h = img.height * s;
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha;
    c.drawImage(img, (W - w) / 2 + (dx || 0), (H - h) / 2 + (dy || 0), w, h); c.restore();
  };
  if (!prev || t >= 1 || transition === 'none') { fit(cur); return; }
  const e = t * t * (3 - 2 * t); // smoothstep
  const d = dir < 0 ? -1 : 1;
  if (transition === 'slide') { fit(prev, -d * W * e, 0); fit(cur, d * W * (1 - e), 0); }
  else if (transition === 'zoom') { fit(prev, 0, 0, 1 + .25 * e, 1 - e); fit(cur, 0, 0, .8 + .2 * e, e); }
  else { fit(prev, 0, 0, 1, 1 - e); fit(cur, 0, 0, 1, e); }
}
function presUpdateUI() {
  if (!_pres) return;
  const n = state.pages.length;
  const cnt = $('#presCount'); if (cnt) cnt.textContent = (_pres.idx + 1) + ' / ' + n;
  const play = $('#presPlay'); if (play) { play.textContent = _pres.playing ? '⏸' : '▶'; play.title = _pres.playing ? 'إيقاف التشغيل التلقائي' : 'بدء التشغيل التلقائي'; }
  const autoBtn = $('#presMenuAuto');
  if (autoBtn) autoBtn.innerHTML = (_pres.playing ? '⏸ إيقاف التشغيل التلقائي' : '▶ بدء التشغيل التلقائي') + '<span>' + presSlideDuration() + 'ث / شريحة</span>';
  const drawBtn = $('#presMenuDraw');
  if (drawBtn) drawBtn.innerHTML = (_pres.draw ? '✏️ إيقاف الرسم على الصفحة' : '✏️ الرسم على الصفحة') + '<span>' + (_pres.draw ? 'مفعّل' : '') + '</span>';
  const hideBtn = $('#presMenuHide');
  if (hideBtn) hideBtn.innerHTML = '🙈 إخفاء وحدات التحكم<span>اضغطي الشاشة للإظهار</span>';
  const ov = $('#presOverlay');
  if (ov) {
    ov.classList.toggle('pres-controls-hidden', !!_pres.hidden);
    ov.classList.toggle('pres-drawing', !!_pres.draw);
  }
  const menu = $('#presMenu'); if (menu) menu.classList.toggle('hidden', !_pres.menu);
  const clear = $('#presDrawClear'); if (clear) clear.classList.toggle('hidden', !_pres.draw);
  presProgress();
}
function presProgress() {
  if (!_pres) return;
  const n = Math.max(1, state.pages.length);
  let frac = _pres.idx / n;
  if (_pres.playing && _pres.startedAt) {
    const el = (performance.now() - _pres.startedAt) / 1000;
    frac = (_pres.idx + Math.min(1, el / presSlideDuration())) / n;
  }
  const fill = $('#presProgressFill'), knob = $('#presProgressKnob');
  const pct = Math.max(0, Math.min(100, frac * 100));
  if (fill) fill.style.width = pct + '%';
  if (knob) knob.style.insetInlineStart = 'calc(' + pct + '% - 9px)';
}
function presDrawAnnotations() {
  if (!_pres) return;
  const dc = $('#presDrawCanvas'); if (!dc) return;
  const c = dc.getContext('2d');
  c.clearRect(0, 0, dc.width, dc.height);
  const strokes = _pres.annots[_pres.idx] || [];
  c.strokeStyle = '#e53170'; c.lineWidth = Math.max(3, dc.width / 320);
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const st of strokes) {
    if (!st.length) continue;
    c.beginPath();
    st.forEach((pt, i) => { const x = pt[0] * dc.width, y = pt[1] * dc.height; i ? c.lineTo(x, y) : c.moveTo(x, y); });
    if (st.length === 1) c.lineTo(st[0][0] * dc.width + .1, st[0][1] * dc.height + .1);
    c.stroke();
  }
}
function presGo(dir, target) {
  if (!_pres) return;
  const n = state.pages.length;
  const next = target != null ? Math.max(0, Math.min(n - 1, target)) : Math.max(0, Math.min(n - 1, _pres.idx + dir));
  if (next === _pres.idx) { if (dir > 0 && target == null && _pres.playing) presStop(); presUpdateUI(); return; }
  const realDir = next > _pres.idx ? 1 : -1;
  const prevSnap = _pres.snaps[_pres.idx];
  _pres.idx = next;
  _pres.startedAt = performance.now();
  const curSnap = _pres.snaps[next] || (_pres.snaps[next] = pageSnapshot(next, 1440));
  const cvEl = $('#presCanvas'); if (!cvEl) return;
  const c = cvEl.getContext('2d');
  const trans = presSlideTransition(next);
  cancelAnimationFrame(_pres.raf);
  if (trans === 'none' || !prevSnap) {
    drawPresFrame(c, cvEl.width, cvEl.height, curSnap, null, 1, trans, realDir);
  } else {
    const start = performance.now();
    const step = now => {
      const t = Math.min(1, (now - start) / 600);
      drawPresFrame(c, cvEl.width, cvEl.height, curSnap, prevSnap, t, trans, realDir);
      if (t < 1 && _pres) _pres.raf = requestAnimationFrame(step);
    };
    _pres.raf = requestAnimationFrame(step);
  }
  presDrawAnnotations();
  presUpdateUI();
  presSchedule();
}
function presSchedule() {
  if (!_pres) return;
  clearTimeout(_pres.timer);
  clearInterval(_pres.tick);
  if (_pres.playing) {
    _pres.startedAt = performance.now();
    _pres.timer = setTimeout(() => presGo(1), presSlideDuration() * 1000);
    _pres.tick = setInterval(presProgress, 120);
  }
  presProgress();
}
function presSetPlaying(on) {
  if (!_pres) return;
  _pres.playing = !!on;
  _present.auto = !!on; savePresentSettings();
  if (_pres.playing && _pres.idx >= state.pages.length - 1) {
    _pres.idx = -1; presGo(1); // restart from first slide
  } else presSchedule();
  presUpdateUI();
}
function presStop() { if (_pres) { _pres.playing = false; clearTimeout(_pres.timer); clearInterval(_pres.tick); presUpdateUI(); } }
function closePresentation() {
  if (!_pres) return;
  clearTimeout(_pres.timer); clearInterval(_pres.tick); cancelAnimationFrame(_pres.raf);
  if (_pres.resize) removeEventListener('resize', _pres.resize);
  _pres = null;
  $('#presOverlay')?.remove();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
function openPresentation() {
  if (!state.pages.length) { toast('لا توجد صفحات للعرض', 'x'); return; }
  if (state.pages.length === 1 && !state.pages[0].objects.length) {
    const t = TEMPLATES.find(x => x.id === 'pres-floral-53');
    if (t) { loadTemplate(t); openEditor(); toast('🌸 نموذج العرض التقديمي جاهز — عدّلي الشرائح وضيفي محتواج، وبعدها ▶️ عرض تقديمي للتشغيل', 'layout', 7000); return; }
  }
  closePresentation();
  const ov = document.createElement('div');
  ov.id = 'presOverlay';
  ov.innerHTML = `<canvas id="presCanvas"></canvas>
    <canvas id="presDrawCanvas"></canvas>
    <button id="presClose" class="pres-close" aria-label="خروج من العرض">✕</button>
    <button id="presDrawClear" class="pres-draw-clear hidden">🧹 مسح الرسم</button>
    <div id="presMenu" class="pres-menu hidden" role="menu">
      <button id="presMenuAuto" class="pres-menu-item"></button>
      <button id="presMenuDraw" class="pres-menu-item"></button>
      <button id="presMenuClear" class="pres-menu-item">🧹 مسح رسم هذه الشريحة</button>
      <label class="pres-menu-item pres-menu-sel">🎬 الانتقال
        <select id="presTrans"><option value="fade">تلاشي</option><option value="slide">انزلاق</option><option value="zoom">تكبير</option><option value="none">بدون</option></select></label>
      <label class="pres-menu-item pres-menu-sel">⏱ توقيت الشريحة
        <select id="presDur">${[2,3,5,8,10].map(d => `<option value="${d}">${d}ث</option>`).join('')}</select></label>
      <button id="presMenuHide" class="pres-menu-item"></button>
      <button id="presMenuExit" class="pres-menu-item">✕ خروج من العرض</button>
    </div>
    <div class="pres-pill" dir="ltr">
      <button id="presMenuBtn" aria-label="قائمة العرض">•••</button>
      <button id="presPrev" aria-label="الشريحة السابقة">‹</button>
      <span id="presCount" class="pres-count"></span>
      <button id="presNext" aria-label="الشريحة التالية">›</button>
      <button id="presPlay" aria-label="تشغيل تلقائي">▶</button>
    </div>
    <div id="presProgress" class="pres-progress" dir="ltr"><div id="presProgressFill"></div><div id="presProgressKnob"></div></div>`;
  document.body.appendChild(ov);
  const cvEl = $('#presCanvas'), dcEl = $('#presDrawCanvas');
  _pres = { idx: Math.max(0, Math.min(state.pages.length - 1, state.pageIdx || 0)),
    playing: !!_present.auto, timer: 0, tick: 0, raf: 0, snaps: [], annots: {},
    draw: false, hidden: false, menu: false, startedAt: performance.now(), resize: null };
  const resize = () => {
    cvEl.width = innerWidth; cvEl.height = innerHeight;
    dcEl.width = innerWidth; dcEl.height = innerHeight;
    if (_pres) {
      const snap = _pres.snaps[_pres.idx] || (_pres.snaps[_pres.idx] = pageSnapshot(_pres.idx, 1440));
      drawPresFrame(cvEl.getContext('2d'), cvEl.width, cvEl.height, snap, null, 1, 'none');
      presDrawAnnotations(); presProgress();
    }
  };
  _pres.resize = resize;
  resize(); addEventListener('resize', resize);
  $('#presTrans').value = presSlideTransition(_pres.idx);
  $('#presDur').value = String([2,3,5,8,10].includes(presSlideDuration(_pres.idx)) ? presSlideDuration(_pres.idx) : 5);
  $('#presTrans').addEventListener('change', e => {
    const pg = state.pages[_pres.idx]; if (pg) pg.transition = e.target.value;
    _present.transition = e.target.value; savePresentSettings(); saveLocal();
    toast('🎬 انتقال هذه الشريحة: ' + e.target.selectedOptions[0].textContent, 'play', 3000);
  });
  $('#presDur').addEventListener('change', e => {
    const pg = state.pages[_pres.idx]; if (pg) pg.duration = +e.target.value;
    _present.duration = +e.target.value; savePresentSettings(); saveLocal();
    presSchedule(); presUpdateUI();
  });
  $('#presNext').addEventListener('click', e => { e.stopPropagation(); presGo(1); });
  $('#presPrev').addEventListener('click', e => { e.stopPropagation(); presGo(-1); });
  $('#presPlay').addEventListener('click', e => { e.stopPropagation(); presSetPlaying(!_pres.playing); });
  $('#presClose').addEventListener('click', e => { e.stopPropagation(); closePresentation(); });
  $('#presMenuBtn').addEventListener('click', e => { e.stopPropagation(); _pres.menu = !_pres.menu; presUpdateUI(); });
  $('#presMenuAuto').addEventListener('click', () => { _pres.menu = false; presSetPlaying(!_pres.playing); });
  $('#presMenuDraw').addEventListener('click', () => {
    _pres.draw = !_pres.draw; _pres.menu = false;
    if (_pres.draw) presStop();
    presUpdateUI();
    toast(_pres.draw ? '✏️ ارسمي على الشريحة بإصبعج — 🧹 للمسح' : '✏️ توقّف الرسم', 'pen', 3500);
  });
  const clearAnnot = () => { _pres.annots[_pres.idx] = []; presDrawAnnotations(); };
  $('#presMenuClear').addEventListener('click', () => { clearAnnot(); _pres.menu = false; presUpdateUI(); });
  $('#presDrawClear').addEventListener('click', e => { e.stopPropagation(); clearAnnot(); });
  $('#presMenuHide').addEventListener('click', () => { _pres.hidden = true; _pres.menu = false; presUpdateUI(); });
  $('#presMenuExit').addEventListener('click', closePresentation);
  // progress bar seek
  const seek = e => {
    const r = $('#presProgress').getBoundingClientRect();
    const frac = Math.max(0, Math.min(.999, (e.clientX - r.left) / r.width));
    presGo(0, Math.floor(frac * state.pages.length));
  };
  $('#presProgress').addEventListener('pointerdown', e => { e.stopPropagation(); seek(e); });
  // canvas: swipe / tap navigation, tap shows hidden controls
  let tx0 = null, ty0 = null;
  cvEl.addEventListener('pointerdown', e => { tx0 = e.clientX; ty0 = e.clientY; });
  cvEl.addEventListener('pointerup', e => {
    if (tx0 == null || !_pres) return;
    const dx = e.clientX - tx0, dy = e.clientY - ty0; tx0 = null;
    if (_pres.menu) { _pres.menu = false; presUpdateUI(); return; }
    if (_pres.hidden) { _pres.hidden = false; presUpdateUI(); return; }
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) presGo(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) <= 12 && Math.abs(dy) <= 12) presGo(e.clientX > innerWidth / 2 ? 1 : -1);
  });
  // annotation drawing
  let drawing = null;
  dcEl.addEventListener('pointerdown', e => {
    if (!_pres || !_pres.draw) return;
    e.preventDefault();
    try { dcEl.setPointerCapture(e.pointerId); } catch {}
    drawing = [[e.clientX / innerWidth, e.clientY / innerHeight]];
    (_pres.annots[_pres.idx] = _pres.annots[_pres.idx] || []).push(drawing);
    presDrawAnnotations();
  });
  dcEl.addEventListener('pointermove', e => {
    if (!drawing || !_pres) return;
    drawing.push([e.clientX / innerWidth, e.clientY / innerHeight]);
    presDrawAnnotations();
  });
  const endDraw = () => { drawing = null; };
  dcEl.addEventListener('pointerup', endDraw);
  dcEl.addEventListener('pointercancel', endDraw);
  ov.requestFullscreen?.().catch(() => {});
  presUpdateUI();
  presSchedule();
  toast('🎬 العرض التقديمي — اسحبي أو اضغطي الأسهم، و••• للتشغيل التلقائي والرسم', 'play', 5000);
}
function openPresentOptions() {
  const old = $('#presentOptionsModal'); if (old) old.remove();
  const pg = state.pages[state.pageIdx] || {};
  const m = document.createElement('div');
  m.id = 'presentOptionsModal'; m.className = 'modal';
  const transOpts = (cur, inherit) => (inherit ? `<option value="" ${!cur ? 'selected' : ''}>مثل العام</option>` : '') +
    [['fade','تلاشي'],['slide','انزلاق'],['zoom','تكبير'],['none','بدون انتقال']]
      .map(([v, t]) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${t}</option>`).join('');
  const durOpts = (cur, inherit) => (inherit ? `<option value="" ${!cur ? 'selected' : ''}>مثل العام</option>` : '') +
    [2,3,5,8,10].map(d => `<option value="${d}" ${+cur === d ? 'selected' : ''}>${d} ثوانٍ</option>`).join('');
  m.innerHTML = `<div class="box" style="max-width:520px">
    <button class="btn btn-icon close-x" data-po-close>✕</button>
    <h3>🎬 خيارات العرض التقديمي</h3>
    <p class="size-note">الانتقال والتوقيت العام لكل الشرائح، وتكدرين تخصّصين الشريحة الحالية (${(state.pageIdx || 0) + 1} / ${state.pages.length}) وحدها.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">
      <label class="pres-lab" style="flex:1;color:inherit">🎬 الانتقال العام
        <select id="poTrans" style="width:100%">${transOpts(_present.transition, false)}</select></label>
      <label class="pres-lab" style="flex:1;color:inherit">⏱ التوقيت العام
        <select id="poDur" style="width:100%">${durOpts(_present.duration, false)}</select></label>
    </div>
    <label style="display:flex;gap:10px;align-items:center;font-weight:800;margin-bottom:14px">
      <input type="checkbox" id="poAuto" ${_present.auto ? 'checked' : ''} style="width:24px;height:24px">
      ▶ بدء التشغيل التلقائي عند فتح العرض</label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">
      <label class="pres-lab" style="flex:1;color:inherit">🎬 انتقال هذه الشريحة
        <select id="poSlideTrans" style="width:100%">${transOpts(pg.transition, true)}</select></label>
      <label class="pres-lab" style="flex:1;color:inherit">⏱ توقيت هذه الشريحة
        <select id="poSlideDur" style="width:100%">${durOpts(pg.duration, true)}</select></label>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn" style="flex:1" id="poApplyAll">تطبيق على كل الشرائح</button>
      <button class="btn btn-primary" style="flex:1.2" id="poStart">▶ بدء العرض</button>
    </div></div>`;
  document.body.appendChild(m);
  const save = () => {
    _present.transition = $('#poTrans').value;
    _present.duration = +$('#poDur').value;
    _present.auto = $('#poAuto').checked;
    savePresentSettings();
    const cur = state.pages[state.pageIdx];
    if (cur) {
      if ($('#poSlideTrans').value) cur.transition = $('#poSlideTrans').value; else delete cur.transition;
      if ($('#poSlideDur').value) cur.duration = +$('#poSlideDur').value; else delete cur.duration;
    }
    saveLocal();
  };
  ['poTrans','poDur','poAuto','poSlideTrans','poSlideDur'].forEach(id =>
    $('#' + id).addEventListener('change', save));
  m.querySelector('[data-po-close]').addEventListener('click', () => { save(); m.remove(); });
  $('#poApplyAll').addEventListener('click', () => {
    save();
    state.pages.forEach(p => { p.transition = _present.transition; p.duration = _present.duration; });
    saveLocal();
    toast('🎬 انطبق الانتقال والتوقيت على كل الشرائح', 'check', 4000);
  });
  $('#poStart').addEventListener('click', () => { save(); m.remove(); openPresentation(); });
}
document.addEventListener('keydown', e => {
  if (!_pres) return;
  if (e.key === 'ArrowLeft' || e.key === ' ') { e.preventDefault(); presGo(1); }
  else if (e.key === 'ArrowRight') presGo(-1);
  else if (e.key === 'Escape') {
    if (_pres.menu) { _pres.menu = false; presUpdateUI(); }
    else if (_pres.draw) { _pres.draw = false; presUpdateUI(); }
    else if (_pres.hidden) { _pres.hidden = false; presUpdateUI(); }
    else closePresentation();
  }
});

/* ---------- short video maker ---------- */
let _video = { slides: [], transition: 'fade' };
function videoRecorderSupported() {
  return typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined' &&
    typeof HTMLCanvasElement.prototype.captureStream === 'function';
}
function buildVideoPages() {
  if (!_video.slides.length) { toast('اختاري صوراً أولاً 🎬', 'x'); return false; }
  state.canvas.width = 1080; state.canvas.height = 1920;
  state.canvas.bgType = 'solid'; state.canvas.type = 'solid'; state.canvas.bg = '#0b0618';
  state.pages = _video.slides.map((sl, i) => {
    const img = newImage(sl.src, 0, 0, 1080, 1920, sl.name || ('صورة ' + (i + 1)));
    img.fit = 'cover'; img.radius = 0;
    const objs = [img];
    if (sl.text && sl.text.trim()) {
      const bgBar = { type: 'shape', shape: 'rrect', x: 60, y: 1560, width: 960, height: 210, rotation: 0, opacity: 1,
        fill: { type: 'solid', color: 'rgba(11,6,24,.72)' }, stroke: { enabled: false }, radius: 36, star: 5, shadow: { ...NO_SHADOW } };
      const tx = { type: 'text', text: sl.text.trim(), x: 100, y: 1600, width: 880, fontFamily: 'AL-Gemah-Alhoda',
        fontSize: 64, fontWeight: 700, fontStyle: 'normal', color: '#ffffff', align: 'center',
        lineHeight: 1.35, letterSpacing: 0, shadow: { ...NO_SHADOW } };
      objs.push(bgBar, tx);
    }
    return { id: uid(), name: 'مشهد ' + (i + 1), objects: objs, duration: sl.dur || 3 };
  });
  state.pageIdx = 0; state.objects = state.pages[0].objects; state.selection = [];
  _present.transition = _video.transition; savePresentSettings();
  openEditor(); zoomFit(); render(); pushHistory();
  toast('🎬 صار عندك ' + state.pages.length + ' مشاهد — عدّليها ثم صدّري الفيديو من ⋯', 'check', 6000);
  return true;
}
async function exportVideo() {
  if (!state.pages.length) { toast('لا توجد صفحات لتصديرها فيديو', 'x'); return false; }
  if (!videoRecorderSupported()) {
    toast('⚠️ هاتفك/المتصفح لا يدعم تسجيل الفيديو WebM — شغّلت لك العرض التقديمي بدلاً عنه، وجرّبي التصدير بعد التحديث', 'x', 9000);
    openPresentation();
    return false;
  }
  const W = 720, H = Math.round(720 * state.canvas.height / state.canvas.width);
  const cvEl = document.createElement('canvas'); cvEl.width = W; cvEl.height = H;
  const c = cvEl.getContext('2d');
  const durs = state.pages.map(p => Math.max(1, Math.min(10, p.duration || _present.duration || 3)));
  const total = durs.reduce((a, b) => a + b, 0);
  const stream = cvEl.captureStream(30);
  const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
    .find(m => { try { return MediaRecorder.isTypeSupported(m); } catch { return false; } }) || '';
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 6000000 } : undefined);
  const chunks = [];
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const done = new Promise(res => { rec.onstop = res; });
  toast('🎬 جارٍ تسجيل الفيديو (' + total + ' ثانية) — لا تغلقي التطبيق…', 'play', total * 1000 + 3000);
  rec.start(250);
  const t0 = performance.now();
  await new Promise(res => {
    const frame = now => {
      const t = (now - t0) / 1000;
      if (t >= total) { res(); return; }
      let acc = 0, idx = 0;
      while (idx < durs.length - 1 && t >= acc + durs[idx]) { acc += durs[idx]; idx++; }
      const local = t - acc;
      // re-render scene each frame so animated elements move
      const cur = renderToCanvas(state.pages[idx].objects, W / state.canvas.width);
      if (local < .6 && idx > 0) {
        const prev = renderToCanvas(state.pages[idx - 1].objects, W / state.canvas.width);
        drawPresFrame(c, W, H, cur, prev, local / .6, _present.transition);
      } else drawPresFrame(c, W, H, cur, null, 1, _present.transition);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  rec.stop(); await done;
  const blob = new Blob(chunks, { type: 'video/webm' });
  if (!blob.size) { toast('تعذّر تسجيل الفيديو — جرّبي العرض التقديمي', 'x', 7000); return false; }
  const ok = await downloadBlob(blob, 'Inam-Video-' + Date.now() + '.webm');
  if (ok) toast('انحفظ الفيديو بالتنزيلات 🎬📥', 'check', 7000);
  return ok;
}
function openVideoMaker() {
  const old = $('#videoModal'); if (old) old.remove();
  const m = document.createElement('div');
  m.id = 'videoModal'; m.className = 'modal';
  const supported = videoRecorderSupported();
  m.innerHTML = `<div class="box" style="max-width:560px">
    <button class="btn btn-icon close-x" data-vm-close>✕</button>
    <h3>🎬 فيديو قصير من صورك</h3>
    <p class="size-note">اختاري عدة صور، كل صورة تصير مشهداً بانتقال جميل (تلاشي/انزلاق/تكبير) مع نص اختياري. ${supported ? 'التصدير WebM ينحفظ بالتنزيلات.' : '⚠️ تسجيل الفيديو غير مدعوم هنا — العرض التقديمي يشتغل كبديل.'}</p>
    <label class="btn btn-primary" style="display:block;text-align:center;min-height:52px;line-height:52px;margin-bottom:12px">📷 اختاري الصور
      <input type="file" id="vmFiles" accept="image/*" multiple class="hidden"></label>
    <div style="display:flex;gap:10px;margin-bottom:12px">
      <label class="pres-lab" style="flex:1">الانتقال
        <select id="vmTrans" style="width:100%"><option value="fade">تلاشي</option><option value="slide">انزلاق</option><option value="zoom">تكبير</option></select></label>
    </div>
    <div id="vmList"></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
      <button class="btn" style="flex:1" id="vmBuild">🖼 إنشاء المشاهد</button>
      <button class="btn" style="flex:1" id="vmPresent">▶️ عرض تقديمي</button>
      <button class="btn btn-primary" style="flex:1.3" id="vmExport">🎬 تصدير فيديو</button>
    </div></div>`;
  document.body.appendChild(m);
  $('#vmTrans').value = _video.transition;
  const renderList = () => {
    $('#vmList').innerHTML = _video.slides.map((sl, i) => `
      <div class="vm-row">
        <img src="${sl.src}" alt="">
        <input type="text" placeholder="نص على المشهد (اختياري)" value="${escapeHtml(sl.text || '')}" data-vm-text="${i}">
        <select data-vm-dur="${i}">${[2,3,4,5].map(d => `<option value="${d}" ${sl.dur === d ? 'selected' : ''}>${d}ث</option>`).join('')}</select>
        <button class="btn btn-icon" data-vm-del="${i}">✕</button>
      </div>`).join('') || '<p class="size-note">ما اخترتِ صوراً بعد.</p>';
    $$('#vmList [data-vm-text]').forEach(inp => inp.addEventListener('input', () => { _video.slides[+inp.dataset.vmText].text = inp.value; }));
    $$('#vmList [data-vm-dur]').forEach(sel => sel.addEventListener('change', () => { _video.slides[+sel.dataset.vmDur].dur = +sel.value; }));
    $$('#vmList [data-vm-del]').forEach(b => b.addEventListener('click', () => { _video.slides.splice(+b.dataset.vmDel, 1); renderList(); }));
  };
  renderList();
  m.querySelector('[data-vm-close]').addEventListener('click', () => m.remove());
  $('#vmFiles').addEventListener('change', async e => {
    const files = [...(e.target.files || [])];
    for (const f of files) {
      const src = await new Promise(res => { const r = new FileReader(); r.onload = () => res(String(r.result || '')); r.readAsDataURL(f); });
      if (src) { _video.slides.push({ src, name: f.name, text: '', dur: 3 }); ensureImage(src); }
    }
    renderList();
    toast('📷 أُضيفت ' + files.length + ' صورة — اكتبي نصاً لكل مشهد إن حبيتِ', 'check', 5000);
  });
  $('#vmTrans').addEventListener('change', e => { _video.transition = e.target.value; });
  $('#vmBuild').addEventListener('click', () => { if (buildVideoPages()) m.remove(); });
  $('#vmPresent').addEventListener('click', () => { if (buildVideoPages()) { m.remove(); openPresentation(); } });
  $('#vmExport').addEventListener('click', async () => { if (buildVideoPages()) { m.remove(); await exportVideo(); } });
}
window.__present = { openPresentation, closePresentation, presGo, presSetPlaying, openPresentOptions, presSlideDuration, presSlideTransition, get pres() { return _pres; },
  openVideoMaker, buildVideoPages, exportVideo, videoRecorderSupported, _video, _present };

/* زر الرجوع: إغلاق النوافذ/الألواح ثم الرئيسية، والخروج بضغطتين من الرئيسية */
let _backExitAt = 0;
window.__inamHandleBack = function () {
  flushSave();
  if (document.getElementById('presOverlay')) { closePresentation(); return true; }
  const gate = document.querySelector('#designerAccountModal[data-gate]');
  if (gate) { toast('👤 سجّلي اسمج وإيميلج حتى تدخلين التطبيق', 'sparkle', 4000); return true; }
  const modal = document.querySelector('.modal:not(.hidden)');
  if (modal) { modal.classList.add('hidden'); return true; }
  const ov = $('#topOverflow');
  if (ov && ov.hasAttribute('open')) { ov.removeAttribute('open'); return true; }
  if (typeof closeBgBar === 'function' && document.getElementById('bgBar')) { closeBgBar(); return true; }
  const te = document.querySelector('.text-editor-bar');
  if (te) { te.querySelector('.te-done')?.click(); return true; }
  if (sheetKey) { closeMobilePanels(); return true; }
  const home = $('#homeApp');
  if (home && home.classList.contains('hidden')) { showHomePage('home'); return true; }
  if (homePage !== 'home') { showHomePage('home'); return true; }
  const now = Date.now();
  if (now - _backExitAt < 2000) return false;
  _backExitAt = now;
  toast('اضغطي رجوع مرة ثانية للخروج', 'undo', 2000);
  return true;
};

init();
initHomeNav();
/* 👤 بوابة تسجيل إلزامية: ما ينفتح التطبيق إلا بعد الاسم والإيميل */
setTimeout(() => { try {
  if (!validEmail(designerEmail())) openDesignerAccount(true);
  else showSplashGreeting74();
} catch {} }, 350);
ensureAnimLoop();

/* =====================================================================
   ROUND 40 — مشاريع واحتراف 👑
   1 multi-projects 2 crop 3 fade/glow/colored shadow 4 smart guides
   5 ZIP batch export 6 watermark 7 Arabic search+fav elements
   8 text effects 9 filter presets 10 drag-drop/paste
   ===================================================================== */
var KEY_CUR_PROJ = 'inam-current-project';
var KEY_WM = 'inam-watermark';
var KEY_FAV_ELEM = 'inam-fav-elements';
var _curProjId = null;
try { _curProjId = localStorage.getItem(KEY_CUR_PROJ) || null; } catch (e) {}
var _lastThumbAt = 0;

function loadProjects() {
  try { var v = JSON.parse(localStorage.getItem(KEY_PROJECTS) || '[]'); return Array.isArray(v) ? v : []; }
  catch (e) { return []; }
}
function saveProjectsList(projs) {
  /* quota handling: strip huge images, then drop oldest thumbs, then oldest projects (never current) */
  var attempts = [projs];
  try {
    var stripped = JSON.parse(_stripHugeImages(JSON.stringify(projs)));
    attempts.push(stripped);
    [16, 8, 4].forEach(function (keep) {
      var part = JSON.parse(JSON.stringify(stripped));
      part.forEach(function (p, i) { if (i >= keep && p.id !== _curProjId) { p.thumb = ''; delete p.thumbV; } });
      attempts.push(part);
    });
    var noThumb = JSON.parse(JSON.stringify(stripped));
    noThumb.forEach(function (p) { if (p.id !== _curProjId) { p.thumb = ''; delete p.thumbV; } });
    attempts.push(noThumb);
    var trimmed = noThumb.slice();
    while (trimmed.length > 1) {
      var idx = trimmed.findIndex(function (p) { return p.id !== _curProjId; });
      if (idx < 0) break;
      trimmed.splice(idx, 1);
      attempts.push(trimmed.slice());
    }
  } catch (e) {}
  for (var i = 0; i < attempts.length; i++) {
    try { localStorage.setItem(KEY_PROJECTS, JSON.stringify(attempts[i])); return attempts[i]; } catch (e) {}
  }
  return null;
}
function projectThumb() { return hiResThumb67(state.canvas, state.objects); }
function ensureProjectIds(projs) {
  var changed = false;
  projs.forEach(function (p) { if (!p.id) { p.id = uid(); changed = true; } if (!p.updatedAt) p.updatedAt = p.ts || Date.now(); });
  return changed;
}
function syncCurrentProject(dataStr, forceThumb) {
  try {
    var projs = loadProjects();
    ensureProjectIds(projs);
    var d = null;
    try { d = JSON.parse(dataStr || snap()); } catch (e) { return; }
    var p = projs.find(function (x) { return x.id === _curProjId; });
    var now = Date.now();
    if (!p) {
      p = { id: uid(), name: 'تصميمي', ts: now };
      projs.unshift(p);
      _curProjId = p.id;
      try { localStorage.setItem(KEY_CUR_PROJ, _curProjId); } catch (e) {}
      forceThumb = true;
    }
    p.canvas = d.canvas; p.pages = d.pages; p.pageIdx = d.pageIdx;
    p.updatedAt = now; p.ts = p.ts || now;
    if (forceThumb || now - _lastThumbAt > 12000 || !p.thumb || p.thumbV !== 67) { p.thumb = projectThumb(); p.thumbV = 67; _lastThumbAt = now; }
    projs.sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
    saveProjectsList(projs.slice(0, 40));
  } catch (e) {}
}
function ensureCurrentProject() {
  var projs = loadProjects();
  var changed = ensureProjectIds(projs);
  if (_curProjId && projs.some(function (p) { return p.id === _curProjId; })) {
    if (changed) saveProjectsList(projs);
    return;
  }
  /* migrate current design as first project */
  _curProjId = null;
  syncCurrentProject(snap(), true);
  var list = loadProjects();
  var cur = list.find(function (p) { return p.id === _curProjId; });
  if (cur && (!cur.name || cur.name === 'تصميمي')) { cur.name = 'تصميمي الحالي'; saveProjectsList(list); }
}
function newProjectDesign() {
  flushSave(); syncCurrentProject(snap(), true);
  askName('اسم المشروع الجديد', 'مشروع ' + (loadProjects().length + 1), function (name) {
    state.canvas = { width: 1080, height: 1080, bg: '#ffffff', bgType: 'solid', pattern: 'none', patternColor: '#d4af37',
      gradient: { type: 'linear', angle: 45, stops: [{ color: '#d4af37', pos: 0 }, { color: '#9d5cff', pos: 1 }] } };
    state.pages = [{ id: uid(), name: 'الصفحة 1', objects: [] }];
    state.pageIdx = 0; state.objects = state.pages[0].objects; state.selection = [];
    _curProjId = null;
    var projs = loadProjects();
    var p = { id: uid(), name: name, ts: Date.now(), updatedAt: Date.now(),
      canvas: state.canvas, pages: pdfStripPages(state.pages), pageIdx: 0, thumb: '' };
    projs.unshift(p); _curProjId = p.id;
    try { localStorage.setItem(KEY_CUR_PROJ, _curProjId); } catch (e) {}
    saveProjectsList(projs.slice(0, 40));
    p.thumb = projectThumb();
    var list2 = loadProjects(); var q = list2.find(function (x) { return x.id === p.id; });
    if (q) { q.thumb = p.thumb; saveProjectsList(list2); }
    history = []; hi = -1;
    zoomFit(); renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
    if (typeof openEditor === 'function') openEditor();
    toast('مشروع جديد: ' + name + ' 👑', 'plus');
  });
}
function openProjectById(id) {
  flushSave(); syncCurrentProject(snap(), true);
  var projs = loadProjects(); ensureProjectIds(projs);
  var p = projs.find(function (x) { return x.id === id; });
  if (!p) { toast('المشروع غير موجود', 'x'); return; }
  state.canvas = JSON.parse(JSON.stringify(p.canvas));
  state.pages = normalizePages(JSON.parse(JSON.stringify(p.pages || [])), p.canvas);
  state.pageIdx = clamp(p.pageIdx || 0, 0, state.pages.length - 1);
  state.objects = state.pages[state.pageIdx].objects;
  state.selection = [];
  _curProjId = p.id;
  try { localStorage.setItem(KEY_CUR_PROJ, _curProjId); } catch (e) {}
  try { localStorage.setItem(KEY_STORE, JSON.stringify({ canvas: p.canvas, pages: pdfStripPages(p.pages), pageIdx: state.pageIdx })); } catch (e) {}
  history = []; hi = -1;
  zoomFit(); renderLeft(); renderRight(); renderFloat(); render(); pushHistory();
  if (typeof openEditor === 'function') openEditor();
  toast('فتحنا مشروع: ' + (p.name || 'تصميم') + ' 👑', 'check');
}
function renameProjectById(id) {
  var projs = loadProjects(); var p = projs.find(function (x) { return x.id === id; });
  if (!p) return;
  askName('اسم المشروع', p.name || 'تصميم', function (name) {
    var list = loadProjects(); var q = list.find(function (x) { return x.id === id; });
    if (q) { q.name = name; q.updatedAt = Date.now(); saveProjectsList(list); }
    renderLeft(); if (typeof renderHomeApp === 'function') renderHomeApp();
    toast('تم تغيير الاسم', 'check');
  });
}
function duplicateProjectById(id) {
  var projs = loadProjects(); var p = projs.find(function (x) { return x.id === id; });
  if (!p) return;
  var c = JSON.parse(JSON.stringify(p));
  c.id = uid(); c.name = (p.name || 'تصميم') + ' نسخة'; c.ts = Date.now(); c.updatedAt = Date.now();
  projs.unshift(c); saveProjectsList(projs.slice(0, 40));
  renderLeft(); if (typeof renderHomeApp === 'function') renderHomeApp();
  toast('تم تكرار المشروع', 'copy');
}
function deleteProjectById(id) {
  var wasCurrent = _curProjId === id;
  var projs = loadProjects().filter(function (p) { return p.id !== id; });
  saveProjectsList(projs);
  if (wasCurrent) {
    /* Round 61: حذف الحالي يمسح التصميم الحالي لصفحة فارغة جديدة —
       قبلها كان التصميم المحذوف يبقى بالذاكرة ويُكتب فوق المشروع
       التالي بالحفظ التلقائي، ويرجع «تصميمي الحالي» بعد حذف الكل. */
    _savePending = null; clearTimeout(_saveTimer); _saveTimer = 0;
    state.canvas = { width: 1080, height: 1080, bg: '#ffffff', bgType: 'solid', pattern: 'none', patternColor: '#d4af37',
      gradient: { type: 'linear', angle: 45, stops: [{ color: '#d4af37', pos: 0 }, { color: '#9d5cff', pos: 1 }] } };
    state.pages = [{ id: uid(), name: 'الصفحة 1', objects: [] }];
    state.pageIdx = 0; state.objects = state.pages[0].objects; state.selection = [];
    _curProjId = null;
    var blank = { id: uid(), name: 'تصميم جديد 🦋', ts: Date.now(), updatedAt: Date.now(),
      canvas: state.canvas, pages: pdfStripPages(state.pages), pageIdx: 0, thumb: '' };
    projs.unshift(blank); _curProjId = blank.id;
    try { localStorage.setItem(KEY_CUR_PROJ, _curProjId); } catch (e) {}
    saveProjectsList(projs.slice(0, 40));
    try { localStorage.setItem(KEY_STORE, snap()); } catch (e) {}
    history = []; hi = -1;
    zoomFit(); renderRight(); renderFloat(); render(); pushHistory();
  }
  renderLeft(); if (typeof renderHomeApp === 'function') renderHomeApp();
  toast(wasCurrent ? 'تم حذف المشروع — بدأنا تصميماً جديداً فارغاً 🦋' : 'تم حذف المشروع', 'trash');
}
function currentProjectName() {
  var p = loadProjects().find(function (x) { return x.id === _curProjId; });
  return p ? (p.name || 'تصميمي') : 'تصميمي';
}

/* ---------- 6 watermark ---------- */
function watermarkSettings() {
  try { return Object.assign({ on: false, text: 'Designer Inam 🦋', opacity: 35, size: 100 },
    JSON.parse(localStorage.getItem(KEY_WM) || '{}')); }
  catch (e) { return { on: false, text: 'Designer Inam 🦋', opacity: 35, size: 100 }; }
}
function saveWatermarkSettings(w) { try { localStorage.setItem(KEY_WM, JSON.stringify(w)); } catch (e) {} }
function drawWatermark(c, W, H) {
  var w = watermarkSettings();
  if (!w.on || !w.text) return;
  c.save();
  var fs = Math.max(18, Math.min(W, H) * .032 * ((w.size || 100) / 100));
  c.font = '700 ' + fs + 'px Cairo, Amiri, sans-serif';
  c.textAlign = 'right'; c.textBaseline = 'bottom';
  c.globalAlpha = clamp((w.opacity || 35) / 100, .05, 1);
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = fs * .18; c.shadowOffsetY = 2;
  c.fillStyle = '#ffffff';
  c.fillText(w.text, W - fs * .7, H - fs * .55);
  c.restore();
}

/* ---------- 5 ZIP (store-only) ---------- */
var _crcTable = null;
function crc32(bytes) {
  if (!_crcTable) {
    _crcTable = [];
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      _crcTable[n] = c >>> 0;
    }
  }
  var crc = 0xFFFFFFFF;
  for (var i = 0; i < bytes.length; i++) crc = _crcTable[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
function makeZipBlob(files) {
  /* files: [{name, data:Uint8Array}] store-only, UTF-8 names */
  var enc = new TextEncoder();
  var chunks = [], central = [], offset = 0;
  function u16(v) { return [v & 255, (v >> 8) & 255]; }
  function u32(v) { return [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255]; }
  files.forEach(function (f) {
    var nameB = enc.encode(f.name);
    var crc = crc32(f.data), size = f.data.length;
    var local = new Uint8Array([].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21),
      u32(crc), u32(size), u32(size), u16(nameB.length), u16(0)));
    chunks.push(local, nameB, f.data);
    var cen = new Uint8Array([].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21),
      u32(crc), u32(size), u32(size), u16(nameB.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset)));
    central.push(cen, nameB);
    offset += local.length + nameB.length + size;
  });
  var cenSize = central.reduce(function (s, c) { return s + c.length; }, 0);
  var end = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length),
    u32(cenSize), u32(offset), u16(0)));
  return new Blob(chunks.concat(central, [end]), { type: 'application/zip' });
}
async function exportAllZip() {
  try {
    var scale = parseFloat(($('#exportScale') || {}).value) || 1;
    toast('جارٍ تجهيز ' + state.pages.length + ' صفحة بملف ZIP…', 'download');
    await ensurePdfPagesForExport(state.pages.map(function (_, i) { return i; }));
    var files = [];
    for (var i = 0; i < state.pages.length; i++) {
      var out = renderToCanvas(state.pages[i].objects, scale);
      var blob = await new Promise(function (res) { out.toBlob(res, 'image/png'); });
      if (!blob) throw new Error('png');
      var nm = (state.pages[i].name || ('صفحة-' + (i + 1))).replace(/[\\/:*?"<>|]/g, '-');
      files.push({ name: String(i + 1).padStart(2, '0') + '-' + nm + '.png',
        data: new Uint8Array(await blob.arrayBuffer()) });
    }
    var zip = makeZipBlob(files);
    var ok = await downloadBlob(zip, 'Inam-' + currentProjectName().replace(/[\\/:*?"<>|]/g, '-') + '-' + Date.now() + '.zip');
    if (ok) toast('انحفظ ZIP بيه ' + files.length + ' صفحة بالتنزيلات 📥', 'check');
  } catch (e) {
    if (e && e.message === 'pdf-cancel') toast('تم إلغاء التصدير', 'x');
    else toast('تعذّر تصدير ZIP — جرّبي تقليل مقياس التصدير', 'x', 7000);
  }
}

/* ---------- 7 Arabic search synonyms + favorite elements ---------- */
function normAr40(v) {
  return String(v || '').replace(/[ً-ٰٟ]/g, '').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase().trim();
}
var SEARCH_SYN = {
  'فراشه': ['فراشات', 'butterfly'], 'فراشات': ['فراشه'], 'ذهبي': ['ذهبيه', 'ذهب', 'gold'],
  'ذهب': ['ذهبي'], 'ورد': ['ورود', 'زهره', 'زهور', 'rose'], 'زهره': ['ورد', 'زهور'],
  'رمضان': ['هلال', 'فانوس', 'مسجد'], 'هلال': ['رمضان', 'قمر'], 'فانوس': ['رمضان'],
  'مدرسه': ['مدرسي', 'تعليمي', 'كراسه'], 'تعليمي': ['مدرسي', 'كراسه'], 'كراسه': ['تعليمي', 'مدرسي'],
  'اطفال': ['طفل', 'صغار', 'لطيف'], 'طفل': ['اطفال'], 'قلب': ['حب', 'قلوب'], 'حب': ['قلب'],
  'نجمه': ['نجوم', 'لمعه'], 'اطار': ['ايطار', 'frame', 'برواز'], 'ايطار': ['اطار'],
  'جدول': ['شبكه', 'ختم'], 'قلم': ['اقلام', 'كتابه'], 'كتاب': ['قراءه', 'غلاف'],
  'تخرج': ['خريج', 'قبعه'], 'زفاف': ['عرس', 'دعوه'], 'عيد': ['معايده', 'مبارك'],
  'قهوه': ['كوب', 'فنجان'], 'شريط': ['واشي', 'tape'], 'دبوس': ['مشبك', 'pin'],
  'ملاحظات': ['ملاحظه', 'مربع كتابه', 'ورقه'], 'مخطط': ['مخططات', 'مهام', 'يومي'],
  'حجاب': ['محجبه', 'بنات'], 'محجبه': ['حجاب'], 'فكره': ['مصباح', 'عقل', 'افكار'],
  'عقل': ['فكره', 'دماغ'], 'حرف': ['حروف', 'انجليزي'], 'انجليزي': ['حروف'],
  'ختم': ['قران', 'تختيم'], 'قران': ['ختم', 'تختيم', 'مصحف'],
  'كيمياء': ['دورق', 'جزيء', 'مختبر', 'جدول دوري'], 'فيزياء': ['ذره', 'مغناطيس', 'تلسكوب', 'بندول'],
  'احياء': ['خليه', 'قلب', 'دماغ', 'نبته', 'dna'], 'عربي': ['خط', 'قلم', 'مخطوطه', 'لغه'],
  'غلاف': ['كتاب', 'كراسه'], 'عبارات': ['رمضان', 'عباره'], 'عباره': ['رمضان']
};
function matchSearch40(name, query) {
  var q = normAr40(query);
  if (!q) return true;
  var n = normAr40(name);
  var words = q.split(/\s+/).filter(Boolean);
  return words.every(function (w) {
    if (n.indexOf(w) >= 0) return true;
    var syns = SEARCH_SYN[w] || [];
    return syns.some(function (s) { return n.indexOf(normAr40(s)) >= 0; });
  });
}
function favElements() {
  try { var v = JSON.parse(localStorage.getItem(KEY_FAV_ELEM) || '[]'); return Array.isArray(v) ? v : []; }
  catch (e) { return []; }
}
function toggleFavElement(id) {
  var favs = favElements();
  var i = favs.indexOf(id);
  if (i >= 0) favs.splice(i, 1); else favs.unshift(id);
  try { localStorage.setItem(KEY_FAV_ELEM, JSON.stringify(favs.slice(0, 120))); } catch (e) {}
  renderLeft();
  toast(i >= 0 ? 'انشال من المفضلة' : '⭐ انضاف للمفضلة', 'star');
}
function favElementsHtml() {
  var favs = favElements();
  if (!favs.length) return '';
  var arts = elementArt().filter(function (a) { return favs.indexOf(a.id) >= 0 && !isHidden90('elements', a.id); });
  if (!arts.length) return '';
  return '<div class="sec-title">⭐ عناصري المفضلة <span class="hint">' + arts.length + ' عنصر</span></div>' +
    '<div class="art-grid">' + arts.map(function (a) {
      return '<button class="art-cell" data-art="' + a.id + '" title="إضافة ' + escapeHtml(a.name) + '">' +
        '<img src="' + a.src + '" loading="lazy" alt="">' +
        '<span class="art-fav on" data-fav-art="' + a.id + '" title="إزالة من المفضلة">⭐</span>' + ownerDelBtn90('elements', a.id, a.name) +
        '<span class="art-name">' + escapeHtml(a.name) + '</span></button>';
    }).join('') + '</div>';
}

/* ---------- 2 crop modal ---------- */
function openCropModal(o) {
  if (!o || o.type !== 'image') return;
  var old = $('#cropModal'); if (old) old.remove();
  var m = document.createElement('div');
  m.id = 'cropModal'; m.className = 'modal';
  var masks = [['none', 'بدون'], ['ellipse', 'دائرة'], ['heart', 'قلب'], ['star', 'نجمة'],
['flower', 'وردة'], ['hexagon', 'سداسي'], ['blob', 'انسيابي'], ['shield', 'درع']];
  var aspects = [['free', 'حر'], ['1', '1:1'], ['0.8', '4:5'], ['1.777', '16:9'], ['0.707', 'A4'], ['0.5625', '9:16']];
  m.innerHTML = '<div class="box">' +
    '<button class="btn btn-icon close-x" data-crop-close>✕</button>' +
    '<h3>✂️ قصّ الصورة</h3>' +
    '<canvas id="cropPreview" width="640" height="480" style="width:100%;border-radius:14px;background:#2b1055"></canvas>' +
    '<div class="in" style="margin-top:10px"><label>تقريب القص <span id="cropZoomVal"></span></label>' +
    '<input type="range" id="cropZoom" min="1" max="3" step="0.02" value="' + (o.cropScale || 1) + '"></div>' +
    '<div class="in"><label>تحريك أفقي</label><input type="range" id="cropXr" min="-50" max="50" step="1" value="' + (o.cropX || 0) + '"></div>' +
    '<div class="in"><label>تحريك عمودي</label><input type="range" id="cropYr" min="-50" max="50" step="1" value="' + (o.cropY || 0) + '"></div>' +
    '<div class="in"><label>تدوير داخل الإطار (°)</label><input type="range" id="cropRot" min="-45" max="45" step="1" value="' + (o.cropRot || 0) + '"></div>' +
    '<div class="sec-title" style="margin:10px 0 6px;font-size:14px">نسبة الإطار</div>' +
    '<div class="chip-wrap">' + aspects.map(function (a) {
      return '<button class="cat-chip" data-crop-aspect="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div>' +
    '<div class="sec-title" style="margin:10px 0 6px;font-size:14px">قصّ على شكل</div>' +
    '<div class="chip-wrap">' + masks.map(function (a) {
      return '<button class="cat-chip ' + ((o.mask || 'none') === a[0] ? 'active' : '') + '" data-crop-mask="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div>' +
    '<div style="display:flex;gap:10px;margin-top:14px">' +
    '<button class="btn" style="flex:1" data-crop-reset>إعادة تعيين</button>' +
    '<button class="btn btn-primary" style="flex:1.4" data-crop-done>تم ✂️</button></div></div>';
  document.body.appendChild(m);
  function preview() {
    var cvp = m.querySelector('#cropPreview'); if (!cvp) return;
    var x = cvp.getContext('2d');
    x.clearRect(0, 0, cvp.width, cvp.height);
    x.fillStyle = '#2b1055'; x.fillRect(0, 0, cvp.width, cvp.height);
    var s = Math.min((cvp.width - 40) / o.width, (cvp.height - 40) / o.height);
    x.save();
    x.translate((cvp.width - o.width * s) / 2, (cvp.height - o.height * s) / 2);
    x.scale(s, s);
    x.translate(-o.x, -o.y);
    drawObject(x, o);
    x.restore();
    var zv = m.querySelector('#cropZoomVal');
    if (zv) zv.textContent = '×' + (o.cropScale || 1).toFixed(2);
  }
  ensureImage(o.src).then(preview);
  preview();
  function bindRange(id, key, isFloat) {
    var el = m.querySelector(id);
    el.addEventListener('input', function () {
      o[key] = isFloat ? parseFloat(el.value) : parseInt(el.value, 10);
      preview(); render();
    });
  }
  bindRange('#cropZoom', 'cropScale', true);
  bindRange('#cropXr', 'cropX'); bindRange('#cropYr', 'cropY'); bindRange('#cropRot', 'cropRot');
  m.querySelectorAll('[data-crop-aspect]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.cropAspect !== 'free') {
        var r = parseFloat(b.dataset.cropAspect);
        var cx = o.x + o.width / 2, cy = o.y + o.height / 2;
        o.height = Math.round(o.width / r);
        o.x = Math.round(cx - o.width / 2); o.y = Math.round(cy - o.height / 2);
        clampObjToPage(o, false);
      }
      preview(); render();
    });
  });
  m.querySelectorAll('[data-crop-mask]').forEach(function (b) {
    b.addEventListener('click', function () {
      o.mask = b.dataset.cropMask;
      m.querySelectorAll('[data-crop-mask]').forEach(function (x) { x.classList.toggle('active', x === b); });
      preview(); render();
    });
  });
  m.querySelector('[data-crop-reset]').addEventListener('click', function () {
    o.cropScale = 1; o.cropX = 0; o.cropY = 0; o.cropRot = 0; o.mask = 'none';
    m.remove(); openCropModal(o); render();
  });
  function done() { m.remove(); renderRight(); render(); pushHistory(); }
  m.querySelector('[data-crop-done]').addEventListener('click', done);
  m.querySelector('[data-crop-close]').addEventListener('click', done);
}

/* ---------- 3/8/9 props section ---------- */
var FILTER_PRESETS40 = {
  'ذهبي': { brightness: 108, contrast: 112, saturate: 135, blur: 0, sepia: 38, grayscale: 0 },
  'وردي': { brightness: 112, contrast: 104, saturate: 128, blur: 0, sepia: 18, grayscale: 0 },
  'سينمائي': { brightness: 96, contrast: 128, saturate: 88, blur: 0, sepia: 22, grayscale: 0 },
  'بارد': { brightness: 104, contrast: 110, saturate: 112, blur: 0, sepia: 0, grayscale: 0 },
  'دافئ': { brightness: 106, contrast: 106, saturate: 122, blur: 0, sepia: 30, grayscale: 0 },
  'أبيض وأسود': { brightness: 105, contrast: 118, saturate: 0, blur: 0, sepia: 0, grayscale: 100 },
  'حيوي': { brightness: 110, contrast: 120, saturate: 155, blur: 0, sepia: 0, grayscale: 0 },
  'ناعم': { brightness: 114, contrast: 92, saturate: 104, blur: 1, sepia: 10, grayscale: 0 },
  'أصلي': { brightness: 100, contrast: 100, saturate: 100, blur: 0, sepia: 0, grayscale: 0 }
};
function pro40PropsHtml(o) {
  var fade = o.fade || { dir: 'none', amount: 40 };
  var glow = o.glow || { enabled: false, color: '#f5c542', blur: 30 };
  var fx = o.textFx || { kind: 'none', amount: 40 };
  var h = '<div class="prop-group"><h4>👑 احتراف</h4>';
  if (o.type === 'image') {
    h += '<button class="btn btn-primary" data-pro40="crop" style="width:100%;min-height:50px;margin-bottom:10px">✂️ قصّ الصورة وتدويرها داخل الإطار</button>' +
      '<div class="sec-title" style="font-size:14px;margin:6px 0">🎨 فلاتر جاهزة</div><div class="chip-wrap">' +
      Object.keys(FILTER_PRESETS40).map(function (k) {
        return '<button class="cat-chip" data-pro40-filter="' + k + '">' + k + '</button>'; }).join('') + '</div>';
  }
  if (o.type === 'text') {
    h += '<div class="in" style="margin-bottom:10px"><label>✨ تأثير النص</label>' +
      '<select data-pro40="textfx">' +
      [['none', 'بدون تأثير'], ['curved', 'منحني 🌈'], ['tilt3d', 'ثلاثي الأبعاد 🧊'],
       ['outline', 'مخطط ✒️'], ['neon', 'نيون 💡']].map(function (a) {
        return '<option value="' + a[0] + '" ' + (fx.kind === a[0] ? 'selected' : '') + '>' + a[1] + '</option>'; }).join('') +
      '</select></div>' +
      '<div style="margin-bottom:10px">' + slider('__fxamt', 'قوة التأثير', 0, 100, 1, fx.amount || 40, '%') + '</div>' +
      (fx.kind === 'curved' ? '<p class="note" style="font-size:11.5px;color:var(--mut)">المنحني يشتغل أحلى ويا النصوص الإنجليزية والأرقام — العربي حروفه تتصل فممكن تتفكك.</p>' : '');
  }
  h += '<div class="in" style="margin-bottom:10px"><label>🌫️ شفافية متدرجة (تلاشي الحافة)</label>' +
    '<select data-pro40="fade-dir">' +
    [['none', 'بدون تلاشي'], ['bottom', 'يتلاشى من الأسفل'], ['top', 'يتلاشى من الأعلى'],
     ['left', 'يتلاشى من اليسار'], ['right', 'يتلاشى من اليمين'], ['all', 'يتلاشى من كل الحواف']].map(function (a) {
      return '<option value="' + a[0] + '" ' + (fade.dir === a[0] ? 'selected' : '') + '>' + a[1] + '</option>'; }).join('') +
    '</select></div>' +
    '<div style="margin-bottom:10px">' + slider('__fadeamt', 'مقدار التلاشي', 5, 90, 1, fade.amount || 40, '%') + '</div>' +
    '<div class="check-row"><input type="checkbox" data-pro40="glow-on" ' + (glow.enabled ? 'checked' : '') + '><label>✨ توهج (Glow)</label></div>' +
    colorLine('__glowcolor', 'لون التوهج', glow.color || '#f5c542') +
    '<div style="margin-bottom:10px">' + slider('__glowblur', 'قوة التوهج', 4, 90, 1, glow.blur || 30, 'px') + '</div>' +
    '<div class="sec-title" style="font-size:14px;margin:6px 0">🌑 ظل ملون جاهز</div><div class="chip-wrap">' +
    [['#d4af37', 'ذهبي'], ['#e53170', 'وردي'], ['#7c3aed', 'بنفسجي'], ['#06b6d4', 'سماوي'], ['#000000', 'أسود']].map(function (a) {
      return '<button class="cat-chip" data-pro40-shadow="' + a[0] + '"><span class="dot" style="background:' + a[0] + ';display:inline-block;width:12px;height:12px;border-radius:50%;vertical-align:-2px"></span> ' + a[1] + '</button>';
    }).join('') + '</div></div>';
  return h;
}
function bindPro40Props(c, o) {
  var cropBtn = c.querySelector('[data-pro40="crop"]');
  if (cropBtn) cropBtn.addEventListener('click', function () { openCropModal(o); });
  c.querySelectorAll('[data-pro40-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      o.filters = Object.assign({}, FILTER_PRESETS40[b.dataset.pro40Filter]);
      render(); renderRight(); pushHistory();
      toast('فلتر ' + b.dataset.pro40Filter + ' 🎨', 'sparkle');
    });
  });
  var fxSel = c.querySelector('[data-pro40="textfx"]');
  if (fxSel) fxSel.addEventListener('change', function () {
    o.textFx = o.textFx || { kind: 'none', amount: 40 };
    o.textFx.kind = fxSel.value;
    if (fxSel.value === 'outline') { o.outline = o.outline || { enabled: true, color: '#2b1055', width: 4 }; o.outline.enabled = true; }
    render(); renderRight(); pushHistory();
  });
  var fadeSel = c.querySelector('[data-pro40="fade-dir"]');
  if (fadeSel) fadeSel.addEventListener('change', function () {
    o.fade = o.fade || { dir: 'none', amount: 40 };
    o.fade.dir = fadeSel.value;
    render(); pushHistory();
  });
  var glowOn = c.querySelector('[data-pro40="glow-on"]');
  if (glowOn) glowOn.addEventListener('change', function () {
    o.glow = o.glow || { enabled: false, color: '#f5c542', blur: 30 };
    o.glow.enabled = glowOn.checked;
    render(); pushHistory();
  });
  function rangeBind(path, fn) {
    var el = c.querySelector('[data-path="' + path + '"]');
    if (!el) return;
    var ro = c.querySelector('[data-readout="' + path + '"]');
    el.addEventListener('input', function () {
      fn(parseFloat(el.value));
      if (ro) ro.textContent = el.value + (path === '__glowblur' ? 'px' : '%');
      render();
    });
    el.addEventListener('change', function () { pushHistory(); });
  }
  rangeBind('__fxamt', function (v) { o.textFx = o.textFx || { kind: 'none', amount: 40 }; o.textFx.amount = v; });
  rangeBind('__fadeamt', function (v) { o.fade = o.fade || { dir: 'none', amount: 40 }; o.fade.amount = v; });
  rangeBind('__glowblur', function (v) { o.glow = o.glow || { enabled: true, color: '#f5c542', blur: 30 }; o.glow.blur = v; o.glow.enabled = true; });
  var gc = c.querySelector('[data-color-path="__glowcolor"]');
  if (gc) gc.addEventListener('click', function () {
    o.glow = o.glow || { enabled: true, color: '#f5c542', blur: 30 };
    openColorPop(gc, o.glow.color, function (col) {
      o.glow.color = col; o.glow.enabled = true;
      render(); renderRight(); pushHistory();
    });
  });
  var gh = c.querySelector('[data-hex-path="__glowcolor"]');
  if (gh) gh.addEventListener('change', function () {
    var v = gh.value.trim();
    if (/^#?[0-9a-f]{6}$/i.test(v)) {
      o.glow = o.glow || { enabled: true, color: '#f5c542', blur: 30 };
      o.glow.color = v.startsWith('#') ? v : '#' + v; o.glow.enabled = true;
      render(); renderRight(); pushHistory();
    }
  });
  c.querySelectorAll('[data-pro40-shadow]').forEach(function (b) {
    b.addEventListener('click', function () {
      o.shadow = o.shadow || { enabled: true, color: '#000', x: 0, y: 8, blur: 24, opacity: .45 };
      o.shadow.enabled = true; o.shadow.color = b.dataset.pro40Shadow;
      if (!o.shadow.blur) o.shadow.blur = 24;
      if (o.shadow.opacity == null || o.shadow.opacity < .2) o.shadow.opacity = .45;
      render(); renderRight(); pushHistory();
    });
  });
}
function watermarkPropsHtml() {
  var w = watermarkSettings();
  return '<div class="prop-group"><h4>🦋 العلامة المائية</h4>' +
    '<div class="check-row"><input type="checkbox" id="wmOn" ' + (w.on ? 'checked' : '') + '><label>إضافة علامتي عند التصدير والنشر</label></div>' +
    '<div class="in" style="margin-bottom:10px"><label>نص العلامة</label>' +
    '<input type="text" id="wmText" value="' + escapeHtml(w.text) + '" maxlength="60"></div>' +
    '<div style="margin-bottom:10px">' + slider('__wmop', 'وضوح العلامة', 5, 100, 1, w.opacity || 35, '%') + '</div>' +
    '<button class="btn btn-primary" data-pro40="export-zip" style="width:100%;min-height:50px">📦 تصدير كل الصفحات ZIP</button>' +
    '<p class="note" style="font-size:11.5px;color:var(--mut);line-height:1.6;margin:8px 0 0">العلامة تظهر بأسفل يمين التصميم المُصدَّر بس — ما تنضاف لتصميمك نفسه.</p></div>';
}
function bindWatermarkProps(c) {
  var on = c.querySelector('#wmOn'), tx = c.querySelector('#wmText');
  if (on) on.addEventListener('change', function () {
    var w = watermarkSettings(); w.on = on.checked; saveWatermarkSettings(w);
    toast(on.checked ? 'العلامة المائية شغالة 🦋' : 'العلامة المائية مطفية', 'check');
  });
  if (tx) tx.addEventListener('change', function () {
    var w = watermarkSettings(); w.text = tx.value.trim() || 'Designer Inam 🦋'; saveWatermarkSettings(w);
  });
  var op = c.querySelector('[data-path="__wmop"]');
  if (op) op.addEventListener('input', function () {
    var w = watermarkSettings(); w.opacity = parseFloat(op.value); saveWatermarkSettings(w);
    var ro = c.querySelector('[data-readout="__wmop"]'); if (ro) ro.textContent = op.value + '%';
  });
  var zip = c.querySelector('[data-pro40="export-zip"]');
  if (zip) zip.addEventListener('click', exportAllZip);
}

/* ---------- 8 text effects drawing ---------- */
function drawTextFx(c, o, scale) {
  var fx = o.textFx || {};
  var amt = (fx.amount || 40) / 100;
  c.save();
  c.fillStyle = o.color;
  c.font = o.fontStyle + ' ' + o.fontWeight + ' ' + (o.fontSize * (scale || 1)) + 'px ' + o.fontFamily;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  var cx = o.x + o.width / 2, cy = o.y + o.height / 2;
  var text = String(o.text || '').split('\n')[0];
  if (fx.kind === 'curved') {
    var chars = Array.from(text);
    var widths = chars.map(function (ch) { return c.measureText(ch).width; });
    var total = widths.reduce(function (s, w) { return s + w; }, 0) || 1;
    var arc = Math.max(.15, amt * 1.6);
    var radius = total / arc;
    var ang = -arc / 2;
    chars.forEach(function (ch, i) {
      var a = ang + (widths[i] / total) * arc;
      var px = cx + Math.sin(a) * radius;
      var py = cy - radius + Math.cos(a) * radius + o.fontSize * .35;
      c.save(); c.translate(px, py); c.rotate(a);
      c.fillText(ch, 0, 0); c.restore();
      ang += (widths[i] / total) * arc;
    });
  } else if (fx.kind === 'tilt3d') {
    var depth = Math.max(2, o.fontSize * .14 * amt + 2);
    c.save();
    c.translate(cx, cy); c.transform(1, -0.08 * amt, -0.18 * amt, 1, 0, 0); c.translate(-cx, -cy);
    for (var i = Math.round(depth); i >= 1; i--) {
      c.fillStyle = 'rgba(43,16,85,' + (0.25 + 0.5 * (1 - i / (depth + 1))) + ')';
      c.fillText(text, cx + i * .7, cy + i * .7);
    }
    c.fillStyle = o.color;
    c.fillText(text, cx, cy);
    c.restore();
  } else if (fx.kind === 'neon') {
    var col = (o.glow && o.glow.color) || '#e53170';
    c.shadowColor = col;
    for (var b = 0; b < 4; b++) { c.shadowBlur = o.fontSize * (.25 + amt * .8); c.fillStyle = col; c.fillText(text, cx, cy); }
    c.shadowBlur = o.fontSize * .18; c.fillStyle = '#ffffff'; c.fillText(text, cx, cy);
    c.shadowBlur = 0;
  }
  c.restore();
}

/* ---------- 10 drag-drop + paste ---------- */
function addDroppedImageFile(file) {
  if (!file || !/^image\//.test(file.type || '')) return false;
  var reader = new FileReader();
  reader.onload = function () {
    var src = String(reader.result || '');
    var name = (file.name || 'صورة').replace(/\.[^.]+$/, '').slice(0, 24) || 'صورة';
    try { PRO.uploaded.push({ id: uid(), src: src, name: name, w: 0, h: 0 }); } catch (e) {}
    if (typeof openEditor === 'function') openEditor();
    addImageToCanvas(src, isAnimatedGifSrc76(src) ? 'ستيكر متحرك 🎞️' : name).then(function () { toast(isAnimatedGifSrc76(src) ? 'أُضيف الستيكر المتحرك 🎞️' : 'أُضيفت الصورة 📷', 'check'); });
  };
  reader.readAsDataURL(file);
  return true;
}
document.addEventListener('dragover', function (e) {
  if (e.dataTransfer && Array.from(e.dataTransfer.types || []).indexOf('Files') >= 0) e.preventDefault();
});
document.addEventListener('drop', function (e) {
  var files = e.dataTransfer && e.dataTransfer.files;
  if (!files || !files.length) return;
  e.preventDefault();
  Array.from(files).forEach(addDroppedImageFile);
});
document.addEventListener('paste', function (e) {
  var items = (e.clipboardData && e.clipboardData.items) || [];
  for (var i = 0; i < items.length; i++) {
    if (/^image\//.test(items[i].type || '')) {
      var f = items[i].getAsFile();
      if (f && addDroppedImageFile(f)) { e.preventDefault(); return; }
    }
  }
});
/* Round76: keyboard sticker/GIF insertion (Android rich content bridge).
   Native side calls this with a data URL; add it as a design element. */
window.__inamKeyboardImage = function (dataUrl, mime) {
  window._kbSticker77 = false;
  if (!dataUrl) return;
  try {
    var gif = /gif/i.test(mime || '') || isAnimatedGifSrc76(dataUrl);
    try { PRO.uploaded.push({ id: uid(), src: dataUrl, name: gif ? 'ستيكر متحرك' : 'ستيكر لوحة المفاتيح', w: 0, h: 0 }); } catch (e) {}
    if (typeof openEditor === 'function') openEditor();
    addImageToCanvas(dataUrl, gif ? 'ستيكر متحرك 🎞️' : 'ستيكر لوحة المفاتيح 🌸', Math.round(state.canvas.width * .45), Math.round(state.canvas.width * .45))
      .then(function (o) { if (o && gif) { o.animated = true; o.fit = 'contain'; o.radius = 0; render(); }
        toast(gif ? 'أُضيف الستيكر المتحرك من لوحة مفاتيحك 🎞️' : 'أُضيف الستيكر من لوحة مفاتيحك 🌸', 'check');
        if (_editBar) { const t = _editBar.querySelector('textarea'); if (t) setTimeout(() => t.focus(), 150); } });
  } catch (e) { toast('تعذّرت إضافة الستيكر — جرّبي مرة ثانية', 'x'); }
};

/* ---------- project / fav / zip delegated clicks ---------- */
document.addEventListener('click', function (e) {
  var fav = e.target.closest('[data-fav-art]');
  if (fav) { e.preventDefault(); e.stopPropagation(); toggleFavElement(fav.dataset.favArt); return; }
  if (e.target.closest('[data-proj-new]')) { newProjectDesign(); return; }
  var po = e.target.closest('[data-proj-open]');
  if (po) { openProjectById(po.dataset.projOpen); return; }
  var pr = e.target.closest('[data-proj-rename]');
  if (pr) { renameProjectById(pr.dataset.projRename); return; }
  var pd = e.target.closest('[data-proj-dup]');
  if (pd) { duplicateProjectById(pd.dataset.projDup); return; }
  var px = e.target.closest('[data-proj-del]');
  if (px) { deleteProjectById(px.dataset.projDel); return; }
  if (e.target.closest('[data-action="export-zip"]')) { exportAllZip(); return; }
}, true);

/* migrate current design into projects on load */
try { ensureCurrentProject(); } catch (e) {}



/* ===== Round 46: image template -> editable template (OCR) + pro tools ===== */
let _conv = null, _tessPromise = null, _fmtClip = null;
function convOcrCleanText(t) {
  return String(t || '').replace(/[|~^_=+<>\\\/\[\]{}()«»"“”'‘’`•·:;,.!?؟،؛\-–—]+/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
function convOcrIsRealText(text, conf, box, imgW, imgH) {
  const clean = convOcrCleanText(text);
  if (!clean) return false;
  if (conf != null && conf < 48) return false;
  const letters = (clean.match(/[\u0600-\u06FFA-Za-z]/g) || []).length;
  const digits = (clean.match(/[0-9٠-٩]/g) || []).length;
  const nonSpace = clean.replace(/\s/g, '').length;
  if (letters < 3 || nonSpace < 3) return false;
  if (letters / Math.max(1, nonSpace) < .62) return false;
  const words = clean.split(' ').filter(Boolean);
  const realWords = words.filter(w => (w.match(/[\u0600-\u06FFA-Za-z]/g) || []).length >= 2);
  if (!realWords.length) return false;
  if (words.length === 1 && letters < 4 && (conf == null || conf < 78)) return false;
  if (words.length >= 3 && realWords.length / words.length < .5) return false;
  // repeated junk from decorative frames, e.g. "ض ض ض" / "a a a"
  const counts = {}; words.forEach(w => counts[w] = (counts[w] || 0) + 1);
  if (words.length >= 3 && Math.max(...Object.values(counts)) / words.length >= .6) return false;
  if (/^(.)\1{2,}$/.test(clean.replace(/\s/g, ''))) return false;
  // long thin frame/border detections are not text
  if (box && imgW && imgH) {
    const bw = box.x1 - box.x0, bh = box.y1 - box.y0;
    if (bh < imgH * .012) return false;
    if (bw > imgW * .82 && bh < imgH * .035) return false;
    if (bh > 0 && bw / bh > 28) return false;
  }
  return true;
}
function convOcrLines(data, imgW, imgH) {
  const raw = [];
  const pushLine = l => {
    if (!l || !l.text || !l.bbox) return;
    const text = convOcrCleanText(l.text);
    if (!convOcrIsRealText(text, l.confidence, l.bbox, imgW, imgH)) return;
    raw.push({ text, x0: l.bbox.x0, y0: l.bbox.y0, x1: l.bbox.x1, y1: l.bbox.y1, conf: l.confidence == null ? 60 : l.confidence });
  };
  if (data && Array.isArray(data.lines) && data.lines.length) data.lines.forEach(pushLine);
  else if (data && Array.isArray(data.blocks)) data.blocks.forEach(b => (b.paragraphs || []).forEach(pg => (pg.lines || []).forEach(pushLine)));
  // drop overlapping duplicates, keep higher confidence
  raw.sort((a, b) => b.conf - a.conf);
  const kept = [];
  raw.forEach(l => {
    const dup = kept.some(k => {
      const ix = Math.max(0, Math.min(l.x1, k.x1) - Math.max(l.x0, k.x0));
      const iy = Math.max(0, Math.min(l.y1, k.y1) - Math.max(l.y0, k.y0));
      const inter = ix * iy, minA = Math.min((l.x1-l.x0)*(l.y1-l.y0), (k.x1-k.x0)*(k.y1-k.y0));
      return minA > 0 && inter / minA > .55;
    });
    if (!dup) kept.push(l);
  });
  // merge fragments on the same visual line (Arabic: right fragment first)
  kept.sort((a, b) => (a.y0 - b.y0) || (b.x0 - a.x0));
  const merged = [];
  kept.forEach(l => {
    const m = merged.find(k => {
      const overlapY = Math.min(l.y1, k.y1) - Math.max(l.y0, k.y0);
      const gapX = Math.max(k.x0 - l.x1, l.x0 - k.x1);
      return overlapY > Math.min(l.y1-l.y0, k.y1-k.y0) * .5 && gapX < Math.max(l.y1-l.y0, k.y1-k.y0) * 1.6;
    });
    if (m) {
      const arabic = /[\u0600-\u06FF]/.test(m.text + l.text);
      m.text = arabic ? (l.x0 > m.x0 ? l.text + ' ' + m.text : m.text + ' ' + l.text)
                      : (l.x0 < m.x0 ? l.text + ' ' + m.text : m.text + ' ' + l.text);
      m.x0 = Math.min(m.x0, l.x0); m.x1 = Math.max(m.x1, l.x1);
      m.y0 = Math.min(m.y0, l.y0); m.y1 = Math.max(m.y1, l.y1);
      m.conf = Math.max(m.conf, l.conf);
    } else merged.push({ ...l });
  });
  merged.sort((a, b) => (a.y0 - b.y0) || (b.x0 - a.x0));
  return merged.slice(0, 20);
}
function convOcrImageSrc() {
  // grayscale + contrast stretch + upscale: cleaner OCR, decorative frame fades
  try {
    const img = _conv.imgEl, scale = Math.min(2, 2400 / Math.max(_conv.imgW, _conv.imgH));
    const c = document.createElement('canvas');
    c.width = Math.round(_conv.imgW * scale); c.height = Math.round(_conv.imgH * scale);
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
    const id = x.getImageData(0, 0, c.width, c.height), d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      let g = .299 * d[i] + .587 * d[i+1] + .114 * d[i+2];
      g = Math.max(0, Math.min(255, (g - 128) * 1.45 + 128));
      d[i] = d[i+1] = d[i+2] = g;
    }
    x.putImageData(id, 0, 0);
    return { src: c.toDataURL('image/png'), scale };
  } catch (e) { return { src: _conv.src, scale: 1 }; }
}
function convSampleColors(px, w, h, box) {
  const clamp = (v, m) => Math.max(0, Math.min(m - 1, Math.round(v)));
  const border = [], inner = [];
  const x0 = clamp(box.x0, w), x1 = clamp(box.x1, w), y0 = clamp(box.y0, h), y1 = clamp(box.y1, h);
  const pad = Math.max(3, Math.round((y1 - y0) * .35));
  for (let x = x0; x <= x1; x += 3) {
    [y0 - pad, y1 + pad].forEach(y => { if (y >= 0 && y < h) { const i = (y * w + x) * 4; border.push([px[i], px[i + 1], px[i + 2]]); } });
  }
  for (let y = y0; y <= y1; y += 3) {
    [x0 - pad, x1 + pad].forEach(x => { if (x >= 0 && x < w) { const i = (y * w + x) * 4; border.push([px[i], px[i + 1], px[i + 2]]); } });
    for (let x = x0; x <= x1; x += 3) { const i = (y * w + x) * 4; inner.push([px[i], px[i + 1], px[i + 2]]); }
  }
  const median = arr => {
    if (!arr.length) return [255, 255, 255];
    return [0, 1, 2].map(c => { const v = arr.map(p => p[c]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; });
  };
  const bg = median(border);
  let best = [30, 30, 30], bestD = -1;
  inner.forEach(p => { const d = Math.abs(p[0] - bg[0]) + Math.abs(p[1] - bg[1]) + Math.abs(p[2] - bg[2]); if (d > bestD) { bestD = d; best = p; } });
  const hex = p => '#' + p.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  return { bg: hex(bg), color: hex(best) };
}
function loadTesseract(onStatus) {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (_tessPromise) return _tessPromise;
  _tessPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    s.onload = () => window.Tesseract ? resolve(window.Tesseract) : reject(new Error('تعذّر تحميل أداة قراءة النص'));
    s.onerror = () => { _tessPromise = null; reject(new Error('ما كدرنا ننزّل أداة قراءة النص — تأكدي من النت')); };
    document.head.appendChild(s);
  });
  return _tessPromise;
}
async function convRunOcr() {
  if (!_conv) return;
  const st = document.getElementById('convStatus');
  const setSt = t => { if (st) st.textContent = t; };
  try {
    setSt('⏳ جارٍ تجهيز قراءة النص (أول مرة يحتاج نت لتنزيل العربية والإنجليزية)…');
    const Tess = await loadTesseract();
    const worker = await Tess.createWorker('ara+eng', 1, { logger: m => {
      if (m && m.status === 'recognizing text') setSt('🔎 جارٍ قراءة النصوص بالصورة… ' + Math.round((m.progress || 0) * 100) + '%');
      else if (m && /loading|initializing/.test(m.status || '')) setSt('⏳ جارٍ تحميل لغة القراءة… ' + Math.round((m.progress || 0) * 100) + '%');
    } });
    const ocrImg = convOcrImageSrc();
    const { data } = await worker.recognize(ocrImg.src);
    await worker.terminate();
    const lines = convOcrLines(data, _conv.imgW * ocrImg.scale, _conv.imgH * ocrImg.scale)
      .map(l => ({ ...l, x0: l.x0 / ocrImg.scale, y0: l.y0 / ocrImg.scale, x1: l.x1 / ocrImg.scale, y1: l.y1 / ocrImg.scale }));
    if (!lines.length) { setSt('ما لقينا نص واضح بالصورة 😔 جرّبي الوضع اليدوي: اضغطي على مكان النص بالصورة.'); _conv.manual = true; convRender(); return; }
    const px = convPixels();
    _conv.items = lines.map(l => {
      const c = px ? convSampleColors(px.data, px.w, px.h, l) : { bg: '#ffffff', color: '#222222' };
      return { text: l.text, x: l.x0, y: l.y0, w: Math.max(40, l.x1 - l.x0), h: Math.max(24, l.y1 - l.y0), color: c.color, bg: c.bg };
    });
    setSt('✅ لقينا ' + _conv.items.length + ' نص — عدّلي أو احذفي أي نص غلط، وبعدين احفظي.');
    convRender();
  } catch (e) {
    setSt('⚠️ ' + (e.message || 'تعذّرت قراءة النص') + ' — تقدرين تكملين بالوضع اليدوي.');
    _conv.manual = true; convRender();
  }
}
function convPixels() {
  if (!_conv || !_conv.imgEl) return null;
  try {
    const c = document.createElement('canvas'); c.width = _conv.imgW; c.height = _conv.imgH;
    const x = c.getContext('2d'); x.drawImage(_conv.imgEl, 0, 0);
    return { data: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height };
  } catch (e) { return null; }
}
function convBgDataUrl() {
  const max = 2048, s = Math.min(1, max / Math.max(_conv.imgW, _conv.imgH));
  const c = document.createElement('canvas');
  c.width = Math.round(_conv.imgW * s); c.height = Math.round(_conv.imgH * s);
  c.getContext('2d').drawImage(_conv.imgEl, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .92);
}
function convDetectGraphics(px, w, h, textBoxes) {
  const step = Math.max(1, Math.round(Math.max(w, h) / 400));
  const W = Math.floor(w / step), H = Math.floor(h / step);
  const border = [];
  for (let x = 0; x < W; x += 4) { border.push((0 * w + x * step) * 4); border.push(((H - 1) * step * w + x * step) * 4); }
  const med = c => { const v = border.map(i => px[i + c]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)] || 255; };
  const bg = [med(0), med(1), med(2)];
  const mask = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * step * w + x * step) * 4;
    const d = Math.abs(px[i] - bg[0]) + Math.abs(px[i + 1] - bg[1]) + Math.abs(px[i + 2] - bg[2]);
    if (d > 90) mask[y * W + x] = 1;
  }
  (textBoxes || []).forEach(b => {
    const x0 = Math.max(0, Math.floor((b.x - b.w * .1) / step)), x1 = Math.min(W - 1, Math.ceil((b.x + b.w * 1.1) / step));
    const y0 = Math.max(0, Math.floor((b.y - b.h * .4) / step)), y1 = Math.min(H - 1, Math.ceil((b.y + b.h * 1.4) / step));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) mask[y * W + x] = 0;
  });
  const seen = new Uint8Array(W * H), comps = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!mask[y * W + x] || seen[y * W + x]) continue;
    let minX = x, maxX = x, minY = y, maxY = y, area = 0;
    const stack = [[x, y]]; seen[y * W + x] = 1;
    while (stack.length) {
      const [cx, cy] = stack.pop(); area++;
      if (cx < minX) minX = cx; if (cx > maxX) maxX = cx; if (cy < minY) minY = cy; if (cy > maxY) maxY = cy;
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dy]) => {
        const nx = cx + dx, ny = cy + dy;
        if (nx >= 0 && ny >= 0 && nx < W && ny < H && mask[ny * W + nx] && !seen[ny * W + nx]) { seen[ny * W + nx] = 1; stack.push([nx, ny]); }
      });
    }
    comps.push({ x: minX * step, y: minY * step, w: (maxX - minX + 1) * step, h: (maxY - minY + 1) * step, area: area * step * step });
  }
  const minArea = w * h * .003;
  let out = comps.filter(c => c.area > minArea && c.w > w * .03 && c.h > h * .02 && !(c.w > w * .92 && c.h > h * .92));
  out.sort((a, b) => b.area - a.area);
  out = out.slice(0, 12);
  const hex = '#' + bg.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  return out.map(c => ({ ...c, bg: hex }));
}
function convCropDataUrl(box) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(box.w)); c.height = Math.max(1, Math.round(box.h));
  const x = c.getContext('2d');
  x.drawImage(_conv.imgEl, box.x, box.y, box.w, box.h, 0, 0, c.width, c.height);
  try {
    const id = x.getImageData(0, 0, c.width, c.height), d = id.data;
    const bg = [parseInt(box.bg.slice(1, 3), 16), parseInt(box.bg.slice(3, 5), 16), parseInt(box.bg.slice(5, 7), 16)];
    for (let i = 0; i < d.length; i += 4) {
      const dist = Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]);
      if (dist < 45) d[i + 3] = 0; else if (dist < 90) d[i + 3] = Math.round((dist - 45) / 45 * 255);
    }
    x.putImageData(id, 0, 0);
  } catch (e) {}
  return c.toDataURL('image/png');
}
function buildConvertedData(name, cat) {
  const long = 1600, s = long / Math.max(_conv.imgW, _conv.imgH);
  const W = Math.round(_conv.imgW * s), H = Math.round(_conv.imgH * s);
  const objs = [{ type: 'image', name: 'خلفية القالب الأصلية', src: convBgDataUrl(), x: 0, y: 0, width: W, height: H,
    rotation: 0, opacity: 1, locked: true, isBackground: true, fit: 'cover', radius: 0,
    stroke: { enabled: false, color: '#ffffff', width: 0 }, shadow: { ...NO_SHADOW },
    filters: { brightness: 100, contrast: 100, saturate: 100, blur: 0, sepia: 0, grayscale: 0 } }];
  if (!_conv.graphics) {
    const px = convPixels();
    _conv.graphics = px ? convDetectGraphics(px.data, px.w, px.h, _conv.items) : [];
  }
  (_conv.graphics || []).forEach(g => {
    objs.push({ type: 'shape', shape: 'rrect', name: 'تغطية عنصر جرافيك', x: Math.round(g.x * s), y: Math.round(g.y * s),
      width: Math.round(g.w * s), height: Math.round(g.h * s), rotation: 0, opacity: 1,
      fill: { type: 'solid', color: g.bg || '#ffffff' }, stroke: { enabled: false }, radius: Math.round(12 * s), star: 5, shadow: { ...NO_SHADOW } });
    objs.push({ type: 'image', name: 'عنصر جرافيك — طبقة قابلة للنقل 🧱', src: g.src || convCropDataUrl(g),
      x: Math.round(g.x * s), y: Math.round(g.y * s), width: Math.round(g.w * s), height: Math.round(g.h * s),
      rotation: 0, opacity: 1, locked: false, fit: 'contain', radius: 0,
      stroke: { enabled: false, color: '#ffffff', width: 0 }, shadow: { ...NO_SHADOW },
      filters: { brightness: 100, contrast: 100, saturate: 100, blur: 0, sepia: 0, grayscale: 0 } });
  });
  _conv.items.forEach(it => {
    const ex = it.w * .06, ey = it.h * .18;
    objs.push({ type: 'shape', shape: 'rrect', name: 'تغطية نص أصلي', x: Math.round((it.x - ex) * s), y: Math.round((it.y - ey) * s),
      width: Math.round((it.w + ex * 2) * s), height: Math.round((it.h + ey * 2) * s), rotation: 0, opacity: 1,
      fill: { type: 'solid', color: it.bg || '#ffffff' }, stroke: { enabled: false }, radius: Math.round(it.h * s * .25), star: 5, shadow: { ...NO_SHADOW } });
    objs.push({ type: 'text', name: 'نص قابل للتعديل', text: it.text, x: Math.round(it.x * s), y: Math.round(it.y * s),
      width: Math.round(it.w * s), fontFamily: /[\u0600-\u06FF]/.test(it.text) ? 'Amiri' : 'Cairo',
      fontSize: Math.max(18, Math.round(it.h * s * .92)), fontWeight: 700, fontStyle: 'normal',
      color: it.color || '#222222', align: 'center', lineHeight: 1.3, letterSpacing: 0, shadow: { ...NO_SHADOW } });
  });
  return { inamTemplate: 1, id: tplSlug(name) + '-' + Date.now().toString(36), name: name || 'قالب محوّل ✨',
    cat: cat || DESIGNER_CAT, ts: Date.now(),
    canvas: { width: W, height: H, bg: '#ffffff', bgType: 'solid', pattern: 'none',
      patternColor: 'rgba(212,175,55,.35)', gradient: { type: 'linear', angle: 45, stops: [{ color: '#6d5ef0', pos: 0 }, { color: '#9d5cff', pos: 1 }] } },
    pages: [{ id: uid(), name: name || 'صفحة 1', objects: objs }], pageIdx: 0, thumb: '' };
}
function convRender() {
  const box = document.getElementById('convPreview'); if (!box || !_conv) return;
  const pct = v => (v / _conv.imgW * 100) + '%', pctY = v => (v / _conv.imgH * 100) + '%';
  box.innerHTML = `<img src="${_conv.src}" alt="" style="width:100%;display:block;border-radius:14px">
    ${_conv.showConverted ? _conv.items.map((it, i) => `
      <div style="position:absolute;left:${pct(it.x)};top:${pctY(it.y)};width:${pct(it.w)};height:${pctY(it.h)};
        background:${it.bg};border:2px dashed #d4af37;border-radius:6px;display:flex;align-items:center;justify-content:center;
        color:${it.color};font-weight:700;font-size:clamp(10px,3.4vw,20px);overflow:hidden;text-align:center;padding:2px">${escapeHtml(it.text)}</div>`).join('') : ''}`;
  const list = document.getElementById('convList');
  if (list) list.innerHTML = _conv.items.length ? _conv.items.map((it, i) => `
    <div class="conv-item">
      <input data-conv-text="${i}" value="${escapeHtml(it.text)}">
      <button class="btn btn-danger" data-conv-del="${i}" title="حذف">🗑️</button>
    </div>`).join('') : '<p class="conv-note">لا توجد نصوص بعد — اضغطي «قراءة النص تلقائياً» أو فعّلي اليدوي واضغطي على الصورة.</p>';
  const mb = document.getElementById('convSize');
  if (mb) { try { mb.textContent = 'حجم الخلفية المحفوظة تقريباً ' + (convBgDataUrl().length / 1048576).toFixed(1) + 'MB (جودة عالية JPEG)'; } catch (e) {} }
}
function openConvertTemplate(src, name) {
  let m = document.getElementById('convTplModal');
  if (m) m.remove();
  m = document.createElement('div'); m.id = 'convTplModal'; m.className = 'modal conv-modal';
  m.innerHTML = `<div class="box conv-box">
    <div class="conv-head"><h3>✨ حوّل لقالب قابل للتعديل</h3>
      <button class="btn conv-x" id="convCloseBtn" aria-label="إغلاق">✕</button></div>
    <p class="conv-note">نقرأ النصوص الحقيقية من الصورة ونحوّلها لنصوص تقدرين تعدّلينها وتحركينها. راجعي النتائج واحذفي أي خطأ قبل الحفظ. أول مرة تحتاج نت.</p>
    <div id="convPreview" class="conv-preview"></div>
    <p id="convStatus" class="conv-status">جاهز — اضغطي قراءة النص تلقائياً.</p>
    <button class="btn btn-primary conv-wide" id="convOcrBtn">🔎 قراءة النص تلقائياً</button>
    <div class="conv-row2">
      <button class="btn" id="convManualBtn">✍️ وضع يدوي</button>
      <button class="btn" id="convToggleBtn">👁️ الأصلي / المحوّل</button>
    </div>
    <div id="convList" class="conv-list"></div>
    <label class="conv-label">اسم القالب</label>
    <input id="convName" class="conv-name" value="${escapeHtml(name || 'قالب محوّل ✨')}">
    <p id="convSize" class="conv-size"></p>
    <div class="conv-actions">
      <button class="btn btn-primary conv-wide" id="convSaveBtn">💾 حفظ بقوالبي</button>
      <button class="btn conv-wide" id="convOpenBtn">🎨 فتح بالمحرر</button>
      <button class="btn conv-wide" id="convPublishBtn">🌐 نشر أونلاين</button>
    </div></div>`;
  document.body.appendChild(m);
  const img = new Image();
  img.onload = () => {
    _conv = { src, imgEl: img, imgW: img.naturalWidth, imgH: img.naturalHeight, items: [], manual: false, showConverted: true };
    convRender();
  };
  img.onerror = () => toast('تعذّر فتح الصورة', 'x');
  img.src = src;
  m.querySelector('#convCloseBtn').onclick = () => m.remove();
  m.querySelector('#convOcrBtn').onclick = convRunOcr;
  m.querySelector('#convManualBtn').onclick = () => { if (_conv) { _conv.manual = true; document.getElementById('convStatus').textContent = '✍️ اضغطي على مكان أي نص بالصورة لإضافة صندوق نص قابل للتعديل فوقه.'; } };
  m.querySelector('#convToggleBtn').onclick = () => { if (_conv) { _conv.showConverted = !_conv.showConverted; convRender(); } };
  m.querySelector('#convPreview').onclick = e => {
    if (!_conv || !_conv.manual) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * _conv.imgW, y = (e.clientY - r.top) / r.height * _conv.imgH;
    const w = _conv.imgW * .5, h = Math.max(36, _conv.imgH * .055);
    const box = { x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 };
    const px = convPixels();
    const c = px ? convSampleColors(px.data, px.w, px.h, box) : { bg: '#ffffff', color: '#222222' };
    _conv.items.push({ text: 'اكتبي هنا', x: box.x0, y: box.y0, w, h, color: c.color, bg: c.bg });
    convRender();
  };
  m.addEventListener('input', e => { const i = e.target.dataset && e.target.dataset.convText; if (i != null && _conv) _conv.items[+i].text = e.target.value; });
  m.addEventListener('click', e => { const d = e.target.closest('[data-conv-del]'); if (d && _conv) { _conv.items.splice(+d.dataset.convDel, 1); convRender(); } });
  const getData = () => buildConvertedData((document.getElementById('convName').value || '').trim() || 'قالب محوّل ✨');
  m.querySelector('#convSaveBtn').onclick = () => { if (!_conv) return; const t = addMyTemplate(getData()); if (t) { toast('✅ حُفظ «' + t.name + '» بقوالبي — نصوصه قابلة للتعديل', 'check', 6000); m.remove(); renderLeft(); } };
  m.querySelector('#convOpenBtn').onclick = () => { if (!_conv) return; const d = getData(); m.remove(); openEditor(); loadDesignData(d); };
  m.querySelector('#convPublishBtn').onclick = async () => { if (!_conv) return; const ok = await publishTemplateData(getData()); if (ok) m.remove(); };
}
function pickConvertImage() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => { const f = inp.files && inp.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => openConvertTemplate(String(r.result), f.name.replace(/\.[^.]+$/, '')); r.readAsDataURL(f); };
  inp.click();
}
function maybeOfferConvertBeforePublish() {
  const objs = state.objects.filter(o => o.visible !== false);
  const img = objs.find(o => o.type === 'image');
  const hasText = objs.some(o => o.type === 'text');
  if (img && !hasText && img.width * img.height > state.canvas.width * state.canvas.height * .8) {
    toast('💡 هذا التصميم صورة ثابتة — من قائمة ⋯ اختاري «حوّل لقالب قابل للتعديل» حتى تصير نصوصه قابلة للتعديل', 'sparkle', 8000);
    return img;
  }
  return null;
}
/* ---- format painter / replace / aspect lock / enhance ---- */
function copyFormat(o) {
  if (!o) return;
  _fmtClip = JSON.parse(JSON.stringify({ type: o.type, fontFamily: o.fontFamily, fontSize: o.fontSize, fontWeight: o.fontWeight,
    color: o.color, align: o.align, lineHeight: o.lineHeight, letterSpacing: o.letterSpacing, outline: o.outline,
    fill: o.fill, stroke: o.stroke, shadow: o.shadow, opacity: o.opacity, radius: o.radius, filters: o.filters }));
  toast('🎨 نُسخ التنسيق — حدّدي عنصراً ثانياً واضغطي لصق التنسيق', 'check', 5000);
  renderRight();
}
function applyFormat(o) {
  if (!o || !_fmtClip) { toast('انسخي تنسيق عنصر أولاً 🎨', 'x'); return; }
  ['fontFamily','fontSize','fontWeight','color','align','lineHeight','letterSpacing','outline','fill','stroke','shadow','opacity','radius','filters']
    .forEach(k => { if (_fmtClip[k] !== undefined && o[k] !== undefined) o[k] = JSON.parse(JSON.stringify(_fmtClip[k])); });
  if (o.type === 'text' && typeof recalcTextH === 'function') recalcTextH(o);
  render(); renderRight(); pushHistory();
  toast('✅ لُصق التنسيق', 'check');
}
function enhanceImage(o) {
  if (!o || o.type !== 'image' || !o.src) return;
  const img = new Image();
  img.onload = () => {
    try {
      const max = 2048, s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
      const id = x.getImageData(0, 0, w, h), d = id.data;
      let lo = 255, hi = 0;
      for (let i = 0; i < d.length; i += 16) { const l = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]; if (l < lo) lo = l; if (l > hi) hi = l; }
      const range = Math.max(1, hi - lo), gain = 255 / range;
      for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, (d[i + k] - lo) * gain));
      const src = new Uint8ClampedArray(d), amt = .55;
      for (let yy = 1; yy < h - 1; yy++) for (let xx = 1; xx < w - 1; xx++) {
        const i = (yy * w + xx) * 4;
        for (let k = 0; k < 3; k++) {
          const blur = (src[i - 4 + k] + src[i + 4 + k] + src[i - w * 4 + k] + src[i + w * 4 + k]) / 4;
          d[i + k] = Math.max(0, Math.min(255, src[i + k] + (src[i + k] - blur) * amt));
        }
      }
      x.putImageData(id, 0, 0);
      o.src = c.toDataURL('image/png');
      ensureImage(o.src).then(() => render());
      render(); pushHistory();
      toast('✨ حُسّنت الصورة: وضوح وتباين أعلى', 'check', 5000);
    } catch (e) { toast('تعذّر تحسين هذه الصورة', 'x'); }
  };
  img.onerror = () => toast('تعذّر فتح الصورة للتحسين', 'x');
  img.src = o.src;
}
function movePage46(id, dir) {
  const i = state.pages.findIndex(p => p.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= state.pages.length) return;
  const curId = state.pages[state.pageIdx].id;
  const tmp = state.pages[i]; state.pages[i] = state.pages[j]; state.pages[j] = tmp;
  state.pageIdx = state.pages.findIndex(p => p.id === curId);
  state.objects = state.pages[state.pageIdx].objects;
  renderLeft(); render(); pushHistory();
  toast('↕️ نُقلت الصفحة', 'check');
}
function saveAsTemplate46() {
  askName('اسم القالب', currentProjectName() || 'قالبي', name => {
    const t = addMyTemplate(serializeCurrentDesign(name, DESIGNER_CAT));
    if (t) { toast('✅ حُفظ «' + t.name + '» بقوالبي', 'check', 6000); renderLeft(); }
  });
}

/* ---- HD upscale (Canva-style) + multi-page templates (round 47) ---- */
/* ---- Round89: REAL enhancement, not just bigger pixels ----
   Pipeline (alpha-premultiplied throughout, so sticker edges stay clean):
   1) edge-preserving bilateral denoise (kills WebP/JPEG mush, keeps lines)
   2) Lanczos-3 resampling (sharper than canvas bilinear smoothing)
   3) Richardson-Lucy deconvolution (actual deblur, not a contrast trick)
   4) thresholded unsharp mask + mild saturation/contrast restore
   Pure typed-array functions so they are unit-testable outside the browser. */
function hdToPremult(data) {
  const f = new Float32Array(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] / 255;
    f[i] = data[i] * a; f[i + 1] = data[i + 1] * a; f[i + 2] = data[i + 2] * a; f[i + 3] = data[i + 3];
  }
  return f;
}
function hdFromPremult(f) {
  const d = new Uint8ClampedArray(f.length);
  for (let i = 0; i < f.length; i += 4) {
    const a = Math.max(0, Math.min(255, f[i + 3]));
    d[i + 3] = a;
    if (a > 0.5) { const s = 255 / a; d[i] = f[i] * s; d[i + 1] = f[i + 1] * s; d[i + 2] = f[i + 2] * s; }
  }
  return d;
}
function hdBilateral(f, w, h, strength) {
  const out = new Float32Array(f), R = 2, sigC = 28 * (strength || 1);
  const invC = 1 / (2 * sigC * sigC), spat = [];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) spat.push(Math.exp(-(dx * dx + dy * dy) / (2 * 1.4 * 1.4)));
  const lut = new Float32Array(4096); /* exp(-d2*invC) lookup, d2 capped */
  for (let i = 0; i < 4096; i++) lut[i] = Math.exp(-i * 16 * invC);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (f[i + 3] < 1) continue;
    let ws = 0, r = 0, g = 0, b = 0, a = 0, si = 0;
    for (let dy = -R; dy <= R; dy++) {
      const yy = Math.min(h - 1, Math.max(0, y + dy)) * w;
      for (let dx = -R; dx <= R; dx++, si++) {
        const j = (yy + Math.min(w - 1, Math.max(0, x + dx))) * 4;
        const dr = f[j] - f[i], dg = f[j + 1] - f[i + 1], db = f[j + 2] - f[i + 2], da = f[j + 3] - f[i + 3];
        const d2 = Math.min(4095, ((dr * dr + dg * dg + db * db + da * da * .5) / 16) | 0);
        const wgt = spat[si] * lut[d2];
        ws += wgt; r += f[j] * wgt; g += f[j + 1] * wgt; b += f[j + 2] * wgt; a += f[j + 3] * wgt;
      }
    }
    const inv = 1 / ws;
    out[i] = r * inv; out[i + 1] = g * inv; out[i + 2] = b * inv; out[i + 3] = a * inv;
  }
  return out;
}
function hdLanczosKernel(x) {
  if (x === 0) return 1;
  if (x <= -3 || x >= 3) return 0;
  const px = Math.PI * x;
  return 3 * Math.sin(px) * Math.sin(px / 3) / (px * px);
}
function hdResizeAxis(f, w, h, nw, horiz) {
  const inN = horiz ? w : h, scale = inN / nw, support = Math.max(1, scale) * 3;
  const out = new Float32Array((horiz ? nw * h : w * nw) * 4), lines = horiz ? h : w;
  const starts = new Int32Array(nw), weights = [];
  for (let o = 0; o < nw; o++) {
    const center = (o + .5) * scale - .5;
    const start = Math.max(0, Math.ceil(center - support)), end = Math.min(inN - 1, Math.floor(center + support));
    starts[o] = start;
    const ws = new Float32Array(end - start + 1); let sum = 0;
    for (let s2 = start; s2 <= end; s2++) { const v = hdLanczosKernel((s2 - center) / Math.max(1, scale)); ws[s2 - start] = v; sum += v; }
    if (sum) for (let k = 0; k < ws.length; k++) ws[k] /= sum;
    weights.push(ws);
  }
  for (let line = 0; line < lines; line++) for (let o = 0; o < nw; o++) {
    const ws = weights[o], start = starts[o];
    let r = 0, g = 0, b = 0, a = 0;
    for (let k = 0; k < ws.length; k++) {
      const s2 = start + k, j = (horiz ? line * w + s2 : s2 * w + line) * 4, wgt = ws[k];
      r += f[j] * wgt; g += f[j + 1] * wgt; b += f[j + 2] * wgt; a += f[j + 3] * wgt;
    }
    const i = (horiz ? line * nw + o : o * w + line) * 4;
    out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = a;
  }
  return out;
}
function hdLanczosResize(f, w, h, nw, nh) {
  return hdResizeAxis(hdResizeAxis(f, w, h, nw, true), nw, h, nh, false);
}
function hdBlur121(f, w, h) { /* separable [1,2,1]/4 — PSF model for deblur */
  const tmp = new Float32Array(f.length), out = new Float32Array(f.length), W4 = w * 4;
  for (let y = 0; y < h; y++) {
    const row = y * W4;
    for (let x = 0; x < w; x++) {
      const i = row + x * 4, l = x > 0 ? i - 4 : i, r = x < w - 1 ? i + 4 : i;
      tmp[i] = (f[l] + 2 * f[i] + f[r]) * .25;
      tmp[i + 1] = (f[l + 1] + 2 * f[i + 1] + f[r + 1]) * .25;
      tmp[i + 2] = (f[l + 2] + 2 * f[i + 2] + f[r + 2]) * .25;
      tmp[i + 3] = (f[l + 3] + 2 * f[i + 3] + f[r + 3]) * .25;
    }
  }
  for (let y = 0; y < h; y++) {
    const row = y * W4, up = y > 0 ? row - W4 : row, dn = y < h - 1 ? row + W4 : row;
    for (let x = 0; x < W4; x += 4) {
      const i = row + x, u = up + x, d = dn + x;
      out[i] = (tmp[u] + 2 * tmp[i] + tmp[d]) * .25;
      out[i + 1] = (tmp[u + 1] + 2 * tmp[i + 1] + tmp[d + 1]) * .25;
      out[i + 2] = (tmp[u + 2] + 2 * tmp[i + 2] + tmp[d + 2]) * .25;
      out[i + 3] = (tmp[u + 3] + 2 * tmp[i + 3] + tmp[d + 3]) * .25;
    }
  }
  return out;
}
function hdDeblurRL(f, w, h, iterations) {
  /* Richardson-Lucy: repeatedly re-blur estimate, correct by ratio. Real deblur. */
  let est = new Float32Array(f);
  for (let it = 0; it < iterations; it++) {
    const blurred = hdBlur121(est, w, h), ratio = new Float32Array(f.length);
    for (let i = 0; i < f.length; i++) ratio[i] = f[i] / Math.max(blurred[i], 1);
    const corr = hdBlur121(ratio, w, h); /* symmetric PSF: transpose = itself */
    for (let i = 0; i < f.length; i++) est[i] = Math.max(0, Math.min(255, est[i] * Math.max(.5, Math.min(2, corr[i]))));
  }
  return est;
}
function hdUnsharp(f, w, h, amount, threshold) {
  let blur = hdBlur121(hdBlur121(f, w, h), w, h); /* wider radius than 1px */
  const out = new Float32Array(f);
  for (let i = 0; i < f.length; i += 4) {
    if (f[i + 3] < 1) continue;
    for (let k = 0; k < 3; k++) {
      const diff = f[i + k] - blur[i + k];
      if (Math.abs(diff) > threshold) out[i + k] = f[i + k] + diff * amount;
    }
    const da = f[i + 3] - blur[i + 3];
    if (Math.abs(da) > 2) out[i + 3] = f[i + 3] + da * amount * .8; /* crisper sticker edge */
  }
  return out;
}
function hdFinish(f) { /* round91: NO S-curve/saturation — it washed pastel colours out (bunny cover). Colour is preserved by hdPreserveColor91 instead. */
  return f;
}
function hdPreserveColor91(ref, enh) {
  /* Round91: take ONLY luminance detail from the enhanced image and add it
     (same delta to R,G,B) onto the plain Lanczos-upscaled original.
     RGB differences = saturation/hue of the original are preserved exactly,
     and the delta fades out near white/black so highlights never blow out. */
  const out = new Float32Array(enh.length);
  for (let i = 0; i < enh.length; i += 4) {
    const aE = Math.max(0, Math.min(255, enh[i + 3]));
    out[i + 3] = aE;
    if (aE < 1) continue;
    const aR = ref[i + 3];
    if (aR < 2) { out[i] = enh[i]; out[i + 1] = enh[i + 1]; out[i + 2] = enh[i + 2]; continue; }
    const sr = 255 / aR, se = 255 / aE;
    const rr = Math.max(0, Math.min(255, ref[i] * sr));
    const rg = Math.max(0, Math.min(255, ref[i + 1] * sr));
    const rb = Math.max(0, Math.min(255, ref[i + 2] * sr));
    const er = enh[i] * se, eg = enh[i + 1] * se, eb = enh[i + 2] * se;
    const lumR = .299 * rr + .587 * rg + .114 * rb;
    const lumE = .299 * er + .587 * eg + .114 * eb;
    let delta = Math.max(-8, Math.min(8, lumE - lumR)); /* round93 faithful: tiny luminance nudge only, drawing/colours unchanged */
    if (delta > 0) delta *= Math.max(0, Math.min(1, (255 - Math.max(rr, rg, rb)) / 64));
    else delta *= Math.max(0, Math.min(1, Math.min(rr, rg, rb) / 64));
    const a = aE / 255;
    out[i] = (rr + delta) * a; out[i + 1] = (rg + delta) * a; out[i + 2] = (rb + delta) * a;
  }
  return out;
}
function hdEnhancePixels(data, w, h, factor) {
  const nw = Math.min(2560, Math.round(w * factor)), nh = Math.min(2560, Math.round(h * factor));
  const orig = hdToPremult(data);
  const ref = hdLanczosResize(orig, w, h, nw, nh); /* colour/shape reference: original, just resized */
  /* Round93 FAITHFUL HD: she said HD changed the drawing (bunny pattern
     hearts/rainbows became stronger/different). Cause: bilateral denoise +
     Richardson-Lucy deblur + strong unsharp (delta clamp 48) invent/alter
     detail. Removed all of that. Now: Lanczos resize + VERY gentle unsharp
     (amount .22, threshold 3) + luminance delta clamped to +/-8 with hue
     preserved, alpha restored pixel-exact so edges/shapes never move. */
  let f = hdUnsharp(ref, nw, nh, .22, 3);
  for (let i = 3; i < f.length; i += 4) f[i] = ref[i]; /* alpha exact: no edge/shape change */
  f = hdPreserveColor91(ref, f);
  return { data: hdFromPremult(f), w: nw, h: nh };
}
function hdSharpenCanvas(c, amt) { /* compat wrapper, now alpha-aware unsharp */
  const x = c.getContext('2d'), id = x.getImageData(0, 0, c.width, c.height);
  const pre93 = hdToPremult(id.data); const f = hdUnsharp(pre93, c.width, c.height, (amt == null ? .6 : amt) * .35, 3); for (let i = 3; i < f.length; i += 4) f[i] = pre93[i]; /* round93 gentle, alpha exact */
  id.data.set(hdFromPremult(f)); x.putImageData(id, 0, 0);
  return c;
}
function hdUpscaleCanvas(img, factor) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  const src = document.createElement('canvas'); src.width = w; src.height = h;
  src.getContext('2d').drawImage(img, 0, 0);
  const id = src.getContext('2d').getImageData(0, 0, w, h);
  const r = hdEnhancePixels(id.data, w, h, factor || 2);
  const out = document.createElement('canvas'); out.width = r.w; out.height = r.h;
  const oid = out.getContext('2d').createImageData(r.w, r.h);
  oid.data.set(r.data); out.getContext('2d').putImageData(oid, 0, 0);
  return out;
}
function upscaleImageHD(o, factor) {
  if (!o || o.type !== 'image' || !o.src) return Promise.resolve(false);
  factor = factor || 2;
  toast('🔍 جارٍ رفع الدقة بأمانة: تكبير نظيف + حدة خفيفة، بدون تغيير الرسمة أو الألوان…', 'sparkle', 8000);
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => setTimeout(() => { /* let toast paint before heavy work */
      try {
        const before = (img.naturalWidth || 0) + '×' + (img.naturalHeight || 0);
        const c = hdUpscaleCanvas(img, factor);
        /* WebP keeps alpha at a fraction of PNG size; PNG fallback if unsupported */
        let url = c.toDataURL('image/webp', .98); /* round93 near-lossless so colours don't shift */
        if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/png');
        o.src = url;
        o.hdUpscaled = (o.hdUpscaled || 1) * factor;
        if (o.galId) delete o.galId;
        ensureImage(o.src).then(() => render());
        render(); renderRight(); pushHistory();
        toast('🔍 ارتفعت الدقة بأمانة: ' + before + ' ← ' + c.width + '×' + c.height + ' (نفس الرسمة والألوان، حدة خفيفة بس، نفس الحجم والمكان)', 'check', 7000);
        resolve(true);
      } catch (e) { toast('تعذّر رفع دقة هذه الصورة', 'x'); resolve(false); }
    }, 60);
    img.onerror = () => { toast('تعذّر فتح الصورة لرفع الدقة', 'x'); resolve(false); };
    img.src = o.src;
  });
}
function flipPage(dir) {
  const i = clamp(state.pageIdx + dir, 0, state.pages.length - 1);
  if (i === state.pageIdx) { toast(dir > 0 ? 'هاي آخر صفحة 📖' : 'هاي أول صفحة 📖', 'layout'); return; }
  switchPage(state.pages[i].id);
  toast('📖 صفحة ' + (i + 1) + ' من ' + state.pages.length + ' — ' + state.pages[i].name, 'layout', 3000);
}
document.addEventListener('click', e => {
  const f = e.target.closest('[data-page-flip]');
  if (f) { flipPage(+f.dataset.pageFlip); }
});
async function convertImageToPage(src, pageName) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  _conv = { src, imgEl: img, imgW: img.naturalWidth, imgH: img.naturalHeight, items: [], manual: false, showConverted: true };
  try { await convRunOcr(); } catch (e) {}
  const data = buildConvertedData(pageName, DESIGNER_CAT);
  return { canvas: data.canvas, page: data.pages[0] };
}
async function buildMultiPageTemplate(images, name) {
  /* images: [{src, name}] 2..8 -> one template, each image an editable page */
  const pages = []; let canvas = null;
  const labels = ['الغلاف الأمامي', 'الغلاف الخلفي', 'صفحة ٣', 'صفحة ٤', 'صفحة ٥', 'صفحة ٦', 'صفحة ٧', 'صفحة ٨'];
  for (let i = 0; i < images.length; i++) {
    toast('📖 جارٍ تحويل الصفحة ' + (i + 1) + ' من ' + images.length + ' لقالب قابل للتعديل…', 'sparkle', 6000);
    const r = await convertImageToPage(images[i].src, labels[i] || ('صفحة ' + (i + 1)));
    if (!canvas) canvas = r.canvas;
    r.page.name = labels[i] || ('صفحة ' + (i + 1));
    pages.push(r.page);
  }
  return { inamTemplate: 1, id: tplSlug(name) + '-' + Date.now().toString(36),
    name: name || 'قالب متعدد الصفحات 📖', cat: DESIGNER_CAT, ts: Date.now(),
    canvas, pages, pageIdx: 0, thumb: '', multiPage: pages.length };
}
function pickConvertMulti() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
  inp.onchange = async () => {
    const files = Array.from(inp.files || []).slice(0, 8);
    if (files.length < 2) { toast('اختاري صورتين على الأقل (غلاف أمامي + خلفي) 📖', 'x', 6000); return; }
    const images = [];
    for (const f of files) {
      images.push({ src: await new Promise(res => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(f); }),
        name: f.name.replace(/\.[^.]+$/, '') });
    }
    askName('اسم القالب متعدد الصفحات', 'غلاف كتاب — أمامي وخلفي', async name => {
      const data = await buildMultiPageTemplate(images, name);
      const t = addMyTemplate(data);
      if (t) toast('✅ حُفظ «' + t.name + '» بـ' + data.pages.length + ' صفحات بقسم 👑 قوالب المصممة', 'check', 7000);
      openEditor(); loadDesignData(data);
      toast('📖 اقلبي الصفحات بزر ▶ يم شريط الصفحات', 'layout', 6000);
    });
  };
  inp.click();
}

window.__inamConvert = { convOcrLines, convSampleColors, convDetectGraphics, buildConvertedData, openConvertTemplate,
  setConv: v => { _conv = v; }, getConv: () => _conv, copyFormat, applyFormat, getFmt: () => _fmtClip,
  upscaleImageHD, hdUpscaleCanvas, hdSharpenCanvas, hdEnhancePixels, hdPreserveColor91, hdLanczosResize, hdDeblurRL, buildMultiPageTemplate, convertImageToPage, flipPage, designerTplCount, pdfTextObjects, designerGalleryHtml, shareTemplate, submitCommunityTemplate, fetchCommunityTemplates, openModerationPanel, communityTemplatesHtml, COMMUNITY_API, GEN_MODELS, genFlux, openDesignerAccount, ensureDesignerAccount, designerEmail, validEmail, myPublishedCount, confettiCelebrate, designerName, setDesignerName };

window.__inam47={get TEMPLATES(){return TEMPLATES},get FRAME_DEFS(){return FRAME_DEFS},get TEMPLATE_CATEGORIES(){return TEMPLATE_CATEGORIES},framesSectionHtml,gridsSectionHtml,tablesSectionHtml,myTemplatesHtml,drawFrameThumb,state};
window.__inam49={openSettingsModal,applyAISettings,getGhToken,getAdminSecret,aiWritePrompt,aiWriteCopy,GEN_MODELS};
window.__inam50={openOwnerPanel,openOwnerPinPrompt,ownerPinIsSet,ownerPinCheck,ownerPinSet,getGhToken,getAdminSecret,openPublishDialog,isOwner80,ownerModerationBtn80};

window.__inam51={GEN_MODELS,genFlux,openDesignerAccount,ensureDesignerAccount,designerEmail,validEmail,myPublishedCount};

/* ===== Round 53: multi-page swipe (same background) + pages overview ===== */
function pageBackgroundObjs53(pg) {
  return (pg ? pg.objects : []).filter(o => o && (o.isBackground || o.pdfPage ||
    (o.type === 'image' && o.x <= 2 && o.y <= 2 && o.width >= state.canvas.width * .95 && o.height >= state.canvas.height * .95)));
}
function addPageSameBg53() {
  const cur = state.pages[state.pageIdx];
  const objs = pageBackgroundObjs53(cur).map(o => {
    const c = JSON.parse(JSON.stringify(o)); c.id = uid();
    if (c.pdfPage) c.pdfTextDone = true;
    return normalizeObj(c);
  });
  const p = { id: uid(), name: 'صفحة ' + (state.pages.length + 1), objects: objs };
  state.pages.splice(state.pageIdx + 1, 0, p);
  state.pageIdx += 1;
  state.objects = p.objects;
  state.selection = [];
  objs.filter(o => o.type === 'image' && o.src).forEach(o => ensureImage(o.src).then(() => render()));
  if (typeof ensurePdfPageRendered === 'function') ensurePdfPageRendered(state.pageIdx);
  renderLeft(); renderRight(); renderFloat(); zoomFit(); render(); pushHistory(); updatePageBar53();
  toast('📄 صفحة جديدة بنفس الخلفية — ' + (state.pageIdx + 1) + ' من ' + state.pages.length, 'plus', 3500);
  return p;
}
function updatePageBar53() {
  const txt = (state.pageIdx + 1) + ' / ' + Math.max(1, state.pages.length);
  document.querySelectorAll('[data-page-indicator]').forEach(el => { if (el.textContent !== txt) el.textContent = txt; });
  document.querySelectorAll('#leftContent [data-page-id]').forEach(el => {
    const on = state.pages[state.pageIdx] && el.dataset.pageId === state.pages[state.pageIdx].id;
    if (el.classList.contains('active') !== on) el.classList.toggle('active', on);
  });
}
setInterval(updatePageBar53, 450);
function openPagesOverview53() {
  document.getElementById('pagesOverview53')?.remove();
  const m = document.createElement('div');
  m.id = 'pagesOverview53'; m.className = 'modal';
  m.innerHTML = `<div class="box pages-ov-box">
    <div class="modal-head"><h3>📄 عرض الصفحات (${state.pages.length})</h3><button class="btn-icon" data-p53-close aria-label="إغلاق">✕</button></div>
    <p class="note" style="color:var(--mut);line-height:1.7">اضغطي أي صفحة للانتقال إليها، أو احذفي/كرري أي صفحة. مرّري يمين على التصميم لصفحة جديدة بنفس الخلفية 👉</p>
    <div class="pages-ov-grid">${state.pages.map((p,i) => `
      <div class="pages-ov-card ${i===state.pageIdx?'active':''}">
        <button class="pages-ov-open" data-p53-open="${p.id}" title="فتح ${escapeHtml(p.name)}">
          <canvas data-p53-thumb="${p.id}"></canvas>
          <span>${i+1}. ${escapeHtml(p.name)}</span>
        </button>
        <div class="pages-ov-acts">
          <button class="btn" data-p53-dup="${p.id}">⧉ تكرار</button>
          <button class="btn btn-danger" data-p53-del="${p.id}">🗑 حذف</button>
        </div>
      </div>`).join('')}
    </div>
    <button class="btn btn-primary" data-p53-add style="width:100%;min-height:52px;font-size:16px">＋ صفحة جديدة بنفس الخلفية</button>
  </div>`;
  document.body.appendChild(m);
  m.querySelectorAll('[data-p53-thumb]').forEach(el => {
    const p = state.pages.find(x => x.id === el.dataset.p53Thumb); if (!p) return;
    const w = 220, h = Math.max(60, Math.round(w * state.canvas.height / state.canvas.width));
    el.width = w; el.height = h;
    const x = el.getContext('2d'); x.scale(w / state.canvas.width, h / state.canvas.height);
    renderScene(x, p.objects, state.canvas.width, state.canvas.height, state.canvas);
    p.objects.filter(o => o.type==='image' && o.src && !imgCache.has(o.src))
      .forEach(o => ensureImage(o.src).then(() => { if (el.isConnected) { const x2 = el.getContext('2d'); x2.setTransform(1,0,0,1,0,0); x2.scale(w/state.canvas.width, h/state.canvas.height); renderScene(x2, p.objects, state.canvas.width, state.canvas.height, state.canvas); } }));
  });
  m.addEventListener('click', e => {
    if (e.target === m || e.target.closest('[data-p53-close]')) { m.remove(); return; }
    const open = e.target.closest('[data-p53-open]');
    if (open) { switchPage(open.dataset.p53Open); updatePageBar53(); m.remove(); return; }
    const dup = e.target.closest('[data-p53-dup]');
    if (dup) { dupPage(dup.dataset.p53Dup); openPagesOverview53(); return; }
    const del = e.target.closest('[data-p53-del]');
    if (del) { delPage(del.dataset.p53Del); openPagesOverview53(); return; }
    if (e.target.closest('[data-p53-add]')) { addPageSameBg53(); openPagesOverview53(); }
  });
}
function handleSwipe53(dx, dy, dt) {
  if (Math.abs(dx) < 70 || Math.abs(dy) > 60 || dt > 700) return null;
  if (dx > 0) { addPageSameBg53(); return 'add'; }
  if (state.pageIdx > 0) { switchPage(state.pages[state.pageIdx - 1].id); updatePageBar53();
    toast('📄 صفحة ' + (state.pageIdx + 1) + ' من ' + state.pages.length, 'layout', 2500); return 'prev'; }
  return null;
}
let _sw53 = null;
cv.addEventListener('pointerdown', e => {
  _sw53 = null;
  if (brushMode || e.pointerType === 'mouse' && e.button !== 0) return;
  const r = cvRect();
  const edge = e.clientX > r.right - 44;
  const [px, py] = toCanvas(e.clientX, e.clientY);
  const hit = hitObject(px, py);
  if (hit && !edge) return;
  if (!viewFitMode && state.zoom > fitZoomFor(r) * 1.05 && !edge) return;
  _sw53 = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
}, { passive: true });
cv.addEventListener('pointerup', e => {
  if (!_sw53 || e.pointerId !== _sw53.id) return;
  const dx = e.clientX - _sw53.x, dy = e.clientY - _sw53.y, dt = performance.now() - _sw53.t;
  _sw53 = null;
  if (activePtrs.size > 1) return;
  handleSwipe53(dx, dy, dt);
}, { passive: true });
document.addEventListener('click', e => {
  if (e.target.closest('[data-pages-overview]')) { openPagesOverview53(); return; }
  if (e.target.closest('[data-p53-add]') && !e.target.closest('#pagesOverview53')) { addPageSameBg53(); return; }
  if (e.target.closest('[data-p53-prev]')) { flipPage(-1); updatePageBar53(); return; }
  if (e.target.closest('[data-p53-next]')) { flipPage(1); updatePageBar53(); }
});
window.__inam53 = { addPageSameBg53, openPagesOverview53, handleSwipe53, updatePageBar53, pageBackgroundObjs53, state,
  get TEMPLATES() { return TEMPLATES; } };
window.__inam63 = { smartPrompt, cleanSmartPrompt63, promptNegatives63, buildPrompt, explicitText65, wantsText65, exactTextClause65 };
window.__inam54 = { renderGenBody, renderInamPage, chatSectionHtml, wireGen, wireInamPage, genSize, buildPrompt, generateGallery,
  get genState() { return PRO.genState; }, get gen() { return PRO.gen; }, state };
