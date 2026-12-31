/* Small helpers with no page or network in them. */
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const clone = x => JSON.parse(JSON.stringify(x));
export const safeName = s => String(s).replace(/[^A-Za-z0-9._ -]+/g, '').replace(/\s+/g, ' ').trim() || 'file';
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const longDate = d => { const t = d instanceof Date ? d : d ? new Date(d) : null; return t && !isNaN(t) ? `${t.getDate()} ${MON[t.getMonth()]} ${t.getFullYear()}` : ''; };
export const isoDay = d => { const t = d ? new Date(d) : new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
/** Add school days (Monday to Friday) to a date. */
export function addSchoolDays(date, days) {
  const t = date ? new Date(date) : new Date();
  while (days > 0) { t.setDate(t.getDate() + 1); if (t.getDay() % 6) days--; }
  return longDate(t);
}
export const gradeLabel = g => String(g) === '12' ? 'Grade 12 (AS)' : 'Grade ' + g;
/** "THEME 3: OPERATING SYSTEMS" becomes "Theme 3: OPERATING SYSTEMS", as written on the Okatana plan. */
export const prettyTheme = t => String(t || '').trim().replace(/^THEME\s*(\d+)\s*:?\s*/i, 'Theme $1: ');

const STOP = new Set('the and for with that this from such their they will should able learners learner following understand understanding demonstrate describe explain define using used use into about how what which other between including e.g etc given different types various basic terms know show state give identify discuss list outline name perform actions ability knowledge concept regarding when where who are not its has have can may each than then also one two these those your you his her our any all via per use uses main'.split(' '));
/** Search words of a text, simplified so that "networks" meets "network" and "storing" meets "store". */
export const stem = w => w.length < 5 ? w : w.replace(/(isation|ization)s?$/, 'is').replace(/(ations?|ating|ated|ates|ate)$/, 'at').replace(/ies$/, 'y').replace(/(sses)$/, 'ss').replace(/(ings?|edly|ed|es|s|e|er|ers|or|ors)$/, '');
export function words(text) {
  const out = [];
  for (const m of String(text).toLowerCase().matchAll(/[\p{L}\p{N}][\p{L}\p{N}\-/]*/gu)) for (const p of [m[0], ...(/[-/]/.test(m[0]) ? m[0].split(/[-/]/) : [])]) {
    if (p.length > 1 && !STOP.has(p) && !/^\d$/.test(p)) out.push(stem(p));
  }
  return out;
}
/** Pull the first JSON object out of a reply (handles ```json fences and stray text). */
export function parseJson(txt) {
  const t = String(txt || '').trim().replace(/^```(?:json)?\s*|\s*```$/gi, '');
  const tries = [t, t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)];
  for (const s of tries) try { const d = JSON.parse(s); if (d && typeof d === 'object') return d; } catch { /* next */ }
  throw Error('The AI reply was cut off or was not in the expected format. Try again, or try another service.');
}
export const asList = v => {
  if (typeof v === 'string') v = v.split(/\r?\n/);
  if (!Array.isArray(v)) return [];
  return v.map(x => x && typeof x === 'object' ? Object.values(x).filter(y => typeof y !== 'object').join(' ') : String(x ?? '')).map(x => x.trim()).filter(Boolean);
};
export const str = v => typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '';
