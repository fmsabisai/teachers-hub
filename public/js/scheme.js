/* Scheme of work: spreads the competencies of a syllabus over the school weeks. Rows are { week, term, from, to, skill, text, activities, ca, done } */
import { units, parallel } from './syllabus.js';
const row = (w, skill, text) => ({ week: w.n, term: w.term, from: w.from, to: w.to, skill, text, activities: '', ca: '', done: '' });
const line = s => s.text.replace(/[:;,\s]+$/, s.subs.length ? "" : "$&") + (s.subs.length ? `: ${s.subs.join('; ')}` : '');
/** free = weeks at the end of each term that stay open for tests. */
export function draft(syllabus, grade, subject, weeks, free = [1, 1, 3]) {
  const U = units(syllabus, grade).filter(u => u.specific.length), last = {}; weeks.forEach(w => { last[w.term] = w.n; });
  const teach = weeks.filter(w => w.n <= last[w.term] - (free[w.term - 1] || 0)), use = teach.length ? teach : weeks, rest = weeks.filter(w => !use.includes(w)); let rows = [];
  if (!U.length || !weeks.length) return [];
  if (parallel(subject)) { /* one row for each skill in every week */
    const skills = new Map(); for (const u of U) skills.set(u.theme, [...(skills.get(u.theme) || []), ...u.specific.map(line)]);
    for (const w of use) { const i = use.indexOf(w); for (const [skill, l] of skills) { const a = Math.floor(i * l.length / use.length), b = Math.floor((i + 1) * l.length / use.length); rows.push(row(w, skill, l.length >= use.length ? l.slice(a, b).join('\n') : l[i % l.length])); } }
  } else { /* topic after topic, each with time for what it holds */
    const all = U.flatMap(u => u.specific.map(s => ({ skill: u.topic ? `${u.theme}\n${u.topic}` : u.theme, text: line(s) }))), at = new Map();
    all.forEach((x, i) => { const w = use[Math.min(use.length - 1, Math.floor(i * use.length / all.length))], k = `${w.n}|${x.skill}`; if (!at.has(k)) { at.set(k, row(w, x.skill, x.text)); } else at.get(k).text += '\n' + x.text; }); rows = [...at.values()];
    const have = new Set(rows.map(r => r.week)); for (const w of use) if (!have.has(w.n)) { const before = rows.filter(r => r.week < w.n).reduce((a, r) => !a || r.week >= a.week ? r : a, null); rows.push({ ...row(w, before.skill, before.text), activities: 'Continue and practise' }); }
  }
  for (const w of rest) rows.push(row(w, w.n === last[w.term] || w.term === 3 ? (w.term === 3 ? 'Revision and examinations' : 'End-of-term test') : 'Revision', 'Revision, assessment and feedback')); return rows.sort((a, b) => a.week - b.week);
}
