/* Competency-based activities: questions, memorandum and marking criteria. Also the AI draft of an assessment plan. */
import { asList, str } from './util.js'; import { persona, lessonHead } from './plan.js'; import { gradeName } from './syllabus.js';
export const TYPES = ['Class activity', 'Homework', 'Topic task', 'Topic test', 'End-of-term test', 'Practical investigation', 'Project', 'Worksheet', 'Listening comprehension', 'Reading comprehension', 'Oral presentation', 'Continuous writing', 'Grammar exercise', 'Spelling and dictation'];
export const rubricType = t => /oral|speech|speak|aloud|project|practical|writing|piece|design|product|folder/i.test(t || '');
export function activityPrompt(A) {
  return `Write a competency-based activity that a teacher can print and hand out. ("activity-reply")

${lessonHead(A)}Kind of activity: ${A.type}${A.title ? `\nIts place in the assessment plan: ${A.title}` : ''}
Total marks: exactly ${A.marks}
${A.minutes ? `Time: ${A.minutes} minutes\n` : ''}Level: ${A.level || 'mixed, from easy to challenging'}

COMPETENCIES TO ASSESS (Learners should be able to):
${A.specific.map(s => `- ${s.text}${s.subs?.length ? ` (${s.subs.join('; ')})` : ''}`).join('\n')}
${A.wishes ? `\nTHE TEACHER ASKS:\n${A.wishes}\n` : ''}
Return ONE JSON object with exactly this structure:
{"title":"...","instructions":["..."],"passage_title":"...","passage":["paragraph"],"questions":[{"n":"1","q":"...","options":["..."],"marks":2,"answer":["..."],"competency":"..."}],"rubric":[{"criterion":"...","marks":5,"levels":["low range (0-1): ...","medium range (2-3): ...","high range (4-5): ..."]}],"materials":["..."]}

Rules:
- Assess what learners can do with the competencies, in real situations from Namibian life, not only what they remember.
- "questions": the marks of all questions together are exactly ${A.marks}. "n" can be "1", "2a", "2b". "options" only for multiple choice. "answer" is the memorandum: each line shows what earns a mark, with a tick mark ✓ for each mark, and other answers that can be accepted.
- "passage": the text, story, dialogue, data or listening text that the questions need. Leave it empty when it is not needed. For a listening activity it is what the teacher reads aloud.
- "rubric": ${rubricType(A.type + ' ' + (A.title || '')) ? `needed here. The marks of all criteria together are exactly ${A.marks}. When a rubric gives all marks, "questions" holds the tasks with marks 0.` : 'only for open tasks, otherwise empty.'}
- Say it in plain words when a picture is needed: "[Picture: ...]". Plain text inside strings, no markdown.`;
}
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) && n > 0 ? Math.round(n * 2) / 2 : 0; };
export function cleanActivity(d = {}) {
  d ||= {}; const Q = (Array.isArray(d.questions) ? d.questions : []).map((q, i) => typeof q === 'string' ? { n: String(i + 1), q, options: [], marks: 0, answer: [], competency: '' } : { n: str(q?.n) || String(i + 1), q: str(q?.q || q?.question), options: asList(q?.options), marks: num(q?.marks), answer: asList(q?.answer), competency: str(q?.competency) }).filter(q => q.q);
  const R = (Array.isArray(d.rubric) ? d.rubric : []).map(r => ({ criterion: str(r?.criterion), marks: num(r?.marks), levels: asList(r?.levels) })).filter(r => r.criterion);
  return { title: str(d.title), instructions: asList(d.instructions), passage_title: str(d.passage_title), passage: asList(d.passage), questions: Q, rubric: R, materials: asList(d.materials) };
}
export const totalMarks = a => { const q = a.questions.reduce((s, x) => s + x.marks, 0); return q || a.rubric.reduce((s, x) => s + x.marks, 0); };
/** What a teacher should look at before printing. */
export function review(a, marks) {
  const out = [], t = totalMarks(a), r = a.rubric.reduce((s, x) => s + x.marks, 0), q = a.questions.reduce((s, x) => s + x.marks, 0); if (!a.questions.length && !a.rubric.length) return ['There are no questions yet.'];
  if (t !== +marks) out.push(`The marks add up to ${t}, but the activity is out of ${marks}.`); if (q && r && r !== +marks) out.push(`The marking criteria add up to ${r}, not ${marks}.`);
  const no = a.questions.filter(x => x.marks && !x.answer.length).map(x => x.n); if (no.length && !a.rubric.length) out.push(`No answer in the memorandum for question ${no.join(', ')}.`); return out;
}
export function scoreActivity(a, A) { const t = totalMarks(a), q = a.questions.length, ans = a.questions.filter(x => x.answer.length).length; return { total: Math.max(0, Math.round((t === +A.marks ? 40 : Math.max(0, 30 - Math.abs(t - A.marks) * 3)) + (q ? Math.min(20, q * 4) : 0) + (q ? 25 * ans / q : 0) + (a.instructions.length ? 5 : 0) + (rubricType(A.type) ? (a.rubric.length ? 10 : 0) : 10))) }; }
/** An assessment plan from the assessment section of the syllabus. */
export const assessPrompt = (S, grade) => ({ system: persona({ subject: S.subject, grade }), user: `Read this assessment section of the NIED syllabus ${S.subject} and list the continuous assessment that ${gradeName(grade)} needs in each of the three terms. ("assess-reply")

Return ONE JSON object: {"items":[{"term":1,"component":"Topic test","title":"Topic test 1","out":20,"weight":20,"kind":"ca"}],"exam_out":100,"exam_share":50,"note":"..."}
- One item for every mark that is recorded. "out" is what the activity is marked out of, "weight" is what it counts in the term total.
- "kind" is "test" only for an end-of-term test that is added to the report mark and is not part of the continuous assessment mark. Everything else is "ca".
- "exam_out" is the total of the end-of-year examination, "exam_share" its percentage in the promotion mark (0 when there is no examination).
- Use only what the text says for ${gradeName(grade)}. When the text gives no numbers for a part, leave it out and say so in "note".

ASSESSMENT SECTION:
${S.assessment.slice(0, 24000)}` });
export function cleanAssess(d = {}) {
  const n = {}, items = (Array.isArray(d?.items) ? d.items : []).map(i => { const term = +i?.term, out = num(i?.out); if (![1, 2, 3].includes(term) || !out || !str(i.title || i.component)) return null; n[term] = (n[term] || 0) + 1; const id = `t${term}-${n[term]}`; return { id, slot: id, term, date: '', component: str(i.component) || 'Assessment', title: str(i.title) || str(i.component), out, weight: num(i.weight) || out, kind: i.kind === 'test' ? 'test' : 'ca' }; }).filter(Boolean);
  if (!items.length) throw Error('The AI found no marks in this assessment section. Use the starting plan and change it by hand.'); const share = +d.exam_share; return { source: 'ai', note: `Drafted by AI from the assessment section of the syllabus. Compare it with the syllabus before you use it. ${str(d.note)}`.trim(), exam: { out: num(d.exam_out) || 100, share: share >= 0 && share <= 100 ? share : 50 }, items };
}
