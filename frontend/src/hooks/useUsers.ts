import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { deleteUser, fetchUsers, updateUser } from "../api";
import type { UserDraft } from "../api";

const userQueryKey = (token: string) => ["users", token] as const;

export function useUsers(token: string) {
  return useQuery({
    queryKey: userQueryKey(token),
    queryFn: () => fetchUsers(token),
  });
}

export function useUpdateUser(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, draft }: { id: string; draft: UserDraft }) =>
      updateUser(token, id, draft),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userQueryKey(token) }),
  });
}

export function useDeleteUser(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteUser(token, id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userQueryKey(token) }),
  });
}
