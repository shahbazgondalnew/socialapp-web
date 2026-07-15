"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import type { UserProfile } from "@/lib/types";

const slides = [
  "Discover the origin of memes and cultural templates.",
  "Caption it. Relate to it. Share the context.",
  "Find OG here — verified roots of viral moments.",
];

export function ProfileScreen() {
  const { user, loading, logout, signInWithGoogle } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [slide, setSlide] = useState(0);
  const [googleBusy, setGoogleBusy] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setSlide((s) => (s + 1) % slides.length), 3500);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }
    getDoc(doc(db, "users", user.uid)).then((snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      setProfile({
        uid: user.uid,
        name: String(d.name ?? user.displayName ?? ""),
        email: String(d.email ?? user.email ?? ""),
        username: String(d.username ?? ""),
        createdAt: d.createdAt ?? null,
        photoURL: String(d.photoURL ?? user.photoURL ?? ""),
      });
    });
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-lime border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-12 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/ogyellow.png" alt="Origin Of" className="mb-6 h-20 w-20 object-contain" />
        <h1 className="mb-2 font-biski text-3xl text-lime">Origin Of</h1>
        <p className="mb-8 min-h-[3rem] text-zinc-400">{slides[slide]}</p>

        <div className="flex w-full flex-col gap-3">
          <Link href="/signin" className="rounded-full bg-lime py-3 text-sm font-semibold text-black">
            Login
          </Link>
          <Link href="/signup" className="rounded-full bg-zinc-800 py-3 text-sm font-semibold text-white">
            Sign Up
          </Link>
          <button
            type="button"
            disabled={googleBusy}
            onClick={async () => {
              setGoogleBusy(true);
              try {
                await signInWithGoogle();
              } catch (err) {
                alert(err instanceof Error ? err.message : "Google sign-in failed");
              } finally {
                setGoogleBusy(false);
              }
            }}
            className="flex items-center justify-center gap-3 rounded-full border border-white/15 bg-black py-3 text-sm"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/google_logo.png" alt="" className="h-5 w-5" />
            {googleBusy ? "Signing in…" : "Sign Up with Google"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-900 text-xl text-lime">
          {(profile?.name || user.displayName || "U").charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-semibold">{profile?.name || user.displayName || "User"}</h1>
          <p className="text-sm text-zinc-400">@{profile?.username || "username"}</p>
          {profile?.createdAt?.toDate && (
            <p className="text-xs text-zinc-500">Joined {profile.createdAt.toDate().toLocaleDateString()}</p>
          )}
        </div>
      </div>

      <div className="mb-6 rounded-3xl border border-dashed border-white/10 px-6 py-10 text-center text-sm text-zinc-500">
        Your uploads will appear here.
      </div>

      <div className="flex flex-col gap-3">
        <Link href="/upload" className="rounded-full bg-lime py-3 text-center text-sm font-semibold text-black">
          Add Upload
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          className="rounded-full bg-zinc-800 py-3 text-sm font-semibold"
        >
          Log out
        </button>
      </div>
    </div>
  );
}

export function SignInForm() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signIn(email, password);
      window.location.href = "/profile";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard title="Login" subtitle="Welcome back">
      <form onSubmit={onSubmit} className="space-y-4">
        {error && <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}
        <AuthInput label="Email" type="email" value={email} onChange={setEmail} />
        <AuthInput label="Password" type="password" value={password} onChange={setPassword} />
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-lime py-3 text-sm font-semibold text-black disabled:opacity-60"
        >
          {busy ? "Signing in…" : "Login"}
        </button>
        <p className="text-center text-sm text-zinc-400">
          No account?{" "}
          <Link href="/signup" className="text-lime hover:underline">
            Sign Up
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}

export function SignUpForm() {
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signUp(name, username, email, password);
      window.location.href = "/profile";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard title="Sign Up" subtitle="Create your Origin Of account">
      <form onSubmit={onSubmit} className="space-y-4">
        {error && <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}
        <AuthInput label="Name" value={name} onChange={setName} />
        <AuthInput label="Username (min 6)" value={username} onChange={setUsername} />
        <AuthInput label="Email" type="email" value={email} onChange={setEmail} />
        <AuthInput label="Password" type="password" value={password} onChange={setPassword} />
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-lime py-3 text-sm font-semibold text-black disabled:opacity-60"
        >
          {busy ? "Creating…" : "Create Account"}
        </button>
        <p className="text-center text-sm text-zinc-400">
          Have an account?{" "}
          <Link href="/signin" className="text-lime hover:underline">
            Login
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}

function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <Link href="/profile" className="mb-8 inline-block text-sm text-zinc-500 hover:text-lime">
        ← Back
      </Link>
      <h1 className="font-biski text-3xl text-lime">{title}</h1>
      <p className="mb-8 mt-2 text-sm text-zinc-400">{subtitle}</p>
      {children}
    </div>
  );
}

function AuthInput({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm text-zinc-400">{label}</span>
      <input
        required
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-lime/40"
      />
    </label>
  );
}
