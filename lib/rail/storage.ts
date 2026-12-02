import { STORE_KEY } from "./constants";
import type { BookingRecord, RecordStore } from "./types";

let memStore: RecordStore = {};

export function loadStore(): RecordStore {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as RecordStore) : {};
  } catch {
    return memStore;
  }
}

export function saveStore(db: RecordStore): void {
  memStore = db;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(db));
  } catch {
    // Fallback already saved in memory
  }
}

export function parseImportedRecords(jsonText: string): RecordStore {
  const parsed = JSON.parse(jsonText) as unknown;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Invalid backup object");
  }
  const valid: RecordStore = {};
  Object.entries(parsed as Record<string, unknown>).forEach(([k, val]) => {
    if (
      val &&
      typeof val === "object" &&
      "date" in val &&
      "outRows" in val &&
      typeof (val as BookingRecord).date === "string" &&
      Array.isArray((val as BookingRecord).outRows)
    ) {
      valid[k] = val as BookingRecord;
    }
  });
  return valid;
}
