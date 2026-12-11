import { useEffect, useMemo, useState } from "react";
import type { User, UserDraft } from "../api";
import { useDeleteUser, useUpdateUser, useUsers } from "../hooks/useUsers";
import { getErrorMessage } from "../utils/errorMessage";
import UserFormModal from "./UserFormModal";

type UserListScreenProps = {
  token: string;
};

function getUserId(user: User): string {
  return user._id || user.id || "";
}

function formatDate(value?: string): string {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function UserListScreen({ token }: UserListScreenProps) {
  const [search, setSearch] = useState("");
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [operationError, setOperationError] = useState("");
  const [toast, setToast] = useState("");
  const usersQuery = useUsers(token);
  const updateMutation = useUpdateUser(token);
  const deleteMutation = useDeleteUser(token);
  const users = usersQuery.data ?? [];

  const visibleUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter((user) =>
      [user.username, user.email, user.role]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [users, search]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const saveUser = async (draft: UserDraft) => {
    if (!editingUser) return;
    const id = getUserId(editingUser);
    if (!id) throw new Error("Cannot update a user without an ID.");
    await updateMutation.mutateAsync({ id, draft });
    setEditingUser(null);
    setToast("User details updated.");
  };

  const removeUser = async (user: User) => {
    const id = getUserId(user);
    if (
      !id ||
      !window.confirm(
        `Delete “${user.username}”? This cannot be undone.`,
      )
    ) {
      return;
    }

    setOperationError("");
    try {
      await deleteMutation.mutateAsync(id);
      setToast("User deleted.");
    } catch (error) {
      setOperationError(getErrorMessage(error));
    }
  };

  const errorMessage =
    operationError ||
    (usersQuery.error ? getErrorMessage(usersQuery.error) : "");

  return (
    <>
      <div className="welcome-row">
        <div>
          <p className="eyebrow">ADMIN WORKSPACE</p>
          <h1>
            Manage your users<span>.</span>
          </h1>
          <p className="welcome-subtitle">
            Review account details and update access roles.
          </p>
        </div>
      </div>

      <div className="permission-note">
        <span className="lock-icon">⌑</span>
        <span>
          <strong>Admin-only page.</strong> User details are available only to
          administrators.
        </span>
      </div>

      <div className="overview-strip">
        <div className="overview-stat">
          <span className="stat-label">USERS IN VIEW</span>
          <strong>{users.length.toString().padStart(2, "0")}</strong>
          <span className="stat-caption">registered accounts</span>
        </div>
        <div className="overview-divider" />
        <div className="overview-quote">
          <span className="quote-mark">“</span>
          <span>Good access begins with clear account details.</span>
        </div>
      </div>

      <section className="tasks-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ACCOUNT DIRECTORY</p>
            <h2>
              User list <span className="heading-count">{users.length}</span>
            </h2>
          </div>
          <label className="search-field">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find a user..."
              aria-label="Search users"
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
                  void usersQuery.refetch();
                }
              }}
              aria-label="Retry loading users"
            >
              ×
            </button>
          </div>
        )}

        {usersQuery.isPending ? (
          <div className="empty-state" role="status">
            <span className="spinner" />
            <p>Loading users…</p>
          </div>
        ) : visibleUsers.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">◫</span>
            <h3>{search ? "No matching users" : "No users found"}</h3>
            <p>
              {search
                ? "Try another username, email, or role."
                : "Registered accounts will appear here."}
            </p>
          </div>
        ) : (
          <div className="user-table" role="table" aria-label="User list">
            <div className="user-table-head" role="row">
              <span role="columnheader">User</span>
              <span role="columnheader">Role</span>
              <span role="columnheader">Updated</span>
              <span role="columnheader">Action</span>
            </div>
            {visibleUsers.map((user, index) => (
              <div className="user-row" role="row" key={getUserId(user) || index}>
                <div className="user-identity" role="cell">
                  <span className={`task-index tone-${index % 4}`}>
                    {index + 1}
                  </span>
                  <span>
                    <strong>{user.username}</strong>
                    <small>{user.email}</small>
                  </span>
                </div>
                <span className={`role-badge role-${user.role}`} role="cell">
                  {user.role}
                </span>
                <span className="user-date" role="cell">
                  {formatDate(user.updatedAt)}
                </span>
                <div className="user-actions" role="cell">
                  <button
                    className="button button-secondary edit-user-button"
                    type="button"
                    onClick={() => setEditingUser(user)}
                  >
                    Edit
                  </button>
                  <button
                    className="button button-secondary delete-user-button"
                    type="button"
                    onClick={() => void removeUser(user)}
                    disabled={deleteMutation.isPending}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="dashboard-footer">
        <span>
          FIELDNOTES <i>·</i> USER ADMINISTRATION
        </span>
        <button
          type="button"
          onClick={() => void usersQuery.refetch()}
          disabled={usersQuery.isFetching}
        >
          {usersQuery.isFetching ? "Refreshing…" : "Refresh users ↻"}
        </button>
      </footer>

      {editingUser && (
        <UserFormModal
          initialValues={{
            username: editingUser.username,
            email: editingUser.email,
            role: editingUser.role,
          }}
          onClose={() => setEditingUser(null)}
          onSave={saveUser}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  );
}

export default UserListScreen;
