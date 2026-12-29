import type { Finding, FindingReport, ParsedEntry, Severity } from "./types";

type Rule = {
  id: string;
  label: string;
  detail: string;
  severity: Exclude<Severity, "safe">;
  test: (value: string, key: string) => boolean;
};

const SECRETISH = /(SECRET|PASSWORD|PASSWD|TOKEN|KEY|CREDENTIAL|PRIVATE|DSN|API)/i;
const PLACEHOLDERISH = /^(your|changeme|change_me|replace|example|todo|xxx+|placeholder|test|dummy|none|null|undefined)/i;

const RULES: Rule[] = [
  {
    id: "aws",
    label: "AWS Access Key",
    detail: "Looks like a live AWS access key ID (AKIA…). Rotate it immediately.",
    severity: "high",
    test: (v) => /\bAKIA[0-9A-Z]{16}\b/.test(v) || /\bASIA[0-9A-Z]{16}\b/.test(v),
  },
  {
    id: "github",
    label: "GitHub Token",
    detail: "Looks like a GitHub personal access token (ghp_…).",
    severity: "high",
    test: (v) => /\bgh[pousr]_[A-Za-z0-9]{20,}\b/.test(v),
  },
  {
    id: "stripe",
    label: "Stripe Live Key",
    detail: "Looks like a Stripe secret/live key (sk_live_…).",
    severity: "high",
    test: (v) => /\b[sr]k_(live|test)_[A-Za-z0-9]{10,}\b/.test(v),
  },
  {
    id: "jwt",
    label: "JWT Token",
    detail: "Looks like a JSON Web Token — it may contain signed claims.",
    severity: "high",
    test: (v) => /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{6,}/.test(v),
  },
  {
    id: "privkey",
    label: "Private Key Block",
    detail: "Embedded PEM private key material.",
    severity: "high",
    test: (v) => /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/.test(v),
  },
  {
    id: "slack",
    label: "Slack Token",
    detail: "Looks like a Slack API token (xox…).",
    severity: "medium",
    test: (v) => /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/.test(v),
  },
  {
    id: "google",
    label: "Google API Key",
    detail: "Looks like a Google API key (AIza…).",
    severity: "medium",
    test: (v) => /\bAIza[0-9A-Za-z_-]{35}\b/.test(v),
  },
  {
    id: "openai",
    label: "LLM Provider Key",
    detail: "Looks like an LLM provider secret key (sk-…).",
    severity: "medium",
    test: (v) => /\bsk-[A-Za-z0-9]{20,}\b/.test(v),
  },
  {
    id: "weak",
    label: "Weak / Placeholder Secret",
    detail: "Secret-named variable with a short or placeholder value.",
    severity: "medium",
    test: (v, k) => {
      if (!SECRETISH.test(k)) return false;
      if (PLACEHOLDERISH.test(v)) return true;
      return v.length > 0 && v.length < 12;
    },
  },
  {
    id: "dburl",
    label: "Database Connection String",
    detail: "Contains embedded database credentials.",
    severity: "medium",
    test: (v) => /^[a-z0-9+.-]+:\/\/[^:@/\s]+:[^@/\s]+@/i.test(v),
  },
];

export function scanEntries(entries: ParsedEntry[]): FindingReport {
  const findings: Finding[] = [];
  const severityByKey = new Map<string, "high" | "medium">();
  let safe = 0;

  for (const entry of entries) {
    const value = entry.value;
    if (!value) {
      safe += 1;
      continue;
    }
    const matched = RULES.filter((rule) => rule.test(value, entry.key));
    if (matched.length === 0) {
      safe += 1;
      continue;
    }
    const worst = matched.some((m) => m.severity === "high") ? "high" : "medium";
    for (const m of matched) {
      findings.push({
        key: entry.key,
        line: entry.line,
        severity: m.severity,
        label: m.label,
        detail: m.detail,
      });
    }
    severityByKey.set(entry.key, worst);
  }

  let high = 0;
  let medium = 0;
  for (const sev of severityByKey.values()) {
    if (sev === "high") high += 1;
    else if (sev === "medium") medium += 1;
  }

  return {
    findings,
    counts: { high, medium, safe },
  };
}

export function severityFor(entries: ParsedEntry[], key: string): Severity {
  const values = entries.filter((e) => e.key === key).map((e) => e.value);
  for (const v of values) {
    for (const rule of RULES) {
      if (rule.test(v, key)) return rule.severity;
    }
  }
  return "safe";
}

export function worstSeverity(entries: ParsedEntry[], key: string): Severity {
  const s = severityFor(entries, key);
  return s;
}
