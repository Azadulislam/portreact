/**
 * ProtectedRoute — the gate in front of every `/dashboard/*` route.
 *
 * Two behaviours matter and are easy to get wrong:
 *   1. while `AuthContext` is still validating the stored token (`loading`),
 *      render a neutral fallback — **not** a redirect. Redirecting here would
 *      bounce a returning owner to `/login` on every refresh;
 *   2. an unauthenticated visitor is sent to `/login` with the attempted
 *      location in `state.from`, so `LoginPage` can return them to it.
 *
 * Non-owners are refused as well: the backend answers owner endpoints with
 * 403 for a non-superuser, so letting them through would only produce empty
 * error screens.
 */

import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { Skeleton, SkeletonGroup } from "../components/ui/Skeleton";

export function RouteLoading() {
  return (
    <div className="grid gap-2 py-6">
      <SkeletonGroup label="Checking your session">
        <Skeleton height={28} width="40%" />
        <Skeleton height={16} width="100%" />
        <Skeleton height={16} width="80%" />
      </SkeletonGroup>
    </div>
  );
}

export function ProtectedRoute() {
  const { isOwner, loading } = useAuth();
  const location = useLocation();

  if (loading) return <RouteLoading />;

  if (!isOwner) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
