/* The letterhead at the top of every document, and the contact line at the foot of every page.
   A school edition brings its official letterhead (BRAND.letter); otherwise it is made from the details under Settings. */
import { U } from './store.js'; import { BRAND } from './ui.js'; import { esc } from './util.js';
const pics = {}; let loading = null;
const read = src => fetch(src).then(r => { if (!r.ok) throw Error(src); return r.blob(); }).then(b => new Promise((y, n) => { const r = new FileReader(); r.onload = () => y(r.result); r.onerror = n; r.readAsDataURL(b); }));
/** The emblems of the edition, ready to be put into a document. */
export const loadLetter = () => loading ||= Promise.all(['left', 'right'].filter(k => BRAND.letter?.[k]).map(k => read(BRAND.letter[k]).then(d => { pics[k] = d; }))).catch(e => { loading = null; console.warn('Letterhead', e); });
const lines = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
/** { left, right, above, name, motto, contacts, note, ink, accent }, or null when nothing is known about the school. */
export function letterOf() {
  const B = BRAND.letter, p = U.profile || {}; if (B) return { note: '', motto: '', above: [], contacts: [], ...B, left: pics.left || '', right: pics.right || '' };
  if (!U.logo && !U.logo2 && !p.contact && !p.above && !p.motto) return null; const place = [p.town, p.region && `${p.region} Region`].filter(Boolean).join(', ');
  return { left: U.logo2 || U.logo || '', right: U.logo2 ? U.logo || '' : '', above: lines(p.above), name: p.school || '', motto: p.motto || '', contacts: [place, ...String(p.contact || '').split(/\s*[|;]\s*/)].filter(Boolean), note: '', ink: '161B22', accent: BRAND.color };
}
/* ---------- page ---------- */
export const LETTER_FONTS = base => [['Regular', 500, 'normal'], ['Bold', 800, 'normal'], ['Italic', 500, 'italic']].map(([f, w, s]) => `@font-face{font-family:"TH Letter";font-weight:${w};font-style:${s};src:url(${base}fonts/Montserrat-${f}.ttf)}`).join('');
export const LETTER_CSS = `.lh{font-family:"TH Letter",Montserrat,Arial,sans-serif;font-weight:500;line-height:1.28;-webkit-print-color-adjust:exact;print-color-adjust:exact}.lh .lt{display:flex;align-items:center;gap:10pt}.lh .lt>img,.lh .lt>i{width:58pt;height:58pt;object-fit:contain;flex:none}.lh .lt>div{flex:1;text-align:center;font-size:8pt;color:#333}.lh .l0{font-weight:800;font-size:7pt;letter-spacing:1.6pt;text-transform:uppercase}.lh .l1{font-weight:800;font-size:8.8pt}.lh .ln{font-weight:800;font-size:14.5pt;letter-spacing:.5pt;line-height:1.3;margin-top:2pt}.lh .lm{font-style:italic;font-size:8.2pt}.lh .lr{margin:5pt 0 7pt;height:5pt;border-top:2.6pt solid;border-bottom:1.1pt solid}.lf{font-family:"TH Letter",Montserrat,Arial,sans-serif;font-weight:500;text-align:center;font-size:7pt;line-height:1.5;color:#1A1A1A;border-top:1.1pt solid;margin-top:9pt;padding-top:4pt}.lf span{margin:0 7pt;white-space:nowrap}.lf em{display:block;font-style:normal;color:#444;font-size:6.5pt}`;
const first = L => L.above.length > 2 ? 'l0' : '';
export const letterHtml = L => `<div class="lh"><div class="lt">${L.left ? `<img src="${L.left}" alt="">` : '<i></i>'}<div>${L.above.map((t, i) => `<div class="${i === 0 ? first(L) : ''}${i === (L.above.length > 2 ? 1 : 0) ? ' l1' : ''}"${i === 1 || L.above.length < 3 && !i ? ` style="color:#${L.ink}"` : ''}>${esc(t)}</div>`).join('')}<div class="ln" style="color:#${L.ink}">${esc(L.name)}</div>${L.motto ? `<div class="lm" style="color:#${L.mottoColor || '444444'}">“${esc(L.motto)}”</div>` : ''}</div>${L.right ? `<img src="${L.right}" alt="">` : '<i></i>'}</div><div class="lr" style="border-top-color:#${L.ink};border-bottom-color:#${L.accent}"></div></div>`;
export const letterFoot = L => L.contacts.length || L.note ? `<div class="lf" style="border-top-color:#${L.accent}">${L.contacts.map(t => `<span>${esc(t)}</span>`).join(' ')}${L.note ? `<em>${esc(L.note)}</em>` : ''}</div>` : '';
/** Newer Chrome and Edge print the contact line in the margin of every page; elsewhere it stands once under the document. */
export const marginBoxes = () => +(/Chrom(?:e|ium)\/(\d+)/.exec(navigator.userAgent)?.[1] || 0) >= 131;
const str = t => `"${String(t).replace(/["\\]/g, '\\$&')}"`;
export const letterPage = (L, M) => marginBoxes() && letterFoot(L) ? `margin-bottom:${M + 24}pt;@bottom-center{content:${str(L.contacts.join('     '))}${L.note ? ` "\\A" ${str(L.note)}` : ''};white-space:pre;font:500 7pt/1.5 "TH Letter",Montserrat,Arial,sans-serif;color:#1A1A1A;width:100%;text-align:center;vertical-align:top;margin-top:6pt;padding-top:4pt;border-top:1.1pt solid #${L.accent}}` : '';
/** Heights in points, to see what still fits on the page. */
export const letterHeight = L => Math.max(58, L.above.length * 10.6 + 21 + (L.motto ? 10.5 : 0)) + 17.5, FOOT_HEIGHT = 30;
/* ---------- Excel: three rows on top, the contact line also at the foot of each page ---------- */
export const LETTER_ROWS = 3;
export function letterExcel(wb, ws, L, widths, from = 1) {
  const last = widths.length, H = [13, 24, 13], row = (r, t, f) => { ws.getRow(r).height = H[r - 1]; if (last > from) ws.mergeCells(r, from, r, last); const x = ws.getCell(r, from); x.value = t; x.font = f; x.alignment = { horizontal: 'center', vertical: 'middle' }; };
  row(1, L.above.join('   ·   ') || L.motto, { name: 'Montserrat', size: 8, color: { argb: 'FF333333' } }); row(2, L.name, { name: 'Montserrat', size: 15, bold: true, color: { argb: 'FF' + L.ink } }); row(3, L.contacts.join('   ·   '), { name: 'Montserrat', size: 8, color: { argb: 'FF333333' } });
  for (let k = 1; k <= last; k++) ws.getCell(3, k).border = { bottom: { style: 'medium', color: { argb: 'FF' + L.accent } } };
  const px = widths.map(w => Math.round(w * 7 + 5)), pic = (d, x) => { let c = 0, at = Math.max(0, x); while (c < px.length - 1 && at >= px[c]) at -= px[c++]; ws.addImage(wb.addImage({ base64: d, extension: /^data:image\/jpe?g/.test(d) ? 'jpeg' : 'png' }), { tl: { col: c + at / px[c], row: .08 }, ext: { width: 0, height: 0, ...size(d) }, editAs: 'absolute' }); }, size = d => { const s = dims[d] || { w: 1, h: 1 }, h = 62; return { width: Math.round(h * s.w / s.h), height: h }; };
  if (L.left) pic(L.left, 4); if (L.right) pic(L.right, px.reduce((a, b) => a + b, 0) - 66); ws.headerFooter = { oddFooter: `&C&8${[L.contacts.join('   '), L.note].filter(Boolean).join('\n').replace(/&/g, '&&')}` };
}
const dims = {}; /** Excel needs the size of each emblem. */
export const measure = L => Promise.all([L.left, L.right].filter(d => d && !dims[d]).map(d => new Promise(y => { const i = new Image(); i.onload = () => { dims[d] = { w: i.naturalWidth, h: i.naturalHeight }; y(); }; i.onerror = y; i.src = d; })));
