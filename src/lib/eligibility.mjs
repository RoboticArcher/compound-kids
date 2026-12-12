// Age bands in the curated pledges refer to the 2026 calendar year.
export const RULE_YEAR = 2026;

function check(pledge, child) {
  const { rule, id, whoQualifies } = pledge;
  const {
    zip,
    year,
    area: [income, state, county],
    military,
    foster,
    claimed,
  } = child;
  const age = RULE_YEAR - year;
  const miss = (reason) => ({ group: "excluded", reason });
  const review = (reason) => ({ group: "review", reason });
  if (!rule) {
    // Skip imported regional offers unless the family's location can be confirmed.
    const regional = /\b(county|counties|state of|ZIP \d{5})\b/i.test(whoQualifies);
    if (
      (regional || pledge.type === "state") &&
      !whoQualifies.includes(zip) &&
      !new RegExp("\\b" + state + "\\b").test(whoQualifies)
    )
      return { group: "tracker", reason: "" };
    return review("Can’t be checked automatically. " + whoQualifies);
  }
  if (rule.states && !rule.states.includes(state))
    return miss("Only available in " + rule.states.join(", ") + ".");
  if (rule.counties && !rule.counties.includes(county))
    return miss("Your ZIP is outside the covered counties.");
  if (rule.zips && !rule.zips.includes(zip)) return miss("Limited to ZIP " + rule.zips.join(", ") + ".");
  if (year < rule.birthYearMin || year > rule.birthYearMax)
    return miss("Birth year outside the eligible range. " + whoQualifies);
  if (age < rule.minAge || age > rule.maxAge) return miss("Outside the 2026 age range. " + whoQualifies);
  if (rule.fosterOnly && !foster) return miss("Reserved for children in foster care.");
  if (rule.requiresClaimedAccount && !claimed)
    return miss("Requires an active, claimed account. " + whoQualifies);
  if (rule.maxMedianFamilyIncome != null && !(military && rule.militaryBaseQualifies)) {
    const passes = income === null ? rule.incomeNullQualifies : income <= rule.maxMedianFamilyIncome;
    if (!passes) {
      if (id === "shotwell" && (military || foster || state === "TX"))
        return review("Check the special exceptions with the donor. " + whoQualifies);
      if (income === null) return review("No ZIP income estimate available. " + whoQualifies);
      return miss("Your ZIP exceeds the income cutoff. " + whoQualifies);
    }
  }
  const reason =
    (military && rule.militaryBaseQualifies ? "The military base exception applies. " : "") + whoQualifies;
  if (pledge.shares) return { group: "shares", reason };
  if (pledge.status === "deposited" && pledge.perChildUsd != null) return { group: "cash", reason };
  return { group: "pending", reason };
}

export function evaluate(pledges, child, prices) {
  const items = pledges.map((pledge) => ({ pledge, ...check(pledge, child) }));
  const cash = items.reduce((sum, item) => sum + (item.group === "cash" ? item.pledge.perChildUsd : 0), 0);
  const shares = items.filter((i) => i.group === "shares").map((i) => i.pledge);
  const shareCount = shares.reduce((sum, p) => sum + p.shares, 0);
  const shareValue = shares.reduce((sum, p) => sum + p.shares * (prices[p.shareTicker] ?? 0), 0);
  const spaceX = shares.reduce((sum, p) => sum + (p.shareTicker === "SpaceX" ? p.shares : 0), 0);
  return { items, cash, shareCount, shareValue, spaceX };
}
