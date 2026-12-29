# Zero-Trust EnvVault

A 100% client-side, zero-knowledge `.env` parser, secret risk scanner, multi-format template exporter, security audit generator, and Web Crypto **AES-256-GCM** shareable vault built with **Next.js**, **React**, **TypeScript**, and **Tailwind CSS**.

> **Repository:** `saviochackoxavier-tech/zero-trust-envvault` (`master` branch)  
> **Builder / Origin:** Built and iterated in [Ideavo](https://ideavo.ai/) (v0 through v7+, TypeScript-first architecture)  
> **Privacy Posture:** Zero backend/API calls · Zero telemetry · No `dangerouslySetInnerHTML` · No `console` secret logging

---

## Table of Contents

1. [What Is Zero-Trust EnvVault?](#what-is-zero-trust-envvault)
2. [Purpose & Threat Model](#purpose--threat-model)
3. [Architecture & Flowcharts](#architecture--flowcharts)
4. [Repository Structure](#repository-structure)
5. [Core Features & Deep Explanations (3 Flagship Capabilities)](#core-features--deep-explanations-3-flagship-capabilities)
6. [Additional Capabilities](#additional-capabilities)
7. [Case Studies](#case-studies)
8. [Local Development & Usage](#local-development--usage)
9. [Legal, Security, Attribution & License Disclosures](#legal-security-attribution--license-disclosures)

---

## What Is Zero-Trust EnvVault?

**Zero-Trust EnvVault** is a browser-native developer security utility that lets engineers inspect, sanitize, audit, and share environment configurations without ever transmitting plaintext secrets to a server. It combines:

- A **live `.env` parser** (handles `export`, quoted values, `#` comments, duplicate keys, and syntax errors).
- A **regex-based secret risk scanner** with remediation guidance and a **0–100 Env Hygiene Score**.
- **Sanitized multi-format exporters** (`.env.example`, `.json`, `docker-compose`), a **redaction diff view**, `.gitignore` rules, and a **key-name-only Markdown audit table**.
- **Client-side AES-256-GCM encryption** using `window.crypto.subtle`, encoding ciphertext and key strictly after the `#` URL fragment (`#d=…&k=…`).
- **Masked vault playback & panic wipe** (`history.replaceState` + state clearing).

---

## Purpose & Threat Model

### Why It Exists
Accidental credential exposure remains one of the fastest ways production systems are compromised—via pasted `.env` snippets in Slack/Discord, screenshots in PRs, LLM chat histories, or committed dotfiles. Traditional "paste-and-share" secret bins still require trusting a backend and transit layer.

### What It Protects Against
- **Accidental key leaks before commit/share:** Flags AWS (`AKIA`/`ASIA`), AWS secret access keys, GitHub (`ghp_`), Stripe (`sk_live_`), JWTs, PEM private keys, Slack (`xox`), Google (`AIza`), LLM (`sk-`), and DSN credentials.
- **Server-side exposure:** No API routes are invoked for parsing, scanning, auditing, or encryption.
- **Lingering browser memory:** Includes a **Wipe Vault** panic button that clears state and strips the `#` hash fragment.

### Explicit Non-Goals / Caveats
- **Not a KMS or HSM:** Does not replace AWS KMS, HashiCorp Vault, or hardware security modules for long-term production secret rotation.
- **Fragment-stripping risk:** Some chat unfurlers and link shorteners strip `#` fragments, destroying the decryption key—prefer direct copy or QR transfer.

---

## Architecture & Flowcharts

### End-to-End Dataflow (Mermaid)

```mermaid
flowchart TD
    A["Raw .env Input / Sample Load"] --> B["parser.ts (KEY=VALUE, comments, dupes)"]
    B --> C["scanner.ts (Regex rules + Hygiene Score 0-100)"]
    B --> D["exporters.ts (.env.example / JSON / Docker)"]
    D --> E["diff.ts & snippet.ts (.gitignore & PR Table)"]
    C --> F["audit.ts (envvault-security-audit.md)"]
    A --> G["crypto.ts (Web Crypto AES-256-GCM)"]
    G --> H["Shareable URL (#d=...&k=...)"]
    H --> I["Masked Vault Viewer + Panic Wipe"]
Zero-Knowledge Fragment LifecyclesequenceDiagram
    participant U as Developer (Browser)
    participant WC as Web Crypto (AES-256-GCM)
    participant S as Hosting / Edge (Vercel)

    U->>WC: Generate random 256-bit key + 96-bit IV
    WC-->>U: Ciphertext (d) + Key material (k)
    U->>U: Build URL with #d=...&k=...
    Note over U,S: Browsers do not send # fragments in HTTP requests
    U->>S: Static asset request only (no secret payload)
    U->>WC: Decrypt locally on load & render masked rows
Repository StructureGrounded in the saviochackoxavier-tech/zero-trust-envvault repository layout:zero-trust-envvault/
├── .ideavo/                  # Builder project metadata & configuration
├── public/                   # Static assets
├── src/
│   ├── app/
│   │   ├── layout.tsx        # Root layout, metadata, dark-mode shell
│   │   └── page.tsx          # Main application entry
│   ├── components/
│   │   └── envvault/
│   │       ├── env-vault.tsx         # Dashboard, vault viewer, shortcuts, Wipe Vault
│   │       ├── landing-hero.tsx      # Hero banner & quick actions
│   │       ├── trust-gallery.tsx     # Security guarantees showcase
│   │       └── background-image.tsx  # Resilient media wrapper with gradient fallback
│   └── lib/
│       └── envvault/
│           ├── parser.ts     # Live .env parser, duplicate & syntax checks
│           ├── scanner.ts    # Regex risk rules, remediation tips, 0-100 score
│           ├── crypto.ts     # Web Crypto AES-256-GCM encrypt/decrypt & hash helpers
│           ├── exporters.ts  # .env.example, JSON, and Docker exporters
│           ├── diff.ts       # Before/after redaction diff builder
│           ├── audit.ts      # Local Markdown security audit generator
│           ├── snippet.ts    # Key-name-only PR/README Markdown table generator
│           └── sample.ts     # Non-sensitive sample .env fixture
├── AGENTS.md                 # Agent/contributor instructions
├── bun.lock                  # Dependency lockfile
├── components.json           # UI component configuration
├── eslint.config.mjs         # Linting rules
├── next.config.ts            # Next.js configuration
├── package.json              # Scripts & package metadata
├── postcss.config.mjs        # PostCSS configuration
├── proxy.ts                  # Request/proxy configuration
├── tailwind.config.ts        # Tailwind CSS theme configuration
└── tsconfig.json             # TypeScript compiler configuration
Core Features & Deep Explanations (3 Flagship Capabilities)1. Live .env Parser & Hygiene-Scored Risk Scanner (parser.ts + scanner.ts)How it works: As you type or load the sample fixture, parser.ts normalizes KEY=VALUE lines (supporting export and quoted strings), ignores # comments, and flags duplicate keys or malformed syntax. scanner.ts evaluates values against high- and medium-severity patterns while explicitly excluding common non-secret keys (such as PORT, HOST, and LEVEL) from weak-secret heuristics to reduce false positives.Why it matters: Produces an immediate 0–100 Env Hygiene Score and per-finding remediation steps before a developer shares config or opens a pull request.2. Client-Side AES-256-GCM Fragment Vault (crypto.ts + env-vault.tsx)How it works: Uses window.crypto.subtle to generate a fresh 256-bit key and 96-bit IV per payload, serializing the ciphertext and key material strictly after the # URL fragment (#d=…&k=…). On page load, any valid fragment is decrypted locally and rendered with masked values (••••••), per-row reveal/copy toggles, Ctrl/Cmd + Enter shortcut support, and a Wipe Vault button (history.replaceState).Why it matters: Eliminates backend custody of plaintext secrets and prevents accidental server-log capture of the decryption key.3. Sanitized Multi-Format Export & Redaction Diff (exporters.ts + diff.ts + snippet.ts + audit.ts)How it works: Converts parsed entries into placeholder-only .env.example, .json, and docker-compose outputs (YOUR_KEY_HERE), pairs them with a line-by-line redaction diff, generates .gitignore protection patterns, copies a key-name-only Markdown table for PRs/READMEs, and downloads envvault-security-audit.md locally.Why it matters: Gives teams auditable documentation of what configuration exists without leaking what the secrets are.Additional CapabilitiesLanding Hero & Trust Gallery: Visual overview with smooth scrolling and resilient BackgroundImage fallbacks (emerald/cyan gradient fallback if external imagery fails).Security Verified Status Strip: Live session indicators (Keys Parsed, 0 Bytes Sent, AES-256-GCM Ready) with accessible aria-live announcements.How Security Works Modal: Plain-language breakdown of GCM authenticated encryption and fragment isolation.Case StudiesCase Study 1: Preventing an Accidental AWS & Stripe Leak During OnboardingScenario: A junior engineer is onboarding onto a multi-service repo and pastes a local .env containing AKIA… / ASIA… credentials, a sk_live_… key, and DATABASE_URL into a team onboarding thread.How Zero-Trust EnvVault Solves It: Running the file through EnvVault immediately flags the HIGH/MEDIUM findings, lowers the Env Hygiene Score, surfaces rotation/remediation guidance, and exports a clean .env.example + .gitignore ruleset so only placeholders enter the thread.Case Study 2: Safe Staging Handoff Without Ticket/Chat RetentionScenario: QA needs temporary staging variables during a release window, but company policy prohibits pasting credentials into issue trackers that retain attachments and backups.How Zero-Trust EnvVault Solves It: The release engineer encrypts the payload locally with AES-256-GCM into a #d=…&k=… link, shares it directly (avoiding link shorteners), lets QA inspect masked values with per-key copy controls, and clicks Wipe Vault once verification finishes.Local Development & UsageBashbun install
bun run dev
Open the local app URL printed by Next.js.Click Load Sample .env (or paste non-production test data) to inspect parser diagnostics, risk badges, and the hygiene score.Switch export formats (.env.example, .json, Docker), inspect Diff View, copy .gitignore rules, or download envvault-security-audit.md.Optionally encrypt to a # fragment link, verify in the masked vault, and click Wipe Vault when done.Legal, Security, Attribution & License DisclosuresLicense Status & Line/Code NoticeRepository License File: No LICENSE file is currently present in the master branch of saviochackoxavier-tech/zero-trust-envvault (verify before commercial redistribution; an earlier UI footer draft referenced MIT—add an explicit LICENSE file if you intend to grant MIT terms).Lines of Code / Metrics: Exact line counts are not statically listed in the GitHub repository summary view (which currently reports language shares: TypeScript 98.2%, CSS 1.6%, JavaScript 0.2% across 10 commits). Generate an exact per-file line report locally with git ls-files | xargs wc -l (or cloc .).Third-Party & Platform AttributionsWeb Crypto API: Browser-native SubtleCrypto (AES-256-GCM); subject to each browser vendor's implementation and TLS context requirements.External Media / Imagery: Optional background layers may reference third-party stock imagery (subject to the provider's terms); BackgroundImage falls back to a local CSS gradient if loading fails.AI / Builder Tooling: Generated and refined with assistance from Ideavo. Review all generated regex rules and cryptographic parameters for your organization's compliance standards.Legal & Compliance DisclaimerThis software is provided "AS IS", without warranty of any kind, express or implied. It does not constitute legal, regulatory, or formal security-audit advice (including GDPR, DPDP, SOC 2, PCI-DSS, or ISO 27001 attestation). Users are solely responsible for key rotation, access governance, and compliance with applicable laws.
