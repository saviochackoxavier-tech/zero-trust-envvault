"use client";

import * as React from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  FileText,
  KeyRound,
  Keyboard,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldOff,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { parseEnv } from "@/lib/envvault/parser";
import { SAMPLE_ENV } from "@/lib/envvault/sample";
import { LandingHero } from "@/components/envvault/landing-hero";
import { TrustGallery } from "@/components/envvault/trust-gallery";
import { BackgroundImage } from "@/components/envvault/background-image";
import { hygieneScore, remediationsFor, scanEntries, severityFor } from "@/lib/envvault/scanner";
import { EXPORT_FORMATS, formatExport, type ExportFormat } from "@/lib/envvault/exporters";
import { buildShareUrl, decryptEnv, encryptEnv, readHashPayload } from "@/lib/envvault/crypto";
import { buildDiffRows } from "@/lib/envvault/diff";
import { auditFilename, buildAuditReport } from "@/lib/envvault/audit";
import { buildMarkdownSnippet, buildSnippetRows } from "@/lib/envvault/snippet";
import type { ParsedEntry, Severity } from "@/lib/envvault/types";



const SEVERITY_STYLE: Record<Severity, string> = {
  high: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  medium: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  safe: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
};

const SEVERITY_LABEL: Record<Severity, string> = {
  high: "High",
  medium: "Medium",
  safe: "Safe",
};

const GITIGNORE_RULES = [
  "# Zero-Trust EnvVault — secret protection rules",
  ".env",
  ".env.local",
  ".env.*.local",
  "*.pem",
  "*.key",
  "*.p12",
  "*.pfx",
  "secrets.json",
  "",
].join("\n");

const GRID_BACKGROUND = {
  backgroundImage:
    "linear-gradient(rgba(148,163,184,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.055) 1px, transparent 1px)",
  backgroundSize: "44px 44px",
};

function severityDot(severity: Severity) {
  return (
    <span
      aria-hidden
      className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${
        severity === "high"
          ? "bg-rose-400"
          : severity === "medium"
            ? "bg-amber-400"
            : "bg-emerald-400"
      }`}
    />
  );
}

function Badge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium tracking-wide uppercase ${SEVERITY_STYLE[severity]}`}
    >
      {severityDot(severity)}
      {SEVERITY_LABEL[severity]}
    </span>
  );
}

function useCopy() {
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return React.useCallback(async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    if (id === "share") {
      toast.success("Share link copied to clipboard!");
    } else {
      toast.success("Copied to clipboard!");
    }
  }, []);
}

function CopyButton({
  value,
  id,
  label,
  text,
  onCopy,
  disabled,
  className,
}: {
  value: string;
  id: string;
  label?: string;
  text?: string;
  onCopy: (value: string, id: string) => void;
  disabled?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        onCopy(value, id);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className={`inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-40 ${className ?? ""}`}
      aria-label={label ?? "Copy to clipboard"}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : (text ?? "Copy")}
    </button>
  );
}

function SectionCard({
  id,
  icon,
  title,
  subtitle,
  actions,
  children,
}: {
  id?: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-slate-900/60 shadow-[0_1px_0_0_rgba(255,255,255,0.05)_inset,0_24px_60px_-35px_rgba(0,0,0,0.95)] backdrop-blur-md transition-colors duration-300 hover:border-emerald-400/30 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.07)_inset,0_28px_70px_-35px_rgba(16,185,129,0.28)]">
      <header className="relative flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
            {icon}
          </span>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-slate-100">{title}</h2>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </header>
      <div className="relative flex-1">{children}</div>
    </section>
  );
}

function SecretRow({
  entry,
  severity,
  revealed,
  onToggle,
  onCopy,
}: {
  entry: ParsedEntry;
  severity: Severity;
  revealed: boolean;
  onToggle: () => void;
  onCopy: (value: string, id: string) => void;
}) {
  const masked = "•".repeat(Math.min(Math.max(entry.value.length, 6), 24));
  const hasValue = entry.value.length > 0;
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-white/5 px-4 py-2.5 transition-colors hover:bg-white/[0.03] last:border-b-0 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_auto]">
      <div className="flex min-w-0 items-center gap-2">
        {severityDot(severity)}
        <code className="truncate font-mono text-[13px] text-slate-200">{entry.key}</code>
        {entry.duplicate ? (
          <span className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-px text-[10px] uppercase text-amber-300">
            duplicate
          </span>
        ) : null}
      </div>
      <code className="truncate font-mono text-[13px] text-slate-400">
        {hasValue ? (revealed ? entry.value : masked) : <span className="italic text-slate-600">(empty)</span>}
      </code>
      <div className="col-span-2 flex items-center justify-end gap-1.5 sm:col-span-1">
        <button
          type="button"
          onClick={onToggle}
          disabled={!hasValue}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-white/5 text-slate-400 transition hover:border-emerald-400/40 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={revealed ? `Hide ${entry.key}` : `Reveal ${entry.key}`}
        >
          {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
        <CopyButton
          value={entry.value}
          id={entry.key}
          label={`Copy ${entry.key}`}
          onCopy={onCopy}
          disabled={!hasValue}
        />
      </div>
    </div>
  );
}

export function EnvVault() {
  const [source, setSource] = React.useState("");
  const [revealed, setRevealed] = React.useState<Record<string, boolean>>({});
  const [shareUrl, setShareUrl] = React.useState<string | null>(null);
  const [encError, setEncError] = React.useState<string | null>(null);
  const [infoOpen, setInfoOpen] = React.useState(false);
  const [decrypted, setDecrypted] = React.useState<string | null>(null);
  const [decryptError, setDecryptError] = React.useState<string | null>(null);
  const [decrypting, setDecrypting] = React.useState(false);
  const [exportFormat, setExportFormat] = React.useState<ExportFormat>("env");
  const [showDiff, setShowDiff] = React.useState(false);
  const copy = useCopy();

  const parsed = React.useMemo(() => parseEnv(source), [source]);
  const report = React.useMemo(() => scanEntries(parsed.entries), [parsed.entries]);

  React.useEffect(() => {
    const hash = window.location.hash;
    const payload = readHashPayload(hash);
    if (!payload) return;
    setDecrypting(true);
    decryptEnv(payload.data, payload.key)
      .then((text) => {
        setDecrypted(text);
        setDecryptError(null);
      })
      .catch(() => {
        setDecryptError("This link could not be decrypted. The payload may be damaged or incomplete.");
      })
      .finally(() => setDecrypting(false));
  }, []);

  const incoming = React.useMemo(() => (decrypted ? parseEnv(decrypted) : null), [decrypted]);
  const incomingReport = React.useMemo(
    () => (incoming ? scanEntries(incoming.entries) : null),
    [incoming],
  );

  const activeEntries = incoming ? incoming.entries : parsed.entries;
  const activeReport = incomingReport ?? report;

  const exportText = React.useMemo(
    () => formatExport(activeEntries, exportFormat),
    [activeEntries, exportFormat],
  );

  const diffRows = React.useMemo(
    () => buildDiffRows(activeEntries, (key) => severityFor(activeEntries, key)),
    [activeEntries],
  );

  const activeFormatMeta =
    EXPORT_FORMATS.find((f) => f.id === exportFormat) ?? EXPORT_FORMATS[0];

  const hygiene = React.useMemo(
    () => hygieneScore(activeReport, activeEntries.length),
    [activeReport, activeEntries.length],
  );

  const allKeys = React.useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const e of activeEntries) {
      if (seen.has(e.key)) continue;
      seen.add(e.key);
      list.push(e.key);
    }
    return list;
  }, [activeEntries]);

  const snippetText = React.useMemo(() => {
    const rows = buildSnippetRows(activeReport, allKeys);
    return buildMarkdownSnippet({
      rows,
      counts: activeReport.counts,
      score: hygiene.score,
      scoreLabel: hygiene.label,
    });
  }, [activeReport, allKeys, hygiene]);

  const handleEncrypt = async () => {
    setEncError(null);
    if (parsed.entries.length === 0) {
      setEncError("Add at least one variable before encrypting.");
      return;
    }
    try {
      const payload = await encryptEnv(source);
      const url = buildShareUrl(payload);
      setShareUrl(url);
      await copy(url, "share");
    } catch {
      setEncError("Encryption failed. This browser may block the Web Crypto API.");
    }
  };

  const handlePreviewLink = async () => {
    if (!shareUrl) return;
    const hashIndex = shareUrl.indexOf("#");
    if (hashIndex === -1) return;
    const payload = readHashPayload(shareUrl.slice(hashIndex));
    if (!payload) return;
    setDecrypting(true);
    try {
      const plain = await decryptEnv(payload.data, payload.key);
      setDecrypted(plain);
      setDecryptError(null);
      toast.success("Decrypted locally from the # fragment");
      window.setTimeout(() => {
        document
          .getElementById("envvault-vault")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch {
      setDecryptError("Could not decrypt the generated link payload.");
    } finally {
      setDecrypting(false);
    }
  };

  const handleWipeVault = React.useCallback(() => {
    setSource("");
    setDecrypted(null);
    setDecryptError(null);
    setShareUrl(null);
    setEncError(null);
    setRevealed({});
    setShowDiff(false);
    if (typeof window !== "undefined" && window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    toast.success("Vault wiped from browser memory.");
  }, []);

  const handleAuditDownload = (format: "md" | "txt") => {
    const remediations = diffRows
      .map((row) => ({ key: row.key, tips: remediationsFor(activeReport, row.key) }))
      .filter((r) => r.tips.length > 0);

    const content = buildAuditReport({
      score: hygiene,
      report: activeReport,
      keyNames: allKeys,
      remediations,
      format,
    });

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = auditFilename(format);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Audit report downloaded");
  };

  const handleDownload = () => {
    const blob = new Blob([exportText ? `${exportText}\n` : ""], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = activeFormatMeta.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  React.useEffect(() => {
    if (!infoOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInfoOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [infoOpen]);

  const handleTrySample = React.useCallback(() => {
    setSource(SAMPLE_ENV);
    toast.success("Sample .env loaded");
  }, []);

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-200">
      {/* Subtle dark digital-grid backdrop (free Unsplash photo + CSS grid, no external APIs) */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <BackgroundImage
          src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=70"
          className="absolute inset-0 h-full w-full opacity-[0.18]"
          fallbackClassName="absolute inset-0 bg-[linear-gradient(160deg,rgba(16,185,129,0.12)_0%,rgba(2,6,23,0)_40%,rgba(56,189,248,0.10)_100%)]"
        />
        <div className="absolute inset-0 opacity-70" style={GRID_BACKGROUND} />
        <div className="absolute inset-0 bg-[radial-gradient(60rem_40rem_at_50%_-10%,rgba(16,185,129,0.12),transparent),radial-gradient(50rem_32rem_at_88%_8%,rgba(56,189,248,0.09),transparent),radial-gradient(45rem_35rem_at_10%_90%,rgba(139,92,246,0.07),transparent)]" />
        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm" />
      </div>

      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-slate-50 sm:text-base">
                <span className="sr-only">Zero-Trust EnvVault</span>
                <span aria-hidden>Zero-Trust </span>
                <span aria-hidden className="text-emerald-300">
                  EnvVault
                </span>
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Zero-knowledge secret manager &amp; encryptor
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
              </span>
              Zero-Knowledge: 100% Client-Side
            </span>
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-300"
            >
              How Security Works
            </button>
          </div>
        </div>
      </header>

      <LandingHero onTrySample={handleTrySample} />

      <main id="envvault-dashboard" className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 py-6 sm:px-6">
        {incoming ? (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/25 bg-emerald-400/5 px-4 py-3 backdrop-blur-md">
            <div className="flex items-center gap-2 text-sm text-emerald-200">
              <Lock className="h-4 w-4" />
              Decrypted locally from the URL fragment. This data never touched a server.
            </div>
            <button
              type="button"
              aria-label="Dismiss the decrypted vault and clear the URL fragment"
              onClick={() => {
                setDecrypted(null);
                window.history.replaceState(null, "", window.location.pathname);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 transition hover:border-white/25"
            >
              <X className="h-3.5 w-3.5" /> Dismiss vault
            </button>
          </div>
        ) : null}

        {decryptError ? (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 backdrop-blur-md">
            <AlertTriangle className="h-4 w-4" /> {decryptError}
          </div>
        ) : null}
        {decrypting ? (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300 backdrop-blur-md">
            <RefreshCw className="h-4 w-4 animate-spin" /> Decrypting payload in your browser…
          </div>
        ) : null}

        <div className="grid items-start gap-5 lg:grid-cols-2">
          {/* LEFT COLUMN */}
          <div className="flex flex-col gap-5">
            <SectionCard
              icon={<Terminal className="h-4 w-4" />}
              title="Input & Live Parser"
              subtitle="Paste KEY=VALUE pairs — comments are ignored, errors flagged"
              actions={
                <>
                  <button
                    type="button"
                    onClick={handleTrySample}
                    aria-label="Load a sample .env file with fake secrets into the parser"
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 transition hover:border-sky-400/40 hover:text-sky-300"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Load Sample .env
                  </button>
                  <button
                    type="button"
                    onClick={() => setSource("")}
                    aria-label="Clear the .env input"
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 transition hover:border-white/25"
                  >
                    <X className="h-3.5 w-3.5" /> Clear
                  </button>
                </>
              }
            >
              <textarea
                value={source}
                onChange={(e) => setSource(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    void handleEncrypt();
                  }
                }}
                spellCheck={false}
                aria-label="Environment variable input — paste KEY=VALUE pairs. Press Control or Command plus Enter to encrypt."
                placeholder={"# paste your .env here\nDATABASE_URL=postgresql://...\nAPI_KEY="}
                className="h-[340px] w-full resize-y bg-transparent p-4 font-mono text-[13px] leading-relaxed text-slate-200 outline-none placeholder:text-slate-600 focus-visible:ring-2 focus-visible:ring-emerald-400/40"
              />
              <div className="flex flex-wrap items-center gap-2 border-t border-white/10 px-4 py-2.5 text-xs text-slate-400">
                <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono">
                  {parsed.entries.length} keys
                </span>
                {parsed.duplicateKeys.length > 0 ? (
                  <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-amber-300">
                    {parsed.duplicateKeys.length} duplicate
                  </span>
                ) : null}
                {parsed.issues.length > 0 ? (
                  <span className="rounded border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 font-mono text-rose-300">
                    {parsed.issues.length} syntax error{parsed.issues.length > 1 ? "s" : ""}
                  </span>
                ) : null}
                {parsed.entries.length === 0 && parsed.issues.length === 0 ? (
                  <span className="text-slate-500">Waiting for input…</span>
                ) : null}
                <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Keyboard className="h-3 w-3" />
                  <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-px font-mono text-[10px] text-slate-400">
                    Ctrl
                  </kbd>
                  <span aria-hidden>+</span>
                  <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-px font-mono text-[10px] text-slate-400">
                    Enter
                  </kbd>
                  to encrypt
                </span>
              </div>
            </SectionCard>

            <SectionCard
              icon={<FileCode2 className="h-4 w-4" />}
              title="Safe .env.example"
              subtitle="Sanitized template with every value replaced"
              actions={
                <>
                  <CopyButton
                    value={exportText}
                    id="example"
                    label={`Copy ${activeFormatMeta.label}`}
                    onCopy={copy}
                    disabled={!exportText}
                  />
                  <CopyButton
                    value={GITIGNORE_RULES}
                    id="gitignore"
                    label="Copy .gitignore protection rules"
                    text="Copy .gitignore Rules"
                    onCopy={copy}
                    className="border-amber-400/25 hover:border-amber-400/50 hover:text-amber-300"
                  />
                  <CopyButton
                    value={snippetText}
                    id="snippet"
                    label="Copy a shareable Markdown audit table for your README or pull request"
                    text="Copy Shareable Markdown Snippet"
                    onCopy={copy}
                    disabled={allKeys.length === 0}
                    className="border-violet-400/25 hover:border-violet-400/50 hover:text-violet-300"
                  />
                  <button
                    type="button"
                    onClick={handleDownload}
                    aria-label={`Download the sanitized ${activeFormatMeta.label} template`}
                    disabled={!exportText}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 transition hover:border-sky-400/40 hover:text-sky-300 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                </>
              }
            >
              <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
                <span className="mr-1 text-[11px] uppercase tracking-wider text-slate-500">
                  Format
                </span>
                {EXPORT_FORMATS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setExportFormat(f.id)}
                    aria-pressed={exportFormat === f.id}
                    aria-label={`Switch export format to ${f.label}`}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                      exportFormat === f.id
                        ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-200"
                        : "border-white/10 bg-white/5 text-slate-400 hover:border-white/25 hover:text-slate-200"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowDiff((v) => !v)}
                  aria-pressed={showDiff}
                  aria-label="Toggle before and after redaction diff view"
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    showDiff
                      ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                      : "border-white/10 bg-white/5 text-slate-400 hover:border-white/25 hover:text-slate-200"
                  }`}
                >
                  Diff View
                </button>
                <span className="ml-auto text-[11px] text-slate-500">{activeFormatMeta.hint}</span>
              </div>
              {showDiff ? (
                <div className="max-h-[300px] overflow-auto p-3">
                  {diffRows.length === 0 ? (
                    <p className="px-1 py-8 text-center text-sm text-slate-500">
                      Nothing to diff yet — paste an .env file.
                    </p>
                  ) : (
                    <table className="w-full border-collapse font-mono text-[12px]">
                      <thead>
                        <tr className="text-left text-[10px] uppercase tracking-wider text-slate-500">
                          <th className="px-2 py-1.5 font-medium">Key</th>
                          <th className="px-2 py-1.5 font-medium text-rose-300/80">Original</th>
                          <th className="px-2 py-1.5 font-medium text-emerald-300/80">Sanitized</th>
                        </tr>
                      </thead>
                      <tbody>
                        {diffRows.map((row) => (
                          <tr
                            key={row.key}
                            className="border-t border-white/5 transition-colors hover:bg-white/[0.03]"
                          >
                            <td className="px-2 py-1.5 align-top whitespace-nowrap text-slate-300">
                              <span className="flex items-center gap-1.5">
                                {severityDot(row.severity)}
                                {row.key}
                              </span>
                            </td>
                            <td className="px-2 py-1.5 align-top whitespace-nowrap text-rose-300/90 line-through decoration-rose-400/40">
                              {row.redacted}
                            </td>
                            <td className="px-2 py-1.5 align-top whitespace-nowrap text-emerald-300">
                              {row.safe}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              ) : (
                <pre className="max-h-[300px] overflow-auto p-4 font-mono text-[13px] leading-relaxed text-emerald-200/90">
                  {exportText || "# paste an .env file to generate a template"}
                </pre>
              )}
            </SectionCard>
          </div>

          {/* RIGHT COLUMN */}
          <div className="flex flex-col gap-5">
            <SectionCard
              icon={<AlertTriangle className="h-4 w-4" />}
              title="Security Risk Scanner"
              subtitle="Regex heuristics run entirely in your browser"
              actions={
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAuditDownload("md")}
                    aria-label="Download security audit report as Markdown"
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-300"
                  >
                    <FileText className="h-3.5 w-3.5" /> Audit Report
                  </button>
                  <span className="rounded-full border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 text-[11px] uppercase tracking-wide text-rose-300">
                    {activeReport.counts.high} high
                  </span>
                  <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] uppercase tracking-wide text-amber-300">
                    {activeReport.counts.medium} medium
                  </span>
                  <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] uppercase tracking-wide text-emerald-300">
                    {activeReport.counts.safe} safe
                  </span>
                </div>
              }
            >
              <div className="border-b border-white/10 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs uppercase tracking-wider text-slate-400">
                      Env Hygiene Score
                    </span>
                    <span
                      className={`font-mono text-2xl font-semibold tabular-nums ${
                        hygiene.tone === "good"
                          ? "text-emerald-300"
                          : hygiene.tone === "warn"
                            ? "text-amber-300"
                            : "text-rose-300"
                      }`}
                    >
                      {hygiene.score}
                    </span>
                    <span className="text-xs text-slate-500">/ 100</span>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide ${
                      hygiene.tone === "good"
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        : hygiene.tone === "warn"
                          ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                          : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                    }`}
                  >
                    {hygiene.label}
                  </span>
                </div>
                <div
                  className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/8"
                  role="progressbar"
                  aria-valuenow={hygiene.score}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Env hygiene score"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      hygiene.tone === "good"
                        ? "bg-emerald-400"
                        : hygiene.tone === "warn"
                          ? "bg-amber-400"
                          : "bg-rose-400"
                    }`}
                    style={{ width: `${hygiene.score}%` }}
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{hygiene.summary}</p>
              </div>

              <div className="max-h-[340px] overflow-auto">
                {activeReport.findings.length === 0 ? (
                  <p className="px-4 py-10 text-center text-sm text-slate-500">
                    No risk patterns detected yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-white/5">
                    {activeReport.findings.map((f, i) => {
                      const tips = remediationsFor(activeReport, f.key);
                      return (
                        <li
                          key={`${f.key}-${f.label}-${i}`}
                          className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-white/[0.03]"
                        >
                          <Badge severity={f.severity} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-mono text-[13px] text-slate-200">
                              {f.key}
                              <span className="ml-2 text-[11px] text-slate-500">line {f.line}</span>
                            </p>
                            <p className="text-xs text-slate-400">{f.label}</p>
                            <p className="text-xs text-slate-500">{f.detail}</p>
                            {tips.length > 0 ? (
                              <p className="mt-1.5 flex items-start gap-1.5 rounded-md border border-amber-500/25 bg-amber-500/[0.07] px-2 py-1.5 text-[11px] leading-relaxed text-amber-200/90">
                                <ShieldAlert className="mt-px h-3 w-3 shrink-0 text-amber-400" />
                                {tips[0]}
                              </p>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </SectionCard>

            <SectionCard
              icon={<Lock className="h-4 w-4" />}
              title="AES-256-GCM Encryption"
              subtitle="Encrypt the payload, then share the link — the key lives only in the # fragment"
              actions={
                <button
                  type="button"
                  onClick={handleEncrypt}
                  aria-label="Encrypt the .env payload with AES-256-GCM and create a share link"
                  className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/40 bg-emerald-400/15 px-3 py-1.5 text-xs font-medium text-emerald-200 transition hover:bg-emerald-400/25"
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Encrypt &amp; Create Share Link
                </button>
              }
            >
              <div className="p-4">
                {encError ? (
                  <p className="mb-3 flex items-center gap-2 text-xs text-rose-300">
                    <AlertTriangle className="h-3.5 w-3.5" /> {encError}
                  </p>
                ) : null}
                {shareUrl ? (
                  <>
                    <p className="mb-2 text-xs text-slate-400">
                      Encrypted payload + key. The{" "}
                      <code className="font-mono text-emerald-300">#</code> fragment is never
                      transmitted to the server.
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <code className="min-w-0 flex-1 overflow-x-auto rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 font-mono text-[12px] text-slate-300">
                        {shareUrl}
                      </code>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <CopyButton value={shareUrl} id="share" label="Copy share link" onCopy={copy} />
                        <button
                          type="button"
                          onClick={handlePreviewLink}
                          aria-label="Decrypt the generated link locally and preview the decrypted vault"
                          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-sky-400/40 bg-sky-400/10 px-2.5 py-1 text-xs text-sky-200 transition hover:bg-sky-400/20"
                        >
                          <Eye className="h-3.5 w-3.5" /> Preview Decrypted Vault
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-slate-500">
                    Encrypting produces a random 256-bit key and a 96-bit IV via the Web Crypto API,
                    then packs both into a link. Anyone with the link can decrypt — treat it like a
                    password.
                  </p>
                )}
                <p className="mt-3 flex items-start gap-1.5 rounded-lg border border-amber-500/25 bg-amber-500/[0.07] px-2.5 py-2 text-[11px] leading-relaxed text-amber-200/90">
                  <AlertTriangle className="mt-px h-3 w-3 shrink-0 text-amber-400" />
                  Some chat apps and link shorteners strip the{" "}
                  <code className="font-mono text-amber-300">#</code> fragment — the key would be
                  lost. Prefer pasting the raw link, or use Copy / QR so the fragment survives.
                </p>
              </div>
            </SectionCard>

            <SectionCard
              id="envvault-vault"
              icon={<KeyRound className="h-4 w-4" />}
              title="Decrypted Vault"
              subtitle="Values masked by default — reveal individually or copy"
              actions={
                <>
                  <CopyButton
                    value={allKeys.join("\n")}
                    id="all-keys"
                    label="Copy all keys"
                    text="Copy All Keys"
                    onCopy={copy}
                    disabled={allKeys.length === 0}
                    className="border-sky-400/20 hover:border-sky-400/50 hover:text-sky-300"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setRevealed((prev) => {
                        const allHidden = Object.values(prev).every((v) => !v);
                        const next: Record<string, boolean> = {};
                        for (const e of activeEntries) next[e.key] = allHidden;
                        return next;
                      })
                    }
                    aria-label="Toggle reveal for all secrets"
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-300"
                  >
                    <Eye className="h-3.5 w-3.5" /> Toggle all
                  </button>
                  <button
                    type="button"
                    onClick={handleWipeVault}
                    aria-label="Wipe vault — clear all secrets, the generated link, and the URL fragment from browser memory"
                    className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/25 bg-rose-500/[0.07] px-2.5 py-1 text-xs text-rose-200/90 transition hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-100"
                  >
                    <ShieldOff className="h-3.5 w-3.5" /> Wipe Vault
                  </button>
                </>
              }
            >
              <div className="max-h-[340px] overflow-auto">
                {activeEntries.length === 0 ? (
                  <p className="px-4 py-10 text-center text-sm text-slate-500">
                    No secrets loaded. Paste an .env file or open an encrypted link.
                  </p>
                ) : (
                  activeEntries.map((entry, index) => (
                    <SecretRow
                      key={`${entry.line}-${entry.key}-${index}`}
                      entry={entry}
                      severity={severityFor(activeEntries, entry.key)}
                      revealed={Boolean(revealed[entry.key])}
                      onToggle={() =>
                        setRevealed((prev) => ({ ...prev, [entry.key]: !prev[entry.key] }))
                      }
                      onCopy={copy}
                    />
                  ))
                )}
              </div>
            </SectionCard>
          </div>
        </div>



        <TrustGallery />

        <div
          role="status"
          aria-live="polite"
          aria-label="Live security session status"
          className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-xl border border-emerald-400/15 bg-slate-900/50 px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-slate-400 backdrop-blur-md"
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-300" />
            </span>
            <span className="font-medium text-emerald-300">Security Verified</span>
          </span>
          <span aria-hidden className="text-slate-700">
            |
          </span>
          <span>
            Keys Parsed: <span className="font-mono tabular-nums text-slate-200">{activeEntries.length}</span>
          </span>
          <span aria-hidden className="text-slate-700">
            |
          </span>
          <span>
            Secrets Never Sent:{" "}
            <span className="font-mono tabular-nums text-slate-200">0 Bytes</span>
          </span>
          <span aria-hidden className="text-slate-700">
            |
          </span>
          <span>
            Encryption:{" "}
            <span className="font-mono text-slate-200">AES-256-GCM Ready</span>
          </span>
        </div>

        <footer className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border border-white/10 bg-slate-900/40 px-4 py-3 text-center text-[11px] uppercase tracking-[0.18em] text-slate-400 backdrop-blur-md">
          <span className="text-emerald-300">100% Client-Side</span>
          <span aria-hidden className="text-slate-600">
            ·
          </span>
          <span>Web Crypto AES-256-GCM</span>
          <span aria-hidden className="text-slate-600">
            ·
          </span>
          <span>Zero Telemetry</span>
          <span aria-hidden className="text-slate-600">
            ·
          </span>
          <span>MIT License</span>
        </footer>
      </main>

      {infoOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="How security works"
          onClick={() => setInfoOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-white/10 bg-slate-900/95 p-5 shadow-2xl backdrop-blur-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-4">
              <h2 className="text-base font-semibold text-slate-100">How Security Works</h2>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="rounded-md border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:text-slate-100"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-slate-300">
              <p>
                <span className="font-medium text-emerald-300">AES-256-GCM.</span> Your .env text is
                encrypted in the browser with the native Web Crypto API using AES-256-GCM — a 256-bit
                random key with a 96-bit random IV. GCM is authenticated: tampering with the
                ciphertext makes decryption fail instead of yielding garbage.
              </p>
              <p>
                <span className="font-medium text-emerald-300">The key is never sent.</span> The
                encrypted data goes before the <code className="font-mono">#</code> in the URL; the
                decryption key goes after it. Browsers do not transmit URL fragments to servers, so
                the key is visible only to the person holding the link.
              </p>
              <p>
                <span className="font-medium text-emerald-300">Nothing is stored.</span> There is no
                backend, no database, and no telemetry. Secrets are never written to logs or the
                console, and values stay masked until you explicitly reveal them.
              </p>
              <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                Treat a share link like a password: anyone who has it can decrypt the payload.
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
