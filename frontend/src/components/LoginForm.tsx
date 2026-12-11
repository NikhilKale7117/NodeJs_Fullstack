import { Form, Formik } from "formik";
import * as yup from "yup";
import { useLogin } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errorMessage";
import FormikField from "./FormikField";

type LoginValues = {
  email: string;
  password: string;
};

const validationSchema = yup.object({
  email: yup
    .string()
    .trim()
    .email("Enter a valid email address.")
    .required("Email is required."),
  password: yup.string().required("Password is required."),
});

type LoginFormProps = {
  initialEmail: string;
  notice?: string;
  onLogin: (token: string) => void;
};

function LoginForm({ initialEmail, notice, onLogin }: LoginFormProps) {
  const login = useLogin();

  return (
    <Formik<LoginValues>
      enableReinitialize
      initialValues={{ email: initialEmail, password: "" }}
      validationSchema={validationSchema}
      onSubmit={async (values, helpers) => {
        helpers.setStatus(undefined);
        try {
          const result = await login.mutateAsync({
            ...values,
            email: values.email.trim(),
          });
          if (!result.token) {
            throw new Error("The login response did not include a token.");
          }
          onLogin(result.token);
        } catch (error) {
          helpers.setStatus(getErrorMessage(error));
        }
      }}
    >
      {({ isSubmitting, status }) => (
        <Form className="stack-form">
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
            autoComplete="current-password"
            placeholder="Your password"
          />
          {notice && <p className="form-message success" role="status">{notice}</p>}
          {status && <p className="form-message error" role="alert">{status}</p>}
          <button
            className="button button-primary auth-submit"
            disabled={isSubmitting || login.isPending}
          >
            {isSubmitting || login.isPending ? "Please wait…" : "Sign in"}
            <span aria-hidden="true">↗</span>
          </button>
        </Form>
      )}
    </Formik>
  );
}

export default LoginForm;
