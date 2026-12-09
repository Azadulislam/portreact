/** The singleton profile: public read, owner partial update (multipart). */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { changePassword, getProfile, updateProfile } from "../api";
import { queryKeys } from "../api/queryKeys";

export function useProfile(options = {}) {
  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: getProfile,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

/**
 * `payload` is a plain object for text fields or a `FormData` instance when an
 * avatar/resume file is included; the API module passes it straight through.
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (profile) => {
      queryClient.setQueryData(queryKeys.profile, profile);
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    },
  });
}

/**
 * `POST /auth/change-password/` takes `old_password` / `new_password` and
 * answers 400 with the per-field messages the form renders inline.
 */
export function useChangePassword() {
  return useMutation({
    mutationFn: ({ oldPassword, newPassword }) => changePassword({ oldPassword, newPassword }),
  });
}
