/**
 * Owner-only comment moderation — `/api/comments/`.
 * The public thread lives in `posts.js`. Contract §2.9.
 */

import api from "./axios";

const unwrap = (response) => response.data;

export const listComments = (params = {}, config = {}) =>
  api.get("/comments/", { params, ...config }).then(unwrap);

/** `PATCH /api/comments/<id>/` with `{ is_approved: true }`. */
export const approveComment = (id) =>
  api.patch(`/comments/${id}/`, { is_approved: true }).then(unwrap);

export const unapproveComment = (id) =>
  api.patch(`/comments/${id}/`, { is_approved: false }).then(unwrap);

export const updateComment = (id, payload) =>
  api.patch(`/comments/${id}/`, payload).then(unwrap);

export const deleteComment = (id) => api.delete(`/comments/${id}/`).then(unwrap);
