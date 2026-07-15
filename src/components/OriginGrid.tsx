"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { subscribeVerifiedTemplates } from "@/lib/templates";
import type { Template } from "@/lib/types";

export function OriginGrid() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [brandPhase, setBrandPhase] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setBrandPhase((p) => (p + 1) % 3);
    }, 900);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const unsub = subscribeVerifiedTemplates(
      (items) => {
        setTemplates(items);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter((t) => t.description.toLowerCase().includes(q) || t.title.toLowerCase().includes(q));
  }, [templates, search]);

  const brand = brandPhase === 0 ? "O" : brandPhase === 1 ? "rigin" : "Of";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-biski text-4xl tracking-wide text-lime transition-all duration-300">
          {brand}
        </h1>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search description…"
          className="w-full rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm outline-none ring-lime/40 placeholder:text-zinc-500 focus:ring-2 sm:max-w-sm"
        />
      </header>

      {loading && (
        <div className="flex justify-center py-24">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-lime border-t-transparent" />
        </div>
      )}

      {error && (
        <p className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      {!loading && !error && filtered.length === 0 && (
        <p className="py-20 text-center text-zinc-500">No verified templates yet.</p>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-4">
        {filtered.map((t) => (
          <Link
            key={t.id}
            href={`/og/${t.id}`}
            className="group overflow-hidden rounded-2xl bg-zinc-900 transition hover:ring-1 hover:ring-lime/50"
          >
            <div className="aspect-[3/4] overflow-hidden bg-zinc-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={t.imageUrl}
                alt={t.title}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
            <div className="space-y-1 p-3">
              <p className="line-clamp-2 text-sm font-medium">{t.title}</p>
              <p className="text-xs text-zinc-500">{t.year}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
