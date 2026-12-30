import test from 'node:test';
import assert from 'node:assert/strict';
import { build, toCsv } from './export.mjs';

const at = '2026-01-02T03:04:05Z';
const base = { id: 'a', name: 'A, "B"', host: 'a.test', kind: 'Software', submit_url: 'https://a.test/submit', status: 'open', last_opened: at };
const data = { rank_source: 'x', rows: [
  { ...base, free: { value: true, quote: 'mail me@a.test', read: '2026-01-02', url: base.submit_url }, review: { value: '24 hours', paid: true } },
  { ...base, id: 'b', name: 'C', freeoff: { quote: 'paused' }, price: { value: '$9.99', amount: 9.99 } },
  { ...base, id: 'c', name: 'D', nofee: { quote: 'no fees' } },
  { ...base, id: 'd', name: 'bare', no_terms: true },
  { ...base, id: 'e', name: 'unconfirmed', status: 'unconfirmed' },
] };

test('keeps only the rows the live table lists', () => {
  assert.deepEqual(build(data).rows.map(r => r.id), ['a', 'b', 'c']);
});
test('cell values match what the table says', () => {
  const [a, b, c] = build(data).rows;
  assert.deepEqual([a.free, a.price, a.review_time], ['yes', '', '24 hours (paid option only)']);
  assert.deepEqual([b.free, b.price], ['paused', '$9.99']);
  assert.deepEqual([c.free, c.price], ['not_stated', 'No fees']);
  assert.equal(a.free_quote, 'mail [email address]');
});
test('CSV follows RFC 4180 quoting', () => {
  const lines = toCsv(build(data).rows).split('\r\n');
  assert.equal(lines[0], 'name,website,submit_url,category,free,price,review_time,tranco_rank,last_verified,status');
  assert.ok(lines[1].startsWith('"A, ""B""",a.test,'));
  assert.equal(lines.length, 5);
});
