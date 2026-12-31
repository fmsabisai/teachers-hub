/* The server side of Teachers Hub: sends requests to the AI services with the administrator's keys and keeps count. */
import { createHash } from 'node:crypto'; import { initializeApp } from 'firebase-admin/app'; import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { onCall, HttpsError } from 'firebase-functions/v2/https'; import { SERVICES, ServiceError, pickModel, useFetch } from './services.js';
initializeApp(); const db = getFirestore(), CHIEF = process.env.FUNCTIONS_EMULATOR ? '258d8dc916db8cea2cafb6c3cd0cb0246efe061421dbd83ec3a350428cabda4f' : '19a28067a98f257cf148c40cebba7e8b4145e1c9930181ef53c78ab5dc911476', LIMIT = 40;
const opts = { region: 'europe-west1', timeoutSeconds: 300, memory: '256MiB', maxInstances: 10, concurrency: 40 };
if (process.env.FUNCTIONS_EMULATOR) useFetch(async (u, o) => (await import('./fake.js')).default(u, o)); /* tests never call a real service */
const isChief = a => createHash('sha256').update(String(a.token.email)).digest('hex') === CHIEF; /* the address itself is not in the code */
const google = q => { if (!q.auth || q.auth.token.firebase?.sign_in_provider !== 'google.com') throw new HttpsError('unauthenticated', 'Sign in first.'); return q.auth; };
const chief = q => { const a = google(q); if (!isChief(a) || !a.token.email_verified) throw new HttpsError('permission-denied', 'Only the administrator can do this.'); return a; };
const words = e => { if (e instanceof HttpsError) return e; if (e instanceof ServiceError) return new HttpsError(e.kind === 'busy' ? 'resource-exhausted' : e.kind === 'key' ? 'failed-precondition' : 'unavailable', e.message); console.error(e); return new HttpsError('internal', 'Something went wrong on the server. Try again.'); };
/** The day in Namibia (UTC+2). */
export const today = (t = Date.now()) => new Date(t + 7200000).toISOString().slice(0, 10);

/** One request to one service. data: { service, system, user, max } */
export const ask = onCall(opts, async q => {
  try {
    const a = google(q), { service, system, user } = q.data || {}, max = Math.min(16000, Math.max(500, +q.data?.max || 8000));
    if (!Object.hasOwn(SERVICES, service) || typeof system !== 'string' || typeof user !== 'string') throw new HttpsError('invalid-argument', 'The request is not complete.');
    if (system.length + user.length > 120000) throw new HttpsError('invalid-argument', 'This request is too long. Choose fewer objectives or shorter notes.');
    const [u, s, k] = await db.getAll(db.doc('users/' + a.uid), db.doc('settings/ai'), db.doc('secrets/ai'));
    if (u.data()?.status !== 'approved') throw new HttpsError('permission-denied', 'The administrator has to approve your account first.');
    const on = s.data()?.services?.[service], key = k.data()?.[service]; if (!on?.on || !on.model || !key) throw new HttpsError('failed-precondition', 'This AI service is not connected.');
    const limit = isChief(a) ? Infinity : s.data().limit ?? LIMIT, day = today(), ref = db.doc(`usage/${a.uid}_${day}`);
    /* counted before the request, so that many requests at the same moment cannot pass the limit */
    await db.runTransaction(async t => { const n = (await t.get(ref)).data()?.n || 0; if (n >= limit) throw new HttpsError('resource-exhausted', `You have used all ${limit} AI requests for today. You can continue tomorrow, or write it yourself now.`); t.set(ref, { uid: a.uid, day, n: n + 1, [service]: FieldValue.increment(1), at: Date.now() }, { merge: true }); });
    try { const text = await SERVICES[service].ask(key, on.model, system, user, max, true); if (!text) throw new ServiceError('unavailable', 'The AI service sent an empty reply. Try again, or use another service.'); return { text, model: on.model }; }
    catch (e) { await ref.update({ n: FieldValue.increment(-1), [service]: FieldValue.increment(-1) }).catch(() => { }); throw e; } /* a failed request does not count */
  } catch (e) { throw words(e); }
});
/** Checks a key and lists its models. Saves the key when the service accepts it. data: { service, key?, model? } */
export const connect = onCall(opts, async q => {
  try {
    chief(q); const { service, model } = q.data || {}; if (!Object.hasOwn(SERVICES, service)) throw new HttpsError('invalid-argument', 'Unknown service.');
    const given = String(q.data.key || '').trim(), key = given || (await db.doc('secrets/ai').get()).data()?.[service]; if (!key) throw new HttpsError('invalid-argument', 'Paste the key first.');
    const models = (await SERVICES[service].models(key)).slice(0, 120); if (!models.length) throw new HttpsError('failed-precondition', 'This key has no usable models.');
    const old = (await db.doc('settings/ai').get()).data()?.services?.[service], pick = pickModel(service, models, model || old?.model); if (given) await db.doc('secrets/ai').set({ [service]: given }, { merge: true });
    await db.doc('settings/ai').set({ services: { [service]: { on: true, model: pick, models, at: Date.now() } } }, { merge: true }); return { model: pick, models };
  } catch (e) { throw words(e); }
});
