import type { ParsedEntry } from "./types";

export type DiffRow = {
  key: string;
  redacted: string;
  safe: string;
  severity: "high" | "medium" | "safe";
  hasValue: boolean;
};

const MASK = "••••••";

export function buildDiffRows(entries: ParsedEntry[], severityOf: (key: string) => "high" | "medium" | "safe"): DiffRow[] {
  const seen = new Set<string>();
  const rows: DiffRow[] = [];
  for (const e of entries) {
    if (e.error || seen.has(e.key)) continue;
    seen.add(e.key);
    rows.push({
      key: e.key,
      redacted: e.value.length > 0 ? MASK : "(empty)",
      safe: "YOUR_KEY_HERE",
      severity: severityOf(e.key),
      hasValue: e.value.length > 0,
    });
  }
  return rows;
}
