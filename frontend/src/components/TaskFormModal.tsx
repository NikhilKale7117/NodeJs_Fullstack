import { Form, Formik } from "formik";
import * as yup from "yup";
import type { TodoDraft } from "../api";
import { getErrorMessage } from "../utils/errorMessage";
import FormikField from "./FormikField";

const validationSchema = yup.object({
  title: yup
    .string()
    .trim()
    .max(120, "Title must be 120 characters or fewer.")
    .required("Task title is required."),
  givenName: yup
    .string()
    .trim()
    .max(60, "First name must be 60 characters or fewer.")
    .required("First name is required."),
  surname: yup
    .string()
    .trim()
    .max(60, "Last name must be 60 characters or fewer.")
    .required("Last name is required."),
  description: yup
    .string()
    .trim()
    .max(1000, "Description must be 1000 characters or fewer.")
    .required("Description is required."),
});

type TaskFormModalProps = {
  initialValues: TodoDraft;
  editing: boolean;
  onClose: () => void;
  onSave: (values: TodoDraft) => Promise<void>;
};

function TaskFormModal({
  initialValues,
  editing,
  onClose,
  onSave,
}: TaskFormModalProps) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="task-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">{editing ? "MAKE AN UPDATE" : "ADD TO YOUR LIST"}</p>
            <h2 id="modal-title">{editing ? "Edit task" : "Create a task"}</h2>
          </div>
          <button
            className="icon-button modal-close"
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            ×
          </button>
        </div>
        <Formik<TodoDraft>
          enableReinitialize
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={async (values, helpers) => {
            helpers.setStatus(undefined);
            try {
              await onSave({
                title: values.title.trim(),
                givenName: values.givenName.trim(),
                surname: values.surname.trim(),
                description: values.description.trim(),
              });
            } catch (error) {
              helpers.setStatus(getErrorMessage(error));
            }
          }}
        >
          {({ isSubmitting, status }) => (
            <Form className="stack-form">
              <FormikField
                name="title"
                label="Task title"
                placeholder="What needs doing?"
              />
              <div className="field-pair">
                <FormikField
                  name="givenName"
                  label="First name"
                  placeholder="First name"
                />
                <FormikField
                  name="surname"
                  label="Last name"
                  placeholder="Last name"
                />
              </div>
              <FormikField
                name="description"
                label="Description"
                as="textarea"
                rows={4}
                placeholder="Add a few useful details…"
              />
              {status && <p className="form-message error" role="alert">{status}</p>}
              <div className="modal-actions">
                <button className="button button-secondary" type="button" onClick={onClose}>
                  Cancel
                </button>
                <button className="button button-primary" disabled={isSubmitting}>
                  {isSubmitting ? "Saving…" : editing ? "Save changes" : "Create task"}
                  <span aria-hidden="true">↗</span>
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </section>
    </div>
  );
}

export default TaskFormModal;
