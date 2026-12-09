/**
 * Contact messages: public submission + the owner inbox.
 * Submission is throttled to 3/hour per IP, so a 429 is a normal outcome the
 * form has to explain rather than an unexpected failure.
 */

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  deleteMessage,
  getMessage,
  listMessages,
  markMessage,
  submitContactMessage,
} from "../api";
import { queryKeys } from "../api/queryKeys";

export function useSubmitContactMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitContactMessage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contact-messages"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useMessages(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.messages(params),
    queryFn: () => listMessages(params),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useMessage(id, options = {}) {
  return useQuery({
    queryKey: [...queryKeys.messages({}), "detail", id],
    queryFn: () => getMessage(id),
    enabled: Boolean(id),
    ...options,
  });
}

export function useMessageMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["contact-messages"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  return {
    setRead: useMutation({
      mutationFn: ({ id, isRead }) => markMessage(id, isRead),
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: deleteMessage, onSuccess: invalidate }),
  };
}
