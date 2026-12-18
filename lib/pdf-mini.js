// ─────────────────────────────────────────────────────────────────────────────
// Sehr kleiner PDF-Erzeuger (ohne Zusatzpaket) für einfache Dokumente wie
// Gutschriften: A4, Helvetica/Helvetica-Bold (WinAnsi, deutsche Umlaute und €),
// Text, Linien, gefüllte Rechtecke. Koordinaten in Punkt, Ursprung oben links.
// ─────────────────────────────────────────────────────────────────────────────

const W_REG = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 761, 556, 0, 222, 556, 333, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0, 0, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 0, 500, 667, 278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667, 667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500];
const W_BOLD = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 761, 556, 0, 278, 556, 500, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0, 0, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 0, 500, 667, 278, 333, 556, 556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611, 611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556];

export const A4 = { w: 595.28, h: 841.89 };

// Unicode → Windows-1252 (Zeichen 128–159 weichen von Latin-1 ab)
const CP1252 = { 0x20AC: 128, 0x201A: 130, 0x0192: 131, 0x201E: 132, 0x2026: 133, 0x2020: 134, 0x2021: 135, 0x02C6: 136, 0x2030: 137, 0x0160: 138, 0x2039: 139, 0x0152: 140, 0x017D: 142, 0x2018: 145, 0x2019: 146, 0x201C: 147, 0x201D: 148, 0x2022: 149, 0x2013: 150, 0x2014: 151, 0x02DC: 152, 0x2122: 153, 0x0161: 154, 0x203A: 155, 0x0153: 156, 0x017E: 158, 0x0178: 159 };
function toBytes(str) {
  const out = [];
  for (const ch of String(str ?? '')) {
    const c = ch.codePointAt(0);
    if (c === 0x202F || c === 0xA0) out.push(32);
    else if (c < 128 || (c >= 160 && c <= 255)) out.push(c);
    else if (CP1252[c]) out.push(CP1252[c]);
    else out.push(63); // „?“ für nicht darstellbare Zeichen
  }
  return out;
}

export function textWidth(str, size, bold = false) {
  const table = bold ? W_BOLD : W_REG;
  return toBytes(str).reduce((s, b) => s + (b >= 32 ? (table[b - 32] || 556) : 0), 0) * size / 1000;
}

/** Bricht Text in Zeilen mit höchstens maxWidth um. */
export function wrap(str, size, maxWidth, bold = false) {
  const lines = [];
  for (const para of String(str ?? '').split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (textWidth(next, size, bold) <= maxWidth || !line) line = next;
      else { lines.push(line); line = word; }
    }
    lines.push(line);
  }
  return lines;
}

const esc = bytes => bytes.map(b => (b === 40 || b === 41 || b === 92 ? `\\${String.fromCharCode(b)}` : b < 32 || b > 126 ? `\\${b.toString(8).padStart(3, '0')}` : String.fromCharCode(b))).join('');
const n = v => (Math.round(v * 100) / 100).toString();
const rgb = hex => { const h = hex.replace('#', ''); return [0, 2, 4].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' '); };

export class MiniPdf {
  constructor() { this.pages = []; this.addPage(); }
  addPage() { this.ops = []; this.pages.push(this.ops); return this; }
  text(x, y, str, { size = 10, bold = false, color = '#0F172A', align = 'left' } = {}) {
    const w = textWidth(str, size, bold);
    const tx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    this.ops.push(`BT /${bold ? 'F2' : 'F1'} ${n(size)} Tf ${rgb(color)} rg ${n(tx)} ${n(A4.h - y)} Td (${esc(toBytes(str))}) Tj ET`);
    return this;
  }
  line(x1, y1, x2, y2, { width = 0.6, color = '#CBD5E1' } = {}) {
    this.ops.push(`${n(width)} w ${rgb(color)} RG ${n(x1)} ${n(A4.h - y1)} m ${n(x2)} ${n(A4.h - y2)} l S`);
    return this;
  }
  /** JPEG-Bild (Uint8Array) an Position x/y mit Breite w und Höhe h */
  image(x, y, w, h, jpeg, pxW, pxH) {
    this.images = this.images ?? [];
    const name = `Im${this.images.length + 1}`;
    this.images.push({ name, jpeg, pxW, pxH, page: this.pages.length - 1 });
    this.ops.push(`q ${n(w)} 0 0 ${n(h)} ${n(x)} ${n(A4.h - y - h)} cm /${name} Do Q`);
    return this;
  }
  rect(x, y, w, h, { fill = '#F1F5F9' } = {}) {
    this.ops.push(`${rgb(fill)} rg ${n(x)} ${n(A4.h - y - h)} ${n(w)} ${n(h)} re f`);
    return this;
  }
  /** Fertiges PDF als Uint8Array */
  toBytes({ title = '' } = {}) {
    const objs = [];
    const add = s => { objs.push(s); return objs.length; };
    const catalog = add(null);
    const pagesId = add(null);
    const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    // Bilder als eigene Objekte (Bytes als Latin-1-Zeichen, werden unten 1:1 übernommen)
    const imgIds = (this.images ?? []).map(img => {
      let bin = '';
      for (let i = 0; i < img.jpeg.length; i++) bin += String.fromCharCode(img.jpeg[i]);
      return { ...img, id: add(`<< /Type /XObject /Subtype /Image /Width ${img.pxW} /Height ${img.pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.jpeg.length} >>\nstream\n${bin}\nendstream`) };
    });
    const kids = [];
    this.pages.forEach((ops, pi) => {
      const content = ops.join('\n');
      const cId = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
      const xo = imgIds.filter(i => i.page === pi).map(i => `/${i.name} ${i.id} 0 R`).join(' ');
      kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${A4.w} ${A4.h}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >>${xo ? ` /XObject << ${xo} >>` : ''} >> /Contents ${cId} 0 R >>`));
    });
    objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map(k => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;
    const info = add(`<< /Title (${esc(toBytes(title))}) /Producer (ApeAround) >>`);
    let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
    const offsets = [];
    objs.forEach((o, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map(o => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
    out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF`;
    // Alle Zeichen sind < 256 (Text ist bereits als Oktal-Escape kodiert)
    const bytes = new Uint8Array(out.length);
    for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
    return bytes;
  }
}
