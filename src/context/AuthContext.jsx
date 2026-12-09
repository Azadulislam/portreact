/**
 * Owner session state (F-2).
 *
 * The backend has exactly one account — the superuser — so "authenticated"
 * and "owner" are the same thing, and `isOwner` is taken from the server's
 * `is_superuser` flag rather than guessed from the presence of a token.
 *
 * Startup sequence:
 *   1. `loading` is true while the stored access token is validated against
 *      `GET /api/auth/me/`;
 *   2. a valid session fills `user`; an invalid one is discarded silently;
 *   3. only then does `loading` become false, so `ProtectedRoute` never
 *      flashes protected UI and never bounces a restoring session to /login.
 *
 * A `devfolio:session-expired` event — dispatched by the Axios interceptor
 * when a refresh finally fails — clears the session from anywhere in the app.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { SESSION_EXPIRED_EVENT } from "../api/axios";
import { login as loginRequest, logout as logoutRequest, me } from "../api/auth";
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from "../api/tokenStore";
import { queryKeys } from "../api/queryKeys";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  // ── Session restoration ───────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function restore() {
      if (!getAccessToken()) {
        setLoading(false);
        return;
      }
      try {
        const profile = await me();
        if (!cancelled) setUser(profile);
      } catch {
        // Expired, revoked or tampered-with token: start clean.
        if (!cancelled) {
          clearTokens();
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  // ── Forced logout from the interceptor ───────────────────────────────────
  useEffect(() => {
    function handleExpired() {
      setUser(null);
      queryClient.removeQueries({ queryKey: queryKeys.me });
      queryClient.removeQueries({ queryKey: ["dashboard"] });
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
  }, [queryClient]);

  const login = useCallback(
    async ({ username, password }) => {
      const tokens = await loginRequest({ username, password });
      setTokens({ access: tokens.access, refresh: tokens.refresh });

      // The login payload carries no `is_superuser`, so the authoritative
      // owner flag comes from /auth/me/ with the fresh token attached.
      try {
        const profile = await me();
        setUser(profile);
        return profile;
      } catch (error) {
        clearTokens();
        setUser(null);
        throw error;
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) await logoutRequest(refreshToken);
    } catch {
      // An already-blacklisted or expired refresh token must not block the
      // local logout — the client state is cleared either way.
    } finally {
      clearTokens();
      setUser(null);
      queryClient.clear();
    }
  }, [queryClient]);

  const value = useMemo(
    () => ({
      user,
      isOwner: Boolean(user?.is_superuser),
      login,
      logout,
      loading,
    }),
    [user, login, logout, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return context;
}
