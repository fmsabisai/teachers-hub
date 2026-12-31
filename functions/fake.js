/* Invented AI replies for the emulator. Never used on the live server. */
import fs from 'node:fs';
const reply = (d, status = 200) => new Response(JSON.stringify(d), { status });
export default async function fake(url, o = {}) {
  const key = o.headers?.['x-goog-api-key'] || o.headers?.['x-api-key'] || (o.headers?.Authorization || '').replace('Bearer ', ''); if (!/^(sk-ant-)?good/.test(key)) return reply({ error: { message: 'API key not valid' } }, 401);
  if (url.includes('/models') && !o.body) return reply(url.includes('googleapis') ? { models: [{ name: 'models/gemini-3-flash', supportedGenerationMethods: ['generateContent'] }] } : { data: [{ id: url.includes('openai') ? 'gpt-5' : 'claude-sonnet-5-6' }] });
  const b = JSON.parse(o.body), user = b.contents?.[0]?.parts?.[0]?.text || b.messages?.at(-1)?.content || ''; if (user.includes('MAKE-IT-FAIL')) return reply({ error: { message: 'overloaded' } }, 503);
  const kind = /"([a-z]+)-reply"/.exec(user)?.[1] || 'plan', f = new URL(`../tests/replies/${kind}.json`, import.meta.url), text = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '{"ok":true}';
  return reply(url.includes('googleapis') ? { candidates: [{ content: { parts: [{ text }] } }] } : url.includes('openai') ? { choices: [{ message: { content: text } }] } : { content: [{ type: 'text', text }] });
}
