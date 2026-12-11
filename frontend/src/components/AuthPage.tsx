import { Link, useLocation, useNavigate } from "react-router-dom";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";

type AuthMode = "login" | "signup";

type AuthPageProps = {
  mode: AuthMode;
  onLogin: (token: string) => void;
};

type SignupNotice = {
  email?: string;
  notice?: string;
};

function AuthPage({ mode, onLogin }: AuthPageProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const signupNotice = location.state as SignupNotice | null;

  return (
    <main className="auth-shell">
      <div className="auth-aside">
        <Link className="brand brand-light" to="/" aria-label="Fieldnotes home">
          <span className="brand-mark">f.</span>
          <span>fieldnotes</span>
        </Link>
        <div className="aside-copy">
          <p className="eyebrow">YOUR WORK, IN FOCUS</p>
          <h1>Make room for the work that matters.</h1>
          <p>
            A quieter place to organize tasks, keep momentum, and see what
            needs your attention.
          </p>
        </div>
        <div className="aside-foot">
          <span className="status-dot" />
          Your workspace, ready when you are
        </div>
        <span className="aside-decoration" aria-hidden="true">01</span>
      </div>

      <section className="auth-panel">
        <div className="auth-panel-top">
          <span className="auth-mobile-brand"><span className="brand-mark">f.</span> fieldnotes</span>
          <span className="quiet-label">TASK WORKSPACE</span>
        </div>
        <div className="auth-card">
          <p className="eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</p>
          <h2>{mode === "login" ? "Sign in to your space" : "Create your account"}</h2>
          <p className="auth-subtitle">
            {mode === "login"
              ? "Pick up right where you left off."
              : "A few details and you’re ready to go."}
          </p>

          <div className="auth-switch" role="tablist" aria-label="Account action">
            <Link
              to="/login"
              className={mode === "login" ? "active" : ""}
              role="tab"
              aria-selected={mode === "login"}
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className={mode === "signup" ? "active" : ""}
              role="tab"
              aria-selected={mode === "signup"}
            >
              Create account
            </Link>
          </div>

          {mode === "login" ? (
            <LoginForm
              initialEmail={signupNotice?.email ?? ""}
              notice={signupNotice?.notice}
              onLogin={onLogin}
            />
          ) : (
            <SignupForm
              onSuccess={(email) =>
                navigate("/login", {
                  replace: true,
                  state: {
                    email,
                    notice: "Account created. Sign in with your new credentials.",
                  } satisfies SignupNotice,
                })
              }
            />
          )}

          <p className="auth-footnote">
            {mode === "login" ? "New here? " : "Already have an account? "}
            <Link
              className="text-button"
              to={mode === "login" ? "/signup" : "/login"}
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </Link>
          </p>
        </div>
        <p className="copyright">© 2026 FIELDNOTES · MADE FOR CLEARER DAYS</p>
      </section>
    </main>
  );
}

export default AuthPage;
