// Resolve local rules at build time so the full ZIP dataset stays off the client.
import { readFileSync } from "node:fs";
import pledges from "@data/pledges.json";

export function regionalOffers() {
  const zipData: Record<string, [number | null, string, string, string]> = JSON.parse(
    readFileSync("data/zips.json", "utf8"),
  );
  const counties = new Map(Object.values(zipData).map(([, state, fips]) => [fips, state]));
  return Object.fromEntries(
    pledges.map(({ id, rule }) => {
      const states = [
        ...(rule?.states ?? []),
        ...(rule?.zips ?? []).map((zip) => zipData[zip]?.[1]),
        ...(rule?.counties ?? []).map((fips) => counties.get(fips)),
      ];
      return [id, [...new Set(states.filter((s): s is string => !!s))]];
    }),
  );
}
