/* Requests to the AI go through the server, which holds the keys. No key is ever in this page. */
import { U, callServer } from './store.js'; import { parseJson } from './util.js';
export const SERVICES = { gemini: { label: 'Gemini', maker: 'Google', where: 'https://aistudio.google.com/apikey', start: 'AIza', note: 'Has a free allowance.' }, openai: { label: 'ChatGPT', maker: 'OpenAI', where: 'https://platform.openai.com/api-keys', start: 'sk-', note: 'Billed by OpenAI, separately from ChatGPT Plus.' }, anthropic: { label: 'Claude', maker: 'Anthropic', where: 'https://platform.claude.com/settings/keys', start: 'sk-ant-', note: 'Billed by Anthropic, separately from Claude.ai plans.' } };
export const connected = () => Object.keys(SERVICES).filter(s => U.ai?.services?.[s]?.on && U.ai.services[s].model).map(s => ({ slug: s, label: SERVICES[s].label, model: U.ai.services[s].model }));
export async function askJson(service, system, user, max) { const r = await callServer('ask', { service, system, user, max }); return { data: parseJson(r.text), model: r.model }; }
/** All chosen services at the same time. on(slug, { data } | { error }) is called as each one answers. */
export const askAll = (services, system, user, max, on) => Promise.all(services.map(async s => { try { on(s, await askJson(s, system, user, max)); } catch (e) { on(s, { error: e.message }); } }));
