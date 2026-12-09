/**
 * Blog taxonomy — `/api/categories/` and `/api/tags/`.
 * Both are plain arrays and both expose `posts_count` (published only).
 * Contract §3.6.
 */

import api from "./axios";

const unwrap = (response) => response.data;

// ── Categories ──────────────────────────────────────────────────────────────

export const listCategories = (params = {}, config = {}) =>
  api.get("/categories/", { params, ...config }).then(unwrap);

export const createCategory = (payload) => api.post("/categories/", payload).then(unwrap);

export const updateCategory = (id, payload) =>
  api.patch(`/categories/${id}/`, payload).then(unwrap);

/** Deleting a category still used by a post answers `400` with a message. */
export const deleteCategory = (id) => api.delete(`/categories/${id}/`).then(unwrap);

// ── Tags ────────────────────────────────────────────────────────────────────

export const listTags = (params = {}, config = {}) =>
  api.get("/tags/", { params, ...config }).then(unwrap);

export const createTag = (payload) => api.post("/tags/", payload).then(unwrap);

export const updateTag = (id, payload) => api.patch(`/tags/${id}/`, payload).then(unwrap);

export const deleteTag = (id) => api.delete(`/tags/${id}/`).then(unwrap);
