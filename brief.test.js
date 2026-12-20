const test = require('node:test');
const assert = require('node:assert');
const B = require('./brief.js');
const file = data => ({ kind: 'campaign-brief', version: 1, data });
const ids = (d, today = '2027-01-01') => B.gaps(d, today).map(g => g.id);

test('an empty brief lists every key question', () => {
  assert.deepEqual(ids({}), B.FIELDS.filter(f => f.ask).map(f => f.id));
});
test('flags a success measure without a number', () => {
  assert(ids({ success: 'more sales' }).includes('success'));
  assert(!ids({ success: '60 sales' }).includes('success'));
});
test('checks dates', () => {
  assert(ids({ launch: '2027-03-01', end: '2027-02-01' }).includes('end'));
  assert(ids({ launch: '2026-12-31' }).includes('launch'));
  assert(ids({ launch: '2027-01-14' }).includes('launch'));
  assert(!ids({ launch: '2027-01-15' }).includes('launch'));
});
test('clean drops unknown and malformed answers', () => {
  const d = B.clean(file({ company: 'A', evil: 'x', goal: 'nope', channels: ['Meta', 'nope'], budget: '-5', launch: 'soon', why: { a: 1 } }));
  assert.equal(d.company, 'A'); assert(!('evil' in d));
  assert.deepEqual([d.goal, d.channels, d.budget, d.launch, d.why], ['', ['Meta'], '', '', '']);
  for (const bad of [null, {}, { kind: 'media-plan', data: {} }]) assert.throws(() => B.clean(bad));
});
test('the example survives a save and load, and exports', () => {
  assert.deepEqual(B.clean(JSON.parse(JSON.stringify(file(B.EXAMPLE)))), B.EXAMPLE);
  const md = B.toMarkdown(B.EXAMPLE, '2027-01-01');
  assert.match(md, /AUD 18,000/); assert.match(md, /## Still to answer/);
});
