import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth, homeFor } from "../auth.jsx";
import { formData } from "../components/hooks.js";

export default function Login() {
  const { user, loading, login, setup } = useAuth();
  const navigate = useNavigate();
  const [needsSetup, setNeedsSetup] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    document.body.classList.add("auth-page");
    document.title = "Login · VBizStock";
    return () => document.body.classList.remove("auth-page");
  }, []);

  useEffect(() => {
    api("GET", "/api/auth/status")
      .then((s) => setNeedsSetup(s.needsSetup))
      .catch((e) => setError(e.message));
  }, []);

  if (!loading && user) return <Navigate to={homeFor(user)} replace />;

  const submit = (action) => async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = await action(e.currentTarget);
      navigate(homeFor(u), { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <main className="auth-card">
      <div className="brand auth-brand">
        <span className="brand-mark">VB</span>
        <div>
          <strong>VbizStock</strong>
          <small>Sales &amp; Inventory Management</small>
        </div>
      </div>
      {!needsSetup ? (
        <section>
          <h1>Login</h1>
          <form onSubmit={submit((f) => login(f.elements.username.value, f.elements.password.value))}>
            <label>
              Username
              <input name="username" type="text" autoComplete="username" required />
            </label>
            <label>
              Password
              <span className="password-input-wrap">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                />
                <button
                  className="password-toggle"
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-controls="login-password"
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {showPassword ? (
                      <>
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a14.5 14.5 0 0 1-3.1 3.8" />
                        <path d="M6.6 6.6C3.6 8.5 2 12 2 12s3.6 7 10 7c1 0 1.9-.2 2.8-.5" />
                      </>
                    ) : (
                      <>
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </>
                    )}
                  </svg>
                </button>
              </span>
            </label>
            <p className="form-error" role="alert">{error}</p>
            <button className="primary-btn full-btn" type="submit" disabled={busy}>
              Sign in
            </button>
          </form>
        </section>
      ) : (
        <section>
          <h1>Create admin account</h1>
          <p>Welcome! No users exist yet. Create the first Admin account to get started.</p>
          <form onSubmit={submit((f) => setup(formData(f)))}>
            <div className="form-row">
              <label>First name<input name="first_name" type="text" maxLength="50" required /></label>
              <label>Last name<input name="last_name" type="text" maxLength="50" required /></label>
            </div>
            <label>Username<input name="username" type="text" maxLength="50" autoComplete="username" required /></label>
            <label>Password (min. 8 characters)<input name="password" type="password" autoComplete="new-password" required /></label>
            <label>Confirm password<input name="confirm_password" type="password" autoComplete="new-password" required /></label>
            <p className="form-error" role="alert">{error}</p>
            <button className="primary-btn full-btn" type="submit" disabled={busy}>
              Create account
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
