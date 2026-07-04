import type { HistoryRecord } from "@/lib/types";

const HISTORY_KEY = "air-compressor-image-workflow-history";
const MAX_HISTORY = 20;

export function loadHistory(): HistoryRecord[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as HistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveHistoryRecord(record: HistoryRecord): HistoryRecord[] {
  const next = [record, ...loadHistory()].slice(0, MAX_HISTORY);
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  return next;
}

export function clearHistory(): HistoryRecord[] {
  window.localStorage.removeItem(HISTORY_KEY);
  return [];
}
