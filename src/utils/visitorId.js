/**
 * Persistent, anonymous visitor identity.
 *
 * The backend identifies a like by the `X-Visitor-Id` header, so the value has
 * to survive reloads — otherwise a returning visitor could like the same post
 * twice (the `(post, visitor_id)` uniqueness constraint is what makes the
 * toggle meaningful).
 */

import { STORAGE_KEYS, readItem, writeItem } from "./storage";

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // RFC 4122 v4 fallback for browsers without randomUUID.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    const value = char === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

let cached = null;

export function getVisitorId() {
  if (cached) return cached;
  const existing = readItem(STORAGE_KEYS.visitorId);
  const visitorId = typeof existing === "string" && existing.length > 0 ? existing : createId();
  if (visitorId !== existing) writeItem(STORAGE_KEYS.visitorId, visitorId);
  cached = visitorId;
  return visitorId;
}
