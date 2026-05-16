import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  limit,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { UserProfile } from "@/context/AuthContext";

export async function searchUsers(
  searchText: string,
  currentUid: string
): Promise<UserProfile[]> {
  const text = searchText.trim().toLowerCase();
  if (!text) return [];

  const usersRef = collection(db, "users");
  const q = query(
    usersRef,
    where("searchVisible", "==", true),
    limit(30)
  );

  const snapshot = await getDocs(q);
  const results: UserProfile[] = [];

  snapshot.forEach((d) => {
    const data = d.data() as UserProfile;
    if (data.uid === currentUid) return;

    const matchesName = data.displayName?.toLowerCase().includes(text);
    const matchesUsername = data.username?.toLowerCase().includes(text);
    const matchesProfession = data.profession?.toLowerCase().includes(text);
    const matchesTags = data.tags?.some((t) => t.toLowerCase().includes(text));

    if (matchesName || matchesUsername || matchesProfession || matchesTags) {
      results.push(data);
    }
  });

  return results;
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>) {
  await updateDoc(doc(db, "users", uid), data);
}

export async function blockUser(currentUid: string, targetUid: string) {
  await updateDoc(doc(db, "users", currentUid), {
    blockedUsers: arrayUnion(targetUid),
  });
}

export async function unblockUser(currentUid: string, targetUid: string) {
  await updateDoc(doc(db, "users", currentUid), {
    blockedUsers: arrayRemove(targetUid),
  });
}
