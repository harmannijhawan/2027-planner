import type { PlannerData } from '../types/planner';
import { createSeedPlannerData } from '../data/seedData';

const DB_NAME = 'little-planner-2027-db';
const STORE_NAME = 'planner_store';
const KEY = 'current';
const FALLBACK_LS_KEY = 'little-planner-2027-v1';

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

export async function loadLocalPlannerData(): Promise<PlannerData> {
  try {
    const db = await openDb();
    if (db) {
      const result = await new Promise<PlannerData | null>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(KEY);
        req.onsuccess = () => resolve((req.result as PlannerData | undefined) ?? null);
        req.onerror = () => resolve(null);
      });
      if (result && result.settings) {
        return result;
      }
    }
  } catch {
    // Fall back to localStorage below
  }

  try {
    const raw = localStorage.getItem(FALLBACK_LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PlannerData;
      if (parsed && parsed.settings) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage parse failures
  }

  return createSeedPlannerData();
}

export async function saveLocalPlannerData(data: PlannerData): Promise<void> {
  try {
    const db = await openDb();
    if (db) {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(data, KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  } catch {
    // Fall back silently to localStorage mirror
  }

  try {
    localStorage.setItem(FALLBACK_LS_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota issues
  }
}

export function clearLocalPlannerData(): void {
  try {
    localStorage.removeItem(FALLBACK_LS_KEY);
    if (typeof indexedDB !== 'undefined') {
      indexedDB.deleteDatabase(DB_NAME);
    }
  } catch {
    // Ignore
  }
}
