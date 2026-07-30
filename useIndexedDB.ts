'use client';
// ============================================================
// hooks/useIndexedDB.ts — Auto-save strokes to IndexedDB
// ============================================================
import { useEffect, useRef } from 'react';
import { Stroke } from '@/types/canvas';

const DB_NAME = 'AirCanvas';
const DB_VERSION = 1;
const STORE_NAME = 'drawings';
const SAVE_KEY = 'autosave';
const DEBOUNCE_MS = 2000;

async function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE_NAME);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveStrokesDB(strokes: Stroke[]): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put({ strokes, updatedAt: Date.now() }, SAVE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadStrokesDB(): Promise<Stroke[] | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(SAVE_KEY);
    req.onsuccess = () => resolve(req.result?.strokes ?? null);
    req.onerror = () => reject(req.error);
  });
}

export function useIndexedDB(strokes: Stroke[], enabled: boolean) {
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    // Debounce save
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      saveStrokesDB(strokes).catch(console.error);
    }, DEBOUNCE_MS);

    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [strokes, enabled]);
}
