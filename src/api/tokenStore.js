/**
 * Single source of truth for the JWT pair.
 *
 * Kept out of `axios.js` so `AuthContext` can read/clear the session without
 * importing the configured instance (no circular imports).
 */

import { STORAGE_KEYS, readItem, removeItem, writeItem } from "../utils/storage";

export function getAccessToken() {
  const token = readItem(STORAGE_KEYS.accessToken, null);
  return typeof token === "string" && token ? token : null;
}

export function getRefreshToken() {
  const token = readItem(STORAGE_KEYS.refreshToken, null);
  return typeof token === "string" && token ? token : null;
}

export function setTokens({ access, refresh } = {}) {
  if (access) writeItem(STORAGE_KEYS.accessToken, access);
  if (refresh) writeItem(STORAGE_KEYS.refreshToken, refresh);
}

export function clearTokens() {
  removeItem(STORAGE_KEYS.accessToken);
  removeItem(STORAGE_KEYS.refreshToken);
}
