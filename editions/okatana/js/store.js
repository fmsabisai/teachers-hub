/* Teacher Hub inside the Okatana portal. Same functions as public/js/store.js, but the sign-in and the database are those of the portal
   (src/services/hubBridge.js in the website). Classes and learners come from the school office; approved marks go to the learners' own records. */
import { clone } from './util.js'; import { script, BRAND } from './ui.js'; import { defaultTerms, validTerms, weeks } from './calendar.js'; import { setOwn } from './syllabus.js'; import { columns } from './records.js'; import { termResult, yearResult } from './marks.js'; import { departmentOf } from './departments.js';
export const U = { user: null, me: null, chief: false, principal: false, profile: null, logo: '', signature: '', classes: [], plans: [], activities: [], schemes: {}, assess: {}, marks: {}, syllabi: [], ai: null, users: [], usage: [], school: [], sent: {}, sheets: [], connectAi: null };
const subs = new Set(); export const onChange = f => subs.add(f); const emit = w => subs.forEach(f => f(w)); const DEL = '__delete__';
const B = (() => { try { return window.parent !== window && window.parent.okatanaHub; } catch { return null; } })();
const MSG = { 'permission-denied': 'You have no access to this. Sign out and in again; if it stays, speak to the school office.', unavailable: 'There is no internet connection. Try again when you are online.' };
const wrap = f => async (...a) => { try { return await f(...a); } catch (e) { throw Object.assign(Error(MSG[e.code] || e.message), { code: e.code }); } };
const write = ops => B.write(JSON.stringify(ops)), get = doc => B.get(doc).then(s => s && JSON.parse(s));
const watch = (spec, f, w) => new Promise((y, n) => { let first = true; B.watch(JSON.stringify(spec), s => { f(JSON.parse(s)); if (first) { first = false; y(); } else emit(w); }, (code, message) => { if (first) { first = false; n(Object.assign(Error(MSG[code] || message), { code })); } else console.warn(w, code); }); });
const byId = l => Object.fromEntries(l.map(({ id, ...r }) => [id, r])), slug = t => String(t || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/* learners from the school office: "Paulus Abisai" is stored as one name there */
const lists = new Map(); let raw = [];
const learner = l => { const n = String(l.fullName || '').trim().split(/\s+/); return { id: l.id, surname: n.length > 1 ? n.at(-1) : n[0] || '', first: n.slice(0, -1).join(' '), sex: { female: 'F', male: 'M' }[l.gender] || '', number: l.admissionNo || '' }; };
const sortL = l => l.sort((a, b) => a.surname.localeCompare(b.surname) || a.first.localeCompare(b.first));
const follow = link => { if (!link || lists.has(link)) return Promise.resolve(); lists.set(link, []); const [kind, ...r] = link.split(':'), id = r.join(':'); return watch({ col: 'learners', where: [kind === 'class' ? ['classId', '==', id] : ['subjectIds', 'array-contains', id]] }, l => { lists.set(link, sortL(l.map(learner))); join(); }, 'classes').catch(e => console.warn(link, e.code)); };
const join = () => { U.classes = raw.map(c => c.link ? { ...c, learners: lists.get(c.link) || [] } : c).sort((a, b) => b.year - a.year || a.subject.localeCompare(b.subject) || a.name.localeCompare(b.name, 'en', { numeric: true })); };

export async function start() {
  if (!B) { const at = location.hash.replace(/^#\/?/, ''); (window.parent !== window ? window.parent : window).location.replace(`${new URL('..', document.baseURI).pathname}portal/teacher?section=hub${at ? `&page=${encodeURIComponent(at)}` : ''}`); return new Promise(() => { }); }
  const me = JSON.parse(B.me()), id = me.uid, mine = col => ({ col, where: [['owner', '==', id]] }); U.user = { uid: id, email: me.email, displayName: me.name }; U.me = { status: 'approved' }; U.principal = me.roles.includes('principal'); U.headOf = U.principal ? [] : me.headOf || []; home = me.department || ''; let stored = null, files = {};
  const look = () => { U.profile = { teacher: me.name, school: BRAND.school.name, region: BRAND.school.region, town: '', subjects: me.subjects || [], grades: ['8', '9', '10', '11', '12'], ...stored }; U.logo = files.logo?.data || crest; U.signature = files.signature?.data || ''; }; let crest = '';
  const school = C => { const S = (U.profile?.subjects || []).concat(me.subjects || []), groups = [...new Set(S)].flatMap(s => [8, 9, 10, 11, 12].map(g => ({ key: `subject:g${g}-${slug(s)}`, label: `${g === 12 ? 'AS level' : `Grade ${g}`} ${s} (subject group)`, grade: g, name: g === 12 ? 'AS group' : `Grade ${g} group`, subject: s }))); U.school = [...C.sort((a, b) => a.grade - b.grade || String(a.name).localeCompare(b.name)).map(c => ({ key: `class:${c.id}`, label: `Class ${c.name}, all learners`, grade: c.grade, name: c.name })), ...groups]; };
  crest = await fetch(BRAND.school.logo).then(r => r.blob()).then(b => new Promise(y => { const r = new FileReader(); r.onload = () => y(r.result); r.readAsDataURL(b); })).catch(() => '');
  await Promise.all([
    watch({ doc: 'hubProfiles/' + id }, d => { stored = d && { ...d }; if (stored) delete stored.id; look(); }, 'profile'), watch({ col: `hubProfiles/${id}/files` }, l => { files = byId(l); look(); }, 'profile'), watch({ col: 'classes' }, l => school(l), 'school'),
    watch(mine('hubClasses'), l => { raw = l; l.forEach(c => follow(c.link)); join(); }, 'classes'), watch(mine('hubActivities'), l => { U.activities = l.sort((a, b) => b.at - a.at); }, 'activities'),
    watch(mine('hubSchemes'), l => { U.schemes = byId(l); }, 'schemes'), watch(mine('hubAssess'), l => { U.assess = byId(l); }, 'assess'), watch(mine('hubMarks'), l => { U.marks = byId(l); }, 'marks'), watch(mine('recordSheets'), l => { U.sent = byId(l); }, 'sent'),
    watch(mine('hubSyllabi'), l => { own.mine = l; syl(); }, 'syllabi'), watch({ col: 'hubSyllabi', where: [['shared', '==', true]] }, l => { own.shared = l; syl(); }, 'syllabi'), ...(U.principal ? [watch({ col: 'recordSheets', where: [['year', '>=', new Date().getFullYear() - 1]] }, l => { U.sheets = l.sort((a, b) => b.at - a.at); }, 'sheets')] : []),
    ...U.headOf.map(d => watch({ col: 'recordSheets', where: [['department', '==', d]] }, l => { dept[d] = l.filter(s => s.year >= new Date().getFullYear() - 1); U.sheets = Object.values(dept).flat().sort((a, b) => b.at - a.at); }, 'sheets')),
  ]); await Promise.all(raw.map(c => follow(c.link))); join(); tidy().catch(console.warn); U.connectAi = connectAi; if (localStorage.getItem('hub-ai')) ai(false).catch(console.warn);
}
/* the department of a class: from its subject, otherwise the department of the teacher. The head of that department can look at it. */
let home = ''; const dept = {}, department = c => departmentOf(c.subject) || home, tidy = () => { const l = raw.filter(c => (c.department || '') !== department(c)); return l.length ? write(l.map(c => ({ op: 'update', path: 'hubClasses/' + c.id, data: { department: department(c) } }))) : Promise.resolve(); };
const own = { mine: [], shared: [] }, syl = () => { U.syllabi = [...new Map([...own.shared, ...own.mine].map(s => [s.id, s])).values()]; setOwn(U.syllabi); };
export const signIn = async () => { }; export async function signOut() { window.parent.location.assign(new URL('../portal/login', document.baseURI)); }

/* the school year */
export const year = () => U.profile?.year || new Date().getFullYear();
export function calendar(y = year()) { const own = U.profile?.terms?.[y]?.map(t => [t.from, t.to]); return own && validTerms(own) ? { terms: own, sure: true, own: true } : defaultTerms(y); }
export const schoolWeeks = y => weeks(calendar(y).terms);
export const classById = id => U.classes.find(c => c.id === id);
export const className = c => `${c.subject} ${c.name}`;

const me = x => ({ ...clone(x), owner: U.user.uid, at: Date.now() }), fresh = () => crypto.randomUUID().replace(/-/g, '').slice(0, 20);
export const saveProfile = wrap(p => write([{ op: 'merge', path: 'hubProfiles/' + U.user.uid, data: clone(p) }]));
export const saveFile = wrap((k, data) => write([{ op: data ? 'set' : 'delete', path: `hubProfiles/${U.user.uid}/files/${k}`, data: { data } }]));
const save = c => wrap(async x => { const { id = fresh(), ...r } = clone(x); await write([{ op: 'set', path: `${c}/${id}`, data: me(r) }]); return id; });
const saveRaw = save('hubClasses'); export const saveClass = x => saveRaw({ ...x, department: department(x), ...(x.link ? { learners: [] } : {}) });
export const saveActivity = save('hubActivities');
export const saveScheme = wrap((id, x) => write([{ op: 'set', path: 'hubSchemes/' + id, data: me(x) }]));
const reach = c => !c.link ? '' : c.link.startsWith('class:') ? c.link.slice(6) : c.link;
/** The plan, and with it the dates of the coming tests, which the learners of the class and their parents may see. */
export const saveAssess = wrap((id, plan) => { const c = classById(id), ops = [{ op: 'set', path: 'hubAssess/' + id, data: me({ plan }) }]; if (c?.link) ops.push({ op: 'set', path: 'testDates/' + id, data: me({ audience: reach(c), subject: c.subject, className: c.name, teacherName: U.profile.teacher, year: c.year, items: plan.items.filter(i => i.date).map(i => ({ title: i.title, date: i.date, term: i.term, out: i.out })) }) }); return write(ops); });
export const saveMarks = wrap((id, change) => { const m = {}; for (const l in change) { m[l] = {}; for (const i in change[l]) m[l][i] = change[l][i] === null ? DEL : change[l][i]; } return write([{ op: 'merge', path: 'hubMarks/' + id, data: { owner: U.user.uid, at: Date.now(), m } }]); });
export const removeActivity = wrap(id => write([{ op: 'delete', path: 'hubActivities/' + id }]));
export const removeClass = wrap(id => write([...[['marks', 'hubMarks'], ['assess', 'hubAssess'], ['schemes', 'hubSchemes']].filter(([k]) => U[k][id]).map(([, c]) => ({ op: 'delete', path: `${c}/${id}` })), ...(classById(id)?.link && U.assess[id] ? [{ op: 'delete', path: 'testDates/' + id }] : []), { op: 'delete', path: 'hubClasses/' + id }]));
export const saveSyllabus = wrap(async s => { const themes = JSON.stringify(s.themes); if (themes.length > 9e5) throw Error('This syllabus is too long to save. Split it into two.'); const { id = fresh(), own, ...r } = s; await write([{ op: 'set', path: 'hubSyllabi/' + id, data: me({ ...r, themes, shared: !!s.shared }) }]); return id; });
export const removeSyllabus = wrap(id => write([{ op: 'delete', path: 'hubSyllabi/' + id }]));
export const setStatus = async () => { }, saveAi = async () => { }, loadUsage = async () => [], myUsage = async () => 0;
export const deleteAccount = async () => { throw Error('Your account belongs to the school portal. Speak to the school office.'); };

/* ---- the principal's approval ---- */
/** One page for each term: the plan, the list and the marks as they were when the teacher sent them. */
export const review = {
  state: (id, t) => U.sent[`${id}_t${t}`] || null,
  /** True when marks or columns of a sent term were changed afterwards. */
  changed(c, plan, marks, t) { const s = review.state(c.id, t); if (!s) return false; const k = plan.items.filter(i => i.term === t), pick = (P, M) => JSON.stringify([P.items.filter(i => i.term === t).map(i => [i.id, i.out, i.weight]), c.learners.map(l => k.map(i => M?.[l.id]?.[i.id] ?? null))]); return pick(plan, marks) !== pick(JSON.parse(s.plan), JSON.parse(s.marks)); },
  /** The principal needs nobody else: the same step sends and approves. */
  send: wrap(async (c, plan, marks, t, summary) => { if (!c.link) throw Error('Connect this class to a class of the school first, under Class details. Otherwise the marks cannot reach the learners.'); const ids = new Set(c.learners.map(l => l.id)); const sheet = me({ department: department(c), classId: c.id, term: t, state: 'submitted', note: '', link: c.link, subject: c.subject, className: c.name, grade: String(c.grade), year: c.year, teacherName: U.profile.teacher, learners: clone(c.learners), summary: summary || null, plan: JSON.stringify(plan), marks: JSON.stringify(Object.fromEntries(Object.entries(marks).filter(([l]) => ids.has(l)))) }), id = `${c.id}_t${t}`; await write([{ op: 'set', path: 'recordSheets/' + id, data: sheet }]); if (U.principal) await decide.approve({ ...sheet, id }); }),
};
const num = v => typeof v === 'number' && isFinite(v) ? Math.floor(v + .5 + 1e-9) : null;
/** What a learner sees of an approved term: the marks, what they are out of, and the totals as on the record sheet. */
export function reportOf(s, l) {
  const plan = JSON.parse(s.plan), m = JSON.parse(s.marks)[l.id] || {}, last = Math.max(...plan.items.map(i => i.term)), C = columns({ ...plan, record: { ...plan.record, hide: [], labels: plan.record?.labels || {} } }), line = k => ({ label: k.label, out: k.out ?? null, mark: k.kind === 'mark' || k.kind === 'exam' ? m[k.id] ?? null : k.kind === 'symbol' ? null : num(k.value?.(m)), total: !!k.formula }), use = k => !['extra', 'symbol'].includes(k.kind), r = termResult(plan, m, s.term), y = s.term === last ? yearResult(plan, m, m.exam) : null;
  return { classId: s.classId, term: s.term, year: s.year, subject: s.subject, className: s.className, grade: s.grade, teacherName: s.teacherName, source: plan.record?.ref || '', rows: C.filter(k => k.term === s.term && use(k)).map(line), yearRows: y ? C.filter(k => !k.term && use(k)).map(line) : [], percent: num(r.report ?? r.ca), symbol: r.symbol || '', promotion: y ? num(y.promotion) : null, missing: r.missing || 0 };
}
export const decide = {
  approve: wrap(async s => { const at = Date.now(), by = { decidedAt: at, decidedBy: U.user.uid, decidedByName: U.profile.teacher }, ops = s.learners.map(l => ({ op: 'set', path: `learners/${l.id}/reports/${s.id}`, data: { ...reportOf(s, l), approvedAt: at, approvedBy: U.user.uid, approvedByName: U.profile.teacher } })); for (let i = 0; i < ops.length; i += 400) await write(ops.slice(i, i + 400)); await write([{ op: 'update', path: 'recordSheets/' + s.id, data: { state: 'approved', note: '', ...by } }, log('marks.approved', `Term ${s.term} of ${s.subject} ${s.className} (${s.teacherName}) approved for ${s.learners.length} learners`, s)]); }),
  back: wrap((s, note) => write([{ op: 'update', path: 'recordSheets/' + s.id, data: { state: 'returned', note, decidedAt: Date.now(), decidedBy: U.user.uid, decidedByName: U.profile.teacher } }, log('marks.returned', `Term ${s.term} of ${s.subject} ${s.className} sent back to ${s.teacherName}: ${note}`, s)])),
};
const log = (type, summary, s) => ({ op: 'set', path: 'auditLogs/' + fresh(), data: { type, summary, details: { sheet: s.id }, actorUid: U.user.uid, actorName: U.profile.teacher, actorRole: 'principal', createdAt: '__now__' } });

/* ---- the AI: through the teacher's Google account on Teachers Hub, because the free plan of the school has no server ---- */
let fn = null, ready = null; const ai = ask => ready ||= (async () => {
  const c = window.TH; for (const f of ['app', 'auth', 'firestore', 'functions']) await script(`vendor/firebase-${f}-compat.js`); if (!firebase.apps.length) firebase.initializeApp(c.firebase); const au = firebase.auth(), db = firebase.firestore(); await new Promise(r => { const off = au.onAuthStateChanged(() => { off(); r(); }); });
  if (!au.currentUser) { if (!ask) throw Error('not connected'); const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await au.signInWithPopup(p); }
  const u = au.currentUser, ref = db.doc('users/' + u.uid), had = await ref.get(); if (!had.exists) await ref.set({ name: (u.displayName || u.email.split('@')[0]).slice(0, 80), email: u.email, status: 'waiting', at: Date.now() }); if (!had.exists || had.data().status !== 'approved') throw Error('Your Google account still has to be approved on Teachers Hub. Ask the administrator, then try again.');
  U.ai = (await db.doc('settings/ai').get()).data() || null; fn = firebase.app().functions(c.region); localStorage.setItem('hub-ai', '1');
})().catch(e => { ready = null; if (ask) throw e; });
const connectAi = async () => { await ai(true); emit('me'); };
export async function callServer(name, data) { await ai(true); try { return (await fn.httpsCallable(name, { timeout: 300000 })(data)).data; } catch (e) { throw Error(/^(internal|not-found|cors)/i.test(e.message) ? 'The AI server is not available now. You can write this yourself, or try again later.' : e.code === 'functions/deadline-exceeded' ? 'The AI service did not answer in time. Try again.' : e.message); } }
