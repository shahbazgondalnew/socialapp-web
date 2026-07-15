import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Template } from "./types";

export function mapTemplate(id: string, data: Record<string, unknown>): Template {
  return {
    id,
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    credit: String(data.credit ?? ""),
    year: String(data.year ?? ""),
    url: String(data.url ?? ""),
    imageUrl: String(data.imageUrl ?? ""),
    videoUrl: String(data.videoUrl ?? ""),
    persons: Array.isArray(data.persons) ? (data.persons as string[]) : [],
    timestamp: (data.timestamp as Template["timestamp"]) ?? null,
    verified: Boolean(data.verified),
  };
}

export function subscribeVerifiedTemplates(
  onData: (templates: Template[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const q = query(
    collection(db, "templates"),
    where("verified", "==", true),
    orderBy("timestamp", "desc"),
  );

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => mapTemplate(d.id, d.data())));
    },
    (err) => onError?.(err),
  );
}

export async function fetchAllTemplates(): Promise<Template[]> {
  const snap = await getDocs(collection(db, "templates"));
  return snap.docs.map((d) => mapTemplate(d.id, d.data()));
}

export async function fetchTemplate(id: string): Promise<Template | null> {
  const snap = await getDoc(doc(db, "templates", id));
  if (!snap.exists()) return null;
  return mapTemplate(snap.id, snap.data());
}

export function slugifyTitle(title: string): string {
  return title.trim().replace(/\s+/g, "_").toLowerCase();
}
