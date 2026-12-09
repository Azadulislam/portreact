/** Skills — public array, owner write (not paginated). Contract §2.2. */

import api from "./axios";

const unwrap = (response) => response.data;

export const listSkills = (params = {}, config = {}) =>
  api.get("/skills/", { params, ...config }).then(unwrap);

export const createSkill = (payload) => api.post("/skills/", payload).then(unwrap);

export const updateSkill = (id, payload) =>
  api.patch(`/skills/${id}/`, payload).then(unwrap);

export const deleteSkill = (id) => api.delete(`/skills/${id}/`).then(unwrap);
