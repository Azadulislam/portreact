/**
 * Barrel for the data layer. Screens import hooks from here so no component
 * ever touches Axios or a raw query key.
 */

export { useDocumentTitle } from "./useDocumentTitle";
export { useDebouncedValue } from "./useDebouncedValue";
export { useUrlFilters, useSearchField } from "./useUrlFilters";
export { useForm } from "./useForm";

export { usePosts, usePost, useCreatePost, useUpdatePost, useDeletePost, useToggleLike } from "./usePosts";
export { useProjects, useProject, useProjectMutations } from "./useProjects";
export { useProfile, useUpdateProfile, useChangePassword } from "./useProfile";
export {
  useSkills,
  useSkillMutations,
  useExperiences,
  useExperienceMutations,
  useEducation,
  useEducationMutations,
} from "./useCollections";
export { useCategories, useTags, useTaxonomyMutations } from "./useTaxonomy";
export {
  usePostComments,
  useCreateComment,
  useModerationComments,
  useModerationMutation,
} from "./useComments";
export {
  useSubmitContactMessage,
  useMessages,
  useMessage,
  useMessageMutations,
} from "./useContactMessages";
export { useDashboardStats } from "./useDashboardStats";
