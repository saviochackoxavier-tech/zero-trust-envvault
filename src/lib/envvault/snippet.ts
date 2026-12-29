import type { FindingReport } from "./types";

export type SnippetRow = {
  key: string;
  severity: "HIGH" | "MEDIUM" | "SAFE";
};

export type SnippetInput = {
  rows: SnippetRow[];
  counts: { high: number; medium: number; safe: number };
  score: number;
  scoreLabel: string;
};

function severityOfKey(report: FindingReport, key: string): "HIGH" | "MEDIUM" | "SAFE" {
  const hits = report.findings.filter((f) => f.key === key);
  if (hits.some((f) => f.severity === "high")) return "HIGH";
  if (hits.some((f) => f.severity === "medium")) return "MEDIUM";
  return "SAFE";
}

export function buildSnippetRows(report: FindingReport, keys: string[]): SnippetRow[] {
  return keys.map((key) => ({ key, severity: severityOfKey(report, key) }));
}

/**
 * Builds a shareable README / PR description table.
 * Contains key names and severity counts only — never secret values.
 */
export function buildMarkdownSnippet(input: SnippetInput): string {
  const { rows, counts, score, scoreLabel } = input;
  const lines: string[] = [];

  lines.push("## Environment Variable Audit");
  lines.push("");
  lines.push(
    `Scanned **${rows.length}** variable${rows.length === 1 ? "" : "s"} · Env Hygiene Score: **${score}/100** (${scoreLabel}) · Findings: **${counts.high} HIGH**, **${counts.medium} MEDIUM**, **${counts.safe} SAFE**`,
  );
  lines.push("");
  lines.push("| Variable | Severity |");
  lines.push("| --- | --- |");
  for (const row of rows) {
    lines.push(`| \`${row.key}\` | ${row.severity} |`);
  }
  lines.push("");
  lines.push(
    "> Generated with Zero-Trust EnvVault. Only variable names and severities are included — no secret values were read, stored, or transmitted.",
  );

  return lines.join("\n");
}
