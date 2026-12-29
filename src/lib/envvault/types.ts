export type Severity = "high" | "medium" | "safe";

export type ParsedEntry = {
  key: string;
  value: string;
  raw: string;
  line: number;
  duplicate: boolean;
  error?: string;
  quote: "" | "'" | '"';
};

export type ParseIssue = {
  line: number;
  message: string;
  raw: string;
};

export type ParseResult = {
  entries: ParsedEntry[];
  issues: ParseIssue[];
  duplicateKeys: string[];
};

export type Finding = {
  key: string;
  line: number;
  severity: Exclude<Severity, "safe"> | "safe";
  label: string;
  detail: string;
  remediation?: string;
};

export type FindingReport = {
  findings: Finding[];
  counts: { high: number; medium: number; safe: number };
};
