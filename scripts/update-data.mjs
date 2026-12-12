import { readFile, writeFile, rename, appendFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const EDDYWELL = "https://eddywell.com/trump-accounts/pledges.json";
const TRACKER = "https://trumpaccountstracker.com/";
const folder = new URL("../data/", import.meta.url);
const normalize = (str) =>
  str
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const entities = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  hellip: "…",
  middot: "·",
  dollar: "$",
};
function decode(str) {
  return str.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, key) => {
    if (!key.startsWith("#")) return entities[key] ?? match;
    const code = Number(key.slice(1).replace(/^x/i, "0x"));
    return code <= 0x10ffff ? String.fromCodePoint(code) : match;
  });
}
const plain = (str) =>
  decode(str.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, ""))
    .replace(/\s+/g, " ")
    .trim();
function cleanLinks(links, base) {
  return [
    ...new Set(
      links.flatMap((value) => {
        if (typeof value !== "string" || !value.trim()) return [];
        try {
          const url = new URL(value, base);
          return ["https:", "http:"].includes(url.protocol) ? [url.href] : [];
        } catch {
          return [];
        }
      }),
    ),
  ];
}
function dateOf(str) {
  if (!/^(?:[a-z]+\s+\d{1,2},?\s+\d{4}|\d{4}-\d\d-\d\d)$/i.test(str)) return null;
  const date = new Date(str + " 00:00:00 UTC");
  return Number.isNaN(date.valueOf()) ? null : date.toISOString().slice(0, 10);
}

export function parseTracker(html) {
  const stats = {};
  for (const [, amount, label] of html.matchAll(
    /<span[^>]+stat-num[^>]*>\s*(\$[\d,.]+[MBTK]\+?)\s*<\/span>\s*<span[^>]+stat-lab[^>]*>\s*(Pledged|Delivered)/gi,
  )) {
    stats[label.toLowerCase()] = amount;
  }
  const summary = html.match(/(\$[\d,.]+[MBT]\+?)\s+pledged,?\s+(\$[\d,.]+[MBT]\+?)\s+delivered/i);
  if (summary) {
    stats.pledged ??= summary[1];
    stats.delivered ??= summary[2];
  }
  const news = [];
  const section = html
    .split(/News and updates\s*<\/h\d>/i)
    .pop()
    .split(/<\/section>/i)[0];
  const blocks = section
    .split(/<(?:div|article)\b[^>]*class=["'][^"']*\bnews-item\b[^"']*["'][^>]*>/i)
    .slice(1);
  for (const block of blocks) {
    const date = dateOf(plain(block.match(/(?:news-date[^>]*>|<time[^>]*>)([^<]*)/i)?.[1] ?? ""));
    const heading = block.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i)?.[1] ?? "";
    const title = plain(heading.replace(/<span\b[^>]*class=["']tag["'][^>]*>.*?<\/span>/gis, ""));
    const summary = plain(block.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? "");
    if (!date || !title || !summary) continue;
    const sources = cleanLinks(
      [...block.matchAll(/<a\s[^>]*?href=["']([^"']+)["']/gi)].map((m) => decode(m[1])),
      TRACKER,
    );
    news.push({ date, title, summary, url: sources[0] ?? TRACKER, sources });
  }
  return { news, stats };
}

function donorKey(name) {
  return normalize(name.replace(/\([^)]*\)/g, ""))
    .replace(/\b(and|the|inc|llc|foundation|family|fund|philanthropies|corp|corporation)\b/g, "")
    .replace(/ +/g, " ")
    .trim();
}
function sameDonor(a, b) {
  const left = donorKey(a),
    right = donorKey(b);
  if (!left || !right) return normalize(a) === normalize(b);
  if (left === right) return true;
  const parts = left.split(" "),
    other = right.split(" ");
  const matches = parts.filter((word) => other.includes(word)).length;
  return matches >= 2 && matches / Math.max(parts.length, other.length) >= 0.75;
}
function mapStatus(value) {
  const s = String(value ?? "").toLowerCase();
  if (/in[ _-]progress|partial|distributing/.test(s)) return "in_progress";
  if (/^deposited|^delivered|^funded|^paid/.test(s)) return "deposited";
  if (/expected|scheduled/.test(s)) return "expected";
  if (/pledged|announced|pending/.test(s)) return "announced";
}
function mapType(kind) {
  if (/^state/i.test(kind)) return "state";
  if (/employer/i.test(kind)) return "employer";
  if (/company|corporat/i.test(kind)) return "company";
  if (/philanthrop|charity|foundation/i.test(kind)) return "philanthropy";
  if (/government|federal/i.test(kind)) return "government";
  return "individual";
}
function newPledge(row, today, pledges) {
  const donor = row.donor.trim();
  const slug = normalize(donor).replaceAll(" ", "-") || "donor";
  let id = slug;
  for (let n = 2; pledges.some((p) => p.id === id); n++) id = slug + "-" + n;
  const amountText = String(row.amount || row.amountText || "Not disclosed");
  const cash = amountText.match(/^\$([\d,]+(?:\.\d+)?)\s+(?:per|for each) (?:child|account)\b/i);
  const stock = amountText.match(/^(\d+) (SpaceX|Anthropic) shares?\b/);
  const sources = cleanLinks([...(Array.isArray(row.sources) ? row.sources : []), row.page]);
  const counts = row.counts_toward_5000_limit ?? row.countsTowardLimit;
  return {
    id,
    donor,
    type: mapType(row.kind ?? row.type),
    amountText,
    perChildUsd: cash ? Number(cash[1].replaceAll(",", "")) : null,
    shares: stock ? Number(stock[1]) : null,
    shareTicker: stock?.[2] ?? null,
    totalText: String(row.total || row.totalText || "Not disclosed"),
    status: mapStatus(row.status) ?? "announced",
    announced: dateOf(row.announced),
    whoQualifies: String(row.who_qualifies || row.whoQualifies || "Eligibility details are not published."),
    countsTowardLimit: typeof counts === "boolean" ? counts : null,
    sources: sources.length ? sources : [EDDYWELL],
    addedAt: today,
    rule: null,
  };
}

// Curated headlines may be rewritten from the same dated report.
function sameStory(a, b) {
  if (a.date !== b.date) return false;
  if (normalize(a.title) === normalize(b.title)) return true;
  if (a.date > "2026-12-11") return false;
  if (b.sources.some((url) => (a.sources ?? [a.url]).includes(url))) return true;
  return [/automatic enrollment/i, /shotwells?.*shares/i].some((re) => re.test(a.title) && re.test(b.title));
}

export function merge(data, eddy, tracker, today) {
  const { pledges, news, stats } = data;
  const changes = [];
  const ranks = { announced: 0, expected: 1, in_progress: 2, deposited: 3 };
  for (const row of Array.isArray(eddy?.pledges) ? eddy.pledges : []) {
    if (typeof row?.donor !== "string" || !row.donor.trim()) continue;
    // Eddywell combines these two distinct offers. Never assign a joint status to either one.
    if (
      /spacex.*musk/i.test(row.donor) &&
      pledges.some((p) => p.id === "spacex") &&
      pledges.some((p) => p.id === "musk")
    )
      continue;
    const known = pledges.find((p) => sameDonor(p.donor, row.donor));
    if (!known) {
      const pledge = newPledge(row, today, pledges);
      pledges.push(pledge);
      changes.push("added " + pledge.id);
    } else {
      const status = mapStatus(row.status);
      // A lagging feed must not roll back a reported delivery.
      if (status && ranks[status] > ranks[known.status]) {
        known.status = status;
        changes.push(known.id + " " + status);
      }
    }
  }
  for (const item of tracker?.news ?? []) {
    if (news.some((existing) => sameStory(existing, item))) continue;
    news.push(item);
    changes.push("news " + item.title);
  }
  for (const field of ["pledged", "delivered"]) {
    const value = tracker?.stats[field];
    if (!value || stats[field] === value) continue;
    stats[field] = value;
    changes.push(field + " " + value);
  }
  if (changes.length) stats.lastUpdated = today;
  return changes;
}

async function get(url, parse) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw Error("HTTP " + res.status);
    return parse(await res.text());
  } catch (error) {
    console.warn("Keeping saved data for " + url + ": " + error.message);
    return null;
  }
}
async function main() {
  const data = {};
  for (const file of ["pledges", "news", "stats"]) {
    data[file] = JSON.parse(await readFile(new URL(file + ".json", folder), "utf8"));
  }
  const original = JSON.stringify(data);
  const [eddy, tracker] = await Promise.all([get(EDDYWELL, JSON.parse), get(TRACKER, parseTracker)]);
  const now = new Date().toISOString();
  const changes = merge(data, eddy, tracker, now.slice(0, 10));
  if (!changes.length) {
    console.log("no changes");
    return;
  }
  const before = JSON.parse(original);
  for (const [file, value] of Object.entries(data)) {
    if (JSON.stringify(value) === JSON.stringify(before[file])) continue;
    const temp = new URL(file + ".json.tmp", folder);
    await writeFile(temp, JSON.stringify(value, null, 2) + "\n");
    await rename(temp, new URL(file + ".json", folder));
  }
  const line = now + " " + changes.join(" | ");
  await appendFile(new URL("updates.log", folder), line + "\n");
  console.log(line);
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await main();
