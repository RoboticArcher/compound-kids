# Compound Kids

An independent Trump Accounts tracker for families. The site combines a ZIP-based eligibility checker, growth calculator, searchable employer list, pledge tracker, state map, news and official claim instructions. It is educational, has no government affiliation and does not provide financial advice.

## Run locally

Use Node.js 22 and npm.

```sh
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). Next.js App Router prerenders the page. The application uses TypeScript, Tailwind CSS, local fonts, the supplied summit artwork and an SVG chart. No API keys, runtime database or third-party scripts are required. Edit the name and tagline in `src/config/site.ts`.

```sh
npm test
npm run build
npm start
```

`npm test` runs the eligibility, projection and updater fixture tests without network access. Run `node scripts/test-eligibility.mjs` for the calculation tests alone.

## Data and estimates

- Both dev and build run `scripts/shard-zips.mjs`. It turns `data/zips.json` into ignored files under `public/zips/`, grouped by the first three digits. The browser fetches only one prefix file. It never submits the child's birth year, flags or employer. The checker does not request names or SSNs.
- ZIP records contain median family income, state, county FIPS and county name. Income comes from the [2020–2024 American Community Survey, B19113](https://data.census.gov/table/ACSDT5Y2024.B19113). ZIP Code Tabulation Areas are approximations. ZIPs can cross counties and some areas lack records. A missing income is distinct from an unknown ZIP.
- `data/pledges.json` holds donor sources, dates, statuses and rules. The checker combines rule constraints, uses 2026 for age bands, and applies military exceptions only to income tests that explicitly allow them. Imported gifts without a rule require manual review. An eligible cash total describes matching deposited programs. Verify actual deposits, citizenship, elections and special cases with the official program.
- `data/stats.json` supplies counters, reference prices and limits. The projection starts with matching cash, caps input age at 0–17 and leaves shares optional. Contributions occur at the start of each year before 18. Longer projections compound the balance with no further deposits. Taxes, inflation, fees and changing prices are outside this illustration.
- `data/news.json` and `data/employers.json` contain dated reports and employer terms. Check the linked reports or confirm benefits with HR.

## Refresh data

```sh
node scripts/update-data.mjs
```

The updater uses Node 20+ built-ins. It independently fetches [Eddywell pledges](https://eddywell.com/trump-accounts/pledges.json) and [Trump Accounts Tracker](https://trumpaccountstracker.com/). It normalizes donor names, advances known statuses, preserves the curated split between SpaceX and Musk, and appends new donors with a null rule for review. It extracts totals, dated headlines, first paragraphs and source links. News is matched by date and normalized title, with additional checks for rewritten seed headlines.

Failures retain the affected source's saved data. Material changes update the UTC date and append a line to `data/updates.log`. An unchanged run prints `no changes` and leaves files alone. Review new rules and sources before relying on imported entries. Rebuild to include changes in the static page.

The local command only edits data. The included GitHub Actions workflow runs every six hours or on manual dispatch once enabled on GitHub. It commits and pushes changed data in that repository. A connected Vercel project can then rebuild from Git.

## Sources and licensing

Pledge data partly from [Eddywell](https://eddywell.com/trump-accounts/pledges/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), adapted with local rules, normalized fields and updated statuses. Other sources include [trumpaccountstracker.com](https://trumpaccountstracker.com/), [IRS](https://www.irs.gov/trumpaccounts), [Treasury](https://home.treasury.gov/), [Invest America](https://investamerica.org/) and the individual links in the data. Claim accounts only through [official channels](https://trumpaccounts.gov/).

Project code is released under the [MIT license](LICENSE). Third-party data, images and fonts retain their respective rights and licenses.
