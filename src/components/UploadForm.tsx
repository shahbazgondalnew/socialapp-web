"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { slugifyTitle } from "@/lib/templates";
import { useAuth } from "@/contexts/AuthContext";

export function UploadForm() {
  const { user } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [credit, setCredit] = useState("");
  const [description, setDescription] = useState("");
  const [year, setYear] = useState("");
  const [url, setUrl] = useState("");
  const [person, setPerson] = useState("");
  const [persons, setPersons] = useState<string[]>([]);
  const [image, setImage] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addPerson() {
    const value = person.trim();
    if (!value || persons.includes(value)) return;
    setPersons((p) => [...p, value]);
    setPerson("");
  }

  async function uniqueDocId(base: string): Promise<string> {
    let id = base;
    let i = 1;
    while ((await getDoc(doc(db, "templates", id))).exists()) {
      id = `${base}_${i}`;
      i += 1;
    }
    return id;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      setError("Please sign in first");
      return;
    }
    if (!title.trim() || !image) {
      setError("Title and image are required");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const imagePath = `templates/images/${Date.now()}_${image.name}`;
      const imageRef = ref(storage, imagePath);
      await uploadBytes(imageRef, image);
      const imageUrl = await getDownloadURL(imageRef);

      let videoUrl = "";
      if (video) {
        const videoPath = `templates/videos/${Date.now()}_${video.name}`;
        const videoRef = ref(storage, videoPath);
        await uploadBytes(videoRef, video);
        videoUrl = await getDownloadURL(videoRef);
      }

      const id = await uniqueDocId(slugifyTitle(title));
      await setDoc(doc(db, "templates", id), {
        title: title.trim(),
        description: description.trim(),
        credit: credit.trim(),
        year: year.trim(),
        url: url.trim(),
        imageUrl,
        videoUrl,
        persons,
        timestamp: serverTimestamp(),
        verified: false,
        userId: user.uid,
      });

      router.push(`/og/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="mb-4 text-zinc-400">Sign in to upload a template.</p>
        <a href="/signin" className="text-lime hover:underline">
          Go to Sign In
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-xl space-y-4 px-4 py-8">
      <h1 className="mb-2 font-biski text-3xl text-lime">Add Upload</h1>
      {error && <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}

      <Field label="Title" value={title} onChange={setTitle} required />
      <Field label="Credit" value={credit} onChange={setCredit} />
      <label className="block space-y-2">
        <span className="text-sm text-zinc-400">Description</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          className="w-full rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-lime/40"
        />
      </label>
      <Field label="Year" value={year} onChange={setYear} />
      <Field label="Source URL" value={url} onChange={setUrl} />

      <div className="space-y-2">
        <span className="text-sm text-zinc-400">Persons</span>
        <div className="flex gap-2">
          <input
            value={person}
            onChange={(e) => setPerson(e.target.value)}
            className="flex-1 rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-lime/40"
            placeholder="Add person"
          />
          <button type="button" onClick={addPerson} className="rounded-2xl bg-zinc-800 px-4 text-sm">
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {persons.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPersons((list) => list.filter((x) => x !== p))}
              className="rounded-full bg-zinc-900 px-3 py-1 text-xs"
            >
              {p} ×
            </button>
          ))}
        </div>
      </div>

      <label className="block space-y-2">
        <span className="text-sm text-zinc-400">Image (required)</span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-zinc-400"
        />
      </label>

      <label className="block space-y-2">
        <span className="text-sm text-zinc-400">Video (optional)</span>
        <input
          type="file"
          accept="video/*"
          onChange={(e) => setVideo(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-zinc-400"
        />
      </label>

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-full bg-lime py-3 text-sm font-semibold text-black disabled:opacity-60"
      >
        {busy ? "Uploading…" : "Upload Template"}
      </button>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm text-zinc-400">{label}</span>
      <input
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-lime/40"
      />
    </label>
  );
}
