import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  Movie,
  UserProfileData,
  WatchHistoryEntry,
} from '../types/movie';

function toEpochMs(val: unknown): number {
  if (typeof val === 'number') return val;
  if (val && typeof (val as Timestamp).toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  return Date.now();
}

export async function ensureUserProfile(user: User): Promise<UserProfileData> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const nextEmail = user.email || String(data.email || '');
      const nextName = user.displayName || String(data.displayName || 'Penonton');
      const nextPhoto = user.photoURL || String(data.photoURL || '');
      if (
        nextEmail !== data.email ||
        nextName !== data.displayName ||
        nextPhoto !== (data.photoURL || '')
      ) {
        await updateDoc(ref, {
          email: nextEmail.slice(0, 254),
          displayName: nextName.slice(0, 100),
          photoURL: nextPhoto.slice(0, 500),
          updatedAt: serverTimestamp(),
        });
      }
      return {
        uid: user.uid,
        email: nextEmail,
        displayName: nextName,
        photoURL: nextPhoto,
        passType: (data.passType as UserProfileData['passType']) || 'none',
        passExpiresAt: typeof data.passExpiresAt === 'number' ? data.passExpiresAt : 0,
      };
    }

    const profilePayload = {
      uid: user.uid,
      email: (user.email || 'user@cineflix.id').slice(0, 254),
      displayName: (user.displayName || user.email?.split('@')[0] || 'Penonton').slice(0, 100),
      photoURL: (user.photoURL || '').slice(0, 500),
      passType: 'none' as const,
      passExpiresAt: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, profilePayload);
    return {
      uid: user.uid,
      email: profilePayload.email,
      displayName: profilePayload.displayName,
      photoURL: profilePayload.photoURL,
      passType: 'none',
      passExpiresAt: 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface LoadedUserCloudData {
  history: WatchHistoryEntry[];
  watchlistIds: string[];
  likedIds: string[];
}

export async function loadUserCloudData(uid: string): Promise<LoadedUserCloudData> {
  const historyPath = `users/${uid}/history`;
  const watchlistPath = `users/${uid}/watchlist`;
  const likesPath = `users/${uid}/likes`;

  let history: WatchHistoryEntry[] = [];
  let watchlistIds: string[] = [];
  let likedIds: string[] = [];

  try {
    const hq = query(
      collection(db, historyPath),
      where('ownerId', '==', uid),
      orderBy('lastWatchedAt', 'desc'),
      limit(100)
    );
    const hSnap = await getDocs(hq);
    history = hSnap.docs.map((d) => {
      const data = d.data();
      return {
        movieId: String(data.movieId || d.id),
        title: String(data.title || ''),
        country: String(data.country || ''),
        year: Number(data.year || 2024),
        duration: String(data.duration || ''),
        watchedSeconds: Number(data.watchedSeconds || 0),
        lastWatchedAtMs: toEpochMs(data.lastWatchedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, historyPath);
  }

  try {
    const wq = query(
      collection(db, watchlistPath),
      where('ownerId', '==', uid),
      limit(100)
    );
    const wSnap = await getDocs(wq);
    watchlistIds = wSnap.docs.map((d) => String(d.data().movieId || d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, watchlistPath);
  }

  try {
    const lq = query(
      collection(db, likesPath),
      where('ownerId', '==', uid),
      limit(100)
    );
    const lSnap = await getDocs(lq);
    likedIds = lSnap.docs.map((d) => String(d.data().movieId || d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, likesPath);
  }

  return { history, watchlistIds, likedIds };
}

export async function recordWatchHistoryCloud(
  uid: string,
  movie: Movie,
  watchedSeconds: number
): Promise<void> {
  const path = `users/${uid}/history/${movie.id}`;
  const ref = doc(db, 'users', uid, 'history', movie.id);
  const clampedSeconds = Math.max(0, Math.min(86400, Math.floor(watchedSeconds)));
  try {
    await setDoc(ref, {
      movieId: movie.id,
      ownerId: uid,
      title: movie.title.slice(0, 200),
      country: movie.country.slice(0, 80),
      year: movie.year,
      duration: movie.duration.slice(0, 40),
      watchedSeconds: clampedSeconds,
      lastWatchedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeHistoryItemCloud(uid: string, movieId: string): Promise<void> {
  const path = `users/${uid}/history/${movieId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'history', movieId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearAllHistoryCloud(uid: string, movieIds: string[]): Promise<void> {
  if (movieIds.length === 0) return;
  const path = `users/${uid}/history`;
  try {
    const batch = writeBatch(db);
    for (const movieId of movieIds.slice(0, 100)) {
      batch.delete(doc(db, 'users', uid, 'history', movieId));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleWatchlistCloud(
  uid: string,
  movieId: string,
  shouldSave: boolean
): Promise<void> {
  const path = `users/${uid}/watchlist/${movieId}`;
  const ref = doc(db, 'users', uid, 'watchlist', movieId);
  try {
    if (shouldSave) {
      await setDoc(ref, {
        movieId,
        ownerId: uid,
        addedAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, shouldSave ? OperationType.CREATE : OperationType.DELETE, path);
  }
}

export async function toggleLikeCloud(
  uid: string,
  movieId: string,
  shouldLike: boolean
): Promise<void> {
  const path = `users/${uid}/likes/${movieId}`;
  const ref = doc(db, 'users', uid, 'likes', movieId);
  try {
    if (shouldLike) {
      await setDoc(ref, {
        movieId,
        ownerId: uid,
        likedAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, shouldLike ? OperationType.CREATE : OperationType.DELETE, path);
  }
}
