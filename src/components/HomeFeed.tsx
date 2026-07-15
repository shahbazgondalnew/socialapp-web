"use client";

import { useCallback, useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { fetchAllTemplates } from "@/lib/templates";
import { db } from "@/lib/firebase";
import type { Caption, Comment, Template } from "@/lib/types";
import { useAuth } from "@/contexts/AuthContext";

export function HomeFeed() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [index, setIndex] = useState(0);
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [captionIndex, setCaptionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [captionOpen, setCaptionOpen] = useState(false);
  const [captionText, setCaptionText] = useState("");
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [related, setRelated] = useState(false);
  const [relateCount, setRelateCount] = useState(0);

  const current = templates[index];
  const currentCaption = captions[captionIndex];

  useEffect(() => {
    fetchAllTemplates()
      .then((items) => setTemplates(items.filter((t) => t.imageUrl)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!current) return;
    const q = query(
      collection(db, "captions"),
      where("templateId", "==", current.id),
      orderBy("timestamp", "desc"),
    );
    return onSnapshot(q, (snap) => {
      setCaptions(
        snap.docs.map((d) => ({
          id: d.id,
          userId: String(d.data().userId ?? ""),
          templateId: String(d.data().templateId ?? ""),
          captionText: String(d.data().captionText ?? ""),
          timestamp: d.data().timestamp ?? null,
        })),
      );
      setCaptionIndex(0);
    });
  }, [current]);

  const refreshRelate = useCallback(async () => {
    if (!current || !currentCaption) {
      setRelated(false);
      setRelateCount(0);
      return;
    }
    const q = query(collection(db, "likes"), where("captionID", "==", currentCaption.id));
    const snap = await getDocs(q);
    setRelateCount(snap.size);
    if (user) {
      const likeId = `${user.uid}_${current.id}_${currentCaption.id}`;
      setRelated(snap.docs.some((d) => d.id === likeId));
    } else {
      setRelated(false);
    }
  }, [current, currentCaption, user]);

  useEffect(() => {
    void refreshRelate();
  }, [refreshRelate]);

  useEffect(() => {
    if (!commentsOpen || !currentCaption) return;
    const q = query(
      collection(db, "comments"),
      where("captionID", "==", currentCaption.id),
      orderBy("commentTime", "asc"),
    );
    return onSnapshot(q, (snap) => {
      setComments(
        snap.docs.map((d) => ({
          id: d.id,
          commentText: String(d.data().commentText ?? ""),
          commentTime: d.data().commentTime ?? null,
          captionID: String(d.data().captionID ?? ""),
          commentuid: String(d.data().commentuid ?? ""),
        })),
      );
    });
  }, [commentsOpen, currentCaption]);

  function requireAuth() {
    if (!user) {
      alert("Please sign in to continue");
      return false;
    }
    return true;
  }

  async function submitCaption() {
    if (!requireAuth() || !current || !captionText.trim()) return;
    await addDoc(collection(db, "captions"), {
      userId: user!.uid,
      templateId: current.id,
      captionText: captionText.trim(),
      timestamp: serverTimestamp(),
    });
    setCaptionText("");
    setCaptionOpen(false);
  }

  async function toggleRelate() {
    if (!requireAuth() || !current || !currentCaption) return;
    const likeId = `${user!.uid}_${current.id}_${currentCaption.id}`;
    const ref = doc(db, "likes", likeId);
    if (related) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        userID: user!.uid,
        captionID: currentCaption.id,
        templateID: current.id,
        timestamp: serverTimestamp(),
      });
    }
    await refreshRelate();
  }

  async function saveCaption() {
    if (!requireAuth() || !current || !currentCaption) return;
    await addDoc(collection(db, "save"), {
      captionID: currentCaption.id,
      templateID: current.id,
      currentLoginUser: user!.uid,
      timestamp: serverTimestamp(),
    });
    alert("Saved");
  }

  async function submitComment() {
    if (!requireAuth() || !currentCaption || !commentText.trim()) return;
    await addDoc(collection(db, "comments"), {
      commentText: commentText.trim(),
      commentTime: serverTimestamp(),
      captionID: currentCaption.id,
      commentuid: user!.uid,
    });
    setCommentText("");
  }

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-5rem)] items-center justify-center md:h-screen">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-lime border-t-transparent" />
      </div>
    );
  }

  if (!current) {
    return <p className="py-24 text-center text-zinc-500">No templates to show.</p>;
  }

  return (
    <div className="relative mx-auto flex h-[calc(100vh-5rem)] w-full max-w-[600px] flex-col md:h-screen">
      <div className="relative flex-1 overflow-hidden bg-zinc-950">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={current.imageUrl} alt={current.title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/40" />

        <div className="absolute inset-x-0 top-0 p-4">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {captions.length === 0 ? (
              <p className="rounded-2xl bg-black/60 px-4 py-2 text-sm text-zinc-300">No captions yet</p>
            ) : (
              captions.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCaptionIndex(i)}
                  className={`max-w-[80%] shrink-0 rounded-2xl px-4 py-2 text-left text-sm transition ${
                    i === captionIndex ? "bg-lime text-black" : "bg-black/60 text-white"
                  }`}
                >
                  {c.captionText}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="absolute inset-y-0 right-3 flex flex-col items-center justify-end gap-4 pb-28">
          <ActionBtn label="Caption It" onClick={() => requireAuth() && setCaptionOpen(true)} />
          <ActionBtn
            label={`Relate +${relateCount}`}
            active={related}
            onClick={() => void toggleRelate()}
          />
          <ActionBtn
            label="Comment"
            onClick={() => {
              if (!currentCaption) {
                alert("Add a caption first");
                return;
              }
              if (requireAuth()) setCommentsOpen(true);
            }}
          />
          <ActionBtn label="Save" onClick={() => void saveCaption()} />
        </div>

        <div className="absolute inset-x-0 bottom-6 flex items-center justify-between px-4">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            className="rounded-full bg-black/50 px-4 py-2 text-sm disabled:opacity-30"
          >
            Prev
          </button>
          <p className="max-w-[50%] truncate text-center text-sm text-zinc-200">{current.title}</p>
          <button
            type="button"
            disabled={index >= templates.length - 1}
            onClick={() => setIndex((i) => Math.min(templates.length - 1, i + 1))}
            className="rounded-full bg-black/50 px-4 py-2 text-sm disabled:opacity-30"
          >
            Next
          </button>
        </div>
      </div>

      {captionOpen && (
        <Modal title="Add Caption" onClose={() => setCaptionOpen(false)}>
          <textarea
            value={captionText}
            onChange={(e) => setCaptionText(e.target.value)}
            rows={4}
            className="w-full rounded-2xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-lime/40"
            placeholder="Write a caption…"
          />
          <button
            type="button"
            onClick={() => void submitCaption()}
            className="mt-4 w-full rounded-full bg-lime py-3 text-sm font-semibold text-black"
          >
            Post Caption
          </button>
        </Modal>
      )}

      {commentsOpen && (
        <Modal title="Comments" onClose={() => setCommentsOpen(false)}>
          <div className="mb-4 max-h-64 space-y-3 overflow-y-auto">
            {comments.length === 0 && <p className="text-sm text-zinc-500">No comments yet</p>}
            {comments.map((c) => (
              <div key={c.id} className="rounded-2xl bg-zinc-900 px-3 py-2 text-sm">
                {c.commentText}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment…"
              className="flex-1 rounded-full border border-white/10 bg-zinc-900 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-lime/40"
            />
            <button
              type="button"
              onClick={() => void submitComment()}
              className="rounded-full bg-lime px-4 py-2 text-sm font-semibold text-black"
            >
              Send
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function ActionBtn({
  label,
  onClick,
  active,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl px-3 py-2 text-xs font-medium shadow-lg backdrop-blur ${
        active ? "bg-lime text-black" : "bg-black/60 text-white"
      }`}
    >
      {label}
    </button>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="absolute inset-0 z-40 flex items-end bg-black/60 p-4 sm:items-center sm:justify-center">
      <div className="w-full max-w-md rounded-3xl bg-zinc-950 p-5 ring-1 ring-white/10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} className="text-zinc-400 hover:text-white">
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
