/* The real rules with admin@example.com as the administrator, for the emulator. */
import fs from 'node:fs'; import { createHash } from 'node:crypto';
export const testRules = () => { const s = fs.readFileSync('firestore.rules', 'utf8'), t = s.replace(/toHexString\(\).lower\(\) == '[0-9a-f]{64}'/, `toHexString().lower() == '${createHash('sha256').update('admin@example.com').digest('hex')}'`); if (s === t) throw Error('The administrator was not found in firestore.rules.'); return t; };
export const useTestRules = async project => { const r = await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${project}:securityRules`, { method: 'PUT', body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: testRules() }] } }) }); if (!r.ok) throw Error(await r.text()); };
