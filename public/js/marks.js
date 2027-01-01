/* Assessment plans and marks. No page and no network in here.
   plan  = { source, note, exam: { out, share }, items: [{ id, term, slot, component, title, out, weight, kind }] }
   kind  = 'ca' counts in the continuous assessment, 'test' only in the report mark of that term, 'year' only in the mark of the year.
   slot  = items with the same slot and term are averaged into one column, as the syllabus asks when a teacher gives more than the minimum.
   marks = { itemId: number | 'A' }   'A' is absent. A mark that is not there is missing. Neither is a zero. */
import { officialPlan, reach, termItems, yearCa, examPercent, termsOf, examParts } from './records.js';
export { examParts };
const row = (component, title, out, weight = out, kind = 'ca') => ({ component, title, out, weight, kind });
const build = (terms, exam, extra) => ({ ...extra, exam, items: terms.flatMap((l, t) => l.map((r, n) => { const id = `t${t + 1}-${n + 1}`; return { id, slot: id, term: t + 1, date: '', ...r }; })) });
/* Without a syllabus number the subject name decides, as in classes that were made by hand. */
const slug = s => String(s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), phase = g => g === '' ? '' : +g < 4 ? 'junior-primary-' : +g < 8 ? 'senior-primary-' : +g < 10 ? 'junior-secondary-' : +g < 12 ? 'nssco-' : 'nsscas-';
/** The assessment plan to start from. "syllabus" is the record sheet of NIED, "papers" the examination papers of Grade 10 to 12, "starter" a general example. */
export function presetFor(subject, grade, syllabus = '', variant = '') {
  const p = officialPlan(syllabus, grade, subject, variant) || (grade !== '' && officialPlan(phase(grade) + slug(subject), grade, subject)); if (p) return p;
  const t = [row('Topic task', 'Topic task 1', 20), row('Topic task', 'Topic task 2', 20), row('Topic test', 'Topic test', 30), row('End-of-term test', 'End-of-term test', 30)];
  return build([t, t, t], { out: 100, share: 50 }, { source: 'starter', note: 'A general starting point, not from the syllabus. Compare it with the assessment section of your syllabus and change it, or let the AI draft one from that section.' });
}
const round = n => Math.floor(n + .5 + 1e-9), isNum = m => typeof m === 'number' && isFinite(m);
/** Result of one term, out of what has been marked so far. missing says how many marks are still to come. */
export function termResult(plan, marks, term) {
  const c = reach(termItems(plan, term, 'ca'), marks), a = reach(termItems(plan, term), marks);
  return { ca: c.exact === null ? null : round(c.exact), caExact: c.exact, report: a.exact === null ? null : round(a.exact), symbol: symbol(a.exact === null ? null : round(a.exact)), got: a.got, of: a.of, full: a.full, missing: a.missing, absent: a.absent };
}
/** CA mark for the year as the syllabus counts the terms (their average when it says nothing); the promotion mark needs the examination. */
export function yearResult(plan, marks, exam = marks?.exam) {
  const T = termsOf(plan).map(t => termResult(plan, marks, t)), ca = yearCa(plan, marks), share = (plan.exam?.share ?? 50) / 100, x = plan.exam?.papers?.length ? examPercent(plan, marks) : isNum(exam) && plan.exam?.out ? exam / plan.exam.out * 100 : null;
  const p = plan.exam?.share === 0 ? ca : ca === null || x === null ? null : ca * (1 - share) + x * share, promotion = p === null ? null : round(p);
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
