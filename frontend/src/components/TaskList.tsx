import type { Todo } from "../api";

type TaskListProps = {
  todos: Todo[];
  loading: boolean;
  search: string;
  canManage: boolean;
  onCreate: () => void;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
};

function getTodoId(todo: Todo): string {
  return todo._id || todo.id || "";
}

function TaskList({
  todos,
  loading,
  search,
  canManage,
  onCreate,
  onEdit,
  onDelete,
}: TaskListProps) {
  if (loading) {
    return <div className="empty-state"><span className="spinner" /> Loading tasks…</div>;
  }

  if (todos.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">✳</div>
        <h3>{search ? "No matches found" : "A fresh page"}</h3>
        <p>
          {search
            ? "Try another search to find what you’re looking for."
            : canManage
              ? "Nothing on the list yet. Add a task when you’re ready."
              : "There are no tasks in the workspace yet."}
        </p>
        {canManage && !search && (
          <button className="button button-secondary" type="button" onClick={onCreate}>
            Add your first task
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="task-list">
      {todos.map((todo, index) => {
        const owner =
          typeof todo.createdBy === "object" && todo.createdBy !== null
            ? todo.createdBy.username
            : undefined;

        return (
          <article className="task-card" key={getTodoId(todo) || `${todo.title}-${index}`}>
            <div className={`task-index tone-${index % 4}`}>
              {String(index + 1).padStart(2, "0")}
            </div>
            <div className="task-main">
              <div className="task-title-row">
                <h3>{todo.title}</h3>
                {todo.createdAt && (
                  <span className="task-date">
                    {new Intl.DateTimeFormat("en", {
                      month: "short",
                      day: "numeric",
                    }).format(new Date(todo.createdAt))}
                  </span>
                )}
              </div>
              <p className="task-description">{todo.description}</p>
              <div className="task-meta">
                <span className="person-chip">
                  <span className="person-dot" />
                  {`${todo.givenName} ${todo.surname}`.trim()}
                </span>
                {owner && <span className="owner-label">Added by {owner}</span>}
              </div>
            </div>
            {canManage && (
              <div className="task-actions">
                <button
                  className="icon-button"
                  type="button"
                  onClick={() => onEdit(todo)}
                  aria-label={`Edit ${todo.title}`}
                  title="Edit task"
                >
                  ↗
                </button>
                <button
                  className="icon-button delete-action"
                  type="button"
                  onClick={() => onDelete(todo)}
                  aria-label={`Delete ${todo.title}`}
                  title="Delete task"
                >
                  ×
                </button>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

export default TaskList;
