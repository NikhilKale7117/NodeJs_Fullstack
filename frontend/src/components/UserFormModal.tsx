import { ErrorMessage, Field, Form, Formik } from "formik";
import * as yup from "yup";
import type { UserDraft } from "../api";
import { getErrorMessage } from "../utils/errorMessage";
import FormikField from "./FormikField";

const validationSchema = yup.object({
  username: yup
    .string()
    .trim()
    .max(60, "Username must be 60 characters or fewer.")
    .required("Username is required."),
  email: yup
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(120, "Email must be 120 characters or fewer.")
    .required("Email is required."),
  role: yup
    .string()
    .oneOf(["admin", "user"], "Choose a valid role.")
    .required("Role is required."),
});

type UserFormModalProps = {
  initialValues: UserDraft;
  onClose: () => void;
  onSave: (values: UserDraft) => Promise<void>;
};

function UserFormModal({
  initialValues,
  onClose,
  onSave,
}: UserFormModalProps) {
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
        aria-labelledby="user-modal-title"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">USER DETAILS</p>
            <h2 id="user-modal-title">Edit user</h2>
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
        <Formik<UserDraft>
          enableReinitialize
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={async (values, helpers) => {
            helpers.setStatus(undefined);
            try {
              await onSave({
                username: values.username.trim(),
                email: values.email.trim(),
                role: values.role,
              });
            } catch (error) {
              helpers.setStatus(getErrorMessage(error));
            }
          }}
        >
          {({ isSubmitting, status }) => (
            <Form className="stack-form">
              <FormikField
                name="username"
                label="Username"
                placeholder="Username"
                autoComplete="username"
              />
              <FormikField
                name="email"
                label="Email"
                type="email"
                placeholder="name@example.com"
                autoComplete="email"
              />
              <label>
                <span>Role</span>
                <Field as="select" name="role" id="role">
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </Field>
                <ErrorMessage
                  component="small"
                  className="field-error"
                  name="role"
                />
              </label>
              {status && (
                <p className="form-message error" role="alert">
                  {status}
                </p>
              )}
              <div className="modal-actions">
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button
                  className="button button-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Saving…" : "Save changes"}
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

export default UserFormModal;
