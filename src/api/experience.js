/** Work experience — public array, owner write. Contract §2.3. */

import api from "./axios";

const unwrap = (response) => response.data;

export const listExperiences = (params = {}, config = {}) =>
  api.get("/experiences/", { params, ...config }).then(unwrap);

export const createExperience = (payload) =>
  api.post("/experiences/", payload).then(unwrap);

export const updateExperience = (id, payload) =>
  api.patch(`/experiences/${id}/`, payload).then(unwrap);

export const deleteExperience = (id) => api.delete(`/experiences/${id}/`).then(unwrap);
