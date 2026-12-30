// Builds data/ai-launch-directories.{csv,json} from the data.js behind the live table.
// Usage: node scripts/export.mjs [path-or-url-of-data.js]
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const LIVE = 'https://tools.seeknoter.com/ai-launch-directories/data.js';
const COLUMNS = ['name', 'website', 'submit_url', 'category', 'free', 'price', 'review_time', 'tranco_rank', 'last_verified', 'status'];

// data.js is `window.DIRECTORY = {...};`. Parse it as JSON so nothing in it is executed.
export function parse(source) {
  return JSON.parse(source.slice(source.indexOf('{'), source.lastIndexOf('}') + 1));
}

const clean = s => (s || '').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email address]');

// Same formatting as the "Paid from" column of the live table.
function price(r) {
  if (!r.price) return r.nofee ? 'No fees' : '';
  const v = String(r.price.value);
  const a = r.price.amount ?? parseFloat(v.replace(/,/g, '').replace(/[^\d.]/g, ''));
  const symbol = v.match(/^[^\d]*/)[0].trim();
  const text = Number.isFinite(a)
    ? symbol + a.toLocaleString('en-US', { minimumFractionDigits: a % 1 ? 2 : 0, maximumFractionDigits: 2 })
    : v;
  const full = text + (r.price.per ? ` a ${r.price.per}` : '') + (r.price.offer ? ' (offer price)' : '');
  return r.price.code ? `${full} (with a code on their page)` : full;
}

function reviewTime(r) {
  if (!r.review) return '';
  const note = r.review.paid ? ' (paid option only)' : r.review.free ? ' (free listing)' : '';
  return r.review.value + note;
}

function evidence(prefix, field) {
  return {
    [`${prefix}_quote`]: clean(field?.quote),
    [`${prefix}_source_url`]: field?.url || '',
    [`${prefix}_read`]: field?.read || '',
  };
}

export function build(data) {
  const rows = data.rows
    .filter(r => r.status === 'open' && !r.no_terms) // the live table's filter
    .sort((a, b) => a.name.localeCompare(b.name, 'en') || a.id.localeCompare(b.id, 'en'))
    .map(r => ({
      id: r.id,
      name: r.name,
      website: r.host,
      submit_url: r.submit_url,
      category: r.kind,
      free: r.free ? 'yes' : r.freeoff ? 'no' : 'not_stated',
      price: price(r),
      review_time: reviewTime(r),
      tranco_rank: r.rank ?? null,
      last_verified: r.last_checked || r.last_opened || r.checked_at || '',
      status: r.status,
      sign_in_asked: Boolean(r.account),
      badge_mentioned: Boolean(r.badge),
      ...evidence('free', r.free || r.freeoff || r.freeunclear),
      ...evidence('price', r.price || r.nofee),
      ...evidence('review', r.review),
      ...evidence('badge', r.badge),
    }));
  return { rank_source: data.rank_source, rows };
}

// data/corrections.json: values re-read on the site after the live table was built.
// `old` has to match, so a correction cannot silently overwrite newer data.
export function apply(rows, corrections) {
  const byId = new Map(rows.map(r => [r.id, { ...r }]));
  for (const c of corrections) {
    const row = byId.get(c.id);
    if (!row) throw new Error(`correction for unknown id ${c.id}`);
    if (c.old !== c.new && row[c.field] === c.new) continue; // the live table has it already
    if (row[c.field] !== c.old) throw new Error(`${c.id}.${c.field}: expected "${c.old}", found "${row[c.field]}"`);
    const prefix = { review_time: 'review', badge_mentioned: 'badge' }[c.field] || c.field;
    const kept = c.new !== '';
    Object.assign(row, { [c.field]: c.new }, evidence(prefix, kept ? { quote: c.quote, url: c.source_url, read: c.read } : null));
  }
  return [...byId.values()];
}

export function toCsv(rows) {
  const cell = v => {
    const s = String(v ?? '');
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [COLUMNS, ...rows.map(r => COLUMNS.map(c => r[c]))].map(line => line.map(cell).join(',')).join('\r\n') + '\r\n';
}

async function main(from = LIVE) {
  let source;
  if (/^https:\/\//.test(from)) {
    const res = await fetch(from);
    if (!res.ok) throw new Error(`${from} returned HTTP ${res.status}`);
    source = await res.text();
  } else {
    source = await readFile(from, 'utf8');
  }
  const out = build(parse(source));
  if (!out.rows.length) throw new Error(`0 rows in ${from}; nothing written`);
  const dir = new URL('../data/', import.meta.url);
  out.rows = apply(out.rows, JSON.parse(await readFile(new URL('corrections.json', dir), 'utf8')));
  const free = out.rows.filter(r => r.free === 'yes').length;
  const lastVerified = out.rows.map(r => r.last_verified).sort().at(-1);
  const json = { rank_source: out.rank_source, last_verified: lastVerified, count: out.rows.length, free_count: free, rows: out.rows };
  await writeFile(new URL('ai-launch-directories.csv', dir), toCsv(out.rows));
  await writeFile(new URL('ai-launch-directories.json', dir), JSON.stringify(json, null, 2) + '\n');
  console.log(`rows ${out.rows.length}, free ${free}, last verified ${lastVerified}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv[2]);
