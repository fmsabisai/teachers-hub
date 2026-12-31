/* Films every guide in the real app, against the Firebase emulators. All people, schools and marks are invented.
   node tools/guide/capture.mjs      writes pictures and steps.json to tests/shots/guide (not in the repository) */
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import ExcelJS from 'exceljs';
if (!process.env.FIRESTORE_EMULATOR_HOST) process.exit(spawnSync('firebase emulators:exec --project demo-teachers-hub --only auth,firestore,functions "node tools/guide/capture.mjs"', { shell: true, stdio: 'inherit' }).status);
const { studio } = await import('../session.mjs'), { wait } = await import('../browser.mjs'), { useTestRules } = await import('../../tests/testrules.mjs');
const OUT = 'tests/shots/guide', P = 'demo-teachers-hub', H = { Authorization: 'Bearer owner' }; fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${P}/databases/(default)/documents`, { method: 'DELETE' }); await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${P}/accounts`, { method: 'DELETE', headers: H }); await useTestRules(P);
const S = await studio(), VIEW = { width: 1280, height: 720, deviceScaleFactor: 2 }, open = async (who, o) => { const p = await S.device(who, o); await p.setViewport(VIEW); return p; };
const A = await open('admin', { email: 'admin@example.com' }), T = await open('selma'), guides = []; let G = null;
const guide = (id, title, about) => { guides.push(G = { id, title, about, steps: [] }); console.log('guide', id); };
const calm = p => p.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.className = ''; document.activeElement?.blur?.(); });
/** One step: the screen before the action with the place to look at, then the action. opt.after also keeps the screen after it. */
async function step(p, say, sel, opt = {}) {
  let box = null; if (!opt.toast) await calm(p); await wait(250);
  if (sel) { await p.waitForSelector(sel, { timeout: 15000 }); box = await p.evaluate((s, t) => { const e = [...document.querySelectorAll(s)].find(x => x.getClientRects().length && (!t || x.textContent.includes(t))); if (!e) return null; const r0 = e.getBoundingClientRect(); if (r0.top < 70 || r0.bottom > innerHeight - 20) e.scrollIntoView({ block: r0.height > innerHeight - 100 ? 'start' : 'center', behavior: 'instant' }); if (r0.height > innerHeight - 100) scrollBy(0, -80); const r = e.getBoundingClientRect(), x = Math.max(4, r.left), y = Math.max(4, r.top); return [x, y, Math.min(innerWidth - 4, r.right) - x, Math.min(innerHeight - 4, r.bottom) - y].map(Math.round); }, sel, opt.text || ''); if (!box) throw Error(`${G.id}: nothing to show for ${sel} ${opt.text || ''}`); }
  await wait(opt.wait || 250); const n = String(G.steps.length + 1).padStart(2, '0'), img = `${G.id}-${n}.png`, s = { say, img, box, kind: opt.kind || (opt.act || opt.tap ? 'click' : 'look') }; await p.screenshot({ path: `${OUT}/${img}` }); G.steps.push(s);
  if (opt.tap) await p.tap(sel, opt.text || ''); if (opt.act) await opt.act(); if (opt.see) await p.see(opt.see);
  if (opt.after) { await wait(300); s.after = `${G.id}-${n}b.png`; await p.screenshot({ path: `${OUT}/${s.after}` }); }
}
const picture = async (say, name) => { G.steps.push({ say, img: name, box: null, kind: 'look', made: true }); };
const typed = (p, sel, v) => ({ kind: 'type', after: true, act: () => p.fill(sel, v) }), save = (p, f, get) => p.files(get).then(x => { fs.writeFileSync(`${OUT}/${f}`, x.data); return x; });

const topic = async () => { const v = await T.$eval('#pick select', s => [...s.options].find(o => /basic hand tools/i.test(o.textContent) || /basic hand tools/i.test(o.parentElement.label || ''))?.value); if (!v) throw Error('topic'); await T.fill('#pick select', v); await wait(300); };
/* the administrator is there first */
await A.enter(); await A.see('Welcome to Teachers Hub'); for (const [k, v] of [['#teacher', 'The Administrator'], ['#school', 'Example Head Office'], ['#region', 'Khomas'], ['#town', 'Windhoek']]) await A.fill(k, v); await A.tap('#f .btn.primary'); await A.see('Workspace overview');

guide('start', 'Sign in and set up', 'Open Teachers Hub for the first time and enter your details.');
await step(T, 'Open teachers-hub-na.web.app on a computer, tablet or phone. There is nothing to install.');
await step(T, 'Press Continue with Google and choose your own Google account. You do not need a new password.', '#in', { act: () => T.enter() }); await T.see('Waiting for approval');
await step(T, 'The administrator approves every new teacher. This page opens by itself as soon as that is done.', '.in');
await A.go('#/admin'); await A.see('Selma Example');
guide('admin', 'For the administrator', 'Approve teachers, connect the AI and watch how much it is used.');
await step(A, 'Open Administration. Only the administrator sees this tab. New teachers are at the top of the list.', '.tabs a[data-k=admin]');
await step(A, 'Check the name and the email address, then press Approve. The teacher can start at once.', '[data-s=approved]', { tap: true, after: true, see: 'Close account' });
await step(A, 'Close account shuts a teacher out without deleting any work. You can open the account again later.', '[data-s=blocked]');
await step(A, 'Open AI connections to switch on the writing help.', '.sub a', { text: 'AI connections', tap: true, see: 'Not connected' });
await step(A, 'Get a key from the maker of the AI and paste it here. It is kept on the server, and nobody can read it again.', '[data-k=gemini] [data-key]', typed(A, '[data-k=gemini] [data-key]', 'good-1'));
await step(A, 'Press Connect. The key is tested before it is saved.', '[data-k=gemini] [data-go]', { tap: true, see: 'Gemini is connected' }); await wait(900);
await step(A, 'Connected. One service is enough, and Gemini has a free allowance. ChatGPT and Claude are optional.', '[data-k=gemini]');
await A.fill('[data-k=anthropic] [data-key]', 'sk-ant-good-2'); await A.tap('[data-k=anthropic] [data-go]'); await A.see('Claude is connected'); await wait(900);
await step(A, 'Set how many AI requests each teacher may make in a day. This keeps the cost under control.', '#limit');

G = guides[0]; await T.see('Welcome to Teachers Hub'); await T.fill('#teacher', '');
await step(T, 'Type your name as it should be printed on your documents.', '#teacher', typed(T, '#teacher', 'Ms S. Example'));
await T.fill('#school', 'Example Combined School'); await T.fill('#region', 'Oshana'); await T.fill('#town', 'Oshakati');
await step(T, 'Add your school, your region and your town. Then press Continue.', '#f .btn.primary', { tap: true, see: 'Get started' });
await step(T, 'This is your workspace. Get started shows the four things to do first.', '.steps');

guide('settings', 'School logo, grades and term dates', 'Make every document carry your school details.');
await step(T, 'Open Settings with the gear at the bottom left.', '.rail a[data-k=settings]', { tap: true, see: 'School logo' });
const logo = Buffer.from(await T.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 240; const x = c.getContext('2d'); x.fillStyle = '#16835D'; x.beginPath(); x.arc(120, 120, 116, 0, 7); x.fill(); x.strokeStyle = '#F2B632'; x.lineWidth = 10; x.beginPath(); x.arc(120, 120, 98, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.font = 'bold 84px Arial'; x.textAlign = 'center'; x.fillText('ECS', 120, 150); return c.toDataURL().split(',')[1]; }), 'base64'); fs.writeFileSync(`${OUT}/logo.png`, logo);
await step(T, 'Choose a picture of your school logo. It is printed at the top of every document.', '.file label.btn', { act: async () => { await (await T.$('[data-up=logo]')).uploadFile(`${OUT}/logo.png`); await T.see('Picture saved'); }, after: true });
await step(T, 'Tick the grades that you teach.', '[name=g][value="5"]', { tap: true, after: true });
await T.fill('#year', '2027'); await step(T, 'Set the year you are working in, and compare the term dates with the ministry calendar at your school.', '#year');
await step(T, 'Press Save changes.', '#f .btn.primary', { tap: true, see: 'Changes saved', after: true });

guide('class', 'Create a class and add the learners', 'Use the Excel template to bring in a whole class list at once.');
await T.go('#/classes'); await T.see('No classes in 2027');
await step(T, 'Open Classes and press Create class. Make one class for each subject and group.', '#new', { tap: true, see: 'Length of a lesson' });
await T.fill('#grade', '5'); await step(T, 'Choose the grade. The list then shows all NIED syllabuses for that grade.', '#syl', { kind: 'type', after: true, act: () => T.fill('#syl', 'senior-primary-design-and-technology') });
await step(T, 'Type the name of the group, for example 5A, and press Create class.', '#name', typed(T, '#name', '5A')); await T.tap('dialog .btn.primary'); await T.see('No learners yet');
let x; await step(T, 'Download the class list template. It is an Excel file with the name of your class.', '#tpl', { act: async () => { x = await save(T, 'template.xlsx', () => T.tap('#tpl')); } });
const names = [['Amukoto', 'Petrus', 'M'], ['Beukes', 'Chantell', 'F'], ['Haufiku', 'Maria', 'F'], ['Iipinge', 'Tomas', 'M'], ['Kandjii', 'Uerikua', 'F'], ['Muyunda', 'Joseph', 'M'], ['Nangolo', 'Selma', 'F'], ['Ndjamba', 'Paulus', 'M'], ['Shikongo', 'Anna', 'F'], ['Swartz', 'Ricardo', 'M'], ['Tjiueza', 'Vemuna', 'F'], ['Uushona', 'Simon', 'M']], wb = new ExcelJS.Workbook(); await wb.xlsx.load(x.data); const ws = wb.worksheets[0];
names.forEach((r, i) => [...r, String(2701 + i)].forEach((v, k) => { ws.getRow(6 + i).getCell(2 + k).value = v; })); await wb.xlsx.writeFile(`${OUT}/list.xlsx`);
const cell = (r, c) => { const v = ws.getRow(r).getCell(c).value; return v == null ? '' : String(v.richText ? v.richText.map(t => t.text).join('') : v); }; fs.writeFileSync(`${OUT}/sheet.json`, JSON.stringify(Array.from({ length: 19 }, (_, r) => Array.from({ length: 5 }, (_, c) => cell(r + 1, c + 1)))));
await picture('Fill in the surname, first names, sex and admission number. You can paste a list that you already have. Then save the file.', 'made-sheet.png');
await step(T, 'Press Upload class list and choose the file that you saved.', '.tools label.btn', { act: async () => { await (await T.$('#up')).uploadFile(`${OUT}/list.xlsx`); await T.see('Check the class list'); } });
await step(T, 'Check the list before it is saved. Anything that looks wrong is pointed out here.', 'dialog', {}); await step(T, 'Press Save.', '#ok', { tap: true, see: 'Class list saved' });
await step(T, 'The class list is ready, in alphabetical order. Only you can see it.', 'table');

guide('scheme', 'Scheme of work', 'Draft the whole year from the syllabus in one step.');
await step(T, 'In your class, open Scheme of work.', '.sub a', { text: 'Scheme of work', tap: true, see: 'No scheme of work yet' });
await step(T, 'Press Draft from the syllabus. If you have a Word scheme from last year, you can upload that instead.', '#draft', { tap: true, see: 'Scheme of work ready' });
await step(T, 'The competencies are spread over the school weeks of the year, with the dates.', '.scroll');
await step(T, 'Every cell can be changed. Click in it and type. Your work is saved as you go.', 'textarea[data-k=activities]', typed(T, 'textarea[data-k=activities]', 'Visit the school workshop and make a list of safety rules'));
await step(T, 'Suggest activities lets the AI fill the empty activity cells of this term. Read them and change what does not fit.', '#sug', { tap: true, see: 'rows were filled' }); await wait(800);
await step(T, 'Download the scheme as Word or PDF for your file.', '[data-x=pdf]', { act: () => save(T, 'scheme.pdf', () => T.tap('[data-x=pdf]')) });
await picture('The printed scheme of work carries your school name and logo.', 'made-scheme.png');

guide('plan', 'Assessment plan', 'Decide what counts, and when it is written.');
await step(T, 'Open Assessment plan in your class. For many subjects the plan of the syllabus is already filled in.', '.sub a', { text: 'Assessment plan', tap: true }); await T.see('section 10.4');
await step(T, 'Each line is a task or a test, with the marks it is out of. Compare it with your syllabus and change what your school does differently.', '.scroll');
await step(T, 'When it is right, press Use this plan. It then appears in your mark sheet.', '.btn.primary', { text: 'Use this plan', tap: true }); await wait(1500);
await step(T, 'Press Fill in dates to spread the assessments over the term. You can change every date.', '#dates', { tap: true, after: true }); await wait(1500);
await step(T, 'Download the plan for your file or for your head of department.', '[data-x=pdf]', { act: () => save(T, 'plan.pdf', () => T.tap('[data-x=pdf]')) });
await picture('The assessment plan is ready to print.', 'made-plan.png');

guide('lesson', 'Write a lesson plan with AI', 'From a syllabus competency to a complete lesson plan.');
await T.go('#/home'); await T.see('Workspace overview'); await step(T, 'On the home page, press Create lesson.', '.page-head .btn.primary', { act: () => T.go('#/lesson/new') }); await T.see('Create lesson');
await step(T, 'Choose the class and the date.', '#date', typed(T, '#date', '2027-02-10'));
await topic(); await step(T, 'Choose the topic, and tick the competencies for this lesson. They come from the NIED syllabus of your class.', '.objectives input', { tap: true, after: true });
await step(T, 'Tick the teaching aids that you really have. You can also add wishes, or paste text from your textbook.', '#aids');
await T.fill('#wishes', 'Group work with real tools from the school workshop'); await step(T, 'Press Write with AI. This can take from a few seconds to a few minutes.', '#go', { tap: true }); await T.waitForFunction(() => document.querySelectorAll('.ai button').length === 2 && !document.body.innerText.includes('Writing…') && /Shown below/.test(document.body.innerText));
await step(T, 'When more than one AI is connected, each one writes its own version. Press the one that you like best.', '.ai');
await step(T, 'Read the plan and make it yours. Every part can be changed, and the AI can make mistakes.', '.plan-table');
await step(T, 'Learner notes, tasks and a memorandum are written with the plan.', '[data-f="notes"]'); await step(T, 'Download the plan as Word or PDF.', '[data-x=pdf]', { act: () => save(T, 'lesson.pdf', () => T.tap('[data-x=pdf]')) });
await picture('The lesson plan, ready for your file.', 'made-lesson.png');

guide('activity', 'Activity with memorandum', 'A task or a test, with the answers and the marks.');
await T.go('#/assessments'); await T.see('Dates'); await step(T, 'Open Assessments. Find the task in the list and press Create activity.', 'tr:nth-child(2) td .btn.small', { text: 'Create activity', tap: true }); await T.see('Belongs to');
await step(T, 'The title, the marks and the date come from your assessment plan.', '#top');
await topic(); await step(T, 'Tick the competencies that you want to assess.', '.objectives input', { tap: true, after: true });
await step(T, 'Press Write activity and memorandum. You can also type your own questions.', '#go', { tap: true }); await T.see('Marks add up');
await step(T, 'The app checks that the marks of the questions add up to the total.', '#check .note');
await step(T, 'Change the questions and the answers as you like.', '[data-q="1"]'); await wait(1200);
await step(T, 'Learner copy gives you the paper for the class. Memorandum gives you the answers for marking.', '[data-d=learner][data-x=pdf]', { act: async () => { await save(T, 'learner.pdf', () => T.tap('[data-d=learner][data-x=pdf]')); await save(T, 'memo.pdf', () => T.tap('[data-d=memo][data-x=pdf]')); } });
await picture('On the left the learner copy, on the right the memorandum.', 'made-activity.png');

guide('marks', 'Enter marks and print the mark sheet', 'Percentages and symbols are worked out for you.');
await T.go('#/classes'); await step(T, 'Open Classes and press Marks next to the class.', 'td.act .btn', { tap: true }); await T.see('Class average', 8000).catch(() => { }); await T.tap('[data-t="1"]');
const put = (r, c, v) => T.fill(`[data-r="${r}"][data-c="${c}"]`, v), base = [15, 11, 17, 9, 14, 12, 18, 7, 16, 10, 13, 15];
await put(0, 0, String(base[0])); /* the averages appear with the first mark and move the table */
await step(T, 'Choose the term and type the marks. Press Enter to move down to the next learner.', '[data-r="1"][data-c="0"]', { kind: 'type', after: true, act: async () => { for (let i = 1; i < 5; i++) await put(i, 0, String(base[i])); } });
for (let i = 5; i < 12; i++) await put(i, 0, String(base[i])); for (let i = 0; i < 12; i++) { const v = Math.round(base[i] * .75); await put(i, 1, String(Math.min(15, v + (i % 3) - 1))); await put(i, 2, String(Math.min(15, v + (i % 2) + 1))); }
await step(T, 'Type A when a learner was absent. An absent or an empty mark is never counted as zero.', '[data-r="3"][data-c="2"]', { kind: 'type', after: true, act: () => put(3, 2, 'A') });
await step(T, 'A mark that is higher than the total is shown in red, so typing mistakes are easy to see.', '[data-r="5"][data-c="1"]', { kind: 'type', after: true, act: () => put(5, 1, '111') }); await put(5, 1, '11');
await step(T, 'The class average, the highest and the lowest mark are worked out while you type.', '#stat'); await step(T, 'The term percentage and the symbol are at the end of each row.', 'tbody tr:nth-child(3) .sum'); await wait(1200);
await step(T, 'Download the mark sheet as Excel, PDF or Word.', '[data-x=pdf]', { act: () => save(T, 'marks.pdf', () => T.tap('[data-x=pdf]')) });
await picture('The mark sheet, ready to print and sign.', 'made-marks.png');

guide('find', 'Syllabuses and search', 'Look up any NIED syllabus and find your own work.');
await T.go('#/syllabuses'); await T.see('178 shown'); await step(T, 'Open Syllabuses. 178 NIED syllabuses are built in, from Pre-Primary to AS level.', '.page-head');
await step(T, 'Search for a subject, or choose a grade.', '#q', typed(T, '#q', 'biology')); await step(T, 'Open a syllabus to read its topics and competencies.', 'td a.main', { text: 'Biology', tap: true, see: 'Learners will' }); await step(T, 'The original document of NIED is always the one that counts.', '.syl');
await step(T, 'The search box at the top finds classes, learners, lessons and syllabuses.', '#find', typed(T, '#find', 'shikon')); await wait(300);

/* single pictures for the front page, the poster and the presentation */
await T.go('#/home'); await T.see('Class overview'); await calm(T); await wait(500); await T.screenshot({ path: `${OUT}/home.png` });
const cid = await T.$eval('td a.main[href^="#/class/"]', a => a.getAttribute('href').split('/')[2]); await T.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await T.reload({ waitUntil: 'domcontentloaded' }); await T.see('Workspace overview');
for (const [n, h] of [['home', '#/home'], ['marks', `#/class/${cid}/marks/1`], ['lessons', '#/lessons'], ['class', `#/class/${cid}`]]) { await T.go(h); await wait(700); await calm(T); await T.screenshot({ path: `${OUT}/phone-${n}.png` }); }
const order = ['start', 'settings', 'class', 'scheme', 'plan', 'lesson', 'activity', 'marks', 'find', 'admin']; guides.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
fs.writeFileSync(`${OUT}/steps.json`, JSON.stringify(guides, null, 1)); console.log(guides.map(g => `${g.id} ${g.steps.length}`).join(', '), 'errors:', S.errors); await S.close(); process.exit(0);
