# Build spec: Trump Accounts tracker site

Name: "Compound Kids" (chosen by Trey; keep the name in ONE constant, `src/config/site.ts` -> SITE_NAME / SITE_TAGLINE, used everywhere incl. metadata).

## Stack
- Next.js (latest stable, App Router, TypeScript), Tailwind CSS, static-friendly (no server DB). Deployable to Vercel with zero config. `npm run build` must pass.
- Framer Motion allowed for animation. Recharts (or hand-rolled SVG) for charts.
- No external API keys required at runtime.

## Design: "visually stunning"
- Dark, premium fintech feel: deep navy/near-black background, a gradient accent (emerald -> gold reads as "growth / money"), glassmorphism cards, subtle animated grid/particle or aurora background in the hero, big bold display type (e.g. Inter Tight / Space Grotesk via next/font), animated count-up numbers.
- Hero: headline about every American kid's head start, live counters: total pledged ($27.8B+), delivered ($7.58B), accounts (~70M), claimed (~11M as of Dec 6, 2026) — read from data/stats.json.
- Fully responsive, mobile-first (owner checks on iPad/iPhone). Accessible contrast. Fast.
- Prominent disclaimer: independent, not a government site; official site is trumpaccounts.gov; not financial advice. Scam warning (never enter SSN on third-party sites).

## Sections
1. Hero + live totals.
2. "What does my kid get?" eligibility checker (the main feature):
   - Inputs: ZIP code, child's birth year (2008-2028) (or date of birth), checkbox "We live on a military base", checkbox "Child is in foster care", optional "Parent works at a company with a match" (free-text employer, just shows note).
   - Looks up ZIP in static data: `public/zips/<first3>.json` -> { "23188": [medianFamilyIncome|null, "VA", "51095", "James City County"] }. Generate these shards at build/prepare time from `data/zips.json` (script `scripts/shard-zips.mjs`, run in `prebuild`). Income = ACS 2020-2024 5-yr table B19113 median family income by ZCTA.
   - Evaluate every pledge rule in `data/pledges.json` (see schema) and show: a big total of confirmed cash dollars, plus share gifts (count + approx value), plus "pending/announced" items separately, each as an animated card with status badge (Deposited / Announced / Expected), amount, why they qualify or not, and a source link.
   - Show the ZIP's median family income vs the $117,300 Dell cutoff as a little gauge.
   - Button: "Project this balance" -> pre-fills growth estimator with the child's age and found total.
3. Growth / balance estimator:
   - Inputs: current age (0-17) (prefilled), starting balance (prefilled from checker, default $1,250), annual contribution ($0-$5,000 slider, cap $5,000 individual+employer), employer contribution (0-2,500, counts within the 5,000 cap), assumed annual return (default 7%, range 0-12), include SpaceX shares toggle (count shares at a configurable price, default from stats).
   - Output: projected balance at 18 (account converts to traditional IRA at 18), and optional extend to 25/30/65 if left invested (traditional IRA). Area chart over years splitting contributions vs growth. Three scenario lines (conservative 5%, base 7%, S&P historical ~10%). Note: illustration only; contributions at start of year; constant return.
4. Pledge tracker: sortable/filterable table/cards of every pledge from data/pledges.json (donor, type: government/philanthropy/company/individual/state/employer, amount per child, total, who qualifies, status, announced date, source). Filters: status, type, state. "New" badge on items added in last 14 days.
5. News feed: data/news.json items (date, title, summary, source url), newest first.
6. State map / tile map: which states have state-specific gifts (CT, IN, MT, WY, OK, HI foster, + local CA SF / Kern, NY Brooklyn).
7. Employers with matches (data/employers.json) — searchable list.
8. How to claim (official app, Form 4547 for $1,000, claim each child, scam warning) + FAQ.
9. Footer: data sources with credit "Pledge data partly from Eddywell (CC BY 4.0)", trumpaccountstracker.com, IRS, Treasury, Invest America; "Last updated" from data/stats.json.

## Data files (in repo `data/`)
- zips.json (provided, ~1.5MB).
- pledges.json: array of objects:
  { id, donor, type, amountText, perChildUsd (number|null), shares (number|null, e.g. 1), shareTicker ("SpaceX"|"Anthropic"|null), totalText, status: "deposited"|"announced"|"expected"|"in_progress", announced (YYYY-MM-DD|null), whoQualifies (text), countsTowardLimit (bool|null), sources: [url], addedAt (YYYY-MM-DD), rule: {...} | null }
  rule schema (all optional, AND-ed): birthYearMin, birthYearMax, states: ["CT"], counties: ["06075"] (5-digit FIPS), zips: ["11234"], maxMedianFamilyIncome (number), incomeNullQualifies (bool), militaryBaseQualifies (bool, ORs with income test), fosterOnly (bool), requiresClaimedAccount (bool), maxAge (number, age as of 2026), minAge.
  A pledge with rule=null is shown as "can't be checked automatically" in results only if it's plausibly relevant (e.g. national), otherwise just in tracker.
- news.json, employers.json, stats.json.
- Seed these from the research below.

## Seed data (verified Dec 11, 2026)
Stats: pledged $27.8B+ (at maximum), delivered $7.58B, ~70M accounts, >27M funded, ~11M claimed (Dec 6), >$9B assets (White House Dec 1, 2026). SpaceX share price ref $127.44 (announcement); Anthropic $119.76 (Dec 11, 2026). Contribution limit $5,000/yr per child (individual + employer; employer max $2,500 tax-free); govt/charity "qualified general contributions" don't count toward limit. Invested in S&P 500 index fund, expense ratio cap 0.10%. Converts to traditional IRA at 18.

Pledges + rules:
1. U.S. Treasury $1,000 seed. US citizen w/ SSN born 2025-01-01..2028-12-31; parent must elect via Form 4547. status deposited (ongoing). rule birthYear 2025-2028. countsTowardLimit false. src irs.gov/trumpaccounts, irs.gov/instructions/i4547.
2. Michael & Susan Dell $250. Born 2016-2024, ZIP median family income <= $117,300, OR living on military base. Deposited Oct 9, 2026. $6.25B for 25M kids. Foster care funds reserved (2027). src https://investamerica.org/check-dell-250-eligibility/ , https://www.onedell.com/25-million-children-trump-accounts-dell-contribution
3. Ray & Barbara Dalio $250 (announced). CT children under 10 in ZIPs median income < $150,000. ~300k kids, ~$75M. src https://www.daliophilanthropies.org/2025/12/17/dalios-connecticut-trump-account/
4. State of Oklahoma $250 (law signed HB 4071, application not open). OK children w/ established account; details TBD. src https://oklahoma.gov/treasurer/trump-accounts.html
5. SpaceX 1 share to every currently active (claimed) account, expected Dec 2026; Elon Musk matches 1 share in June 2027; plus Musk annual 1 share/yr pledge (Nov 26, 2026). requiresClaimedAccount, any age <18. src https://ir.spacex.com/updates/releases-details/2026/SpaceX-to-Invest-in-the-Next-Generation-of-Americans-2026-r_LYQ5cH94/default.aspx , https://www.reuters.com/business/media-telecom/musk-says-every-child-us-will-get-two-spacex-shares-2026-11-26/
6. Gwynne & Robert Shotwell: 1 SpaceX share, born 2009-2015, ZIP median family income <= $57,000 or not reported; also overseas military, foster, some TX near ZIP 76538. Shares began arriving Dec 10, 2026 (in_progress). src https://investamerica.org/check-shotwell-spacex-share-eligibility/
7. Tom & Michelle Brown (Anthropic co-founder): 1 Anthropic share to every child born 2022-2026; announced Dec 11, 2026; ~20M shares ~$2.4B; no delivery date. src https://stockanalysis.com/news/anthropic-tom-brown-shares-trump-accounts/
8. Brad Gerstner Family Foundation $250: Indiana, born 2023-2024, ZIP median family income <= $150,000 or none. Deposited Oct 13, 2026. src https://investamerica.org/brad-gerstner-indiana-gift-eligibility/
9. Frank & Brenda Slootman $1,000: Montana, born 2023-2024. Deposited; 22,081 kids, $22,081,000. src https://investamerica.org/slootman-montana-gift-eligibility/
10. Neil & Jash Mehta $100: San Francisco ZIPs (county FIPS 06075), born 2016-2024. Funded Nov 11, 2026 (~$6M). src https://investamerica.org/mehta-san-francisco-gift-eligibility/
11. Bisignano Family Fund $250: ZIP 11234 (Brooklyn), born 2018-2024. Deposited. src https://investamerica.org/bisignano-brooklyn-gift-eligibility/
12. Micron $250 community seed (announced; no birth-year range published) in counties: CA Sacramento (06067), Santa Clara (06085); CO Boulder (08013), Weld (08123); ID Ada (16001), Boise (16015), Canyon (16027), Elmore (16039), Gem (16045); MN Hennepin (27053); NY Albany (36001), Cayuga (36011), Cortland (36023), Jefferson (36045), Lewis (36049), Madison (36053), Oneida (36065), Onondaga (36067), Oswego (36075); TX Collin (48085), Dallas (48113), Travis (48453); VA Manassas City (51683), Manassas Park (51685), Prince William (51153). Plus employee match up to $1,000/child. $250M total. src https://micron.gcs-web.com/news-releases/news-release-details/micron-announces-250-million-investment-trump-accounts-reaching
13. Kraken: Wyoming, every child born in 2026, amount not announced. src https://www.lummis.senate.gov/press-releases/lummis-annouces-krakens-historic-commitment-to-sponsor-trump-accounts-for-wyoming-newborns/
14. Ed Freedman's Stable Road Foundation $250: Hawaii foster youth ages 11-17. src https://governor.hawaii.gov/newsroom/office-of-the-governor-news-release-gov-green-announces-first-in-the-nation-savings-accounts-for-foster-youth/
15. Daniel Loeb $1M for kids in Brooklyn ZIP 11213, per-child not published (announced Dec 4, 2026). rule zips 11213, perChildUsd null.
16. Anand Legacy Foundation $500K, Kern County CA (06029), possible $1,000 match depending on mother's enrollment in eligible program — show as "possible", not added to total.
17. Harold Hamm: Oklahoma, amount/terms not published.
18. Nicki Minaj $150k-$300k reported, terms not published. rule null.
Employers (matches, mostly launching 2027): Micron (up to $1,000/child), Strategy ($250/yr + $1,000 match for born 2025+), Edward Jones (matches $1,000 seed), Delta (matches $1,000 seed), Goldman Sachs, Vanguard, BNY Mellon, Block, Charles Schwab, Charter, Chime, Dell Technologies, Mastercard, Robinhood, Russell Investments, SoFi, State Street, Uber, Visa, JPMorgan, Bank of America, BlackRock, Intel, IBM. ATR counts 100+.
News (newest first): Dec 11 Tom Brown Anthropic share pledge; Dec 10 Shotwell shares begin arriving; Dec 9 Indiana/Montana/SF gifts delivered; Dec 6 Musk: first SpaceX shares within ~a week, 11M of ~70M claimed; Dec 4 Loeb $1M Brooklyn 11213; Dec 4 final rules to OIRA review; Dec 1 Invest America Fund for small pooled donations; Dec 1 White House: ~1M claims over Thanksgiving, 27M accounts hold >$9B; Nov 29 Dell: 90% of 25M funded accounts unclaimed; Nov 26 Musk annual share pledge; Nov 25 SpaceX share + Musk match; Nov 19 Slootman Montana; Oct 9 Dell deposits complete, cutoff $117,300; Oct 1 auto-enrollment; Jul 4 accounts open for contributions.

## Recurring scrape (no AI needed at runtime)
- `scripts/update-data.mjs` (Node 20, no deps beyond node fetch): fetches https://eddywell.com/trump-accounts/pledges.json (CC BY 4.0) and https://trumpaccountstracker.com/ (HTML: parse pledged/delivered totals + "News and updates" items: date, title, first paragraph, source links). Merge: new donors not already in pledges.json (fuzzy match on donor name) appended with rule=null, addedAt=today, status mapped; status changes on known donors updated; new news items appended (dedupe by date+title); stats.json totals + lastUpdated updated. Must never delete existing curated entries or rules. Write a CHANGELOG line to data/updates.log. Exit 0 with "no changes" when nothing changed. Robust to fetch failures (keep old data).
- `.github/workflows/update-data.yml`: cron every 6 hours + workflow_dispatch; runs the script; if git diff, commit "chore(data): update pledges" and push (permissions: contents: write). Vercel's Git integration redeploys on push.

## Repo hygiene
README with what it is, data sources, how to run, how the updater works. MIT license. .gitignore. Don't commit node_modules or .next.

## Definition of done
`npm install && npm run build` succeeds; `node scripts/update-data.mjs` runs without crashing; checker returns correct results for these tests (write them as a tiny `scripts/test-eligibility.mjs`):
- ZIP 23188, born 2019, military base checked -> Dell $250 + SpaceX share (if claimed). Without military -> no Dell (income $125,368).
- ZIP 94110, born 2020 -> Mehta $100, no Dell (income $165,714).
- ZIP 11234, born 2020 -> Bisignano $250 + Dell? (income $117,360 > 117,300 -> no Dell).
- Any ZIP, born 2026 -> Treasury $1,000 + Anthropic share.
- Montana ZIP 59715, born 2024 -> Slootman $1,000 (+Dell if income qualifies).
