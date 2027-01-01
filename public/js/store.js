/* Accounts and saved work. Everything is in Firestore; firestore.rules decides who may read and write it. */
import { clone } from './util.js'; import { script } from './ui.js'; import { defaultTerms, validTerms, weeks } from './calendar.js'; import { setOwn } from './syllabus.js';
export const U = { user: null, me: null, chief: false, profile: null, logo: '', logo2: '', signature: '', classes: [], plans: [], activities: [], schemes: {}, assess: {}, marks: {}, syllabi: [], ai: null, users: [], usage: [], school: null };
/** An edition inside a school portal sends a term to the principal here, see editions/okatana/store.js. */
export const review = null;
const BLANK = clone(U); let au, db, fn, offs = []; const subs = new Set(); export const onChange = f => subs.add(f); const emit = w => subs.forEach(f => f(w));
const MSG = { 'auth/popup-closed-by-user': 'The Google window was closed before you finished. Try again.', 'auth/cancelled-popup-request': 'The Google window was closed before you finished. Try again.', 'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site and try again.', 'auth/network-request-failed': 'There is no internet connection.', 'permission-denied': 'You have no access to this. Sign out and in again; if it stays, speak to the administrator.', unavailable: 'There is no internet connection. Try again when you are online.' };
const wrap = f => async (...a) => { try { return await f(...a); } catch (e) { throw Object.assign(Error(MSG[e.code] || e.message), { code: e.code }); } };
export async function start() {
  const c = window.TH; for (const f of ['app', 'auth', 'firestore', 'functions']) await script(`vendor/firebase-${f}-compat.js`);
  firebase.initializeApp(c.firebase); au = firebase.auth(); db = firebase.firestore(); fn = firebase.app().functions(c.region); if (c.emulator) { au.useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); db.useEmulator('127.0.0.1', 8080); fn.useEmulator('127.0.0.1', 5001); }
  await new Promise(r => { const off = au.onAuthStateChanged(() => { off(); r(); }); }); if (au.currentUser) await enter();
}
const leave = () => { offs.forEach(f => f()); offs = []; Object.assign(U, clone(BLANK)); setOwn([]); };
const watch = (q, f, w) => new Promise((y, n) => { let first = true; offs.push(q.onSnapshot(s => { f(s); if (first) { first = false; y(); } else emit(w); }, e => { if (first) n(e); else console.warn(w, e.code); })); });
const rows = s => s.docs.map(d => ({ id: d.id, ...d.data() })), map = s => Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
async function enter() {
  const u = au.currentUser; leave(); U.user = u; const ref = db.doc('users/' + u.uid); U.chief = await db.doc('chief/me').get().then(() => true, () => false); const had = await ref.get();
  if (!had.exists) await ref.set({ name: (u.displayName || u.email.split('@')[0]).slice(0, 80), email: u.email, status: U.chief ? 'approved' : 'waiting', at: Date.now() }); else if (U.chief && had.data().status !== 'approved') await ref.update({ status: 'approved' });
  let loaded = false; await watch(ref, s => { const was = U.me?.status; U.me = s.data() || null; if (loaded && was !== 'approved' && U.me?.status === 'approved') load().then(() => emit('me'), e => console.warn(e)); }, 'me'); loaded = true; if (U.me?.status === 'approved') await load();
}
async function load() {
  const id = U.user.uid, mine = c => db.collection(c).where('owner', '==', id), P = db.doc('profiles/' + id);
  await Promise.all([
    watch(P, s => { U.profile = s.data() || null; }, 'profile'), watch(P.collection('files'), s => { const f = map(s); U.logo = f.logo?.data || ''; U.logo2 = f.logo2?.data || ''; U.signature = f.signature?.data || ''; }, 'profile'),
    watch(mine('classes'), s => { U.classes = rows(s).sort((a, b) => b.year - a.year || a.subject.localeCompare(b.subject) || a.name.localeCompare(b.name, 'en', { numeric: true })); }, 'classes'),
    watch(mine('plans'), s => { U.plans = rows(s).sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.at - a.at); }, 'plans'), watch(mine('activities'), s => { U.activities = rows(s).sort((a, b) => b.at - a.at); }, 'activities'),
    watch(mine('schemes'), s => { U.schemes = map(s); }, 'schemes'), watch(mine('assess'), s => { U.assess = map(s); }, 'assess'), watch(mine('marks'), s => { U.marks = map(s); }, 'marks'),
    watch(db.collection('syllabi').where('owner', '==', id), s => { own.mine = rows(s); syl(); }, 'syllabi'), watch(db.collection('syllabi').where('shared', '==', true), s => { own.shared = rows(s); syl(); }, 'syllabi'),
    watch(db.doc('settings/ai'), s => { U.ai = s.data() || null; }, 'ai'), ...(U.chief ? [watch(db.collection('users'), s => { U.users = rows(s).sort((a, b) => b.at - a.at); }, 'users')] : []),
  ]);
}
const own = { mine: [], shared: [] }, syl = () => { U.syllabi = [...new Map([...own.shared, ...own.mine].map(s => [s.id, s])).values()]; setOwn(U.syllabi); };
export const signIn = wrap(async () => { const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await au.signInWithPopup(p); await enter(); });
export async function signOut() { leave(); await au.signOut(); emit('me'); }

/* the school year */
export const year = () => U.profile?.year || new Date().getFullYear();
export function calendar(y = year()) { const own = U.profile?.terms?.[y]?.map(t => [t.from, t.to]); return own && validTerms(own) ? { terms: own, sure: true, own: true } : defaultTerms(y); }
export const schoolWeeks = y => weeks(calendar(y).terms);
export const classById = id => U.classes.find(c => c.id === id);
export const className = c => `${c.subject} ${c.name}`;

export const saveProfile = wrap(async p => { const id = U.user.uid; await db.doc('profiles/' + id).set(clone(p), { merge: true }); if (p.teacher || p.school) await db.doc('users/' + id).update({ ...(p.teacher ? { name: p.teacher.slice(0, 80) } : {}), ...(p.school !== undefined ? { school: p.school.slice(0, 120), region: (p.region || '').slice(0, 40) } : {}) }); });
export const saveFile = wrap(async (k, data) => { const r = db.doc(`profiles/${U.user.uid}/files/${k}`); await (data ? r.set({ data }) : r.delete()); });
const save = c => wrap(async x => { const { id, ...r } = clone(x), ref = id ? db.doc(`${c}/${id}`) : db.collection(c).doc(); await ref.set({ ...r, owner: U.user.uid, at: Date.now() }); return ref.id; });
export const saveClass = save('classes'), savePlan = save('plans'), saveActivity = save('activities');
export const saveScheme = wrap(async (id, x) => { await db.doc('schemes/' + id).set({ ...clone(x), owner: U.user.uid, at: Date.now() }); });
export const saveAssess = wrap(async (id, plan) => { await db.doc('assess/' + id).set({ plan: clone(plan), owner: U.user.uid, at: Date.now() }); });
/** Saves only the marks that changed: { learner: { item: number | 'A' | null } }. null removes a mark; the item "exam" is the examination. */
export const saveMarks = wrap(async (id, change) => { const D = firebase.firestore.FieldValue.delete(), m = {}; for (const l in change) { m[l] = {}; for (const i in change[l]) m[l][i] = change[l][i] === null ? D : change[l][i]; } await db.doc('marks/' + id).set({ owner: U.user.uid, at: Date.now(), m }, { merge: true }); });
export const removePlan = wrap(id => db.doc('plans/' + id).delete()), removeActivity = wrap(id => db.doc('activities/' + id).delete());
export const removeClass = wrap(async id => { for (const c of ['marks', 'assess', 'schemes']) if (U[c][id]) await db.doc(`${c}/${id}`).delete(); await db.doc('classes/' + id).delete(); });
export const saveSyllabus = wrap(async s => { const themes = JSON.stringify(s.themes); if (themes.length > 9e5) throw Error('This syllabus is too long to save. Split it into two.'); const { id, own, ...r } = s, ref = id ? db.doc('syllabi/' + id) : db.collection('syllabi').doc(); await ref.set({ ...clone({ ...r, themes: '' }), themes, shared: !!s.shared, owner: U.user.uid, at: Date.now() }); return ref.id; });
export const removeSyllabus = wrap(id => db.doc('syllabi/' + id).delete());
/* administrator */
export const setStatus = wrap((id, status) => db.doc('users/' + id).update({ status }));
export const saveAi = wrap(x => db.doc('settings/ai').set(clone(x), { merge: true }));
export const loadUsage = wrap(async () => { U.usage = rows(await db.collection('usage').orderBy('at', 'desc').limit(300).get()); return U.usage; });
export const myUsage = wrap(async () => { const day = new Date(Date.now() + 7200000).toISOString().slice(0, 10); return (await db.doc(`usage/${U.user.uid}_${day}`).get()).data()?.n || 0; });
export async function callServer(name, data) { try { return (await fn.httpsCallable(name, { timeout: 300000 })(data)).data; } catch (e) { throw Error(/^(internal|not-found|cors)/i.test(e.message) || e.code === 'functions/not-found' ? 'The AI server is not available yet. You can write this yourself, or try again later.' : e.code === 'functions/deadline-exceeded' ? 'The AI service did not answer in time. Try again.' : e.message); } }
/** Removes everything this teacher made, and then the account. */
export const deleteAccount = wrap(async () => {
  const u = au.currentUser, id = u.uid; if (Date.now() - Date.parse(u.metadata.lastSignInTime) > 24e4) await u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
  for (const c of ['marks', 'assess', 'schemes', 'plans', 'activities', 'syllabi', 'classes']) { const s = await db.collection(c).where('owner', '==', id).get(); for (const d of s.docs) await d.ref.delete(); }
  for (const f of ['logo', 'logo2', 'signature']) await db.doc(`profiles/${id}/files/${f}`).delete(); await db.doc('profiles/' + id).delete(); offs.forEach(f => f()); offs = []; await db.doc('users/' + id).delete(); await u.delete(); leave(); emit('me');
});
