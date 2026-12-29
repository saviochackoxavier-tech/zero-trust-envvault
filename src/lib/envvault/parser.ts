import type { ParseResult, ParsedEntry, ParseIssue } from "./types";

const LINE = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_.]*)\s*=(.*)$/;

function splitValue(rawValue: string): { value: string; quote: "" | "'" | '"' } {
  const v = rawValue.trim();
  if (v.length >= 2 && ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))) {
    const quote = v[0] as '"' | "'";
    return { value: v.slice(1, -1), quote };
  }
  return { value: v, quote: "" };
}

export function parseEnv(source: string): ParseResult {
  const entries: ParsedEntry[] = [];
  const issues: ParseIssue[] = [];
  const seen = new Map<string, number>();
  const duplicateKeys: string[] = [];
  const lines = source.split(/\r?\n/);

  lines.forEach((raw, index) => {
    const line = index + 1;
    const trimmed = raw.trim();
    if (trimmed === "") return;
    if (trimmed.startsWith("#")) return;

    const match = LINE.exec(raw);
    if (!match) {
      issues.push({ line, message: "Expected KEY=VALUE", raw: trimmed });
      return;
    }

    const key = match[1];
    const { value, quote } = splitValue(match[2] ?? "");

    if (seen.has(key)) {
      duplicateKeys.push(key);
    } else {
      seen.set(key, line);
    }

    entries.push({
      key,
      value,
      raw: trimmed,
      line,
      duplicate: seen.get(key) !== line,
      quote,
    });
  });

  return { entries, issues, duplicateKeys };
}

export function toExample(entries: ParsedEntry[]): string {
  const seen = new Set<string>();
  const lines: string[] = [];
  for (const e of entries) {
    if (e.error || seen.has(e.key)) continue;
    seen.add(e.key);
    lines.push(`${e.key}=YOUR_KEY_HERE`);
  }
  return lines.join("\n");
}
