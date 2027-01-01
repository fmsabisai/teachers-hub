/* Assessment record sheets: from the NIED forms in records-data.js to an assessment plan, and from a plan with marks to the columns of a printed sheet.
   No page and no network in here.
   plan.year   = { parts: [{ t, use, of }], ca, base }      what each term counts in the year; ca is what the CA mark is out of; base is the part of the terms when there are marks for the year only
   plan.record = the layout of the sheet: everything a teacher can change that does not change a calculation */
import { SHEETS, PAPERS, BY_MARKS } from './records-data.js';
const num = s => +String(s).trim();
/** One term of records-data.js as { items, subs }. */
function parse(text, term, kindOf = 'ca') {
  const items = [], subs = []; let group = '', open = [], n = 0;
  for (let tok of text.split(';')) {
    tok = tok.trim(); if (!tok) continue; const g = /^\[(.*?)\]\s*(.*)$/.exec(tok); if (g) { group = g[1]; tok = g[2]; if (!tok) continue; }
    if (tok[0] === '=') { subs.push({ id: `s${term}-${subs.length + 1}`, term, group, label: tok.slice(1) || 'Total', of: open }); open = []; continue; }
    let kind = kindOf; if (tok[0] === '!') { kind = 'test'; tok = tok.slice(1); } else if (tok[0] === '^') { kind = 'year'; tok = tok.slice(1); }
    const avg = /^(.*?)\s*\(([\d,]+)\)\/(\d+)$/.exec(tok), one = avg ? null : /^(.*?)\s+(\d+(?:,\d+)*)(?:>(\d+))?$/.exec(tok); if (!avg && !one) throw Error('records-data: ' + tok);
    const name = (avg || one)[1].trim(), outs = (avg || one)[2].split(',').map(num), slot = `t${term}-${n + 1}`, made = outs.map((out, i) => { const id = `t${term}-${++n}`; return { id, slot: avg ? slot : id, term, date: '', component: name, group, title: outs.length > 1 ? `${name} ${i + 1}` : name, out, weight: avg ? outs.reduce((a, b) => a + b, 0) / +avg[3] : one[3] ? +one[3] : out, kind }; });
    items.push(...made); if (kind === 'ca') open.push(...made.map(i => i.id)); if (avg) { subs.push({ id: `s${term}-${subs.length + 1}`, term, group, label: `Total ${name.toLowerCase()}`, of: made.map(i => i.id) }); open = open.filter(id => !made.some(i => i.id === id)); }
  } return { items, subs };
}
export const sheetsFor = id => SHEETS[id] || [];
export const hasPapers = id => !!(PAPERS[id] || BY_MARKS[id]);
/** The sheet of a syllabus for a grade. variant chooses between Year 1 and Year 2 where there are no grades. */
export const officialSheet = (id, grade, variant) => { const l = sheetsFor(id), g = l.filter(s => s.g.map(String).includes(String(grade))); return (variant && g.find(s => s.variant === variant)) || g[0] || null; };
const NAMES = { ca: 'CA mark', term: 'Total term mark', weighted: 'Weighted term mark', report: 'End-of-term report mark', total: 'Total', cam: 'CA mark', exam: 'End-of-year examination', sum: 'CA + examination', promo: 'Promotion mark', symbol: 'Symbol', learner: 'Name of learner' };
export const SIGN = ['Moderator', 'Rank', 'Signature', 'Date'];
/** Layout that a sheet starts with. */
export const layout = (x = {}) => ({ form: 'wide', title: '', heading: '', paper: 'A4', landscape: true, size: 8, rowHeight: 18, letters: true, notes: true, max: true, numbers: true, shade: true, letter: true, logo: false, blank: 0, fill: true, split: false, caCol: false, sum: false, wt: [1, 2], symbol: false, termSymbol: false, comment: false, noYear: false, terms: ['Term 1', 'Term 2', 'Term 3'], names: {}, labels: {}, hide: [], subs: [], extra: [], fields: [], sign: SIGN, signBy: 'term', foot: '', ...x });
function official(s, where) {
  const all = s.t.map((t, i) => parse(t, i + 1)), names = { ...(s.names || {}) }, T = s.terms || (s.names?.term ? s.t.map((_, i) => `${s.names.term} ${i + 1}`) : s.t.map((_, i) => `Term ${i + 1}`));
  const items = all.flatMap(x => x.items); if (names.test) items.forEach(i => { if (i.kind === 'test') i.title = names.test; });
  const parts = s.parts.map((of, i) => ({ t: s.of?.[i] || i + 1, use: s.use?.[i] || 'ca', of })).filter(p => p.of), exam = { out: s.exam[0] || 100, share: s.exam[1] }; if (s.papers) exam.papers = s.papers.map(([label, out, w], i) => ({ id: `exam${i + 1}`, label, out, weight: w }));
  return { source: 'syllabus', note: `From ${where}, ${s.ref}.${s.remark ? ' ' + s.remark : ''}`, ref: s.ref, want: s.want, exam, items, year: { parts, ca: s.ca, ...(s.base ? { base: s.base } : {}) },
    record: layout({ form: s.form, ref: s.ref, subs: all.flatMap(x => x.subs), terms: T, names, caCol: !!s.caCol, sum: !!s.sum, split: !!s.split, wt: s.wt || s.t.map((_, i) => i + 1).filter(t => t < 3 && t <= s.t.length && !(s.want[t - 1] === 100 && s.form !== 'mixed')), symbol: !!s.symbol, termSymbol: !!s.termSymbol, comment: !!s.comment, noYear: !!s.noYear, extra: (s.extra || []).map(([label, out], i) => ({ id: 'x' + (i + 1), label, out })), sign: s.sign || SIGN, signBy: s.sign ? 'list' : 'term', size: s.form === 'wide' ? 7 : 7.5 }) };
}
/** The assessment plan of a syllabus and grade, or null when its syllabus has nothing to build one from. */
export function officialPlan(id, grade, subject, variant) {
  const s = officialSheet(id, grade, variant), where = /^junior-primary/.test(id || '') ? 'the NIED Junior Primary record books' : `the NIED syllabus ${subject || ''}${grade !== '' && grade !== undefined ? ` Grade ${grade}` : variant ? ` ${variant}` : ''}`; if (s) return official(s, where);
  const P = PAPERS[id] || BY_MARKS[id]?.map(([t, out], _, l) => [t, out, Math.round(out / l.reduce((a, x) => a + x[1], 0) * 1000) / 10]); if (!P) return null;
  const items = [1, 2, 3].flatMap(t => P.map(([title, out, weight], i) => ({ id: `t${t}-${i + 1}`, slot: `t${t}-${i + 1}`, term: t, date: '', component: title.split(':')[0], group: '', title, out, weight, kind: 'ca' })));
  return { source: 'papers', note: `The ${subject || ''} syllabus prints no record sheet, because the national examination decides the final mark. This sheet uses the papers of that examination with their marks and weights${BY_MARKS[id] ? '; the syllabus prints no weights, so each paper counts by its marks' : ''}. Add your own topic tests and tasks.`, exam: { out: 100, share: 0 }, items, year: { parts: [1, 2, 3].map(t => ({ t, use: 'ca', of: 100 })), ca: 100 }, record: layout({ form: 'rows', wt: [], symbol: false, letters: false }) };
}
/* ---------- calculation ---------- */
const isNum = m => typeof m === 'number' && isFinite(m);
/** Share and weight that were reached in a list of items. Several items in one slot are averaged. */
export function reach(items, marks) {
  const slots = new Map(); let missing = 0, absent = 0;
  for (const i of items) { const m = marks?.[i.id], s = slots.get(i.slot || i.id) || slots.set(i.slot || i.id, { w: i.weight, p: [] }).get(i.slot || i.id); if (isNum(m)) s.p.push(m / i.out); else { missing++; if (m === 'A') absent++; } }
  let got = 0, of = 0, full = 0; for (const s of slots.values()) { full += s.w; if (s.p.length) { of += s.w; got += s.w * s.p.reduce((a, b) => a + b, 0) / s.p.length; } }
  return { got, of, full, missing, absent, exact: of ? got / of * 100 : null };
}
export const termItems = (plan, t, use = 'all') => plan.items.filter(i => i.term === t && i.kind !== 'year' && (use === 'all' || i.kind !== 'test'));
export const fullOf = items => reach(items, {}).full;
export const termsOf = plan => [...new Set(plan.items.map(i => i.term))].sort();
export const examParts = plan => !plan.exam?.share ? [] : plan.exam.papers?.length ? plan.exam.papers : [{ id: 'exam', label: '', out: plan.exam.out, weight: 100 }];
export const caOut = plan => plan.year?.ca || 100;
/** What the examination adds next to a CA mark of that size. */
export const examCount = plan => { const s = plan.exam?.share || 0; return s >= 100 ? 100 : Math.round(caOut(plan) * s / (100 - s) * 100) / 100; };
export const yearParts = plan => plan.year?.parts?.length ? plan.year.parts.filter(p => termItems(plan, p.t, p.use).length) : termsOf(plan).map(t => ({ t, use: 'ca', of: 100 }));
/** CA of the year in %, from the terms and the marks for the year only. */
export function yearCa(plan, marks) {
  let got = 0, of = 0; for (const p of yearParts(plan)) { const r = reach(termItems(plan, p.t, p.use), marks); if (r.exact !== null) { got += p.of * r.exact / 100; of += p.of; } } const terms = of ? got / of : null, only = plan.items.filter(i => i.kind === 'year'); if (!only.length) return terms === null ? null : terms * 100;
  const r = reach(only, marks), base = plan.year?.base ?? 100; let g = 0, w = 0; if (terms !== null) { g += terms * base; w += base; } if (r.of) { g += r.got; w += r.of; } return w ? g / w * 100 : null;
}
/** Examination in %. A learner who was absent from one paper is judged on the others. */
export function examPercent(plan, marks) { let got = 0, of = 0; for (const p of examParts(plan)) { const m = marks?.[p.id]; if (isNum(m)) { got += p.weight * m / p.out; of += p.weight; } } return of ? got / of * 100 : null; }

/* ---------- the columns of the sheet ---------- */
const letter = n => n < 26 ? String.fromCharCode(97 + n) : String.fromCharCode(96 + Math.floor(n / 26)) + String.fromCharCode(97 + n % 26);
const neat = x => String(Math.round(x * 1000) / 1000), gcd = (a, b) => b ? gcd(b, a % b) : a, ratio = (a, b) => { const r = a / b, k = Math.round(r * 1000) / 1000; if (Math.abs(k - r) < 1e-9) return `÷${neat(r)}`; const g = Number.isInteger(a) && Number.isInteger(b) ? gcd(a, b) : 1; return `÷${neat(a / g)}×${neat(b / g)}`; };
/** A mark to print: whole numbers, halves rounded up. */
export const show = x => x === null || x === undefined ? '' : x === 'A' ? 'A' : String(Math.floor(x + .5 + 1e-9));
const value = (r, out) => r.exact === null || r.missing > r.absent ? null : r.exact / 100 * out;
/** All columns in the order of the sheet. Each: { key, id, kind, term (0 = year), group, label, note, out, value(marks), refs }.
    The value of a total stays empty until every mark that it needs is there; an absent learner is judged on the other marks. */
export function columns(plan) {
  const R = { ...layout(), ...plan.record }, N = { ...NAMES, ...R.names }, C = [], T = termsOf(plan), mixed = R.form === 'mixed', put = c => { C.push({ note: '', group: '', ...c }); return C.at(-1); }, plain = (t, n, k) => R.form === 'wide' && n === NAMES[k] && R.terms[t - 1] ? n.replace('term', R.terms[t - 1].toLowerCase()) : '', sumOut = ids => fullOf(plan.items.filter(i => ids.includes(i.id))), last = {};
  for (const t of T) {
    const all = plan.items.filter(i => i.term === t && i.kind !== 'year'), ca = all.filter(i => i.kind !== 'test'), subs = R.subs.filter(s => s.term === t).map(s => ({ ...s, of: s.of.filter(id => all.some(i => i.id === id)) })).filter(s => s.of.length), seen = {}; let caDone = false, units = [];
    const caCol = () => { if (!R.caCol || caDone || !ca.length) return; caDone = true; const c = put({ key: 'ca', id: `ca${t}`, kind: 'ca', term: t, label: N.ca, out: fullOf(ca), refs: [...units], value: m => value(reach(ca, m), fullOf(ca)) }); c.adds = units; units = [c]; };
    for (const i of all) {
      if (i.kind === 'test') caCol(); const k = `${i.group || ''}|${i.component}`; seen[k] = (seen[k] || 0) + 1;
      const sole = !plan.items.some(o => o !== i && o.slot === i.slot && o.term === t), c = put({ key: `${i.kind}|${k}|${seen[k]}`, id: i.id, item: i, kind: 'mark', test: i.kind === 'test', term: t, group: i.group || '', label: i.title, out: i.out, note: sole && i.weight !== i.out && i.weight ? (i.weight > i.out && Number.isInteger(i.weight / i.out) ? `(${neat(i.out)}×${neat(i.weight / i.out)})` : `(${neat(i.out)}${ratio(i.out, i.weight)})`) : '', value: m => m[i.id] ?? null });
      const s = subs.filter(x => x.of.at(-1) === i.id || [...x.of].sort((a, b) => all.findIndex(z => z.id === a) - all.findIndex(z => z.id === b)).at(-1) === i.id); units.push(c);
      for (const x of s) { const its = all.filter(z => x.of.includes(z.id)), out = sumOut(x.of), raw = its.reduce((a, z) => a + z.out, 0), refs = units.filter(u => x.of.includes(u.id)); const sc = put({ key: `sub|${x.group}|${x.label}`, id: x.id, kind: 'sub', term: t, group: x.group, label: x.label, out, refs, div: raw !== out ? ratio(raw, out) : '', value: m => value(reach(its, m), out) }); units = [...units.filter(u => !x.of.includes(u.id)), sc]; }
    } caCol();
    const full = fullOf(all), term = { all, full }; if (!mixed && all.length > 1) { last[t] = put({ key: 'term', id: `term${t}`, kind: 'term', term: t, label: plain(t, N.term, 'term') || N.term, out: full, refs: units, value: m => value(reach(all, m), full) }); }
    if (R.wt.includes(t) || (mixed && all.some(i => i.kind === 'test'))) put({ key: 'weighted', id: `w${t}`, kind: 'weighted', term: t, label: mixed ? N.report : plain(t, N.weighted, 'weighted') || N.weighted, out: 100, refs: last[t] ? [last[t]] : units, note: full === 100 ? '' : `(${neat(full)}${ratio(full, 100)})`, from: full, value: m => value(reach(term.all, m), 100) });
    if (R.termSymbol) put({ key: 'tsym', id: `sym${t}`, kind: 'symbol', term: t, label: N.termSymbol || 'Grade for the term', out: '', value: m => { const r = reach(all, m); return r.exact === null || r.missing > r.absent ? null : Math.floor(r.exact + .5 + 1e-9); } });
  }
  if (!R.noYear) {
    const P = yearParts(plan), tot = P.reduce((a, p) => a + p.of, 0), need = P.flatMap(p => termItems(plan, p.t, p.use)), only = plan.items.filter(i => i.kind === 'year'), base = plan.year?.base ?? 100, caO = caOut(plan), ready = m => { const r = reach([...need, ...only], m); return r.missing <= r.absent; }, count = examCount(plan), E = examParts(plan); let up = null;
    const t100 = m => { let g = 0, o = 0; for (const p of P) { const r = reach(termItems(plan, p.t, p.use), m); if (r.exact !== null) { g += p.of * r.exact / 100; o += p.of; } } return o ? g / o : null; }, readyT = m => { const r = reach(need, m); return r.missing <= r.absent; };
    if (P.length > 1 && !(tot === caO && !only.length)) up = put({ key: 'total', id: 'total', kind: 'total', term: 0, label: N.total, out: tot, note: `(${P.map(p => neat(p.of)).join('+')})`, parts: P, value: m => readyT(m) && t100(m) !== null ? t100(m) * tot : null });
    if (only.length) { put({ key: 'base', id: 'base', kind: 'base', term: 0, label: N.base || 'Converted term mark', out: base, refs: up ? [up] : [], note: `(${neat(tot)}${ratio(tot, base)})`, value: m => readyT(m) && t100(m) !== null ? t100(m) * base : null }); only.forEach(i => put({ key: 'year|' + i.id, id: i.id, item: i, kind: 'mark', term: 0, label: i.title, out: i.out, note: i.weight !== i.out ? `(${neat(i.out)}${ratio(i.out, i.weight)})` : '', value: m => m[i.id] ?? null })); }
    const sumO = only.length ? base + fullOf(only) : tot, ca = put({ key: 'cam', id: 'cam', kind: 'cam', term: 0, label: plan.exam?.share ? N.cam : (R.names.cam || 'Year mark'), out: caO, refs: up && !only.length ? [up] : [], note: sumO === caO && !only.length ? (up ? '' : `(${P.map(p => neat(p.of)).join('+')})`) : `(${neat(sumO)}${ratio(sumO, caO)})`, value: m => ready(m) && yearCa(plan, m) !== null ? yearCa(plan, m) / 100 * caO : null });
    if (E.length) {
      const ex = E.map(p => put({ key: 'exam|' + p.id, id: p.id, kind: 'exam', term: 0, label: p.label ? `${N.exam}: ${p.label}` : N.exam, out: p.out, paper: p, note: E.length === 1 && count !== p.out ? `(${neat(p.out)}${ratio(p.out, count)})` : '', value: m => m[p.id] ?? null })), okE = m => E.every(p => isNum(m[p.id]) || m[p.id] === 'A') && examPercent(plan, m) !== null; let w = ex[0];
      if (E.length > 1) w = put({ key: 'examw', id: 'examw', kind: 'examw', term: 0, label: N.examw || 'Weighted examination mark', out: count, refs: ex, note: `(${neat(E.reduce((a, p) => a + p.out, 0))}${ratio(E.reduce((a, p) => a + p.out, 0), count)})`, value: m => okE(m) ? examPercent(plan, m) / 100 * count : null });
      const both = m => ready(m) && okE(m) && yearCa(plan, m) !== null ? yearCa(plan, m) / 100 * caO + examPercent(plan, m) / 100 * count : null; let s = null; if (R.sum) s = put({ key: 'sum', id: 'sum', kind: 'sum', term: 0, label: N.sum, out: caO + count, refs: [ca, w], note: `(${neat(caO)}+${neat(count)})`, value: both });
      put({ key: 'promo', id: 'promo', kind: 'promo', term: 0, label: N.promo, out: 100, refs: s ? [s] : [ca, w], sumOf: caO + count, note: caO + count === 100 ? `(${neat(caO)}+${neat(count)})` : s ? `(${neat(caO + count)}${ratio(caO + count, 100)})` : `((${neat(caO)}+${neat(count)})${ratio(caO + count, 100)})`, value: m => { const b = both(m); return b === null ? null : b / (caO + count) * 100; } });
    }
    if (R.symbol) { const from = C.at(-1); put({ key: 'symbol', id: 'symbol', kind: 'symbol', term: 0, label: N.symbol, out: '', value: m => { const v = from.value(m); return v === null ? null : Math.floor(v / from.out * 100 + .5 + 1e-9); } }); }
  }
  for (const x of R.extra) put({ key: 'extra|' + x.id, id: x.id, kind: 'extra', term: 0, label: x.label, out: x.out || '', value: () => null }); if (R.comment) put({ key: 'comment', id: 'comment', kind: 'extra', term: 0, label: N.comment || 'Observation comments', out: '', wide: true, value: () => null });
  const V = C.filter(c => !R.hide.includes(c.key) && !R.hide.includes(c.id)); V.forEach(c => { const own = R.labels[c.id] || R.labels[c.key]; if (own) c.label = own; c.formula = !!c.refs || ['sub', 'term', 'ca', 'weighted', 'total', 'cam', 'sum', 'promo', 'examw', 'base', 'symbol'].includes(c.kind); });
  return V;
}
/** Gives the columns their letters and writes the calculation with them, as the NIED sheets do: (a+b+c), (f÷1.5). */
export function letters(cols, on = true) {
  cols.forEach((c, n) => { c.letter = letter(n); });
  const L = new Map(cols.map(c => [c.id, c.letter])), all = c => c.refs?.length && c.refs.every(r => L.has(r.id)); for (const c of cols) {
    if (!on) { if (c.kind === 'sub' && c.div) c.note = `(${c.div})`; continue; }
    if (['sub', 'term', 'ca'].includes(c.kind) && all(c) && c.refs.length > 1) { const s = c.refs.map(r => L.get(r.id)).join('+'); c.note = c.div ? `((${s})${c.div})` : `(${s})`; } else if (c.kind === 'weighted' && all(c) && c.refs.length === 1 && c.from !== 100) c.note = `(${L.get(c.refs[0].id)}${ratio(c.from, 100)})`; else if (c.kind === 'promo' && all(c)) { const s = c.refs.map(r => L.get(r.id)).join('+'); c.note = c.sumOf === 100 ? `(${s})` : c.refs.length > 1 ? `((${s})${ratio(c.sumOf, 100)})` : `(${s}${ratio(c.sumOf, 100)})`; }
  } return cols;
}
