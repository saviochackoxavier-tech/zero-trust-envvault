"use client";

import * as React from "react";
import { Cpu, KeyRound, ShieldOff } from "lucide-react";

import { BackgroundImage } from "@/components/envvault/background-image";

type GalleryCard = {
  icon: React.ReactNode;
  title: string;
  body: string;
  image: string;
  accent: string;
};

const CIRCUIT_IMAGE =
  "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=70";

const CARDS: GalleryCard[] = [
  {
    icon: <Cpu className="h-4 w-4" />,
    title: "Local-Only Parsing",
    body: "Your .env stays in browser memory. Zero telemetry, zero cookies, zero server logs.",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=70",
    accent: "hover:border-emerald-400/30",
  },
  {
    icon: <ShieldOff className="h-4 w-4" />,
    title: "Leak Prevention",
    body: "Catches accidental AWS, Stripe, GitHub, JWT, and PEM keys before you push to GitHub.",
    image:
      "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&w=900&q=70",
    accent: "hover:border-rose-400/30",
  },
  {
    icon: <KeyRound className="h-4 w-4" />,
    title: "Zero-Knowledge Sharing",
    body: "Encryption keys live strictly after the # URL fragment—browsers never send them to servers.",
    image:
      "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=70",
    accent: "hover:border-sky-400/30",
  },
];

export function TrustGallery() {
  return (
    <section className="mt-10">
      <div className="mb-6 text-center">
        <h2 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">
          How It Protects Developers
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-400">
          Three guarantees that keep your secrets out of chat logs, git history, and third-party
          servers.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
        {CARDS.map((card) => (
          <article
            key={card.title}
            aria-label={`${card.title}: ${card.body}`}
            className={`group relative flex min-h-[220px] flex-col overflow-hidden rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_70px_-35px_rgba(16,185,129,0.30)] sm:min-h-[250px] lg:min-h-[270px] ${card.accent}`}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 z-10 rounded-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.10),inset_0_0_40px_-12px_rgba(16,185,129,0.35)]"
            />
            <div aria-hidden className="absolute inset-0 overflow-hidden">
              <BackgroundImage
                src={card.image}
                className="absolute inset-0 h-full w-full opacity-35 transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-50"
                fallbackClassName="absolute inset-0 bg-[linear-gradient(135deg,rgba(16,185,129,0.18)_0%,rgba(2,6,23,0)_50%,rgba(56,189,248,0.14)_100%)]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/45" />
              <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_30%,rgba(2,6,23,0.9)_100%)]" />
              <BackgroundImage
                src="https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=900&q=70"
                className="absolute inset-0 h-full w-full opacity-25 transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-40"
                style={{ mixBlendMode: "screen" }}
                fallbackClassName="absolute inset-0 bg-[linear-gradient(135deg,rgba(16,185,129,0.16)_0%,rgba(2,6,23,0)_50%,rgba(99,102,241,0.14)_100%)]"
              />
              <div
                aria-hidden
                className="absolute inset-0 opacity-60 sm:opacity-70"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(16,185,129,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.08) 1px, transparent 1px)",
                  backgroundSize: "22px 22px",
                }}
              />
              <BackgroundImage
                src={CIRCUIT_IMAGE}
                className="absolute inset-0 h-full w-full opacity-15 transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-25"
                fallbackClassName="absolute inset-0 bg-[linear-gradient(135deg,rgba(16,185,129,0.16)_0%,rgba(2,6,23,0)_50%,rgba(56,189,248,0.14)_100%)]"
              />
              <div
                aria-hidden
                className="absolute inset-0 hidden opacity-40 sm:block"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(16,185,129,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,249,0.05) 1px, transparent 1px)",
                  backgroundSize: "34px 34px",
                }}
              />
            </div>

            <div className="relative flex flex-1 flex-col justify-end p-4 sm:p-5">
              <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
                {card.icon}
              </span>
              <h3 className="text-sm font-semibold tracking-tight text-slate-50">{card.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{card.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
