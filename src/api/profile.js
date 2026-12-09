/** The singleton profile. Backend contract §2.1. */

import api from "./axios";

const unwrap = (response) => response.data;

/** `GET /api/profile/` — public. */
export const getProfile = () => api.get("/profile/").then(unwrap);

/** `PATCH /api/profile/` — owner only; accepts `FormData` for avatar/resume. */
export const updateProfile = (payload) => api.patch("/profile/", payload).then(unwrap);
