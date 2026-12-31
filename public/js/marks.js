/* Assessment plans and marks. No page and no network in here.
   plan  = { source, note, exam: { out, share }, items: [{ id, term, slot, component, title, out, weight, kind }] }
   kind  = 'ca' counts in the continuous assessment, 'test' only in the report mark of that term.
   slot  = items with the same slot and term are averaged into one column, as the syllabus asks when a teacher gives more than the minimum.
   marks = { itemId: number | 'A' }   'A' is absent. A mark that is not there is missing. Neither is a zero. */
const row = (component, title, out, weight = out, kind = 'ca') => ({ component, title, out, weight, kind });
const build = (terms, exam, extra) => ({ ...extra, exam, items: terms.flatMap((l, t) => l.map((r, n) => { const id = `t${t + 1}-${n + 1}`; return { id, slot: id, term: t + 1, date: '', ...r }; })) });
const PI = 'Practical investigation', TT = 'Topic task', TS = 'Topic test', DF = 'Design folder', PR = 'Product';
const end = n => row('End-of-term test', 'End-of-term test', n);
const folder = [row(DF, 'Analysis and brief', 5), row(DF, 'Specification', 5), row(DF, 'Exploration of ideas', 10)];
const DT = {
  5: () => { const t = [row(PI, PI, 20), row(TT, 'Topic task 1', 15), row(TT, 'Topic task 2', 15), row(TS, TS, 20), end(30)]; return [t, t, [row(PI, PI, 30), row(TT, 'Topic task 1', 15), row(TT, 'Topic task 2', 15), row(TS, TS, 10)]]; },
  6: () => { const t = [row(PI, PI, 30), row(TT, TT, 20), row(TS, TS, 20), end(30)]; return [t, t, [row(PI, PI, 30), ...folder, row(TT, TT, 10), row(TS, TS, 10)]]; },
  7: () => { const t = [row(PI, 'Practical investigation 1', 20), row(PI, 'Practical investigation 2', 20), row(TT, TT, 10), row(TS, TS, 20), end(30)]; return [t, t, [...folder, row(DF, 'Development of solution', 10), row(DF, 'Planning of production', 10), row(PR, 'Quality of product', 20), row(PR, 'Evaluation', 5), row(PR, 'Fitness for purpose', 5), row(TS, TS, 10)]]; },
};
function english(up) {
  const x = up ? 2 : 1, ca = [row('Listening', 'Listening comprehension 1', 5 * x, 5), row('Listening', 'Listening comprehension 2', 5 * x, 5), row('Speaking', 'Prepared speech', 10), row('Speaking', 'Unprepared speech', 10),
    row('Reading and literature', 'Reading aloud', 10), row('Reading and literature', 'Reading comprehension', 10), row('Reading and literature', 'Literature (prose)', 5 * x, 5), row('Reading and literature', 'Literature (poetry)', 5 * x, 5),
    row('Grammar and vocabulary', 'Grammar', 5 * x, 5), row('Grammar and vocabulary', 'Spelling and dictation', 20, 10), row('Directed writing', 'Reading and directed writing task', 10), row('Continuous writing', 'Shorter piece', 10, 5), row('Continuous writing', 'Longer piece', 10 * x, 10)];
  const test = n => row('End-of-term test', 'End-of-term test', n, n, 'test'); return [[...ca, test(up ? 50 : 25)], [...ca, test(up ? 60 : 30)], ca];
}
/** The assessment plan to start from. Only the subjects whose tables were checked by hand say "syllabus". */
export function presetFor(subject, grade) {
  const s = String(subject).toLowerCase(), g = +grade;
  if (/^design and technology/.test(s) && DT[g]) return build(DT[g](), { out: 100, share: 50 }, { source: 'syllabus', note: `From the NIED syllabus Design and Technology Grade 5 to 7, section 10.4, table for Grade ${g}.` });
  if (/^english second language/.test(s) && g >= 4 && g <= 7) return build(english(g >= 6), { out: g >= 6 ? 100 : 50, share: 50 }, { source: 'syllabus', note: `From the NIED syllabus English Second Language Grade 4 to 7, sections 10.5 to 10.8 and Annexe ${g >= 6 ? 10 : 9}.` });
  const t = [row('Topic task', 'Topic task 1', 20), row('Topic task', 'Topic task 2', 20), row('Topic test', 'Topic test', 30), end(30)];
  return build([t, t, t], { out: 100, share: 50 }, { source: 'starter', note: 'A general starting point, not from the syllabus. Compare it with the assessment section of your syllabus and change it, or let the AI draft one from that section.' });
}
const round = n => Math.floor(n + .5 + 1e-9), isNum = m => typeof m === 'number' && isFinite(m);
/** Share and weight that were reached in a list of items. Several items in one slot are averaged. */
function reach(items, marks) {
  const slots = new Map(); let missing = 0, absent = 0;
  for (const i of items) { const m = marks?.[i.id], s = slots.get(i.slot || i.id) || slots.set(i.slot || i.id, { w: i.weight, p: [] }).get(i.slot || i.id); if (isNum(m)) s.p.push(m / i.out); else { missing++; if (m === 'A') absent++; } }
  let got = 0, of = 0, full = 0; for (const s of slots.values()) { full += s.w; if (s.p.length) { of += s.w; got += s.w * s.p.reduce((a, b) => a + b, 0) / s.p.length; } }
  return { got, of, full, missing, absent, exact: of ? got / of * 100 : null };
}
/** Result of one term, out of what has been marked so far. missing says how many marks are still to come. */
export function termResult(plan, marks, term) {
  const l = plan.items.filter(i => i.term === term), c = reach(l.filter(i => i.kind !== 'test'), marks), a = reach(l, marks);
  return { ca: c.exact === null ? null : round(c.exact), caExact: c.exact, report: a.exact === null ? null : round(a.exact), symbol: symbol(a.exact === null ? null : round(a.exact)), got: a.got, of: a.of, full: a.full, missing: a.missing, absent: a.absent };
}
/** CA mark for the year is the average of the terms; the promotion mark needs the examination. */
export function yearResult(plan, marks, exam) {
  const T = [1, 2, 3].filter(t => plan.items.some(i => i.term === t)).map(t => termResult(plan, marks, t)), have = T.filter(t => t.caExact !== null), ca = have.length ? have.reduce((a, t) => a + t.caExact, 0) / have.length : null;
  const share = (plan.exam?.share ?? 50) / 100, x = isNum(exam) && plan.exam?.out ? exam / plan.exam.out * 100 : null, p = plan.exam?.share === 0 ? ca : ca === null || x === null ? null : ca * (1 - share) + x * share, promotion = p === null ? null : round(p);
  return { terms: T, ca: ca === null ? null : round(ca), exam: x === null ? null : round(x), promotion, symbol: symbol(promotion), missing: T.reduce((a, t) => a + t.missing, 0) };
}
/** Letter symbol for Grade 4 to 12, on the rounded percentage. */
export function symbol(p) { if (p === null || p === undefined || p === '') return ''; const n = round(p); return n >= 80 ? 'A' : n >= 70 ? 'B' : n >= 60 ? 'C' : n >= 50 ? 'D' : n >= 40 ? 'E' : 'U'; }
export const SYMBOLS = ['A', 'B', 'C', 'D', 'E', 'U'];
export const isSenior = grade => +grade >= 4;
/** Reads what a teacher typed in a mark cell. */
export function checkMark(text, out) {
  const s = String(text ?? '').trim(); if (!s) return { value: null }; if (/^(a|abs|absent)$/i.test(s)) return { value: 'A' };
  if (!/^\d+([.,]\d{1,2})?$/.test(s)) return { error: 'Type a number, or A for absent.' }; const n = +s.replace(',', '.'); return n > out ? { error: `The highest mark here is ${out}.` } : { value: n };
}
