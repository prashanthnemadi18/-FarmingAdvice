import { React, html } from "../html.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";
import { bannerFallbackDataUri } from "../cropImages.js";

function AuthLayout({ children, t }) {
  return html`
    <section className="auth-page fade-up">
      <div className="container container-narrow">
        <div className="auth-shell">
          <div className="auth-visual">
            <img
              src="/static/images/auth-field.jpg"
              alt="Coffee and green farm leaves with morning dew in Karnataka"
              onError=${(e) => { e.currentTarget.onerror = null; e.currentTarget.src = bannerFallbackDataUri(); }}
            />
            <div className="auth-visual-scrim"></div>
            <div className="auth-visual-copy">
              <span className="eyebrow eyebrow-light"><${Icons.ShieldCheck} size=${14} /> PRIVATE FARMER WORKSPACE</span>
              <h2>${t("brand")}</h2>
              <p>Save personalized crop recommendations, generate downloadable PDF reports, and keep your farm income and expenses private to your account.</p>
            </div>
          </div>
          <div className="auth-form-pane">${children}</div>
        </div>
      </div>
    </section>
  `;
}

export function LoginPage({ onAuthSuccess, navigate, notify, t }) {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api.login({ email, password });
      notify(`Welcome back, ${res.user.name}.`, "success");
      onAuthSuccess(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return html`
    <${AuthLayout} t=${t}>
      <div className="auth-icon-badge"><${Icons.User} size=${22} /></div>
      <h1 className="page-title" style=${{ fontSize: "1.65rem" }}>${t("login_title")}</h1>
      <p className="muted mb-2" style=${{ fontSize: "0.92rem" }}>${t("login_sub")}</p>
      ${error && html`<div className="alert alert-error mb-2"><${Icons.AlertTriangle} size=${17} /><span>${error}</span></div>`}
      <form className="form-grid" onSubmit=${handleSubmit}>
        <label className="field">
          <span className="field-label">${t("email")}</span>
          <div className="input-icon-wrap">
            <span className="input-icon"><${Icons.Mail} size=${17} /></span>
            <input type="email" className="input" required autoComplete="email" value=${email} onChange=${(e) => setEmail(e.target.value)} placeholder="farmer@example.com" />
          </div>
        </label>
        <label className="field">
          <span className="field-label">${t("password")}</span>
          <div className="input-icon-wrap">
            <span className="input-icon"><${Icons.Lock} size=${17} /></span>
            <input type="password" className="input" required autoComplete="current-password" value=${password} onChange=${(e) => setPassword(e.target.value)} placeholder="Enter your password" />
          </div>
        </label>
        <button type="submit" className="btn btn-primary btn-block mt-1" disabled=${busy}>
          <span>${busy ? "Signing in..." : t("login")}</span> <${Icons.ArrowRight} size=${16} />
        </button>
      </form>
      <p className="muted mt-3" style=${{ textAlign: "center", fontSize: "0.9rem" }}>
        ${t("no_account")}${" "}
        <button type="button" className="back-link" style=${{ display: "inline" }} onClick=${() => navigate("/register")}>${t("register")}</button>
      </p>
    <//>
  `;
}

export function RegisterPage({ onAuthSuccess, navigate, notify, t }) {
  const [step, setStep] = React.useState(1);
  const [email, setEmail] = React.useState("");
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const handleStep1 = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api.registerEmail(email);
      setEmail(res.email);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleStep2 = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api.registerComplete({ email, name, phone, password, confirm_password: confirm });
      notify("Your farmer account was created successfully.", "success");
      onAuthSuccess(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return html`
    <${AuthLayout} t=${t}>
      <div className="step-indicator" aria-label="Registration progress">
        <div className="step-dot active"></div>
        <div className=${`step-dot ${step === 2 ? "active" : ""}`}></div>
      </div>
      <div className="auth-icon-badge">${step === 1 ? html`<${Icons.Mail} size=${22} />` : html`<${Icons.Sprout} size=${22} />`}</div>
      <h1 className="page-title" style=${{ fontSize: "1.65rem" }}>${t("register_title")}</h1>
      <p className="muted mb-2" style=${{ fontSize: "0.92rem" }}>${step === 1 ? t("register_sub") : `${t("register_step2_sub")} (${email})`}</p>
      ${error && html`<div className="alert alert-error mb-2"><${Icons.AlertTriangle} size=${17} /><span>${error}</span></div>`}
      ${step === 1
        ? html`
            <form className="form-grid" onSubmit=${handleStep1}>
              <label className="field">
                <span className="field-label">${t("email")}</span>
                <div className="input-icon-wrap">
                  <span className="input-icon"><${Icons.Mail} size=${17} /></span>
                  <input type="email" className="input" required autoFocus autoComplete="email" value=${email} onChange=${(e) => setEmail(e.target.value)} placeholder="farmer@example.com" />
                </div>
              </label>
              <button type="submit" className="btn btn-primary btn-block mt-1" disabled=${busy}>
                <span>${busy ? "Checking..." : t("continue_btn")}</span> <${Icons.ArrowRight} size=${16} />
              </button>
            </form>
          `
        : html`
            <form className="form-grid" onSubmit=${handleStep2}>
              <label className="field">
                <span className="field-label">${t("name")}</span>
                <div className="input-icon-wrap">
                  <span className="input-icon"><${Icons.User} size=${17} /></span>
                  <input type="text" className="input" required minLength=${2} maxLength=${70} autoComplete="name" value=${name} onChange=${(e) => setName(e.target.value)} placeholder="Your full name" />
                </div>
              </label>
              <label className="field">
                <span className="field-label">${t("phone")}</span>
                <div className="input-icon-wrap">
                  <span className="input-icon"><${Icons.Phone} size=${17} /></span>
                  <input type="tel" className="input" required inputMode="numeric" pattern="[0-9]{10}" maxLength=${10} autoComplete="tel" value=${phone} onChange=${(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="9876543210" />
                </div>
              </label>
              <div className="form-grid form-grid-2">
                <label className="field">
                  <span className="field-label">${t("password")}</span>
                  <input type="password" className="input" required minLength=${8} autoComplete="new-password" value=${password} onChange=${(e) => setPassword(e.target.value)} placeholder="Min 8 chars" />
                </label>
                <label className="field">
                  <span className="field-label">${t("confirm_password")}</span>
                  <input type="password" className="input" required minLength=${8} autoComplete="new-password" value=${confirm} onChange=${(e) => setConfirm(e.target.value)} placeholder="Repeat password" />
                </label>
              </div>
              <div style=${{ display: "flex", gap: "0.75rem", marginTop: "0.35rem" }}>
                <button type="button" className="btn btn-outline" onClick=${() => setStep(1)} disabled=${busy}><${Icons.ArrowLeft} size=${16} /> Back</button>
                <button type="submit" className="btn btn-primary" style=${{ flex: 1 }} disabled=${busy}>${busy ? "Creating..." : t("create_account")}</button>
              </div>
            </form>
          `}
      <p className="muted mt-3" style=${{ textAlign: "center", fontSize: "0.9rem" }}>
        ${t("has_account")}${" "}
        <button type="button" className="back-link" style=${{ display: "inline" }} onClick=${() => navigate("/login")}>${t("login")}</button>
      </p>
    <//>
  `;
}
