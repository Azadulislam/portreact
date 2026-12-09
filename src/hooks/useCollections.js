/**
 * Portfolio collections that the API returns as plain arrays:
 * skills, experiences and education. Each has an owner-side CRUD mutation set.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createEducation,
  createExperience,
  createSkill,
  deleteEducation,
  deleteExperience,
  deleteSkill,
  listEducation,
  listExperiences,
  listSkills,
  updateEducation,
  updateExperience,
  updateSkill,
} from "../api";
import { queryKeys } from "../api/queryKeys";

/**
 * Build a reader + a CRUD bundle for one unpaginated collection.
 * `key` is both the query-key root and the invalidation prefix.
 */
function createCollectionHooks({ key, keyBuilder, read, create, update, remove }) {
  const useList = (params = {}, options = {}) =>
    useQuery({
      queryKey: keyBuilder(params),
      queryFn: () => read(params),
      ...options,
    });

  const useMutations = () => {
    const queryClient = useQueryClient();
    const invalidate = () => {
      queryClient.invalidateQueries({ queryKey: key });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    };
    return {
      create: useMutation({ mutationFn: create, onSuccess: invalidate }),
      update: useMutation({
        mutationFn: ({ id, payload }) => update(id, payload),
        onSuccess: invalidate,
      }),
      remove: useMutation({ mutationFn: remove, onSuccess: invalidate }),
    };
  };

  return { useList, useMutations };
}

const skills = createCollectionHooks({
  key: "skills",
  keyBuilder: queryKeys.skills,
  read: listSkills,
  create: createSkill,
  update: updateSkill,
  remove: deleteSkill,
});

const experiences = createCollectionHooks({
  key: "experiences",
  keyBuilder: queryKeys.experiences,
  read: listExperiences,
  create: createExperience,
  update: updateExperience,
  remove: deleteExperience,
});

const education = createCollectionHooks({
  key: "education",
  keyBuilder: queryKeys.education,
  read: listEducation,
  create: createEducation,
  update: updateEducation,
  remove: deleteEducation,
});

export const useSkills = skills.useList;
export const useSkillMutations = skills.useMutations;

export const useExperiences = experiences.useList;
export const useExperienceMutations = experiences.useMutations;

export const useEducation = education.useList;
export const useEducationMutations = education.useMutations;
