/** Guest progress lives in localStorage until the first sign-in merges it. */
const KEY = "algoquest:guest-progress:v1";

export interface GuestEntry {
  done: boolean;
  at: string; // ISO timestamp of the local change
}

export type GuestProgress = Record<string, GuestEntry>;

export function readGuest(): GuestProgress {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as GuestProgress) : {};
  } catch {
    return {};
  }
}

export function writeGuest(p: GuestProgress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable (private mode); progress stays in memory */
  }
}

export function clearGuest() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
