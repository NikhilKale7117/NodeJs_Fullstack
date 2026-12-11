import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createTodo,
  deleteTodo,
  fetchTodos,
  updateTodo,
} from "../api";
import type { TodoDraft } from "../api";

const todoQueryKey = (token: string) => ["todos", token] as const;

export function useTodos(token: string) {
  return useQuery({
    queryKey: todoQueryKey(token),
    queryFn: () => fetchTodos(token),
  });
}

export function useCreateTodo(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draft: TodoDraft) => createTodo(token, draft),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: todoQueryKey(token) }),
  });
}

export function useUpdateTodo(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, draft }: { id: string; draft: TodoDraft }) =>
      updateTodo(token, id, draft),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: todoQueryKey(token) }),
  });
}

export function useDeleteTodo(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTodo(token, id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: todoQueryKey(token) }),
  });
}
