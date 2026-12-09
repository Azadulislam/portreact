/** Projects (public read, owner write). Backend contract §3.2. */

import api from "./axios";

const unwrap = (response) => response.data;

export const listProjects = (params = {}, config = {}) =>
  api.get("/projects/", { params, ...config }).then(unwrap);

export const getProject = (slug) => api.get(`/projects/${slug}/`).then(unwrap);

export const createProject = (payload) => api.post("/projects/", payload).then(unwrap);

/** `payload` may be `FormData` when a cover image is uploaded. */
export const updateProject = (slug, payload) =>
  api.patch(`/projects/${slug}/`, payload).then(unwrap);

export const deleteProject = (slug) => api.delete(`/projects/${slug}/`).then(unwrap);
