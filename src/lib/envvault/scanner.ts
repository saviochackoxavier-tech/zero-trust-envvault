import type { Finding, FindingReport, ParsedEntry, Severity } from "./types";

type Rule = {
  id: string;
  label: string;
  detail: string;
  remediation: string;
  severity: Exclude<Severity, "safe">;
  test: (value: string, key: string) => boolean;
};

const SECRETISH = /(SECRET|PASSWORD|PASSWD|TOKEN|KEY|CREDENTIAL|PRIVATE|DSN|API)/i;
const NOT_SECRETISH = /(^|_)(PORT|HOST|TIMEOUT|VERSION|LIMIT|COUNT|NAME|PATH|ENV|LEVEL|LANG|LOCALE|ORIGIN|SCHEME|PROTOCOL|NODE|CLUSTER|REGION|ZONE|BUCKET)$/i;
const PLACEHOLDERISH = /^(your|changeme|change_me|replace|example|todo|xxx+|placeholder|test|dummy|none|null|undefined)/i;

const RULES: Rule[] = [
  {
    id: "aws",
    label: "AWS Access Key",
    detail: "Looks like a live AWS access key ID (AKIA…). Rotate it immediately.",
    remediation: "Rotate this AWS key immediately in IAM — deactivate the old access key and issue a new one.",
    severity: "high",
    test: (v) => /\bAKIA[0-9A-Z]{16}\b/.test(v) || /\bASIA[0-9A-Z]{16}\b/.test(v),
  },
  {
    id: "aws-secret",
    label: "AWS Secret Access Key",
    detail: "Looks like an AWS secret access key value.",
    remediation: "Rotate this secret key in IAM — deactivate the old key pair and issue a new one.",
    severity: "high",
    test: (v, k) => /(SECRET|PRIVATE)[_A-Z]*KEY/i.test(k) && /^[A-Za-z0-9/+=]{40}$/.test(v),
  },
  {
    id: "github",
    label: "GitHub Token",
    detail: "Looks like a GitHub personal access token (ghp_…).",
    remediation: "Revoke this token in GitHub → Settings → Developer settings → Personal access tokens, then mint a new one.",
    severity: "high",
    test: (v) => /\bgh[pousr]_[A-Za-z0-9]{20,}\b/.test(v),
  },
  {
    id: "stripe",
    label: "Stripe Live Key",
    detail: "Looks like a Stripe secret/live key (sk_live_…).",
    remediation: "Roll this key in Stripe Dashboard → Developers → API keys and update your environment.",
    severity: "high",
    test: (v) => /\b[sr]k_(live|test)_[A-Za-z0-9]{10,}\b/.test(v),
  },
  {
    id: "jwt",
    label: "JWT Token",
    detail: "Looks like a JSON Web Token — it may contain signed claims.",
    remediation: "Rotate the signing secret this JWT depends on and invalidate all tokens signed with it.",
    severity: "high",
    test: (v) => /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{6,}/.test(v),
  },
  {
    id: "privkey",
    label: "Private Key Block",
    detail: "Embedded PEM private key material.",
    remediation: "Generate a fresh key pair (ssh-keygen -t ed25519) and remove this private key from the file.",
    severity: "high",
    test: (v) => /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/.test(v),
  },
  {
    id: "slack",
    label: "Slack Token",
    detail: "Looks like a Slack API token (xox…).",
    remediation: "Revoke this token in your Slack app settings and create a replacement bot token.",
    severity: "medium",
    test: (v) => /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/.test(v),
  },
  {
    id: "google",
    label: "Google API Key",
    detail: "Looks like a Google API key (AIza…).",
    remediation: "Restrict and rotate this key in Google Cloud Console → APIs & Services → Credentials.",
    severity: "medium",
    test: (v) => /\bAIza[0-9A-Za-z_-]{35}\b/.test(v),
  },
  {
    id: "openai",
    label: "LLM Provider Key",
    detail: "Looks like an LLM provider secret key (sk-…).",
    remediation: "Rotate this provider key in the dashboard and update every deployment that uses it.",
    severity: "medium",
    test: (v) => /\bsk-[A-Za-z0-9]{20,}\b/.test(v),
  },
  {
    id: "weak",
    label: "Weak / Placeholder Secret",
    detail: "Secret-named variable with a short or placeholder value.",
    remediation: "Replace this placeholder with a long random secret (32+ chars) from a password manager.",
    severity: "medium",
    test: (v, k) => {
      if (!SECRETISH.test(k)) return false;
      if (NOT_SECRETISH.test(k)) return false;
      if (PLACEHOLDERISH.test(v)) return true;
      return v.length > 0 && v.length < 12;
    },
  },
  {
    id: "dburl",
    label: "Database Connection String",
    detail: "Contains embedded database credentials.",
    remediation: "Move credentials out of the URL into individual env vars and rotate the password.",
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
        remediation: m.remediation,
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


export type HygieneScore = {
  score: number;
  tone: "good" | "warn" | "bad";
  label: string;
  summary: string;
};

export function hygieneScore(report: FindingReport, totalKeys: number): HygieneScore {
  const high = report.counts.high;
  const medium = report.counts.medium;
  const penalty = high * 15 + medium * 6;
  const raw = totalKeys === 0 ? 100 : 100 - penalty;
  const score = Math.max(0, Math.min(100, Math.round(raw)));
  const tone = score >= 80 ? "good" : score >= 50 ? "warn" : "bad";
  const label = tone === "good" ? "Healthy" : tone === "warn" ? "At Risk" : "Critical";
  const summary =
    totalKeys === 0
      ? "No variables scanned yet — paste an .env file to score it."
      : high > 0
        ? `${high} critical issue${high > 1 ? "s" : ""} found. Fix the high-severity keys before you share or commit anything.`
        : medium > 0
          ? `${medium} medium-risk finding${medium > 1 ? "s" : ""}. Nothing critical, but tighten these up before pushing.`
          : "No leaked-secret patterns detected. This file looks safe to share as a template.";
  return { score, tone, label, summary };
}

export function remediationsFor(report: FindingReport, key: string): string[] {
  const out = new Set<string>();
  for (const f of report.findings) {
    if (f.key !== key) continue;
    if (f.remediation) out.add(f.remediation);
  }
  return Array.from(out);
}
