"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchTemplate } from "@/lib/templates";
import type { Template } from "@/lib/types";

export function TemplateDetail({ docId }: { docId: string }) {
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    fetchTemplate(docId)
      .then((t) => setTemplate(t))
      .finally(() => setLoading(false));
  }, [docId]);

  useEffect(() => {
    if (template?.title) {
      document.title = `Origin of ${template.title}`;
    }
  }, [template]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-lime border-t-transparent" />
      </div>
    );
  }

  if (!template) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="mb-4 text-zinc-400">Template not found.</p>
        <Link href="/origin" className="text-lime hover:underline">
          Back to Origin
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto w-full max-w-[768px] px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="rounded-full bg-zinc-900 px-4 py-2 text-sm text-zinc-300 hover:text-lime">
          Home
        </Link>
        <Link href="/origin" className="text-sm text-zinc-400 hover:text-white">
          Origin
        </Link>
      </div>

      <h1 className="mb-2 select-text font-biski text-3xl text-lime md:text-4xl">{template.title}</h1>
      <p className="mb-6 text-sm text-zinc-500">
        {template.year}
        {template.timestamp?.toDate
          ? ` · ${template.timestamp.toDate().toLocaleDateString()}`
          : ""}
      </p>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={template.imageUrl}
        alt={template.title}
        onClick={() => setFullscreen(true)}
        className="mb-6 w-full cursor-zoom-in rounded-2xl object-cover"
      />

      <div className="mb-8 whitespace-pre-wrap leading-relaxed text-zinc-200">
        {template.description}
      </div>

      {template.credit && (
        <p className="mb-4 text-sm text-zinc-400">
          Credit: <span className="text-white">{template.credit}</span>
        </p>
      )}

      {!!template.persons?.length && (
        <div className="mb-6 flex flex-wrap gap-2">
          {template.persons.map((p) => (
            <span key={p} className="rounded-full bg-zinc-900 px-3 py-1 text-xs text-zinc-300">
              {p}
            </span>
          ))}
        </div>
      )}

      {template.videoUrl && (
        <video controls className="mb-6 w-full rounded-2xl" src={template.videoUrl} />
      )}

      {template.url && (
        <a
          href={template.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex rounded-full bg-lime px-5 py-3 text-sm font-semibold text-black"
        >
          View Source
        </a>
      )}

      {fullscreen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4"
          onClick={() => setFullscreen(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={template.imageUrl} alt={template.title} className="max-h-full max-w-full object-contain" />
        </div>
      )}
    </article>
  );
}
