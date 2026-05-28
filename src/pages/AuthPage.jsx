function AuthPage({
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  error,
  health,
  onSubmit
}) {
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <h1>Diamond Inventory</h1>
        <p className="muted">{health}</p>
        {error && <p className="error">{error}</p>}

        <div className="auth-switch">
          <button
            className={authMode === "login" ? "active" : ""}
            onClick={() => setAuthMode("login")}
            type="button"
          >
            Login
          </button>
          <button
            className={authMode === "bootstrap-admin" ? "active" : ""}
            onClick={() => setAuthMode("bootstrap-admin")}
            type="button"
          >
            Create First Admin
          </button>
        </div>

        <form onSubmit={onSubmit} className="panel-form">
          {authMode === "bootstrap-admin" && (
            <label>
              Name
              <input
                required
                value={authForm.name}
                onChange={(e) => setAuthForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </label>
          )}
          <label>
            Email
            <input
              required
              type="email"
              value={authForm.email}
              onChange={(e) => setAuthForm((prev) => ({ ...prev, email: e.target.value }))}
            />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              value={authForm.password}
              onChange={(e) => setAuthForm((prev) => ({ ...prev, password: e.target.value }))}
            />
          </label>
          <button type="submit">{authMode === "login" ? "Login" : "Create Admin"}</button>
        </form>
      </section>
    </main>
  );
}

export default AuthPage;
