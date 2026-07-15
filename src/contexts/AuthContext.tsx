"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, username: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function usernameExists(username: string): Promise<boolean> {
  const q = query(collection(db, "users"), where("username", "==", username));
  const snap = await getDocs(q);
  return !snap.empty;
}

async function uniqueUsernameFromEmail(email: string): Promise<string> {
  const base = email.split("@")[0].replace(/[^a-zA-Z0-9._]/g, "").toLowerCase() || "user";
  let candidate = base;
  let i = 1;
  while (await usernameExists(candidate)) {
    candidate = `${base}${i}`;
    i += 1;
  }
  return candidate;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, (next) => {
      setUser(next);
      setLoading(false);
    });
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const signUp = useCallback(
    async (name: string, username: string, email: string, password: string) => {
      if (username.trim().length < 6) {
        throw new Error("Username must be at least 6 characters");
      }
      if (await usernameExists(username.trim())) {
        throw new Error("Username is already taken");
      }
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      await setDoc(doc(db, "users", cred.user.uid), {
        name,
        email,
        username: username.trim(),
        uid: cred.user.uid,
        createdAt: serverTimestamp(),
      });
    },
    [],
  );

  const signInWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const u = result.user;
    const existing = await getDocs(
      query(collection(db, "users"), where("uid", "==", u.uid)),
    );
    if (existing.empty) {
      const username = await uniqueUsernameFromEmail(u.email ?? `${u.uid}@user`);
      await setDoc(doc(db, "users", u.uid), {
        name: u.displayName ?? "User",
        email: u.email ?? "",
        username,
        uid: u.uid,
        phoneNumber: u.phoneNumber ?? "",
        photoURL: u.photoURL ?? "",
        createdAt: serverTimestamp(),
      });
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const value = useMemo(
    () => ({ user, loading, signIn, signUp, signInWithGoogle, logout }),
    [user, loading, signIn, signUp, signInWithGoogle, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
