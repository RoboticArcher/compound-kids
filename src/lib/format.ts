import pledges from "@data/pledges.json";
export type Pledge = (typeof pledges)[number];
export const money = (n: number, digits = 0) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
export const dateLabel = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    day: "numeric",
    timeZone: "UTC",
  });
export const statuses: Record<string, string> = {
  deposited: "Deposited",
  expected: "Expected",
  in_progress: "In progress",
  announced: "Announced",
};
