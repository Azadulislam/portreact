/**
 * Thin, failure-proof wrapper around `localStorage`.
 *
 * Safari private mode and some embedded webviews throw on access, so every
 * helper degrades to an in-memory map instead of crashing the app.
 */

const PREFIX = "devfolio";

const memory = new Map();

function backingStore() {
  try {
    const probe = `${PREFIX}.probe`;
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}

const store = typeof window === "undefined" ? null : backingStore();

export function readItem(key, fallback = null) {
  const fullKey = `${PREFIX}.${key}`;
  try {
    const raw = store ? store.getItem(fullKey) : memory.get(fullKey);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeItem(key, value) {
  const fullKey = `${PREFIX}.${key}`;
  const raw = JSON.stringify(value);
  try {
    if (store) store.setItem(fullKey, raw);
    else memory.set(fullKey, raw);
  } catch {
    memory.set(fullKey, raw);
  }
}

export function removeItem(key) {
  const fullKey = `${PREFIX}.${key}`;
  try {
    if (store) store.removeItem(fullKey);
  } catch {
    /* ignore */
  }
  memory.delete(fullKey);
}

export const STORAGE_KEYS = {
  accessToken: "auth.access",
  refreshToken: "auth.refresh",
  visitorId: "visitor.id",
  theme: "theme",
};
