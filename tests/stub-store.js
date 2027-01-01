/* Stands in for store.js in the browser tests that need no Firebase: everything is in memory, the school and the learners are invented. */
import { clone } from './util.js'; import { defaultTerms, weeks } from './calendar.js'; import { setOwn } from './syllabus.js';
const seed = window.TH_TEST || {}; const subs = new Set(); export const onChange = f => subs.add(f); const emit = w => subs.forEach(f => f(w));
export const U = { user: null, me: null, chief: false, profile: null, logo: '', signature: '', classes: [], plans: [], activities: [], schemes: {}, assess: {}, marks: {}, syllabi: [], ai: null, users: [], usage: [] };
export async function start() { Object.assign(U, { user: { uid: 'u1', email: 'teacher@example.com', displayName: 'Ms A. Example' }, me: { status: 'approved' }, profile: { teacher: 'Ms A. Example', school: 'Example Secondary School', region: 'Oshana', grades: ['8'] }, ...clone(seed) }); setOwn([]); window.__U = U; }
export const review = window.TH_TEST?.review || null;
export const signIn = async () => { }, signOut = async () => { };
export const year = () => 2027; export const calendar = (y = 2027) => defaultTerms(y); export const schoolWeeks = y => weeks(calendar(y).terms);
export const classById = id => U.classes.find(c => c.id === id), className = c => `${c.subject} ${c.name}`;
export const saveAssess = async (id, plan) => { U.assess[id] = { plan: clone(plan) }; emit('assess'); }, saveMarks = async (id, ch) => { const m = (U.marks[id] ||= { m: {} }).m; for (const l in ch) for (const i in ch[l]) { m[l] ||= {}; if (ch[l][i] === null) delete m[l][i]; else m[l][i] = ch[l][i]; } emit('marks'); };
const no = async () => { }; export const saveProfile = no, saveFile = no, saveClass = no, savePlan = no, saveActivity = no, saveScheme = no, removePlan = no, removeActivity = no, removeClass = no, saveSyllabus = no, removeSyllabus = no, setStatus = no, saveAi = no, loadUsage = async () => [], myUsage = async () => 0, callServer = no, deleteAccount = no;
