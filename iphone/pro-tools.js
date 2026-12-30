/* =====================================================================
   Inam Designer — Pro Tools (pure logic, no DOM)
   Resize scaling · print PDF builder · QR encoder (offline) ·
   brand-kit normalization · snap guides. Works in browser + Node.
   ===================================================================== */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.InamPro = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- resize: transform objects between canvas sizes ----------
     mode 'canvas': objects unchanged (only the board changes size)
     mode 'scale' : proportional stretch to the new size (sx, sy)
     mode 'fit'   : uniform scale (min) + centered (smart fit)        */
  function transformObjects(objects, oldW, oldH, newW, newH, mode) {
    const clones = JSON.parse(JSON.stringify(objects || []));
    if (mode === 'canvas' || !oldW || !oldH) return clones;
    let sx, sy, ox = 0, oy = 0;
    if (mode === 'fit') {
      const s = Math.min(newW / oldW, newH / oldH);
      sx = sy = s;
      ox = (newW - oldW * s) / 2;
      oy = (newH - oldH * s) / 2;
    } else { // 'scale'
      sx = newW / oldW; sy = newH / oldH;
    }
    const sm = Math.min(sx, sy);
    for (const o of clones) {
      o.x = o.x * sx + ox;
      o.y = o.y * sy + oy;
      o.width = Math.max(1, o.width * sx);
      o.height = Math.max(1, (o.height || 0) * sy);
      if (o.type === 'text') {
        o.fontSize = Math.max(4, o.fontSize * sm);
        if (o.letterSpacing) o.letterSpacing *= sm;
        if (o.outline && o.outline.width) o.outline.width *= sm;
      }
      if (o.stroke && o.stroke.width) o.stroke.width *= sm;
      if (o.radius) o.radius *= sm;
      if (o.shadow) { o.shadow.x *= sx; o.shadow.y *= sy; o.shadow.blur *= sm; }
      if (o.type === 'draw' && Array.isArray(o.points)) {
        o.points = o.points.map(p => [p[0] * sx + ox, p[1] * sy + oy]);
        if (o.brushSize) o.brushSize *= sm;
      }
    }
    return clones;
  }

  /* ---------- snap guides ---------- */
  function snapAdjustment(box, targetsX, targetsY, threshold) {
    let dx = 0, dy = 0, guideX = null, guideY = null, bestX = threshold, bestY = threshold;
    const candX = [box.x, box.x + box.w / 2, box.x + box.w];
    const candY = [box.y, box.y + box.h / 2, box.y + box.h];
    for (const t of targetsX) for (const c of candX) {
      const d = t - c;
      if (Math.abs(d) < bestX) { bestX = Math.abs(d); dx = d; guideX = t; }
    }
    for (const t of targetsY) for (const c of candY) {
      const d = t - c;
      if (Math.abs(d) < bestY) { bestY = Math.abs(d); dy = d; guideY = t; }
    }
    return { dx, dy, guideX, guideY };
  }

  /* ---------- brand kit ---------- */
  function normalizeBrandKit(raw) {
    const out = { colors: [], font: '', logo: null };
    if (!raw || typeof raw !== 'object') return out;
    if (Array.isArray(raw.colors)) {
      for (const c of raw.colors) {
        if (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)) {
          const v = c.toLowerCase();
          if (!out.colors.includes(v)) out.colors.push(v);
        }
        if (out.colors.length >= 8) break;
      }
    }
    if (typeof raw.font === 'string') out.font = raw.font.slice(0, 60);
    if (typeof raw.logo === 'string' && raw.logo.startsWith('data:image/')) out.logo = raw.logo;
    return out;
  }

  /* ---------- print PDF (JPEG image pages, trim/bleed/crop marks) ---------- */
  function pdfPageGeometry(wPx, hPx, dpi, bleedMm, cropMarks) {
    const trimW = wPx / dpi * 72, trimH = hPx / dpi * 72;
    const bleed = (bleedMm || 0) / 25.4 * 72;
    const crop = cropMarks ? 16 : 0; // pt of extra page area for the marks
    const pageW = trimW + 2 * (bleed + crop);
    const pageH = trimH + 2 * (bleed + crop);
    const trimX = bleed + crop, trimY = bleed + crop;
    return {
      pageW, pageH, trimW, trimH, trimX, trimY, bleed, crop,
      imgX: trimX - bleed, imgY: trimY - bleed,
      imgW: trimW + 2 * bleed, imgH: trimH + 2 * bleed,
    };
  }
  function buildPdf(pages, opts) {
    opts = opts || {};
    const dpi = opts.dpi || 300, bleedMm = opts.bleedMm || 0, cropMarks = !!opts.cropMarks;
    const enc = s => { const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 0xff; return a; };
    const chunks = []; let len = 0;
    const push = b => { chunks.push(b); len += b.length; };
    const offsets = [];
    const num = v => (Math.round(v * 100) / 100).toString();
    push(enc('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'));
    const nPages = pages.length;
    const pageObj = i => 3 + i * 3, contentObj = i => 4 + i * 3, imageObj = i => 5 + i * 3;
    const totalObjs = 2 + nPages * 3;
    const writeObj = (id, bodyChunks) => {
      offsets[id] = len;
      push(enc(id + ' 0 obj\n'));
      bodyChunks.forEach(push);
      push(enc('\nendobj\n'));
    };
    writeObj(1, [enc('<< /Type /Catalog /Pages 2 0 R >>')]);
    writeObj(2, [enc('<< /Type /Pages /Kids [' + pages.map((_, i) => pageObj(i) + ' 0 R').join(' ') + '] /Count ' + nPages + ' >>')]);
    pages.forEach((p, i) => {
      const g = pdfPageGeometry(p.wPx, p.hPx, dpi, bleedMm, cropMarks);
      writeObj(pageObj(i), [enc(
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + num(g.pageW) + ' ' + num(g.pageH) + ']' +
        ' /TrimBox [' + num(g.trimX) + ' ' + num(g.trimY) + ' ' + num(g.trimX + g.trimW) + ' ' + num(g.trimY + g.trimH) + ']' +
        ' /Resources << /XObject << /Im0 ' + imageObj(i) + ' 0 R >> >> /Contents ' + contentObj(i) + ' 0 R >>')]);
      let content = 'q ' + num(g.imgW) + ' 0 0 ' + num(g.imgH) + ' ' + num(g.imgX) + ' ' + num(g.imgY) + ' cm /Im0 Do Q\n';
      if (cropMarks) {
        const m = 10, gap = 4; // mark length / gap from trim (pt)
        const xs = [g.trimX, g.trimX + g.trimW], ys = [g.trimY, g.trimY + g.trimH];
        content += '0.5 w 0 G\n';
        for (const x of xs) {
          content += num(x) + ' ' + num(g.trimY - gap - m) + ' m ' + num(x) + ' ' + num(g.trimY - gap) + ' l S\n';
          content += num(x) + ' ' + num(g.trimY + g.trimH + gap) + ' m ' + num(x) + ' ' + num(g.trimY + g.trimH + gap + m) + ' l S\n';
        }
        for (const y of ys) {
          content += num(g.trimX - gap - m) + ' ' + num(y) + ' m ' + num(g.trimX - gap) + ' ' + num(y) + ' l S\n';
          content += num(g.trimX + g.trimW + gap) + ' ' + num(y) + ' m ' + num(g.trimX + g.trimW + gap + m) + ' ' + num(y) + ' l S\n';
        }
      }
      writeObj(contentObj(i), [enc('<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream')]);
      const jpeg = p.jpeg instanceof Uint8Array ? p.jpeg : new Uint8Array(p.jpeg);
      writeObj(imageObj(i), [
        enc('<< /Type /XObject /Subtype /Image /Width ' + p.imgW + ' /Height ' + p.imgH +
          ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpeg.length + ' >>\nstream\n'),
        jpeg, enc('\nendstream')]);
    });
    const xrefPos = len;
    let xref = 'xref\n0 ' + (totalObjs + 1) + '\n0000000000 65535 f \n';
    for (let id = 1; id <= totalObjs; id++) xref += String(offsets[id]).padStart(10, '0') + ' 00000 n \n';
    xref += 'trailer\n<< /Size ' + (totalObjs + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n';
    push(enc(xref));
    const out = new Uint8Array(len);
    let pos = 0;
    for (const c of chunks) { out.set(c, pos); pos += c.length; }
    return out;
  }

  /* ---------- QR encoder (byte mode, EC level M, versions 1–10) ---------- */
  const QR_M = [ // [ecPerBlock, [data cw per block...], remainderBits, alignmentCenters]
    null,
    [10, [16], 0, []],
    [16, [28], 7, [6, 18]],
    [26, [44], 7, [6, 22]],
    [18, [32, 32], 7, [6, 26]],
    [24, [43, 43], 7, [6, 30]],
    [16, [27, 27, 27, 27], 7, [6, 34]],
    [18, [31, 31, 31, 31], 0, [6, 22, 38]],
    [22, [38, 38, 39, 39], 0, [6, 24, 42]],
    [22, [36, 36, 36, 37, 37], 0, [6, 26, 46]],
    [26, [43, 43, 43, 43, 44], 0, [6, 28, 50]],
  ];
  const GF_EXP = new Uint8Array(512), GF_LOG = new Uint8Array(256);
  (function () {
    let x = 1;
    for (let i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();
  const gfMul = (a, b) => (a && b) ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0;
  function rsDivisor(deg) {
    const res = new Array(deg).fill(0); res[deg - 1] = 1;
    let root = 1;
    for (let i = 0; i < deg; i++) {
      for (let j = 0; j < res.length; j++) {
        res[j] = gfMul(res[j], root);
        if (j + 1 < res.length) res[j] ^= res[j + 1];
      }
      root = gfMul(root, 0x02);
    }
    return res;
  }
  function rsRemainder(data, divisor) {
    const res = new Array(divisor.length).fill(0);
    for (const b of data) {
      const factor = b ^ res.shift(); res.push(0);
      divisor.forEach((coef, i) => { res[i] ^= gfMul(coef, factor); });
    }
    return res;
  }
  function utf8Bytes(str) {
    const out = [];
    for (const ch of String(str)) {
      const cp = ch.codePointAt(0);
      if (cp < 0x80) out.push(cp);
      else if (cp < 0x800) out.push(0xc0 | cp >> 6, 0x80 | cp & 0x3f);
      else if (cp < 0x10000) out.push(0xe0 | cp >> 12, 0x80 | cp >> 6 & 0x3f, 0x80 | cp & 0x3f);
      else out.push(0xf0 | cp >> 18, 0x80 | cp >> 12 & 0x3f, 0x80 | cp >> 6 & 0x3f, 0x80 | cp & 0x3f);
    }
    return out;
  }
  function qrMatrix(text) {
    const bytes = utf8Bytes(text);
    let version = 0, spec = null;
    for (let v = 1; v <= 10; v++) {
      const dataCw = QR_M[v][1].reduce((a, b) => a + b, 0);
      const countBits = v <= 9 ? 8 : 16;
      if (4 + countBits + bytes.length * 8 <= dataCw * 8) { version = v; spec = QR_M[v]; break; }
    }
    if (!version) throw new Error('النص طويل جداً لرمز QR (الحد الأقصى نحو ٢١٣ حرفاً)');
    const [ecPerBlock, blockSizes, remainderBits, align] = spec;
    const dataCwTotal = blockSizes.reduce((a, b) => a + b, 0);
    // bit stream
    const bits = [];
    const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(0b0100, 4);
    put(bytes.length, version <= 9 ? 8 : 16);
    bytes.forEach(b => put(b, 8));
    put(0, Math.min(4, dataCwTotal * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    for (let pad = 0xec; bits.length < dataCwTotal * 8; pad ^= 0xec ^ 0x11) put(pad, 8);
    const dataCw = [];
    for (let i = 0; i < bits.length; i += 8) dataCw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    // split into blocks, EC, interleave
    const blocks = []; let off = 0;
    const divisor = rsDivisor(ecPerBlock);
    for (const size of blockSizes) {
      const d = dataCw.slice(off, off + size); off += size;
      blocks.push({ d, e: rsRemainder(d, divisor) });
    }
    const finalBits = [];
    const maxD = Math.max(...blockSizes);
    for (let i = 0; i < maxD; i++) for (const b of blocks) if (i < b.d.length) b.d[i].toString(2).padStart(8, '0').split('').forEach(bit => finalBits.push(+bit));
    for (let i = 0; i < ecPerBlock; i++) for (const b of blocks) b.e[i].toString(2).padStart(8, '0').split('').forEach(bit => finalBits.push(+bit));
    for (let i = 0; i < remainderBits; i++) finalBits.push(0);

    const size = version * 4 + 17;
    const mod = Array.from({ length: size }, () => new Array(size).fill(null));
    const set = (x, y, v) => { if (x >= 0 && x < size && y >= 0 && y < size) mod[y][x] = v; };
    // finder patterns + separators
    const finder = (fx, fy) => {
      for (let dy = -1; dy <= 7; dy++) for (let dx = -1; dx <= 7; dx++) {
        const x = fx + dx, y = fy + dy;
        if (x < 0 || x >= size || y < 0 || y >= size) continue;
        const inRing = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6 &&
          (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
        mod[y][x] = inRing;
      }
    };
    finder(0, 0); finder(size - 7, 0); finder(0, size - 7);
    // alignment patterns
    for (const cy of align) for (const cx of align) {
      if (mod[cy][cx] !== null) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++)
        mod[cy + dy][cx + dx] = Math.max(Math.abs(dx), Math.abs(dy)) !== 1;
    }
    // timing
    for (let i = 8; i < size - 8; i++) {
      if (mod[6][i] === null) mod[6][i] = i % 2 === 0;
      if (mod[i][6] === null) mod[i][6] = i % 2 === 0;
    }
    // reserve format info areas + dark module
    for (let i = 0; i < 9; i++) { if (mod[8][i] === null) mod[8][i] = false; if (mod[i][8] === null) mod[i][8] = false; }
    for (let i = 0; i < 8; i++) { mod[8][size - 1 - i] = false; mod[size - 1 - i][8] = false; }
    mod[size - 8][8] = true; // dark module
    // reserve version info
    if (version >= 7) {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
        mod[i][size - 11 + j] = false; mod[size - 11 + j][i] = false;
      }
    }
    // data placement (zigzag), collecting data-cell coordinates
    const dataCells = [];
    let upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        const y = upward ? size - 1 - vert : vert;
        for (const x of [right, right - 1]) {
          if (mod[y][x] === null) dataCells.push([x, y]);
        }
      }
      upward = !upward;
    }
    const masks = [
      (x, y) => (x + y) % 2 === 0,
      (x, y) => y % 2 === 0,
      (x, y) => x % 3 === 0,
      (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
      (x, y) => ((x * y) % 2 + (x * y) % 3) === 0,
      (x, y) => (((x * y) % 2 + (x * y) % 3) % 2) === 0,
      (x, y) => (((x + y) % 2 + (x * y) % 3) % 2) === 0,
    ];
    const formatBits = mask => {
      const data = (0b00 << 3) | mask; // EC level M = 00
      let rem = data;
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      return ((data << 10) | rem) ^ 0x5412;
    };
    const drawFormat = (m, mask) => {
      const bitsF = formatBits(mask);
      const bit = i => ((bitsF >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) m[i][8] = bit(i);
      m[7][8] = bit(6); m[8][8] = bit(7); m[8][7] = bit(8);
      for (let i = 9; i < 15; i++) m[8][14 - i] = bit(i);
      for (let i = 0; i < 8; i++) m[8][size - 1 - i] = bit(i);
      for (let i = 8; i < 15; i++) m[size - 15 + i][8] = bit(i);
      m[size - 8][8] = true;
    };
    const penalty = m => {
      let score = 0;
      const lines = [];
      for (let y = 0; y < size; y++) lines.push(m[y]);
      for (let x = 0; x < size; x++) lines.push(m.map(r => r[x]));
      for (const line of lines) { // runs
        let run = 1;
        for (let i = 1; i <= size; i++) {
          if (i < size && line[i] === line[i - 1]) run++;
          else { if (run >= 5) score += 3 + (run - 5); run = 1; }
        }
        const s = line.map(v => v ? '1' : '0').join('');
        for (let i = 0; i + 11 <= size; i++) {
          const w = s.substr(i, 11);
          if (w === '10111010000' || w === '00001011101') score += 40;
        }
      }
      for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++)
        if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) score += 3;
      let dark = 0;
      m.forEach(r => r.forEach(v => { if (v) dark++; }));
      const pct = dark * 100 / (size * size);
      score += Math.floor(Math.abs(pct - 50) / 5) * 10;
      return score;
    };
    let best = null, bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const m = mod.map(r => r.slice());
      dataCells.forEach(([x, y], i) => {
        let v = i < finalBits.length ? finalBits[i] === 1 : false;
        if (masks[mask](x, y)) v = !v;
        m[y][x] = v;
      });
      drawFormat(m, mask);
      if (version >= 7) {
        let rem = version;
        for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
        const vb = (version << 12) | rem;
        for (let i = 0; i < 18; i++) {
          const v = ((vb >>> i) & 1) === 1;
          m[Math.floor(i / 3)][size - 11 + i % 3] = v;
          m[size - 11 + i % 3][Math.floor(i / 3)] = v;
        }
      }
      const s = penalty(m);
      if (s < bestScore) { bestScore = s; best = m; }
    }
    return { version, size, modules: best };
  }

  return { transformObjects, snapAdjustment, normalizeBrandKit, pdfPageGeometry, buildPdf, qrMatrix };
});
