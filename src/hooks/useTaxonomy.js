/**
 * Blog taxonomy — categories and tags.
 *
 * Both endpoints return plain arrays annotated with a published-only
 * `posts_count`, and deleting a category that is still in use answers 400 with
 * a readable message (never a 500) — see `parseApiError` in the UI layer.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createCategory,
  createTag,
  deleteCategory,
  deleteTag,
  listCategories,
  listTags,
  updateCategory,
  updateTag,
} from "../api";
import { queryKeys } from "../api/queryKeys";

export function useCategories(options = {}) {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: () => listCategories(),
    staleTime: 2 * 60 * 1000,
    ...options,
  });
}

export function useTags(options = {}) {
  return useQuery({
    queryKey: queryKeys.tags,
    queryFn: () => listTags(),
    staleTime: 2 * 60 * 1000,
    ...options,
  });
}

export function useTaxonomyMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    queryClient.invalidateQueries({ queryKey: ["tags"] });
    queryClient.invalidateQueries({ queryKey: ["posts"] });
  };

  return {
    createCategory: useMutation({ mutationFn: createCategory, onSuccess: invalidate }),
    updateCategory: useMutation({
      mutationFn: ({ id, payload }) => updateCategory(id, payload),
      onSuccess: invalidate,
    }),
    removeCategory: useMutation({ mutationFn: deleteCategory, onSuccess: invalidate }),

    createTag: useMutation({ mutationFn: createTag, onSuccess: invalidate }),
    updateTag: useMutation({
      mutationFn: ({ id, payload }) => updateTag(id, payload),
      onSuccess: invalidate,
    }),
    removeTag: useMutation({ mutationFn: deleteTag, onSuccess: invalidate }),
  };
}
