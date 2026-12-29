import type { FindingReport } from "./types";
import type { HygieneScore } from "./scanner";

export type AuditInput = {
  score: HygieneScore;
  report: FindingReport;
  keyNames: string[];
  remediations: { key: string; tips: string[] }[];
  format: "md" | "txt";
};

function severityOfKey(report: FindingReport, key: string): "HIGH" | "MEDIUM" | "SAFE" {
  const hits = report.findings.filter((f) => f.key === key);
  if (hits.some((f) => f.severity === "high")) return "HIGH";
  if (hits.some((f) => f.severity === "medium")) return "MEDIUM";
  return "SAFE";
}

export function buildAuditReport(input: AuditInput): string {
  const { score, report, keyNames, remediations, format } = input;
  const isMd = format === "md";
  const h = (text: string) => (isMd ? `# ${text}` : text);
  const h2 = (text: string) => (isMd ? `## ${text}` : text.toUpperCase());

  const lines: string[] = [];
  lines.push(h("EnvVault Security Audit Report"));
  lines.push("");
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push("Mode: 100% client-side, zero telemetry. No secret values are included in this report.");
  lines.push("");
  lines.push(h2("Env Hygiene Score"));
  lines.push(`Score: ${score.score}/100 (${score.label})`);
  lines.push(score.summary);
  lines.push("");
  lines.push(h2("Finding Counts"));
  lines.push(`HIGH: ${report.counts.high}`);
  lines.push(`MEDIUM: ${report.counts.medium}`);
  lines.push(`SAFE: ${report.counts.safe}`);
  lines.push("");
  lines.push(h2("Scanned Keys"));
  if (keyNames.length === 0) {
    lines.push("(no variables scanned)");
  } else {
    for (const key of keyNames) {
      lines.push(`- ${key} [${severityOfKey(report, key)}]`);
    }
  }
  lines.push("");
  lines.push(h2("Remediation Steps"));
  if (remediations.length === 0) {
    lines.push("(nothing to remediate)");
  } else {
    for (const item of remediations) {
      lines.push(`- ${item.key}:`);
      for (const tip of item.tips) {
        lines.push(`  ${isMd ? "*" : "-"} ${tip}`);
      }
    }
  }
  lines.push("");
  lines.push(h2("Security Notes"));
  lines.push("- Encryption uses AES-256-GCM via the browser Web Crypto API.");
  lines.push("- Share keys live after the # URL fragment and are never sent to a server.");
  lines.push("- Secret values are never logged to the console, storage, or this report.");

  return lines.join("\n") + "\n";
}

export function auditFilename(format: "md" | "txt"): string {
  return format === "md" ? "envvault-security-audit.md" : "envvault-security-audit.txt";
}
