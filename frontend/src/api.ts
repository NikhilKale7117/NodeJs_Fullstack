const localApiUrl = "http://localhost:4001/api";
const renderApiUrl = "https://nodejs-fullstack.onrender.com/api";

const apiBaseUrl = (import.meta.env.API_URL || renderApiUrl).replace(/\/$/, "");

export type Todo = {
  _id?: string;
  id?: string;
  title: string;
  givenName: string;
  surname: string;
  description: string;
  createdBy?: { username?: string } | string;
  createdAt?: string;
  updatedAt?: string;
};

export type TodoDraft = Pick<
  Todo,
  "title" | "givenName" | "surname" | "description"
>;

export type UserRole = "admin" | "user";

export type User = {
  _id?: string;
  id?: string;
  username: string;
  email: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
};

export type UserDraft = Pick<User, "username" | "email" | "role">;

type ApiOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  token?: string | null;
};

export async function apiRequest<T>(
  path: string,
  { body, token, headers, ...options }: ApiOptions = {},
): Promise<T> {
  const requestHeaders = new Headers(headers);
  if (body !== undefined)
    requestHeaders.set("Content-Type", "application/json");
  if (token) requestHeaders.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const responseBody = await response.text();
  let payload: unknown;
  try {
    payload = responseBody ? JSON.parse(responseBody) : null;
  } catch {
    payload = responseBody;
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "message" in payload
        ? String(payload.message)
        : typeof payload === "string" && payload
          ? payload
          : `Request failed (${response.status} ${response.statusText})`;
    throw new Error(message);
  }

  return payload as T;
}

export type SignupInput = {
  username: string;
  email: string;
  password: string;
};

export type LoginInput = Omit<SignupInput, "username">;

export async function signupUser(input: SignupInput): Promise<void> {
  await apiRequest("/user/signup", { method: "POST", body: input });
}

export function loginUser(input: LoginInput): Promise<{ token: string }> {
  return apiRequest("/user/login", { method: "POST", body: input });
}

export async function fetchTodos(token: string): Promise<Todo[]> {
  const result = await apiRequest<{ todos: Todo[] }>("/fetch", { token });
  return Array.isArray(result?.todos) ? result.todos : [];
}

export function createTodo(token: string, draft: TodoDraft): Promise<unknown> {
  return apiRequest("/send", { method: "POST", body: draft, token });
}

export function updateTodo(
  token: string,
  id: string,
  draft: TodoDraft,
): Promise<unknown> {
  return apiRequest(`/update/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: draft,
    token,
  });
}

export function deleteTodo(token: string, id: string): Promise<unknown> {
  return apiRequest(`/delete/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
}

export async function fetchUsers(token: string): Promise<User[]> {
  const result = await apiRequest<{ users: User[] }>("/userList/users", {
    token,
  });
  return Array.isArray(result?.users) ? result.users : [];
}

export function updateUser(
  token: string,
  id: string,
  draft: UserDraft,
): Promise<{ user: User }> {
  return apiRequest(`/userList/updateUsers/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: draft,
    token,
  });
}

export function deleteUser(token: string, id: string): Promise<unknown> {
  return apiRequest(`/userList/deleteUsers/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
}

export function getUserRole(token: string): string | null {
  try {
    const encodedPayload = token.split(".")[1];
    if (!encodedPayload) return null;
    const base64 = encodedPayload.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as { role?: unknown };
    return typeof payload.role === "string" ? payload.role : null;
  } catch {
    return null;
  }
}
