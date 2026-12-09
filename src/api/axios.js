/**
 * The one configured Axios instance. Every API call in the app goes through it.
 *
 * Request interceptor
 *   * attaches `Authorization: Bearer <access>` when a token exists;
 *   * attaches the persistent `X-Visitor-Id` header (the backend requires it
 *     for the like toggle and uses it for per-visitor view counting).
 *
 * Response interceptor
 *   * on an eligible `401`, refreshes once and replays the original request;
 *   * `refreshRequest` is a module-level promise, so N concurrent 401s share a
 *     single refresh call (single-flight) — no refresh storm, no loop, because
 *     a replayed request is flagged with `_retried`;
 *   * when the refresh itself fails, the session is cleared and a
 *     `devfolio:session-expired` event is dispatched so `AuthContext` can
 *     redirect a protected route to `/login`.
 *
 * The base URL comes from `import.meta.env.VITE_API_URL` only. No component
 * ever hard-codes a host.
 */

import axios from "axios";

import { getVisitorId } from "../utils/visitorId";

import { clearTokens, getAccessToken, getRefreshToken, setTokens } from "./tokenStore";

export const SESSION_EXPIRED_EVENT = "devfolio:session-expired";

const BASE_URL = import.meta.env.VITE_API_URL;

if (!BASE_URL) {
  console.error(
    "[devfolio] VITE_API_URL is not set. Copy .env.example to .env and restart the dev server.",
  );
}

const api = axios.create({
  baseURL: BASE_URL ?? "",
  timeout: 20000,
  headers: { Accept: "application/json" },
});

/** Endpoints whose own 401 must never trigger a refresh-and-retry. */
const AUTH_ENDPOINTS = ["/auth/login/", "/auth/refresh/"];

const isAuthEndpoint = (url = "") => AUTH_ENDPOINTS.some((path) => url.includes(path));

function announceSessionExpired() {
  clearTokens();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
  }
}

// ── Request ─────────────────────────────────────────────────────────────────

api.interceptors.request.use((config) => {
  const accessToken = getAccessToken();
  if (accessToken && !config.skipAuth) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  // Always present: anonymous reads use it for the view counter, and the like
  // toggle rejects the request with 400 without it.
  config.headers["X-Visitor-Id"] = getVisitorId();
  return config;
});

// ── Single-flight refresh ───────────────────────────────────────────────────

let refreshRequest = null;

function runRefresh() {
  if (!refreshRequest) {
    const refresh = getRefreshToken();
    refreshRequest = api
      .post(
        "/auth/refresh/",
        { refresh },
        { skipAuth: true, skipAuthRefresh: true },
      )
      .then(({ data }) => {
        // ROTATE_REFRESH_TOKENS is on in the backend, so a new refresh token
        // comes back with every rotation.
        setTokens({ access: data.access, refresh: data.refresh });
        return data.access;
      })
      .finally(() => {
        refreshRequest = null;
      });
  }
  return refreshRequest;
}

// ── Response ────────────────────────────────────────────────────────────────

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;

    const eligible =
      response?.status === 401 &&
      config &&
      !config._retried &&
      !config.skipAuthRefresh &&
      !isAuthEndpoint(config.url);

    if (!eligible) return Promise.reject(error);

    if (!getRefreshToken()) {
      announceSessionExpired();
      return Promise.reject(error);
    }

    config._retried = true;
    try {
      await runRefresh();
      // The request interceptor re-attaches the fresh access token.
      return api(config);
    } catch (refreshError) {
      announceSessionExpired();
      return Promise.reject(refreshError);
    }
  },
);

export default api;
