import { Form, Formik } from "formik";
import * as yup from "yup";
import type { SignupInput } from "../api";
import { useSignup } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errorMessage";
import FormikField from "./FormikField";

const validationSchema = yup.object({
  username: yup
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .required("Name is required."),
  email: yup
    .string()
    .trim()
    .email("Enter a valid email address.")
    .required("Email is required."),
  password: yup
    .string()
    .min(6, "Password must be at least 6 characters.")
    .required("Password is required."),
});

type SignupFormProps = {
  onSuccess: (email: string) => void;
};

function SignupForm({ onSuccess }: SignupFormProps) {
  const signup = useSignup();

  return (
    <Formik<SignupInput>
      initialValues={{ username: "", email: "", password: "" }}
      validationSchema={validationSchema}
      onSubmit={async (values, helpers) => {
        helpers.setStatus(undefined);
        try {
          const input = {
            ...values,
            username: values.username.trim(),
            email: values.email.trim(),
          };
          await signup.mutateAsync(input);
          onSuccess(input.email);
        } catch (error) {
          helpers.setStatus(getErrorMessage(error));
        }
      }}
    >
      {({ isSubmitting, status }) => (
        <Form className="stack-form">
          <FormikField
            name="username"
            label="Your name"
            autoComplete="username"
            placeholder="e.g. Alex Morgan"
          />
          <FormikField
            name="email"
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
          />
          <FormikField
            name="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            minLength={6}
          />
          {status && <p className="form-message error" role="alert">{status}</p>}
          <button
            className="button button-primary auth-submit"
            disabled={isSubmitting || signup.isPending}
          >
            {isSubmitting || signup.isPending ? "Please wait…" : "Create account"}
            <span aria-hidden="true">↗</span>
          </button>
        </Form>
      )}
    </Formik>
  );
}

export default SignupForm;
