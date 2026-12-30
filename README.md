# AI launch directories

435 places where you can submit an AI tool, SaaS or startup for a listing. 311 of them say on their own site that a free listing exists, sometimes with a condition such as a badge or a link back.

Submit pages were opened on 27 December 2026. Some values were read or corrected later, the latest on 30 December 2026 (see [How it was checked](#how-it-was-checked)).

- Sortable table: https://tools.seeknoter.com/ai-launch-directories/
- Spreadsheet pack (free download, pay what you want): https://seeknoter.gumroad.com/l/ooewjg

The table and the spreadsheet pack do not include the corrections of 30 December 2026 yet. Where they differ from the files here, use the files here.

## Files

| File | What is in it |
|---|---|
| [`data/ai-launch-directories.csv`](data/ai-launch-directories.csv) | One row per directory, UTF-8, header row |
| [`data/ai-launch-directories.json`](data/ai-launch-directories.json) | The same rows, plus the sentence each value was read from and the page it was on |
| [`data/corrections.json`](data/corrections.json) | Changes made on 30 December 2026: old value, new value, page and sentence |

The CSV is UTF-8 without a byte order mark. In Excel, do not double-click it. Use Data → From Text/CSV and pick UTF-8, or the € and £ signs may display wrongly.

## Counts

| | Rows |
|---|---|
| Listed | 435 |
| Free listing: `yes` | 311 |
| Free listing: `no` | 21 |
| Free listing: `not_stated` | 103 |
| Price shown | 305 |
| Page says there are no fees | 8 |
| Review time shown (73 of these apply to the paid option only) | 209 |
| With a Tranco rank | 57 |

By category: AI tools 209, Launch sites 103, Software 99, Startups 24.

## CSV columns

| Column | Meaning |
|---|---|
| `name` | Directory name |
| `website` | Domain |
| `submit_url` | The submit page we opened |
| `category` | `AI tools`, `Launch sites`, `Software` or `Startups`. Treat it as a rough grouping: many rows were sorted by rules applied to the name, address and page title |
| `free` | `yes`, `no` or `not_stated`. See below |
| `price` | A price, `No fees`, or empty. See below |
| `review_time` | As stated on the site, sometimes with a tag. See below |
| `tranco_rank` | Rank in the Tranco top 1M list. Empty if the domain is not in it, or is a subdomain of a shared host |
| `last_verified` | When the submit page was last opened (UTC) |
| `status` | `open` for every row in these files: the submit page answered when it was opened |

### `free`

- `yes`: the site says you can be listed without paying. There may be a condition (badge, link back, upvotes, a limited number of places, a long queue).
- `no`: the site says there is no free listing now. It is paid only, free submissions are paused or closed, or the page is not taking submissions.
- `not_stated`: we did not find a statement either way. It does not mean there is no free listing.

### `price`

- The lowest amount we read for a paid listing, a faster review or an upgrade to your listing. Other tiers may exist, and cheaper ones may have been missed.
- A one-time payment where the site has one. A cheaper yearly plan can exist next to it (for example $19 a year or $49 once shows as `$49`).
- Where we only found a recurring fee, the cell says so: `$49 a year`, `$14 a month`.
- Ad slots, sponsorships and separate tool bundles are not counted.
- `(offer price)`: the page presents it as a sale, launch, early-bird or limited-time price. `(with a code on their page)`: you need the code. For three offers that end between 31 December 2026 and 3 January 2027 we give the regular price instead. For OpenHunts and Twelve Tools we also give the regular price; their pages showed a lower price with a code on 30 December 2026.
- `No fees`: the page says submitting costs nothing. Empty: we have no price to give.

### `review_time`

- `(free listing)`: the site states this time for the free listing.
- `(paid option only)`: the site states it for a paid plan. The free queue may be slower.
- No tag: we do not know which plan it applies to, or the site makes no difference.

The JSON adds `sign_in_asked`, `badge_mentioned`, and `_quote`, `_source_url` and `_read` fields for free, price, review and badge. `badge_mentioned` is `true` where we recorded a badge or link-back condition or option; some may be missed. For the other fields, an empty string means nothing was found, not that the answer is no.

## Example: list the free ones

```sh
python3 -c "import csv; [print(r['name'], r['submit_url']) for r in csv.DictReader(open('data/ai-launch-directories.csv', encoding='utf-8', newline='')) if r['free'] == 'yes']"
```

## How it was checked

- A script opened each submit page and read it. A row counts as `open` when the page answers, stays on the same site and reads like a submit page.
- Free, price, review time and badge values come from text on the submit page. Where that page said nothing, up to four more pages on the same site were read (pricing, FAQ, advertise). The JSON gives the source URL for each value.
- Dates of the values in the JSON: 266 rows have values read on 27 December only, 83 rows have at least one value read on 28 December (and none later), 76 rows have at least one value read or corrected on 30 December (including values that were removed), and 10 rows carry no value. `last_verified` is the date the submit page was opened, not the date of every value.
- 12 values were corrected from saved page text on 29 December 2026.
- On 30 December 2026 we re-read selected rows after a review. Values changed in 71 rows. Each change, and each replaced quote, is in `data/corrections.json`.
- Values were picked out by software and have not all been checked by a person. Terms change, so read the page before you pay.
- Ranks come from the Tranco top 1M list, ID 49PKX (https://tranco-list.eu/list/49PKX/1000000).
- Not in these files: submit pages that opened but where no terms were found, and pages we could not confirm. The live table lists both separately.

We are not affiliated with the sites listed.

## Known issues

- The live table at https://tools.seeknoter.com/ai-launch-directories/ and the Gumroad free pack were corrected on 2026-12-30 with the same 98 corrections as `data/corrections.json`, plus three more read that day that this repository does not have yet: the `launchef.com` badge and the `ailaunch.space` review time and badge.
- Most rows were not re-read on 30 December 2026, and some will have a missing or higher price than the site offers. In one batch of 87 rows from the start of the alphabet, the re-read turned up a missing or cheaper price in more than ten.
- A separate set of 87 rows, those whose price page was missing from one of our saved copies, was checked for cheaper prices on 30 December: 86 could be read. `dir2ai.com` answered HTTP 403.
- The search for cheaper prices looked for $, € and £ amounts. Prices in other currencies may have been missed.
- `thatsmy.ai` answered HTTP 502 on 30 December. Its values, including the $0 plan, are the ones read on 27 December.
- `aipure.ai` has a "limited time free" line in its page data that the page did not visibly show. It stays `not_stated`.
- `aicorner.net` also shows a $1 plan that it calls a temporary testing plan. We give $29.
- `shipybara.com` offers seven free days, after which the listing goes offline unless you pay. `startup-list.org` offers seven free days, then charges £1 a month. Both stay `not_stated`.
- `heresmyai.com` was not taking new submissions on 30 December. Its `status` still reads `open`.
- `thepopularapps.com` is listed with an `http://` submit URL (the `https://` address also answered on 30 December 2026).
- Link status was re-tested on a sample of 30 of the 435 rows on 30 December 2026. All 30 answered with HTTP 200 (one only to a GET request, not HEAD). The other links were not re-tested as a set.

## Rebuild the files

Needs Node 18 or later.

```sh
node scripts/export.mjs           # reads the data behind the live table, then applies data/corrections.json
node --test scripts/export.test.mjs
```

If the live table has been updated since the dates above, the rebuilt counts can differ from the ones in this README. A correction the live table already has is skipped. The script stops if a live value matches neither the old nor the new value of a correction, or if there are no rows.

## Contributing

Open an issue or a pull request with the submit URL and the sentence on the site that says what it costs, or that it is free. Include the page where you found the sentence. Corrections and dead links are welcome too.

## License

Data (`data/`): [CC BY 4.0](LICENSE). Credit "Seeknoter" and link to this repository. Quoted sentences remain the property of the sites they were read from.

Code (`scripts/`): [MIT](LICENSE-CODE).
