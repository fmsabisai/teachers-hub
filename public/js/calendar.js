/* School terms and weeks. Dates are "YYYY-MM-DD" text, so that no time zone can move them. */
export const TERMS = {
  2026: { sure: true, terms: [['2026-01-12', '2026-04-28'], ['2026-06-01', '2026-08-20'], ['2026-09-07', '2026-12-04']] },
  2027: { sure: false, note: 'The first and the last school day of 2027 are published (13 January and 8 December). The dates between the terms are estimates from 2026. Compare them with the ministry calendar at your school.', terms: [['2027-01-13', '2027-04-28'], ['2027-05-31', '2027-08-19'], ['2027-09-06', '2027-12-08']] },
};
const d = s => new Date(s + 'T12:00:00Z'), iso = t => t.toISOString().slice(0, 10), add = (s, n) => { const t = d(s); t.setUTCDate(t.getUTCDate() + n); return iso(t); };
export const addDays = add;
export const validTerms = l => Array.isArray(l) && l.length === 3 && l.every(([a, b]) => /^\d{4}-\d\d-\d\d$/.test(a) && /^\d{4}-\d\d-\d\d$/.test(b) && a < b) && l[0][1] < l[1][0] && l[1][1] < l[2][0];
export function defaultTerms(year) { const k = TERMS[year]; if (k) return k; return { sure: false, note: `The dates of ${year} are estimates. Enter the dates of the ministry calendar.`, terms: TERMS[2026].terms.map(t => t.map(x => year + x.slice(4))) }; }
/** All school weeks of the year, numbered through as in a scheme of work: [{ n, term, from, to }] */
export function weeks(terms) {
  const out = []; let n = 0; terms.forEach(([a, b], t) => { let m = add(a, -((d(a).getUTCDay() + 6) % 7)); for (; m <= b; m = add(m, 7)) { const fri = add(m, 4), from = m < a ? a : m, to = fri > b ? b : fri; if (from <= to) out.push({ n: ++n, term: t + 1, from, to }); } }); return out;
}
export const termOf = (terms, day) => { const i = terms.findIndex(([a, b]) => day >= a && day <= b); return i + 1; };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const short = s => s ? `${+s.slice(8)} ${MON[+s.slice(5, 7) - 1]}` : '';
export const span = (a, b) => a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8)} - ${short(b)}` : `${short(a)} - ${short(b)}`;
export const dayName = s => DAY[d(s).getUTCDay()];
export const todayIso = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
