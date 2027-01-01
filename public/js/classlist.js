/* Class lists in Excel. The caller hands over the ExcelJS library, so that this also runs in tests. */
const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const text = v => v === null || v === undefined ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : typeof v === 'object' ? clean(v.richText ? v.richText.map(r => r.text).join('') : v.text ?? v.result ?? '') : clean(v);
const HEAD = { surname: /^(sur\s?name|last\s?name|family\s?name)s?$/i, first: /^(first|given|fore)?\s?names?(\(s\))?$|^first\s?name\(?s?\)?$/i, full: /^(full\s?names?|names? of learners?|learners?|learner'?s? names?|names? and surnames?|surnames? and (first )?names?)$/i, sex: /^(sex|gender|m\s?\/\s?f)$/i, number: /^(admission|adm|learner)\s?(no|nr|number|id)?\.?$/i };
const sexOf = s => /^(m|male|boy)$/i.test(s) ? 'M' : /^(f|female|girl)$/i.test(s) ? 'F' : '';
export const learnerId = () => 'l' + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => (b % 36).toString(36)).join('') + Date.now().toString(36).slice(-3);

/** The empty class list for the teacher. */
export async function template(X, { school = '', className = '', teacher = '', learners = [] } = {}) {
  const wb = new X.Workbook(), ws = wb.addWorksheet('Class list', { views: [{ state: 'frozen', ySplit: 5 }], pageSetup: { paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
  ws.columns = [{ width: 6 }, { width: 26 }, { width: 30 }, { width: 10 }, { width: 18 }];
  ws.mergeCells('A1:E1'); ws.getCell('A1').value = school || 'Class list'; ws.getCell('A1').font = { bold: true, size: 15, color: { argb: 'FF161B22' } };
  ws.mergeCells('A2:E2'); ws.getCell('A2').value = [className && `Class: ${className}`, teacher && `Teacher: ${teacher}`].filter(Boolean).join('     ') || 'Class:'; 
  ws.mergeCells('A3:E3'); ws.getCell('A3').value = 'Type one learner per row under the blue headings. Surname and first names are needed; the rest can stay empty.'; ws.getCell('A3').font = { italic: true, color: { argb: 'FF64748B' } };
  const h = ws.getRow(5); h.values = ['No.', 'Surname', 'First names', 'Sex', 'Admission no.']; h.height = 22; h.eachCell(c => { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + (globalThis.TH?.brand?.color || '2855E8') } }; c.alignment = { vertical: 'middle' }; });
  const line = { style: 'thin', color: { argb: 'FFD5DBE5' } }, n = Math.max(60, learners.length);
  for (let i = 0; i < n; i++) { const r = ws.getRow(6 + i), l = learners[i]; r.values = [i + 1, l?.surname || null, l?.first || null, l?.sex || null, l?.number || null]; for (let c = 1; c < 6; c++) r.getCell(c).border = { top: line, bottom: line, left: line, right: line }; r.getCell(5).numFmt = '@'; r.getCell(4).dataValidation = { type: 'list', allowBlank: true, formulae: ['"F,M"'], showErrorMessage: true, errorTitle: 'Sex', error: 'Choose F or M.' }; }
  return wb.xlsx.writeBuffer();
}
/** Reads a class list. Gives the learners and, in words, everything that needs a look. Nothing is saved here. */
export async function readList(X, bytes) {
  const b = new Uint8Array(bytes); if (b[0] === 0xD0 && b[1] === 0xCF) throw Error('This is an old Excel file (.xls) or has a password. Open it in Excel, choose Save As, Excel Workbook (.xlsx), and upload that file.');
  if (b[0] !== 0x50 || b[1] !== 0x4B) throw Error('This is not an Excel file. Use the class list template, or save your list as an Excel Workbook (.xlsx).');
  const wb = new X.Workbook(); try { await wb.xlsx.load(bytes); } catch { throw Error('This Excel file could not be opened. Save it again as an Excel Workbook (.xlsx) and try once more.'); }
  let ws, at = 0, col; for (const w of wb.worksheets) { for (let r = 1; r <= Math.min(30, w.rowCount) && !at; r++) { const m = {}; w.getRow(r).eachCell((c, i) => { const t = text(c.value); for (const k in HEAD) if (!(k in m) && HEAD[k].test(t)) { m[k] = i; break; } }); if (m.full || m.surname || (m.first && Object.keys(m).length > 1)) { ws = w; at = r; col = m; } } if (at) break; }
  if (!at) throw Error('No heading row was found. The list needs a row with the headings Surname and First names, as in the template.');
  if (col.full === undefined && (col.surname === undefined || col.first === undefined)) throw Error(`The column "${col.surname === undefined ? 'Surname' : 'First names'}" was not found. Use the headings of the template.`);
  const learners = [], problems = [], seen = new Map(), numbers = new Map();
  for (let r = at + 1; r <= ws.rowCount; r++) {
    const g = k => col[k] ? text(ws.getRow(r).getCell(col[k]).value) : ''; let surname = g('surname'), first = g('first'); const full = g('full'), sx = g('sex'), number = g('number');
    if (!surname && !first && full) { if (full.includes(',')) [surname, first] = full.split(',').map(clean); else { const p = full.split(' '); surname = p[0]; first = p.slice(1).join(' '); } }
    if (!surname && !first) { if (sx || number) problems.push({ row: r, text: `Row ${r} has no name and was left out.` }); continue; }
    if (/^\d+([.,]\d+)?$/.test(surname || first)) { problems.push({ row: r, text: `Row ${r}: "${surname || first}" is a number, not a name. The row was left out.` }); continue; }
    if (!surname || !first) problems.push({ row: r, text: `Row ${r}: ${surname || first} has no ${surname ? 'first name' : 'surname'}.` });
    const sex = sexOf(sx); if (sx && !sex) problems.push({ row: r, text: `Row ${r}: "${sx}" under Sex was not understood and stays empty. Use F or M.` });
    const key = `${surname}|${first}`.toLowerCase(); if (seen.has(key)) problems.push({ row: r, text: `Row ${r}: ${surname} ${first} is also in row ${seen.get(key)}. Both are kept; remove one if it is the same learner.`, same: true }); else seen.set(key, r);
    if (number) { if (numbers.has(number)) problems.push({ row: r, text: `Row ${r}: admission number ${number} is also in row ${numbers.get(number)}.` }); else numbers.set(number, r); }
    learners.push({ id: learnerId(), surname: surname.slice(0, 60), first: first.slice(0, 80), sex, number: number.slice(0, 30) });
  }
  if (!learners.length) throw Error('The headings were found, but there are no learners under them.'); if (learners.length > 120) throw Error(`This list has ${learners.length} learners. A class can have at most 120.`);
  return { learners: sortLearners(learners), problems, split: col.full !== undefined && col.surname === undefined };
}
export const sortLearners = l => [...l].sort((a, b) => a.surname.localeCompare(b.surname, 'en', { sensitivity: 'base' }) || a.first.localeCompare(b.first, 'en', { sensitivity: 'base' }));
/** Keeps the ids, and with them the marks, of learners who are already in the class. */
export function mergeLearners(old, fresh) {
  const k = l => `${l.surname}|${l.first}`.toLowerCase(), left = [...old]; let kept = 0; const take = f => { const i = left.findIndex(f); return i < 0 ? null : left.splice(i, 1)[0]; };
  const list = fresh.map(f => { const o = (f.number && take(l => l.number === f.number)) || take(l => k(l) === k(f)); if (!o) return f; kept++; return { ...f, id: o.id, sex: f.sex || o.sex, number: f.number || o.number }; }); return { list: sortLearners(list), added: list.length - kept, kept, gone: left };
}
