import { THROTTLE_MS } from "./constants";

export const THROTTLE_STORAGE_KEY = "gyeoteon.inquiry.lastSubmitAt";

export type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

export function remainingThrottleMs(
  now: number,
  lastSubmitAt: number | null,
  windowMs: number = THROTTLE_MS,
): number {
  if (lastSubmitAt === null || !Number.isFinite(lastSubmitAt)) {
    return 0;
  }
  return Math.max(0, lastSubmitAt + windowMs - now);
}

export function readLastSubmitAt(storage: KeyValueStorage): number | null {
  const raw = storage.getItem(THROTTLE_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

export function writeLastSubmitAt(storage: KeyValueStorage, at: number | null): void {
  storage.setItem(THROTTLE_STORAGE_KEY, at === null ? "" : String(at));
}

export function createMemoryStorage(): KeyValueStorage & {
  snapshot: () => string | null;
} {
  const values = new Map<string, string>();
  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
    snapshot() {
      return values.get(THROTTLE_STORAGE_KEY) ?? null;
    },
  };
}

export type DedupStore = {
  claim: (key: string, now: number) => boolean;
  release: (key: string) => void;
};

export function createDedupStore(windowMs: number = THROTTLE_MS): DedupStore {
  const hits = new Map<string, number>();
  return {
    claim(key, now) {
      const previous = hits.get(key);
      if (previous !== undefined && now - previous < windowMs) {
        return false;
      }
      hits.set(key, now);
      return true;
    },
    release(key) {
      hits.delete(key);
    },
  };
}
