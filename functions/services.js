/* The AI services. Runs on the server only: the keys never reach a browser. */
const json = { 'Content-Type': 'application/json' }, GEM = 'https://generativelanguage.googleapis.com/v1beta';
const claude = key => ({ 'x-api-key': key, 'anthropic-version': '2023-06-01' });
export const SERVICES = {
  gemini: {
    prefs: [/^gemini-[\d.]+-flash$/, /^gemini-[\d.]+-pro$/, /flash/, /^gemini/],
    models: async key => ((await call(`${GEM}/models?pageSize=200`, { headers: { 'x-goog-api-key': key } })).models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, '')),
    ask: async (key, model, sys, user, max, wantJson) => {
      const send = extra => call(`${GEM}/models/${encodeURIComponent(model)}:generateContent`, { headers: { ...json, 'x-goog-api-key': key }, body: { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { temperature: .6, maxOutputTokens: max * 2, ...(wantJson ? { responseMimeType: 'application/json' } : {}), ...extra } } });
      /* Gemini 3 and later think for minutes unless told otherwise. A model that does not know the setting is asked without it. */
      const brief = +(/^gemini-(\d+)/.exec(model)?.[1] || 0) >= 3 ? { thinkingConfig: { thinkingLevel: 'low' } } : null; let d; const t0 = Date.now();
      try { d = await send(brief); } catch (e) { if (!brief || e.status !== 400) throw e; d = await send(null); }
      const n = d.usageMetadata || {}; console.log('gemini', model, Math.round((Date.now() - t0) / 1000) + 's', 'in', n.promptTokenCount, 'thinking', n.thoughtsTokenCount || 0, 'out', n.candidatesTokenCount, d.candidates?.[0]?.finishReason); /* sizes only, never the text */
      return (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
    },
  },
  openai: {
    prefs: [/^gpt-5(\.\d+)?$/, /^gpt-5/, /^gpt-4\.1$/, /^gpt-4o$/, /^gpt/],
    models: async key => ((await call('https://api.openai.com/v1/models', { headers: { Authorization: 'Bearer ' + key } })).data || []).map(m => m.id).filter(i => /^(gpt|o\d|chatgpt)/.test(i) && !/(audio|realtime|transcribe|tts|image|search|embedding|instruct|codex)/.test(i)),
    ask: async (key, model, sys, user, max, wantJson) => (await call('https://api.openai.com/v1/chat/completions', { headers: { ...json, Authorization: 'Bearer ' + key }, body: { model, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }], ...(wantJson ? { response_format: { type: 'json_object' } } : {}) } })).choices?.[0]?.message?.content || '',
  },
  anthropic: {
    prefs: [/^claude-sonnet/, /^claude-opus/, /^claude/],
    models: async key => ((await call('https://api.anthropic.com/v1/models?limit=100', { headers: claude(key) })).data || []).map(m => m.id),
    ask: async (key, model, sys, user, max, wantJson) => ((await call('https://api.anthropic.com/v1/messages', { headers: { ...json, ...claude(key) }, body: { model, max_tokens: max, system: sys + (wantJson ? '\nReply with one JSON object only, no other text.' : ''), messages: [{ role: 'user', content: user }] } })).content || []).filter(c => c.type === 'text').map(c => c.text).join(''),
  },
};
/** Errors carry a kind, so that a teacher reads what to do and never sees a key. */
export class ServiceError extends Error { constructor(kind, text, status = 0) { super(text); this.kind = kind; this.status = status; } }
let doFetch = (...a) => fetch(...a); export const useFetch = f => { doFetch = f; };
async function call(url, { headers = {}, body } = {}) {
  let r; try { r = await doFetch(url, { method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(280000) }); } catch (e) { throw new ServiceError('unavailable', e.name === 'TimeoutError' ? 'The AI service did not answer in time. Try again, or use another service.' : 'The AI service could not be reached. Try again in a while.'); }
  const t = await r.text(); let d = null; try { d = JSON.parse(t); } catch { /* not JSON */ }
  if (!r.ok) { const m = String(d?.error?.message || ''); console.warn('service', r.status, m.slice(0, 200));
    if (r.status === 401 || r.status === 403 || /api key not valid/i.test(m)) throw new ServiceError('key', 'The AI service refused the key. The administrator has to check it.');
    if (r.status === 429) throw new ServiceError('busy', 'The AI service has reached its limit for now. Wait a while, or use another service.');
    throw new ServiceError('unavailable', `The AI service returned an error (${r.status}). Try again, or use another service.`, r.status); }
  if (!d) throw new ServiceError('unavailable', 'The AI service sent an unreadable reply. Try again.'); return d;
}
export function pickModel(service, models, current = '') {
  if (current && models.includes(current)) return current; const l = [...models].sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));
  for (const re of SERVICES[service].prefs) { const m = l.find(x => re.test(x) && !/(preview|exp|tts|audio|image|embed|vision|nano|lite|search|live|latest)/i.test(x)); if (m) return m; } return l[0] || '';
}
