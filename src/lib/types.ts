import type { Timestamp } from "firebase/firestore";

export type Template = {
  id: string;
  title: string;
  description: string;
  credit: string;
  year: string;
  url: string;
  imageUrl: string;
  videoUrl?: string;
  persons?: string[];
  timestamp?: Timestamp | null;
  verified?: boolean;
};

export type Caption = {
  id: string;
  userId: string;
  templateId: string;
  captionText: string;
  timestamp?: Timestamp | null;
};

export type Comment = {
  id: string;
  commentText: string;
  commentTime?: Timestamp | null;
  captionID: string;
  commentuid: string;
};

export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  username: string;
  createdAt?: Timestamp | null;
  phoneNumber?: string;
  photoURL?: string;
};
