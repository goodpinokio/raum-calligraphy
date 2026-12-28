import { useEffect, useState } from 'react';

const DB_NAME = 'raum_media_store';
const STORE_NAME = 'videos';
const PREFIX = 'idb-video://';

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveVideoFileToStore(file: File): Promise<string> {
  const id = `vid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(file, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return `${PREFIX}${id}`;
  } catch {
    // Fallback to DataURL if IndexedDB is unavailable
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('영상 파일을 읽을 수 없습니다.'));
      reader.readAsDataURL(file);
    });
  }
}

export async function resolveStoredVideoUrl(url?: string): Promise<string | undefined> {
  if (!url) return undefined;
  if (!url.startsWith(PREFIX)) return url;

  const id = url.slice(PREFIX.length);
  try {
    const db = await openMediaDb();
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result as Blob | undefined);
      req.onerror = () => reject(req.error);
    });
    if (!blob) return undefined;
    return URL.createObjectURL(blob);
  } catch {
    return undefined;
  }
}

export function useResolvedVideoUrl(rawUrl?: string): string | undefined {
  const [resolved, setResolved] = useState<string | undefined>(() =>
    rawUrl && !rawUrl.startsWith(PREFIX) ? rawUrl : undefined
  );

  useEffect(() => {
    let cancelled = false;
    let createdObjectUrl: string | undefined;

    if (!rawUrl) {
      queueMicrotask(() => {
        if (!cancelled) setResolved(undefined);
      });
      return () => {
        cancelled = true;
      };
    }

    if (!rawUrl.startsWith(PREFIX)) {
      queueMicrotask(() => {
        if (!cancelled) setResolved(rawUrl);
      });
      return () => {
        cancelled = true;
      };
    }

    resolveStoredVideoUrl(rawUrl).then((url) => {
      if (cancelled) {
        if (url && url.startsWith('blob:')) URL.revokeObjectURL(url);
        return;
      }
      if (url && url.startsWith('blob:')) {
        createdObjectUrl = url;
      }
      setResolved(url);
    });

    return () => {
      cancelled = true;
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [rawUrl]);

  return resolved;
}
