/* The built-in NIED syllabuses and the ones a teacher adds.
   themes: [{ name, grade, topics: [{ name, groups: [{ g: [general objectives], s: [{ t: competency, sub: [] }] }] }] }] */
let index, cache = {}, extra = [];
export const setOwn = l => { extra = l; };
export async function list() { index ||= await get('data/syllabi/index.json'); return [...extra.map(s => ({ ...s, own: true })), ...index]; }
async function get(u) { const r = await fetch(u); if (!r.ok) throw Error('The syllabus could not be loaded. Check the internet and try again.'); return r.json(); }
export async function load(id) { const own = extra.find(s => s.id === id); if (own) return { ...own, own: true, themes: typeof own.themes === 'string' ? JSON.parse(own.themes) : own.themes, assessment: own.assessment || '' }; if (!/^[a-z0-9-]+$/.test(id || '')) throw Error('Choose a syllabus first.'); return cache[id] ||= await get(`data/syllabi/${id}.json`).catch(e => { delete cache[id]; throw e; }); }
export const gradeName = g => String(g) === '0' ? 'Pre-Primary' : g === '' || g === undefined ? 'All levels' : String(g) === '12' ? 'Grade 12 (AS)' : `Grade ${g}`;
/** Syllabuses for a grade, grouped names first. */
export const forGrade = (l, g) => l.filter(s => s.grades.length ? s.grades.includes(String(g)) : String(g) === '').sort((a, b) => a.subject.localeCompare(b.subject));
export const themesOf = (s, grade) => s.themes.filter(t => t.grade === String(grade) || t.grade === '' || !s.themes.some(x => x.grade === String(grade)));
/** One line for each topic: the unit in which lessons and schemes are planned. */
/** General objectives without repeats: the syllabus tables print the same one again in every row. */
export const once = l => { const m = new Map(); for (const x of l) { const k = x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); if (k && !m.has(k)) m.set(k, x.replace(/\s*(\.\.\.|…)\s*$/, '')); } return [...m.values()]; };
export function units(s, grade) {
  const out = []; themesOf(s, grade).forEach((t, ti) => t.topics.forEach((p, pi) => out.push({ key: `${ti}.${pi}`, theme: t.name, topic: p.name, general: once(p.groups.flatMap(g => g.g)), specific: p.groups.flatMap((g, gi) => g.s.map((x, xi) => ({ id: `${ti}.${pi}.${gi}.${xi}`, text: x.t, subs: x.sub || [], general: g.g }))) }))); return out;
}
/** Languages teach all skills every week; other subjects go topic by topic. */
export const parallel = subject => /language|\bsign\b|written english|\bcommunication\b/i.test(subject || '');

/* A syllabus as text, for adding or correcting one:
   # Theme [Grade 8]   ## Topic   * general objective   - competency   (four spaces and -) sub-point */
export function toOutline(themes) { const o = []; for (const t of themes) { o.push(`# ${t.name}${t.grade ? ` [Grade ${t.grade}]` : ''}`); for (const p of t.topics) { if (p.name) o.push(`## ${p.name}`); for (const g of p.groups) { g.g.forEach(x => o.push(`* ${x}`)); for (const s of g.s) { o.push(`- ${s.t}`); (s.sub || []).forEach(x => o.push(`    - ${x}`)); } } } o.push(''); } return o.join('\n'); }
export function fromOutline(text) {
  const T = []; let t, p, g, s; const group = () => { if (!g || g.s.length) p.groups.push(g = { g: [], s: [] }); return g; };
  text.split(/\r?\n/).forEach((line, n) => { if (!line.trim()) return; let m; const bad = w => { throw Error(`Line ${n + 1}: ${w}`); };
    if ((m = /^#(?!#)\s*(.+?)\s*(?:\[\s*Grade\s*(\d{1,2})\s*\])?\s*$/i.exec(line))) { p = { name: '', groups: [] }; T.push(t = { name: m[1], grade: m[2] || '', topics: [p] }); g = s = null; return; }
    if (!t) bad('start with a theme, for example "# Theme 1: Safety [Grade 5]".');
    if ((m = /^##\s*(.+)$/.exec(line))) { if (!p.groups.length && !p.name) p.name = m[1].trim(); else t.topics.push(p = { name: m[1].trim(), groups: [] }); g = s = null; return; }
    if ((m = /^\*\s+(.+)$/.exec(line))) { group().g.push(m[1].trim()); s = null; return; }
    if ((m = /^\s+[-–•]\s+(.+)$/.exec(line)) && s) { s.sub.push(m[1].trim()); return; }
    if ((m = /^\s*[-–•]\s+(.+)$/.exec(line))) { g ||= (p.groups.push({ g: [], s: [] }), p.groups.at(-1)); g.s.push(s = { t: m[1].trim(), sub: [] }); return; }
    bad('this line has no mark in front. Use # for a theme, ## for a topic, * for a general objective and - for a competency.'); });
  for (const x of T) x.topics = x.topics.filter(q => q.groups.some(r => r.s.length)); const ok = T.filter(x => x.topics.length); if (!ok.length) throw Error('No competencies were found. Each competency is a line that starts with "- ".'); return ok;
}
export const summary = themes => { const grades = [...new Set(themes.map(t => t.grade).filter(Boolean))], count = {}; for (const t of themes) count[t.grade] = (count[t.grade] || 0) + t.topics.reduce((a, p) => a + p.groups.reduce((b, g) => b + g.s.length, 0), 0); return { grades, count }; };
