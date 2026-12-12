import { readFile, mkdir, writeFile } from "node:fs/promises";

const zips = JSON.parse(await readFile(new URL("../data/zips.json", import.meta.url)));
const folder = new URL("../public/zips/", import.meta.url);
await mkdir(folder, { recursive: true });
const shards = {};
for (const [zip, data] of Object.entries(zips)) {
  if (!/^\d{5}$/.test(zip)) throw Error("Invalid ZIP " + zip);
  (shards[zip.slice(0, 3)] ??= {})[zip] = data;
}
for (const [prefix, records] of Object.entries(shards)) {
  await writeFile(new URL(prefix + ".json", folder), JSON.stringify(records));
}
console.log("Prepared", Object.keys(zips).length, "ZIPs in", Object.keys(shards).length, "shards");
