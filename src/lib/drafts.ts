import { useEffect, useState } from "react";
import { initialPosition, readPhoto, type Position } from "./photo";
import type { Details } from "../templates/card";

const images = new WeakMap<HTMLCanvasElement, Promise<Blob>>();
const warning =
  "Enregistrement impossible sur ce téléphone. Gardez cette page ouverte.";
type Snapshot = { position: Position; data?: Details };
function store(key: string, blob?: Blob) {
  return new Promise<Blob | undefined>((resolve, reject) => {
    const open = indexedDB.open("tolimoocard", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("photos");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("photos", blob ? "readwrite" : "readonly");
      const table = tx.objectStore("photos");
      const read = blob ? undefined : table.get(key);
      if (blob) table.put(blob, key);
      tx.oncomplete = () => resolve(read?.result);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}
export async function savePhoto(key: string, photo: HTMLCanvasElement) {
  let encoded = images.get(photo);
  if (!encoded) {
    encoded = new Promise<Blob>((resolve, reject) =>
      photo.toBlob(
        (blob) => (blob ? resolve(blob) : reject(Error())),
        "image/png",
      ),
    );
    images.set(photo, encoded);
  }
  // A slow encode must not overwrite a newer choice, even after navigation.
  current.set(key, photo);
  try {
    const blob = await encoded;
    if (current.get(key) === photo) await store(key, blob);
  } finally {
    if (current.get(key) === photo) current.delete(key);
  }
}
const current = new Map<string, HTMLCanvasElement>();
export function lastDraft() {
  try {
    return localStorage.getItem("latestDraft");
  } catch {
    return null;
  }
}
export function useDraft(key: string, initial?: Details) {
  const [state, set] = useState({
    photo: null as HTMLCanvasElement | null,
    position: initialPosition,
    data: initial,
    ready: false,
  });
  const [warningText, warn] = useState("");
  useEffect(() => {
    let live = true;
    async function restore() {
      try {
        const snapshot: Snapshot = JSON.parse(
          localStorage.getItem(key) || "{}",
        );
        const blob = await store(key);
        const photo = blob
          ? await readPhoto(new File([blob], "photo", { type: blob.type }))
          : null;
        if (photo && blob) images.set(photo, Promise.resolve(blob));
        if (live)
          set({
            photo,
            position: snapshot.position ?? initialPosition,
            data: snapshot.data ?? initial,
            ready: true,
          });
      } catch {
        if (live) {
          warn(warning);
          set((s) => ({ ...s, ready: true }));
        }
      }
    }
    void restore();
    return () => {
      live = false;
    };
  }, [key, initial]);
  function update(
    photo: HTMLCanvasElement | null,
    position: Position,
    data = state.data,
  ) {
    set({ photo, position, data, ready: true });
    try {
      localStorage.setItem(key, JSON.stringify({ position, data }));
      if (key.startsWith("draft:"))
        localStorage.setItem("latestDraft", key.slice(6));
    } catch {
      warn(warning);
    }
    if (photo && photo !== state.photo) {
      void savePhoto(key, photo).catch(() => warn(warning));
    }
  }
  return { ...state, update, warningText };
}
