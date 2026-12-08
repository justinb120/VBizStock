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
              <input name="password" type="password" autoComplete="current-password" required />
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
