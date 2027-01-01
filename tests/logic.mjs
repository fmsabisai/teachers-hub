import assert from 'node:assert/strict'; import test from 'node:test';
import { presetFor, termResult, yearResult, symbol, checkMark, isSenior } from '../public/js/marks.js';
const fill = (plan, f) => Object.fromEntries(plan.items.map(i => [i.id, f(i)]));
const sum = (p, t, kind) => p.items.filter(i => i.term === t && (!kind || i.kind === kind)).reduce((a, i) => a + i.weight, 0);

test('Design and Technology follows the tables in the syllabus', () => {
  const g5 = presetFor('Design and Technology', 5), g6 = presetFor('Design and Technology', 6), g7 = presetFor('Design and Technology', 7);
  for (const p of [g5, g6, g7]) { assert.equal(sum(p, 1), 100); assert.equal(sum(p, 2), 100); assert.equal(p.source, 'syllabus'); assert.equal(p.exam.out, 100); }
  assert.equal(sum(g5, 3), 70); assert.equal(sum(g6, 3), 70); assert.equal(sum(g7, 3), 80);
});
test('English Second Language: 100 CA marks a term, with the test on top', () => {
  const a = presetFor('English Second Language', 4), b = presetFor('English Second Language', 7);
  for (const p of [a, b]) for (const t of [1, 2, 3]) assert.equal(sum(p, t, 'ca'), 100);
  assert.deepEqual([sum(a, 1, 'test'), sum(a, 2, 'test'), sum(a, 3, 'test')], [25, 30, 0]);
  assert.deepEqual([sum(b, 1, 'test'), sum(b, 2, 'test'), sum(b, 3, 'test')], [50, 60, 0]);
  assert.equal(a.exam.out, 50); assert.equal(b.exam.out, 100);
  assert.equal(b.items.find(i => i.title === 'Longer piece').out, 20); assert.equal(a.items.find(i => i.title === 'Longer piece').out, 10);
});
test('other subjects get a starting plan that says it is not from the syllabus', () => { const p = presetFor('Robotics', 9); assert.equal(p.source, 'starter'); assert.equal(sum(p, 1), 100); });
test('full marks are 100, half marks are 50', () => {
  for (const [s, g] of [['Design and Technology', 7], ['English Second Language', 4], ['English Second Language', 6]]) { const p = presetFor(s, g);
    assert.equal(yearResult(p, fill(p, i => i.out), p.exam.out).promotion, 100); const h = yearResult(p, fill(p, i => i.out / 2), p.exam.out / 2); assert.equal(h.promotion, 50); assert.equal(h.symbol, 'D'); assert.equal(h.missing, 0); }
});
test('English report mark is CA plus test over 125', () => { const p = presetFor('English Second Language', 5), r = termResult(p, fill(p, i => i.kind === 'test' ? 0 : i.out), 1); assert.equal(r.ca, 100); assert.equal(r.report, 80); });
test('missing and absent marks are not zero', () => {
  const p = presetFor('Design and Technology', 5), first = p.items.filter(i => i.term === 1);
  const r = termResult(p, { [first[0].id]: first[0].out * .8, [first[1].id]: 'A' }, 1); assert.equal(r.report, 80); assert.equal(r.missing, first.length - 1); assert.equal(r.absent, 1);
  const none = termResult(p, {}, 1); assert.equal(none.report, null); assert.equal(yearResult(p, {}, null).promotion, null);
  assert.equal(termResult(p, { [first[0].id]: 0 }, 1).report, 0);
});
test('extra activities are averaged into their column', () => {
  const p = presetFor('Design and Technology', 5), i = p.items.find(x => x.term === 1); p.items.push({ ...i, id: 'extra', slot: i.slot, out: 40 });
  const r = termResult(p, { [i.id]: 20, extra: 20 }, 1); assert.equal(r.report, 75); assert.equal(sum(p, 1) - i.weight, 100);
});
test('a promotion mark waits for the exam', () => { const p = presetFor('Design and Technology', 7), y = yearResult(p, fill(p, i => i.out), null); assert.equal(y.promotion, null); assert.equal(y.ca, 100); });
test('symbols', () => { assert.deepEqual([100, 80, 79.5, 79.4, 70, 60, 50, 40, 39, 0, null].map(symbol), ['A', 'A', 'A', 'B', 'B', 'C', 'D', 'E', 'U', 'U', '']); });
test('typed marks are checked', () => {
  assert.equal(checkMark('', 20).value, null); assert.equal(checkMark(' 15 ', 20).value, 15); assert.equal(checkMark('7,5', 10).value, 7.5); assert.equal(checkMark('a', 20).value, 'A'); assert.equal(checkMark('0', 20).value, 0);
  for (const bad of ['21', '-1', 'x', '1.234', '1e1']) assert.ok(checkMark(bad, 20).error, bad);
});
