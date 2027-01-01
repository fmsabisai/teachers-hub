/* node tests/all.mjs          everything, with the Firebase emulators (needs Java 21 or newer)
   node tests/all.mjs logic    only what needs no emulator */
import { spawnSync } from 'node:child_process'; import fs from 'node:fs';
const LOGIC = ['logic', 'classlist', 'planning', 'content', 'records'], EMU = ['rules', 'functions', 'app'].filter(f => fs.existsSync(`tests/${f}.mjs`)), T = l => l.map(f => `tests/${f}.mjs`);
const run = (l, x = []) => spawnSync(process.execPath, ['--test', '--test-concurrency=1', '--test-reporter=spec', ...x, ...T(l)], { stdio: 'inherit' }).status, want = process.argv.slice(2);
if (process.env.FIRESTORE_EMULATOR_HOST) process.exit(run(want.length ? want : EMU)); const only = want.filter(w => EMU.includes(w)); let bad = 0; if (!want.length || want[0] === 'logic') bad = run(LOGIC); if (want[0] === 'logic') process.exit(bad); if (!want.length || want.includes('sheets')) bad = run(['sheets']) || bad; if (want.length && want.every(w => w === 'sheets')) process.exit(bad);
const r = spawnSync(`firebase emulators:exec --project demo-teachers-hub --only auth,firestore,functions "node tests/all.mjs ${only.join(' ')}"`, { shell: true, stdio: 'inherit' }); process.exit(bad || r.status);
