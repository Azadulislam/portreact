/**
 * Contact form (public POST) and the owner inbox (GET/PATCH/DELETE).
 * Contract §3.7.
 */

import api from "./axios";

const unwrap = (response) => response.data;

/** `POST /api/contact/` — public. Throttled to 3/hour per IP. */
export const submitContactMessage = (payload) =>
  api.post("/contact/", payload).then(unwrap);

/** `GET /api/contact/?is_read=false` — owner only, paginated by 10. */
export const listMessages = (params = {}, config = {}) =>
  api.get("/contact/", { params, ...config }).then(unwrap);

export const getMessage = (id) => api.get(`/contact/${id}/`).then(unwrap);

export const markMessage = (id, isRead) =>
  api.patch(`/contact/${id}/`, { is_read: isRead }).then(unwrap);

export const deleteMessage = (id) => api.delete(`/contact/${id}/`).then(unwrap);
