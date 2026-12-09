/**
 * Posts: public reads, owner writes and the optimistic like toggle.
 */

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createPost,
  deletePost,
  getPost,
  listPosts,
  toggleLike,
  updatePost,
} from "../api";
import { queryKeys } from "../api/queryKeys";

/** Every key belonging to a post list or a post detail shares this prefix. */
const POSTS_SCOPE = { queryKey: ["posts"] };

export function usePosts(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.posts(params),
    queryFn: () => listPosts(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function usePost(slug, params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.post(slug, params),
    queryFn: () => getPost(slug, params),
    enabled: Boolean(slug),
    ...options,
  });
}

// ── Owner writes ────────────────────────────────────────────────────────────

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["tags"] });
    },
  });
}

/**
 * Update a post. The slug is part of the mutation variables rather than the
 * hook argument so one mutation instance can drive a whole table of rows.
 */
export function useUpdatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ slug, payload }) => updatePost(slug, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (slug) => deletePost(slug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["tags"] });
    },
  });
}

// ── Like toggle (optimistic, with rollback) ─────────────────────────────────

/**
 * Apply a like/unlike to whichever shape a cache entry holds: a bare post, a
 * `{count, next, previous, results}` page, or an array. Entries that do not
 * contain this slug (comment pages, other posts) are returned untouched.
 */
function rewritePost(payload, slug, mutation) {
  if (!payload) return payload;
  const apply = (post) => (post?.slug === slug ? mutation(post) : post);
  if (Array.isArray(payload)) return payload.map(apply);
  if (Array.isArray(payload.results)) {
    return { ...payload, results: payload.results.map(apply) };
  }
  return apply(payload);
}

export function useToggleLike(slug) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => toggleLike(slug),

    onMutate: async () => {
      // A refetch landing mid-flight would overwrite the optimistic value.
      await queryClient.cancelQueries(POSTS_SCOPE);
      const snapshots = queryClient.getQueriesData(POSTS_SCOPE);
      queryClient.setQueriesData(POSTS_SCOPE, (payload) =>
        rewritePost(payload, slug, (post) => {
          const liked = !post.is_liked;
          return {
            ...post,
            is_liked: liked,
            likes_count: Math.max(0, (post.likes_count ?? 0) + (liked ? 1 : -1)),
          };
        }),
      );
      return { snapshots };
    },

    onError: (_error, _variables, context) => {
      // Roll every optimistic write back.
      context?.snapshots?.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },

    onSuccess: (result) => {
      // The server is the authority on the final count.
      queryClient.setQueriesData(POSTS_SCOPE, (payload) =>
        rewritePost(payload, slug, (post) => ({
          ...post,
          is_liked: result.liked,
          likes_count: result.likes_count,
        })),
      );
    },

    onSettled: () => {
      queryClient.invalidateQueries(POSTS_SCOPE);
    },
  });
}
