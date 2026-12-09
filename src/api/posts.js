/** Posts, likes and the public comment thread. Backend contract §3.3–§3.5. */

import api from "./axios";

const unwrap = (response) => response.data;

/** `GET /api/posts/` → DRF page `{count, next, previous, results}`. */
export const listPosts = (params = {}, config = {}) =>
  api.get("/posts/", { params, ...config }).then(unwrap);

/** `GET /api/posts/<slug>/` (owner may pass `{ status: 'DRAFT' }`). */
export const getPost = (slug, params = {}, config = {}) =>
  api.get(`/posts/${slug}/`, { params, ...config }).then(unwrap);

export const createPost = (payload) => api.post("/posts/", payload).then(unwrap);

export const updatePost = (slug, payload) =>
  api.patch(`/posts/${slug}/`, payload).then(unwrap);

export const deletePost = (slug) => api.delete(`/posts/${slug}/`).then(unwrap);

/** `POST /api/posts/<slug>/like/` → `{liked, likes_count}`. Toggle. */
export const toggleLike = (slug) => api.post(`/posts/${slug}/like/`).then(unwrap);

/** `GET /api/posts/<slug>/comments/` → paginated approved comments. */
export const listPostComments = (slug, params = {}, config = {}) =>
  api.get(`/posts/${slug}/comments/`, { params, ...config }).then(unwrap);

/**
 * `POST /api/posts/<slug>/comments/` → the stored comment plus
 * `{is_approved: false, detail: "Your comment is awaiting approval."}`.
 */
export const createComment = (slug, payload) =>
  api.post(`/posts/${slug}/comments/`, payload).then(unwrap);
