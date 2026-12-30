import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { apply, build, toCsv } from './export.mjs';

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
  assert.deepEqual([b.free, b.price], ['no', '$9.99']);
  assert.deepEqual([c.free, c.price], ['not_stated', 'No fees']);
  assert.equal(a.free_quote, 'mail [email address]');
});
test('CSV follows RFC 4180 quoting', () => {
  const lines = toCsv(build(data).rows).split('\r\n');
  assert.equal(lines[0], 'name,website,submit_url,category,free,price,review_time,tranco_rank,last_verified,status');
  assert.ok(lines[1].startsWith('"A, ""B""",a.test,'));
  assert.equal(lines.length, 5);
});

const fix = (id, field, old, value) => ({ id, field, old, new: value, source_url: 'https://a.test/p', quote: 'q', read: '2026-12-30', note: 'n' });

test('corrections replace the value and its evidence', () => {
  const [a, b] = apply(build(data).rows, [fix('a', 'free', 'yes', 'no'), fix('b', 'price', '$9.99', '$5')]);
  assert.deepEqual([a.free, a.free_quote, a.free_source_url, a.free_read], ['no', 'q', 'https://a.test/p', '2026-12-30']);
  assert.deepEqual([b.price, b.price_quote], ['$5', 'q']);
});
test('an emptied value keeps no quote', () => {
  const [a] = apply(build(data).rows, [fix('a', 'review_time', '24 hours (paid option only)', '')]);
  assert.deepEqual([a.review_time, a.review_quote, a.review_source_url, a.review_read], ['', '', '', '']);
});
test('a correction that no longer fits the data is an error', () => {
  assert.throws(() => apply(build(data).rows, [fix('zz', 'price', '', '$1')]), /zz/);
  assert.throws(() => apply(build(data).rows, [fix('b', 'price', '$1', '$2')]), /expected/);
});
test('every correction in data/corrections.json is in the published files', () => {
  const read = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));
  const rows = new Map(read('ai-launch-directories.json').rows.map(r => [r.id, r]));
  const corrections = read('corrections.json');
  assert.ok(corrections.length > 0);
  for (const c of corrections) assert.equal(rows.get(c.id)[c.field], c.new, `${c.id}.${c.field}`);
  for (const r of rows.values()) if (r.review_time.endsWith('(free listing)')) assert.equal(r.free, 'yes', r.id);
});
test('zero rows exits non-zero and writes nothing', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'export-')), 'data.js');
  writeFileSync(file, 'window.DIRECTORY = {"rows": []};');
  const csv = new URL('../data/ai-launch-directories.csv', import.meta.url);
  const before = readFileSync(csv, 'utf8');
  const run = spawnSync(process.execPath, [fileURLToPath(new URL('./export.mjs', import.meta.url)), file], { encoding: 'utf8' });
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /0 rows/);
  assert.equal(readFileSync(csv, 'utf8'), before);
});
test('a corrected price or review time is in its own quote', () => {
  const corrections = JSON.parse(readFileSync(new URL('../data/corrections.json', import.meta.url), 'utf8'));
  const numbers = s => (s.replace(/,/g, '').match(/\d+(\.\d+)?/g) || []).map(Number);
  const missing = corrections
    .filter(c => c.new !== '' && (c.field === 'price' || c.field === 'review_time'))
    .filter(c => !numbers(c.new).every(n => numbers(c.quote).includes(n)))
    .map(c => `${c.id}.${c.field}`);
  assert.deepEqual(missing, []);
});
test('a badge correction writes the badge evidence columns', () => {
  const [a] = apply(build(data).rows, [fix('a', 'badge_mentioned', false, true)]);
  assert.deepEqual([a.badge_mentioned, a.badge_quote, a.badge_source_url, a.badge_read], [true, 'q', 'https://a.test/p', '2026-12-30']);
  assert.equal('badge_mentioned_quote' in a, false);
});
test('a correction the live data already has is skipped', () => {
  const [a, b] = apply(build(data).rows, [fix('a', 'free', 'no', 'yes'), fix('b', 'price', '$9.99', '$9.99')]);
  assert.deepEqual([a.free, a.free_quote], ['yes', 'mail [email address]']);
  assert.deepEqual([b.price, b.price_quote], ['$9.99', 'q']); // old === new still replaces the evidence
});

// Keys the data behind the live table has had since 30 December 2026.
const corrected = { rows: [
  { ...base, id: 'm', name: 'M', price: { value: '£1', amount: 1, per: 'month' }, freeunclear: { value: true, quote: 'seven days free', read: '2026-12-30', url: base.submit_url } },
  { ...base, id: 'n', name: 'N', price: { value: '$4.99', amount: 4.99, offer: true } },
  { ...base, id: 'o', name: 'O', price: { value: '$49', amount: 49, per: 'year', offer: true, code: 'X' } },
] };

test('a recurring or offer price reads as it does in the live table', () => {
  assert.deepEqual(build(corrected).rows.map(r => r.price), ['£1 a month', '$4.99 (offer price)', '$49 a year (offer price) (with a code on their page)']);
});
test('the live data with a period price passes the corrections', () => {
  const [m] = apply(build(corrected).rows, [fix('m', 'price', '£10', '£1 a month')]);
  assert.equal(m.price, '£1 a month');
});
test('a free listing that is not clear keeps its sentence', () => {
  const [m] = build(corrected).rows;
  assert.deepEqual([m.free, m.free_quote, m.free_source_url, m.free_read], ['not_stated', 'seven days free', base.submit_url, '2026-12-30']);
});
test('the published files carry the three later corrections of 30 December', () => {
  const read = f => readFileSync(new URL('../data/' + f, import.meta.url), 'utf8');
  const rows = new Map(JSON.parse(read('ai-launch-directories.json')).rows.map(r => [r.id, r]));
  const launchef = rows.get('launchef'), space = rows.get('ai-launch-space');
  assert.deepEqual([launchef.badge_mentioned, launchef.badge_source_url, launchef.badge_read], [true, 'https://launchef.com/submit', '2026-12-30']);
  assert.equal(space.review_time, 'up to a month (free listing)');
  assert.match(space.badge_quote, /takes up to a month/);
  assert.match(read('ai-launch-directories.csv'), /AI Launch Space,.*,up to a month \(free listing\),/);
  assert.equal(rows.get('startup-list').price, '£1 a month');
  assert.ok(JSON.parse(read('corrections.json')).length >= 101);
});
