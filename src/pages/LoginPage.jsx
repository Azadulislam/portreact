/**
 * LoginPage — the owner's sign-in screen.
 *
 * This route is deliberately absent from the public navigation, and there is no
 * signup or registration screen: the backend has exactly one account, and
 * `/api/auth/register/` answers 404 by design.
 *
 * When `ProtectedRoute` turns a visitor away it hands over `state.from`, so a
 * successful login returns them to the page they were trying to reach instead
 * of dumping them on the dashboard root.
 */

import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import { Button } from "../components/ui/Button";
import { Icon } from "../components/ui/Icon";
import { Input } from "../components/ui/Input";
import { useAuth } from "../context/AuthContext";
import { useDocumentTitle } from "../hooks";
import { parseApiError } from "../utils/errors";

export function LoginPage() {
  useDocumentTitle("Log in");

  const { isOwner, loading, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [values, setValues] = useState({ username: "", password: "" });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from;
  const destination = from ? `${from.pathname}${from.search ?? ""}` : "/dashboard";

  // A restoring session must not be redirected while `loading` is still true.
  if (!loading && isOwner) {
    return <Navigate to={destination} replace />;
  }

  function update(key) {
    return (event) => setValues((current) => ({ ...current, [key]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login({ username: values.username.trim(), password: values.password });
      navigate(destination, { replace: true });
    } catch (failure) {
      // 401 from this endpoint means "wrong credentials" and nothing more —
      // the API never reveals whether the account exists.
      setError(parseApiError(failure));
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100dvh-72px-64px)] place-items-center px-3 py-4">
      <div className="w-full max-w-[400px] rounded-sm border border-line bg-surface p-4 shadow-md">
        <span className="mb-2 grid size-5 place-items-center rounded-sm bg-accent-soft text-accent" aria-hidden="true">
          <Icon name="lock" size={22} />
        </span>

        <h1 className="mt-1">Owner sign in</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          This portfolio has a single account. Enter your credentials to manage its content.
        </p>

        <form className="grid gap-2" onSubmit={handleSubmit} noValidate>
          {error && (
            <p className="flex items-start gap-1 rounded-sm border border-transparent bg-danger-soft p-2 text-sm text-danger" role="alert">
              {error.isAuthError
                ? "Those credentials were not accepted."
                : error.message}
            </p>
          )}

          <Input
            label="Username"
            name="username"
            autoComplete="username"
            required
            autoFocus
            value={values.username}
            onChange={update("username")}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={values.password}
            onChange={update("password")}
          />

          <div className="flex flex-wrap justify-end gap-1 pt-1">
            <Button to="/" variant="ghost">
              Back to site
            </Button>
            <Button type="submit" icon="log-out" loading={submitting} disabled={loading}>
              Sign in
            </Button>
          </div>
        </form>

        <p className="mt-3 border-t border-line pt-2 text-xs text-ink-muted">
          There is no registration form — accounts are created on the server.
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
