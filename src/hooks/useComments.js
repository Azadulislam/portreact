/**
 * Comments: the public thread on a post, plus owner-only moderation.
 */

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  approveComment,
  createComment,
  deleteComment,
  listComments,
  listPostComments,
  unapproveComment,
  updateComment,
} from "../api";
import { queryKeys } from "../api/queryKeys";

/** Public — approved comments only, threaded, newest first. */
export function usePostComments(slug, params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.postComments(slug, params),
    queryFn: () => listPostComments(slug, params),
    enabled: Boolean(slug),
    placeholderData: keepPreviousData,
    ...options,
  });
}

/**
 * Public submission. The response always carries `is_approved: false` and the
 * "awaiting approval" `detail`, so the UI must not imply the comment is live.
 */
export function useCreateComment(slug) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createComment(slug, payload),
    onSuccess: () => {
      // Nothing to show yet — the comment is pending. Refreshing the thread is
      // still correct in case the owner is browsing as themselves.
      queryClient.invalidateQueries({
        queryKey: queryKeys.postComments(slug),
      });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

// ── Owner moderation ────────────────────────────────────────────────────────

export function useModerationComments(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.comments(params),
    queryFn: () => listComments(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

/** Approve/unapprove share one mutation: the payload is the only difference. */
export function useModerationMutation() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["comments"] });
    queryClient.invalidateQueries({ queryKey: ["posts"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const setApproval = useMutation({
    mutationFn: ({ id, isApproved }) =>
      isApproved ? approveComment(id) : unapproveComment(id),
    onSuccess: invalidate,
  });

  const edit = useMutation({
    mutationFn: ({ id, payload }) => updateComment(id, payload),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id) => deleteComment(id),
    onSuccess: invalidate,
  });

  return { setApproval, edit, remove };
}
