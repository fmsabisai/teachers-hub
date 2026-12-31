/* Lesson plans: the request to the AI, clean-up of the reply and the quality score. Layout and stages are those of the Okatana planner, for any subject. */
import { asList, str } from './util.js'; import { gradeName } from './syllabus.js';
export const STAGES = [['intro', 'Introduction'], ['dev', 'Development'], ['con', 'Conclusion']];
export const AIDS = ['Chalkboard', 'Textbook', 'Learner exercise books', 'Handout', 'Worksheet', 'Flash cards', 'Posters/Charts', 'Pictures', 'Real objects', 'Dictionary', 'Tools and materials', 'Projector', 'Computer', 'Audio recording'];
export const phaseOf = g => { const n = +g; return g === '' ? 'inclusive education' : n === 0 ? 'pre-primary' : n < 4 ? 'junior primary' : n < 8 ? 'senior primary' : n < 10 ? 'junior secondary' : 'senior secondary'; };
export const persona = L => `You are an experienced Namibian ${phaseOf(L.grade)} teacher of ${L.subject} and a curriculum adviser.
You write practical, learner-centred material that follows the NIED syllabus and competency-based education. Use clear, simple English suitable for ${gradeName(L.grade)}, unless the subject is another language: then write what learners read in that language. Use Namibian names, places and examples where natural. Suggest only materials that an ordinary Namibian school has. Never invent facts about the school or its learners.`;
const objectives = L => L.specific.map(s => `- ${s.text}\n${(s.subs || []).map(x => `    - ${x}\n`).join('')}`).join('');
export const lessonHead = L => `Subject: ${L.subject}\nGrade: ${gradeName(L.grade)}${L.className ? ` (class ${L.className})` : ''}\nTheme or skill: ${L.theme}${L.topic ? `\nTopic: ${L.topic}` : ''}\n`;
export function planPrompt(L) {
  return `Write the lesson plan for this lesson. ("plan-reply")

${lessonHead(L)}Length of the lesson: ${L.minutes} minutes
Lesson number in this topic: ${L.lessonNo || 1}
Teaching aids available: ${L.aids.join(', ') || 'chalkboard, textbook'}
${L.size ? `Learners in the class: ${L.size}\n` : ''}
GENERAL OBJECTIVES (Learners will):
${L.general.map(g => '- ' + g).join('\n')}

COMPETENCIES (Learners should be able to):
${objectives(L)}Teach only these competencies, so that learners reach them in this one lesson, with time to practise.
${L.previous ? `\nTHE LESSON BEFORE THIS ONE (build on it, do not repeat it):\n${L.previous}\n` : ''}${L.wishes ? `\nTHE TEACHER ASKS:\n${L.wishes}\n` : ''}${L.notes ? `\nTHE TEACHER'S OWN NOTES (use these first and stay consistent with them):\n${L.notes.slice(0, 30000)}\n` : ''}
Return ONE JSON object with exactly this structure:
{"intro":{"teacher":["..."],"learner":["..."],"resources":["..."]},"dev":{"teacher":["..."],"learner":["..."],"resources":["..."]},"con":{"teacher":["..."],"learner":["..."],"resources":["..."]},"monitoring":["..."],"english":{"reading":"...","speaking":"...","writing":"..."},"support":["..."],"assessment":["..."],"notes_title":"...","notes":["# Heading","Paragraph or step","- sub point"],"tasks":["..."],"memo":["..."]}

Rules:
- "intro", "dev" and "con" are the stages of the presentation. "teacher" = content and teacher activity, "learner" = the matching learner activity, "resources" = aids used in that stage. One line for each item. Introduction 2-4 items, Development 5-9, Conclusion 1-3.
- "monitoring": 1-3 ways to check during the lesson that learners reach the competencies.
- "english": one short phrase each for English across the Curriculum.
- "support": 2-3 items: help for learners with barriers to learning, and extra work for fast learners.
- "assessment": the class work or homework instruction (1-3 items).
- "notes": summary notes for learners that teach every competency above, with headings that start with "# " and sub points with "- ". 12-35 items.
- "tasks": 5-10 numbered questions with marks in brackets, from easy to challenging. "memo": the answers in the same order.
- Plain text inside strings, no other markdown.`;
}
export function cleanPlan(d = {}) {
  d ||= {}; const c = {}; for (const [k] of STAGES) { const s = d[k] || {}; c[k] = { teacher: asList(s.teacher), learner: asList(s.learner), resources: asList(s.resources) }; }
  const e = d.english || {}; return { ...c, monitoring: asList(d.monitoring), english: { reading: str(e.reading), speaking: str(e.speaking), writing: str(e.writing) }, support: asList(d.support), assessment: asList(d.assessment), notes_title: str(d.notes_title), notes: asList(d.notes), tasks: asList(d.tasks), memo: asList(d.memo), reflection: str(d.reflection) };
}
export const hasPlan = c => !!(c && STAGES.some(([k]) => c[k]?.teacher?.length));
const SKIP = new Set(['should', 'learners', 'demonstrate', 'ability', 'following', 'explain', 'describe', 'define', 'understand', 'identify', 'using', 'different', 'simple', 'various']);
const covered = (L, hay) => { const w = new Set(); for (const s of L.specific) for (const l of [s.text, ...(s.subs || [])]) for (const x of l.toLowerCase().split(/[^\p{L}\p{N}]+/u)) if (x.length >= 5 && !SKIP.has(x)) w.add(x); const h = hay.join(' ').toLowerCase(); return w.size ? [...w].filter(x => h.includes(x)).length / w.size : 1; };
/** Quality score out of 100, to compare the services. */
export function scorePlan(c, L) {
  const n = a => (a || []).length, P = {}; let p = 0; for (const [k] of STAGES) { if (n(c[k].teacher)) p += 5; if (n(c[k].learner)) p += 5; } P['Presentation table'] = [p, 30];
  const t = n(c.dev.teacher), l = n(c.dev.learner); P['Development stage'] = [(t >= 5 && t <= 12 ? 6 : t >= 3 ? 3 : 0) + (t && l / t >= .6 ? 4 : l ? 2 : 0), 10];
  P['Learner notes'] = [Math.min(15, Math.min(10, Math.round(n(c.notes) / 2)) + Math.min(5, c.notes.filter(x => x.startsWith('#')).length * 2)), 15];
  const m = c.tasks.filter(x => /[([]\s*\d+\s*(marks?)?\s*[)\]]/i.test(x)).length; P['Tasks and memorandum'] = [Math.min(20, Math.min(6, n(c.tasks)) + Math.min(4, m) + (n(c.tasks) && n(c.memo) >= n(c.tasks) * .7 ? 10 : n(c.memo) ? 5 : 0)), 20];
  P['Covers the competencies'] = [Math.round(20 * covered(L, [...c.dev.teacher, ...c.notes, ...c.tasks])), 20]; P['Other sections'] = [(n(c.monitoring) ? 1 : 0) + (n(c.assessment) ? 2 : 0) + (n(c.support) ? 1 : 0) + (c.notes_title ? 1 : 0), 5];
  return { total: Object.values(P).reduce((a, x) => a + x[0], 0), parts: P };
}
/** One list item: heading, sub-point, numbered or plain. */
export function item(s) { let m; if ((m = /^#{1,3}\s+(.*)$/.exec(s))) return { k: 'h', t: m[1] }; if ((m = /^\s*[-–•]\s+(.*)$/.exec(s))) return { k: 'sub', t: m[1] }; return { k: /^\(?(\d+|[a-z])[.)]\s/.test(s) ? 'num' : 'item', t: s.replace(/\*\*/g, '') }; }
