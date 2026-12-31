/* Reads the table of an earlier scheme of work from a Word file, so that it can be used again with the weeks of a new year. */
async function unzip(bytes, name) {
  const b = new Uint8Array(bytes), v = new DataView(b.buffer, b.byteOffset, b.byteLength); let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error('This is not a Word file (.docx). Save it in Word as a Word Document (.docx) and try again.');
  for (let i = 0, p = v.getUint32(e + 16, true); i < v.getUint16(e + 10, true); i++) { const n = v.getUint16(p + 28, true), f = new TextDecoder().decode(b.subarray(p + 46, p + 46 + n)); if (f === name) { const o = v.getUint32(p + 42, true), s = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true), d = b.subarray(s, s + v.getUint32(p + 20, true)); return new TextDecoder().decode(v.getUint16(p + 10, true) === 0 ? d : await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); } p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); } throw Error('This Word file has no text.');
}
const plain = x => x.replace(/<w:tab\/>/g, ' ').replace(/<w:br[^>]*>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const cellText = x => (x.match(/<w:p[ >][\s\S]*?<\/w:p>/g) || []).map(p => plain(p).trim()).filter(Boolean).join('\n');
const HEAD = [['week', /^week|^date\b(?!.*complet)/i], ['skill', /skill|theme|topic/i], ['text', /competenc|objective/i], ['activities', /activit/i], ['ca', /^ca\b|assessment/i]];
export async function readScheme(bytes) {
  const xml = (await unzip(bytes, 'word/document.xml')).replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g, ''), out = []; let col = null, week = 0, skill = '';
  for (const r of xml.match(/<w:tr[ >][\s\S]*?<\/w:tr>/g) || []) {
    const cells = []; for (const c of r.match(/<w:tc[ >][\s\S]*?<\/w:tc>/g) || []) { cells.push({ t: cellText(c), more: /<w:vMerge\s*\/>|<w:vMerge w:val="continue"/.test(c) }); const s = +/<w:gridSpan w:val="(\d+)"/.exec(c)?.[1] || 1; for (let i = 1; i < s; i++) cells.push({ t: '', more: false }); }
    const h = {}; cells.forEach((c, i) => { const f = HEAD.find(([k, x]) => h[k] === undefined && x.test(c.t) && c.t.length < 60); if (f) h[f[0]] = i; }); if (h.week !== undefined && h.text !== undefined) { col = h; continue; } if (!col) continue;
    const g = k => col[k] === undefined ? '' : cells[col[k]]?.t || '', w = /(?:week)?\s*(\d{1,2})\b/i.exec(g('week')); if (w && !cells[col.week]?.more) { week = +w[1]; } if (!week) continue; if (g('skill')) skill = g('skill'); if (g('text') || g('activities')) out.push({ week, skill, text: g('text'), activities: g('activities'), ca: g('ca') });
  }
  if (!out.length) throw Error('No scheme of work was found. The table needs a heading row with Week and Competencies.'); return out;
}
/** Puts the rows in the weeks with the same number. Rows whose week does not exist any more are given back. */
export function place(rows, weeks) { const W = new Map(weeks.map(w => [w.n, w])), out = [], lost = []; for (const r of rows) { const w = W.get(r.week); if (w) out.push({ week: w.n, term: w.term, from: w.from, to: w.to, skill: r.skill, text: r.text, activities: r.activities || '', ca: r.ca || '', done: '' }); else lost.push(r); } return { rows: out.sort((a, b) => a.week - b.week), lost }; }
