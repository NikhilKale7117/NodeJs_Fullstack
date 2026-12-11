import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getUserRole } from "../api";
import type { Todo, TodoDraft } from "../api";
import {
  useCreateTodo,
  useDeleteTodo,
  useTodos,
  useUpdateTodo,
} from "../hooks/useTodos";
import { getErrorMessage } from "../utils/errorMessage";
import TaskFormModal from "./TaskFormModal";
import TaskList from "./TaskList";
import UserListScreen from "./UserListScreen";

type DashboardProps = {
  token: string;
  onLogout: () => void;
  activeScreen?: "tasks" | "users";
};

const emptyDraft: TodoDraft = {
  title: "",
  givenName: "",
  surname: "",
  description: "",
};

function getTodoId(todo: Todo): string {
  return todo._id || todo.id || "";
}

function Dashboard({
  token,
  onLogout,
  activeScreen = "tasks",
}: DashboardProps) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [operationError, setOperationError] = useState("");
  const [toast, setToast] = useState("");

  const role = getUserRole(token);
  const canManage = role === "admin";
  const todosQuery = useTodos(token);
  const createMutation = useCreateTodo(token);
  const updateMutation = useUpdateTodo(token);
  const deleteMutation = useDeleteTodo(token);
  const todos = todosQuery.data ?? [];

  const visibleTodos = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return todos;
    return todos.filter((todo) =>
      [todo.title, todo.givenName, todo.surname, todo.description]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [todos, search]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const dateLabel = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  const openNewTodo = () => {
    setEditingTodo(null);
    setOperationError("");
    setFormOpen(true);
  };

  const editTodo = (todo: Todo) => {
    setEditingTodo(todo);
    setOperationError("");
    setFormOpen(true);
  };

  const saveTodo = async (draft: TodoDraft) => {
    if (editingTodo) {
      const id = getTodoId(editingTodo);
      if (!id) throw new Error("Cannot update a task without an ID.");
      await updateMutation.mutateAsync({ id, draft });
      setToast("Task updated.");
    } else {
      await createMutation.mutateAsync(draft);
      setToast("Task added to your workspace.");
    }

    setFormOpen(false);
    setEditingTodo(null);
  };

  const removeTodo = async (todo: Todo) => {
    const id = getTodoId(todo);
    if (
      !id ||
      !window.confirm(`Delete “${todo.title}”? This cannot be undone.`)
    ) {
      return;
    }

    setOperationError("");
    try {
      await deleteMutation.mutateAsync(id);
      setToast("Task deleted.");
    } catch (error) {
      setOperationError(getErrorMessage(error));
    }
  };

  const errorMessage =
    operationError ||
    (todosQuery.error ? getErrorMessage(todosQuery.error) : "");

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Fieldnotes home">
          <span className="brand-mark">f.</span>
          <span>fieldnotes</span>
        </a>
        <div className="side-section">
          <span className="side-label">WORKSPACE</span>
          <button
            className={`side-link ${activeScreen === "tasks" ? "selected" : ""}`}
            type="button"
            onClick={() => navigate("/dashboard")}
          >
            <span className="side-icon">◫</span> All tasks
            <span className="side-count">{todos.length}</span>
          </button>
          {canManage && (
            <button
              className={`side-link ${activeScreen === "users" ? "selected" : ""}`}
              type="button"
              onClick={() => navigate("/dashboard/user-list")}
            >
              <span className="side-icon">◫</span> User List
            </button>
          )}
        </div>
        <div className="sidebar-bottom">
          <div className="profile-card">
            <div className="avatar">{role === "admin" ? "A" : "M"}</div>
            <div className="profile-copy">
              <strong>
                {role === "admin" ? "Administrator" : "Workspace member"}
              </strong>
              <span>{role || "signed in"}</span>
            </div>
            <button
              className="icon-button logout-button"
              type="button"
              onClick={onLogout}
              aria-label="Sign out"
              title="Sign out"
            >
              ↗
            </button>
          </div>
          <p className="sidebar-note">A little progress adds up.</p>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <i>/</i> {activeScreen === "users" ? "User List" : "All tasks"}
          </div>
          <div className="topbar-right">
            <span className="date-label">{dateLabel}</span>
            <button className="mobile-logout" type="button" onClick={onLogout}>
              Sign out
            </button>
          </div>
        </header>

        <section className="dashboard-content">
          {activeScreen === "users" ? (
            <UserListScreen token={token} />
          ) : (
            <>
            <div className="welcome-row">
            <div>
              <p className="eyebrow">YOUR OVERVIEW</p>
              <h1>
                A clear mind starts here<span>.</span>
              </h1>
              <p className="welcome-subtitle">
                Keep track of the things you want to move forward.
              </p>
            </div>
            {canManage && (
              <button
                className="button button-primary new-task-button"
                type="button"
                onClick={openNewTodo}
              >
                <span className="plus">+</span> New task
              </button>
            )}
          </div>

          {!canManage && (
            <div className="permission-note">
              <span className="lock-icon">⌑</span>
              <span>
                <strong>Read-only access.</strong> Creating, editing, and
                deleting tasks requires an admin account.
              </span>
            </div>
          )}

          <div className="overview-strip">
            <div className="overview-stat">
              <span className="stat-label">TASKS IN VIEW</span>
              <strong>{todos.length.toString().padStart(2, "0")}</strong>
              <span className="stat-caption">across your workspace</span>
            </div>
            <div className="overview-divider" />
            <div className="overview-quote">
              <span className="quote-mark">“</span>
              <span>
                Start where you are. Use what you have. Do what you can.
              </span>
              <span className="quote-credit">— Arthur Ashe</span>
            </div>
            <div className="overview-scribble" aria-hidden="true">
              ✳
            </div>
          </div>

          <section className="tasks-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">THE BIG PICTURE</p>
                <h2>
                  Your tasks{" "}
                  <span className="heading-count">{todos.length}</span>
                </h2>
              </div>
              <label className="search-field">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Find a task..."
                  aria-label="Search tasks"
                />
                <kbd>/</kbd>
              </label>
            </div>

            {errorMessage && (
              <div className="error-banner" role="alert">
                <span>{errorMessage}</span>
                <button
                  type="button"
                  onClick={() => {
                    if (operationError) {
                      setOperationError("");
                    } else {
                      void todosQuery.refetch();
                    }
                  }}
                  aria-label="Dismiss error"
                >
                  ×
                </button>
              </div>
            )}

            <TaskList
              todos={visibleTodos}
              loading={todosQuery.isPending}
              search={search}
              canManage={canManage}
              onCreate={openNewTodo}
              onEdit={editTodo}
              onDelete={(todo) => void removeTodo(todo)}
            />
          </section>
          <footer className="dashboard-footer">
            <span>
              FIELDNOTES <i>·</i> A LITTLE AT A TIME
            </span>
            <button
              type="button"
              onClick={() => void todosQuery.refetch()}
              disabled={todosQuery.isFetching}
            >
              {todosQuery.isFetching ? "Refreshing…" : "Refresh tasks ↻"}
            </button>
          </footer>
            </>
          )}
        </section>
      </main>

      {formOpen && (
        <TaskFormModal
          initialValues={
            editingTodo
              ? {
                  title: editingTodo.title,
                  givenName: editingTodo.givenName,
                  surname: editingTodo.surname,
                  description: editingTodo.description,
                }
              : emptyDraft
          }
          editing={Boolean(editingTodo)}
          onClose={() => setFormOpen(false)}
          onSave={saveTodo}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
