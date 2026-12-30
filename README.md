# AI launch directories

435 places where you can submit an AI tool, SaaS or startup for a listing. 289 of them say on their own site that a free listing exists.

Last checked: 27 December 2026.

- Sortable table: https://tools.seeknoter.com/ai-launch-directories/
- Spreadsheet pack (free download, pay what you want): https://seeknoter.gumroad.com/l/ooewjg

## Files

| File | What is in it |
|---|---|
| [`data/ai-launch-directories.csv`](data/ai-launch-directories.csv) | One row per directory, UTF-8, header row |
| [`data/ai-launch-directories.json`](data/ai-launch-directories.json) | The same rows, plus the sentence each value was read from and the page it was on |

## Counts

| | Rows |
|---|---|
| Listed | 435 |
| Free listing: `yes` | 289 |
| Free listing: `paused` | 12 |
| Free listing: `not_stated` | 134 |
| Price shown | 291 |
| Page says there are no fees | 9 |
| Review time shown (74 of these apply to the paid option only) | 211 |
| With a Tranco rank | 57 |

By category: AI tools 209, Launch sites 103, Software 99, Startups 24.

## CSV columns

| Column | Meaning |
|---|---|
| `name` | Directory name |
| `website` | Domain |
| `submit_url` | The submit page we opened |
| `category` | `AI tools`, `Launch sites`, `Software` or `Startups`. Treat it as a rough grouping: many rows were sorted by rules applied to the name, address and page title |
| `free` | `yes`, `paused` or `not_stated`. `not_stated` does not mean there is no free listing |
| `price` | Price read on the site, `No fees`, or empty |
| `review_time` | As stated on the site. `(paid option only)` means the free queue may be slower |
| `tranco_rank` | Rank in the Tranco top 1M list. Empty if the domain is not in it, or is a subdomain of a shared host |
| `last_verified` | When the submit page was last opened (UTC) |
| `status` | `open` for every row in these files |

The JSON adds `sign_in_asked`, `badge_mentioned`, and `_quote`, `_source_url` and `_read` fields for free, price, review and badge. `false` or an empty string means nothing was found, not that the answer is no.

## Example: list the free ones

```sh
python3 -c "import csv; [print(r['name'], r['submit_url']) for r in csv.DictReader(open('data/ai-launch-directories.csv', encoding='utf-8', newline='')) if r['free'] == 'yes']"
```

## How it was checked

- A script opened each submit page and read it. A row counts as `open` when the page answers, stays on the same site and reads like a submit page.
- Free, price, review time and badge values come from text on the submit page. Where that page said nothing, up to four more pages on the same site were read (pricing, FAQ, advertise). The JSON gives the source URL for each value.
- 12 values were later corrected from the saved page text (29 December 2026).
- Values were picked out by software and have not all been checked by a person. Terms change, so read the page before you pay.
- Ranks come from the Tranco top 1M list, ID 49PKX (https://tranco-list.eu/list/49PKX/1000000).
- Not in these files: submit pages that opened but where no terms were found, and pages we could not confirm. The live table lists both separately.

We are not affiliated with the sites listed.

## Known issues

- `thepopularapps.com` is listed with an `http://` submit URL (the `https://` address also answered on 30 December 2026).
- Link status was re-tested on a sample of 30 of the 435 rows on 30 December 2026. All 30 answered with HTTP 200 (one only to a GET request, not HEAD). The other rows were not re-tested on that date.

## Rebuild the files

Needs Node 18 or later.

```sh
node scripts/export.mjs           # reads the data behind the live table
node --test scripts/export.test.mjs
```

If the live table has been updated since the date above, the rebuilt counts will differ from the ones in this README.

## Contributing

Open an issue or a pull request with the submit URL and the sentence on the site that says what it costs, or that it is free. Include the page where you found the sentence. Corrections and dead links are welcome too.

## License

Data (`data/`): [CC BY 4.0](LICENSE). Credit "Seeknoter" and link to this repository. Quoted sentences remain the property of the sites they were read from.

Code (`scripts/`): [MIT](LICENSE-CODE).
