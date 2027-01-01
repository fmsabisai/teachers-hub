/* The record sheet pages in a real browser, with tests/stub-store.js in place of Firebase. */
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { launch, wait } from '../tools/browser.mjs'; import { serve } from '../tools/serve.mjs'; import { officialPlan } from '../public/js/records.js';
const learners = [['Amukoto', 'Selma'], ['Haikali', 'Petrus'], ['Iipumbu', 'Ndapewa']].map(([surname, first], i) => ({ id: 'l' + i, surname, first, sex: '', number: '' })), plan = officialPlan('junior-secondary-computer-science', 8, 'Computer Science');
const DATA = { classes: [{ id: 'c1', subject: 'Computer Science', grade: '8', name: '8A', syllabus: 'junior-secondary-computer-science', year: 2027, learners, minutes: 40 }], assess: { c1: { plan } }, marks: { c1: { m: Object.fromEntries(learners.map(l => [l.id, { ...Object.fromEntries(plan.items.map(i => [i.id, i.out / 2])), exam: plan.exam.out / 2 }])) } } };
let site, browser, page; const errors = [], go = async h => { await page.evaluate(x => { location.hash = x; }, h); await wait(800); }, max = () => page.$$eval('#view thead tr:last-child > *', l => l.map(x => x.innerText.trim())), last = () => page.$eval('#view tbody tr td:last-child', x => x.innerText.trim());
before(async () => { site = await serve(); browser = await launch(); page = await browser.newPage(); await page.setViewport({ width: 1400, height: 900 }); page.on('pageerror', e => errors.push(e.message)); await page.evaluateOnNewDocument(t => { window.TH_TEST = t; }, DATA); await page.setRequestInterception(true); page.on('request', r => r.url().endsWith('/js/store.js') ? r.respond({ contentType: 'text/javascript', body: fs.readFileSync('tests/stub-store.js') }) : r.continue()); await page.goto(site.url, { waitUntil: 'networkidle0' }); });
after(async () => { await browser?.close(); site?.close(); });
test('the sheet of a class shows the NIED columns and the marks', async () => { await go('#/class/c1/record'); assert.equal((await max()).length, 25); assert.equal(await last(), '50'); });
test('adding and hiding a column changes the sheet', async () => {
  await page.click('[data-add="1"]'); await wait(300); assert.equal((await max()).length, 26); await page.evaluate(() => document.querySelector('#side [data-c=show]').click()); await wait(300); assert.equal((await max()).length, 25);
});
test('paper, title and arrangement follow the panel', async () => {
  await page.$eval('[data-v=title]', e => { e.value = 'Our own sheet'; e.onchange(); }); await page.$eval('[data-v=paper]', e => { e.value = 'A3'; e.onchange(); }); await wait(300); assert.match(await page.$eval('#view', x => x.innerText), /Our own sheet/); assert.ok(await page.$eval('#page .rs', x => parseFloat(x.style.width) > 1000));
  await page.$eval('[data-v=form]', e => { e.value = 'rows'; e.onchange(); }); await wait(300); assert.ok((await page.$$('#view tbody tr')).length >= 9);
});
test('every sheet in the library opens', async () => { await go('#/records'); const links = await page.$$eval('#main a[href^="#/records/"], main a[href^="#/records/"]', l => [...new Set(l.map(a => a.getAttribute('href')))]); assert.ok(links.length > 10); for (const h of links.slice(0, 40)) { await go(h); assert.ok(await page.$('#view table'), h); } });
test('nothing went wrong on the way', () => assert.deepEqual(errors, []));
