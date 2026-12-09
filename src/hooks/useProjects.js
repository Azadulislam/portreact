/** Projects: public reads by slug, owner CRUD. */

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from "../api";
import { queryKeys } from "../api/queryKeys";

export function useProjects(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.projects(params),
    queryFn: () => listProjects(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useProject(slug, options = {}) {
  return useQuery({
    queryKey: queryKeys.project(slug),
    queryFn: () => getProject(slug),
    enabled: Boolean(slug),
    ...options,
  });
}

const invalidateProjects = (queryClient) => () => {
  queryClient.invalidateQueries({ queryKey: ["projects"] });
  queryClient.invalidateQueries({ queryKey: ["dashboard"] });
};

export function useProjectMutations() {
  const queryClient = useQueryClient();
  const invalidate = invalidateProjects(queryClient);

  const create = useMutation({ mutationFn: createProject, onSuccess: invalidate });
  const update = useMutation({
    mutationFn: ({ slug, payload }) => updateProject(slug, payload),
    onSuccess: invalidate,
  });
  const remove = useMutation({ mutationFn: deleteProject, onSuccess: invalidate });

  return { create, update, remove };
}
