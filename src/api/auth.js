/**
 * Authentication — login, refresh, logout, current owner, password change.
 * Contract §3.1. There is no register endpoint (it 404s by design).
 */

import api from "./axios";

const unwrap = (response) => response.data;

/**
 * `POST /api/auth/login/` → `{access, refresh, user}`.
 * Sent with `skipAuth` so a stale bearer token can never shadow the attempt.
 */
export const login = ({ username, password }) =>
  api
    .post("/auth/login/", { username, password }, { skipAuth: true, skipAuthRefresh: true })
    .then(unwrap);

/** `POST /api/auth/refresh/` — normally handled by the interceptor. */
export const refresh = (refreshToken) =>
  api
    .post("/auth/refresh/", { refresh: refreshToken }, { skipAuth: true, skipAuthRefresh: true })
    .then(unwrap);

/** `POST /api/auth/logout/` — blacklists the refresh token server-side. */
export const logout = (refreshToken) =>
  api.post("/auth/logout/", { refresh: refreshToken }).then(unwrap);

/** `GET /api/auth/me/` — the session-restoration probe. */
export const me = (config = {}) => api.get("/auth/me/", config).then(unwrap);

export const changePassword = ({ oldPassword, newPassword }) =>
  api
    .post("/auth/change-password/", {
      old_password: oldPassword,
      new_password: newPassword,
    })
    .then(unwrap);
