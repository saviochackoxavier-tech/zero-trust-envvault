"use client";

import * as React from "react";
import { ArrowDown, Rocket, Sparkles } from "lucide-react";

const HERO_IMAGE =
  "url(https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1920&q=70)";

const CIRCUIT_IMAGE =
  "url(https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1920&q=70)";

const MATRIX_IMAGE =
  "url(https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1920&q=70)";

const MATRIX_GRID = {
  backgroundImage:
    "linear-gradient(rgba(16,185,129,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.07) 1px, transparent 1px)",
  backgroundSize: "34px 34px",
};

const TRUST_PILLS = [
  "0 Bytes Sent to Servers",
  "AES-256-GCM Web Crypto",
  "Instant Regex Risk Scan",
];

export function LandingHero({
  onTrySample,
}: {
  onTrySample: () => void;
}) {
  const scrollToTool = React.useCallback(() => {
    const target = document.getElementById("envvault-dashboard");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleTrySample = React.useCallback(() => {
    onTrySample();
    scrollToTool();
  }, [onTrySample, scrollToTool]);

  return (
    <section className="group relative overflow-hidden border-b border-white/10">
      <div aria-hidden className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 transition-transform duration-500 ease-out group-hover:scale-105"
          style={{ backgroundImage: HERO_IMAGE }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/92 to-slate-950" />
        <div className="absolute inset-0 bg-[radial-gradient(50rem_30rem_at_20%_0%,rgba(16,185,129,0.16),transparent),radial-gradient(45rem_28rem_at_85%_20%,rgba(56,189,248,0.12),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_45%,transparent_35%,rgba(2,6,23,0.85)_100%)]" />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.18] mix-blend-screen transition-transform duration-500 ease-out group-hover:scale-105"
          style={{ backgroundImage: MATRIX_IMAGE, backgroundSize: "cover", backgroundPosition: "center" }}
        />
        <div aria-hidden className="absolute inset-0 opacity-60" style={MATRIX_GRID} />
        <div className="absolute inset-0 bg-[radial-gradient(90rem_50rem_at_50%_-20%,rgba(16,185,129,0.14),transparent_60%)]" />
        <div
          aria-hidden
          className="absolute inset-0 opacity-15 transition-transform duration-500 ease-out group-hover:scale-105"
          style={{
            backgroundImage: CIRCUIT_IMAGE,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_40%,transparent_25%,rgba(2,6,23,0.92)_100%)]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Zero-knowledge secret tooling
          </span>

          <h1 className="mt-5 text-3xl font-bold leading-[1.08] tracking-tight text-slate-50 sm:text-5xl lg:text-[3.4rem]">
            Stop Pasting Secrets Into{" "}
            <span className="bg-gradient-to-r from-emerald-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
              Random Chats.
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Parse .env files, catch leaked AWS/Stripe/GitHub keys, generate safe{" "}
            <code className="font-mono text-[0.9em] text-emerald-300">.env.example</code> templates,
            and encrypt payloads with AES-256-GCM—100% inside your browser.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={scrollToTool}
              aria-label="Scroll down to the EnvVault dashboard tool"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/50 bg-emerald-400/15 px-5 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/25"
            >
              <Rocket className="h-4 w-4" />
              Launch EnvVault Tool
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleTrySample}
              aria-label="Load the sample .env file and scroll to the EnvVault dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 backdrop-blur transition hover:border-sky-400/40 hover:text-sky-200"
            >
              <Sparkles className="h-4 w-4" />
              Try Sample .env
            </button>
          </div>

          <ul className="mt-8 flex flex-wrap gap-2">
            {TRUST_PILLS.map((pill) => (
              <li
                key={pill}
                className="rounded-full border border-white/10 bg-slate-900/60 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-slate-300 backdrop-blur-md"
              >
                {pill}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
