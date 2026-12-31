import assert from 'node:assert/strict'; import test from 'node:test'; import X from 'exceljs';
import { template, readList, mergeLearners } from '../public/js/classlist.js';
const book = async rows => { const w = new X.Workbook(), s = w.addWorksheet('x'); rows.forEach(r => s.addRow(r)); return w.xlsx.writeBuffer(); };
test('the filled template comes back the same', async () => {
  const learners = [{ surname: 'Amukoto', first: 'Ndapewa', sex: 'F', number: '0012' }, { surname: '!Naruseb', first: 'Ricky', sex: 'M', number: '' }], r = await readList(X, await template(X, { school: 'Test School', learners }));
  assert.equal(r.learners.length, 2); assert.deepEqual(r.problems, []); assert.equal(r.learners.find(l => l.surname === 'Amukoto').number, '0012'); assert.ok(r.learners[0].id !== r.learners[1].id);
});
test('the empty template says that it is empty', async () => { await assert.rejects(readList(X, await template(X)), /no learners/); });
test('swapped columns, blank rows, duplicates and wrong values', async () => {
  const r = await readList(X, await book([['My class'], [], ['First Name', 'Gender', 'Surname'], ['Anna', 'girl', 'Shikongo'], [], ['Anna', 'f', 'Shikongo'], ['Petrus', 'x', 'Haufiku'], ['', 'M', ''], ['Only', 'M', '']]));
  assert.deepEqual(r.learners.map(l => l.surname), ['', 'Haufiku', 'Shikongo', 'Shikongo']); assert.equal(r.problems.length, 4); assert.ok(r.problems.some(p => /also in row 4/.test(p.text)));
});
test('one column with full names', async () => { const r = await readList(X, await book([['No', 'Name of learner'], [1, 'Nghipandulwa Maria Selma'], [2, 'van Wyk, Jan']])); assert.deepEqual(r.learners.map(l => [l.surname, l.first]), [['Nghipandulwa', 'Maria Selma'], ['van Wyk', 'Jan']]); assert.ok(r.split); });
test('wrong files are refused in words', async () => { await assert.rejects(readList(X, new Uint8Array([0xD0, 0xCF, 1, 2])), /old Excel/); await assert.rejects(readList(X, new TextEncoder().encode('a,b')), /not an Excel/); await assert.rejects(readList(X, await book([['a', 'b'], [1, 2]])), /heading row/); });
test('uploading again keeps the ids of learners', () => {
  const m = mergeLearners([{ id: 'a', surname: 'Shikongo', first: 'Anna', sex: 'F', number: '7' }, { id: 'b', surname: 'Gone', first: 'Away' }], [{ id: 'n1', surname: 'Shikongo-Paulus', first: 'Anna', number: '7' }, { id: 'n2', surname: 'New', first: 'Boy' }]);
  assert.equal(m.list.find(l => l.number === '7').id, 'a'); assert.equal(m.added, 1); assert.deepEqual(m.gone.map(l => l.id), ['b']);
});
