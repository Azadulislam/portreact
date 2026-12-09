/**
 * Dashboard statistics — one owner-only aggregate endpoint (contract §3.8).
 * Everything the overview screen needs comes from a single request, so it is
 * fetched once and cached; mutations elsewhere invalidate it by the
 * `['dashboard']` prefix.
 */

import { useQuery } from "@tanstack/react-query";

import { getDashboardStats } from "../api";
import { queryKeys } from "../api/queryKeys";

export function useDashboardStats(options = {}) {
  return useQuery({
    queryKey: queryKeys.dashboardStats,
    queryFn: () => getDashboardStats(),
    staleTime: 30 * 1000,
    ...options,
  });
}
