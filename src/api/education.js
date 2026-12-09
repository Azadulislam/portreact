/** Education — public array, owner write. Contract §2.4. */

import api from "./axios";

const unwrap = (response) => response.data;

export const listEducation = (params = {}, config = {}) =>
  api.get("/education/", { params, ...config }).then(unwrap);

export const createEducation = (payload) => api.post("/education/", payload).then(unwrap);

export const updateEducation = (id, payload) =>
  api.patch(`/education/${id}/`, payload).then(unwrap);

export const deleteEducation = (id) => api.delete(`/education/${id}/`).then(unwrap);
