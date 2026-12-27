import { React, html } from "../html.js";
import { Icons } from "../icons.js";

export function Navbar({ user, lang, onLangChange, route, navigate, onLogout, t }) {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const navTo = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const links = user
    ? [
        { path: "/dashboard", label: t("dashboard"), icon: Icons.LayoutGrid },
        { path: "/recommendation", label: t("recommend"), icon: Icons.Sparkles },
        { path: "/guidance", label: t("guidance"), icon: Icons.BookOpen },
        { path: "/calendar", label: t("calendar"), icon: Icons.Calendar },
        { path: "/expenses", label: t("expenses"), icon: Icons.Wallet },
        { path: "/recommendation-history", label: t("history"), icon: Icons.History },
      ]
    : [
        { path: "/guidance", label: t("guidance"), icon: Icons.BookOpen },
        { path: "/calendar", label: t("calendar"), icon: Icons.Calendar },
      ];

  const isActive = (path) => route === path || (path !== "/" && route.startsWith(path + "/"));

  return html`
    <header className="navbar">
      <div className="container navbar-inner">
        <a
          className="brand"
          href="/"
          onClick=${(e) => {
            e.preventDefault();
            navTo(user ? "/dashboard" : "/");
          }}
        >
          <span className="brand-mark">
            <${Icons.Sprout} size=${22} strokeWidth=${2.2} />
          </span>
          <span>
            ${t("brand")}
            <span className="brand-sub">${t("brand_sub")}</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Main navigation">
          ${links.map(
            (l) => html`
              <button
                key=${l.path}
                type="button"
                className=${`nav-link ${isActive(l.path) ? "active" : ""}`}
                onClick=${() => navTo(l.path)}
              >
                <${l.icon} size=${16} />
                <span>${l.label}</span>
              </button>
            `
          )}
        </nav>

        <div className="nav-right">
          <div className="lang-switch" role="group" aria-label="Language switch">
            <button
              type="button"
              className=${`lang-btn ${lang === "en" ? "active" : ""}`}
              onClick=${() => onLangChange("en")}
            >
              EN
            </button>
            <button
              type="button"
              className=${`lang-btn ${lang === "kn" ? "active" : ""}`}
              onClick=${() => onLangChange("kn")}
            >
              ಕನ್ನಡ
            </button>
          </div>

          ${user
            ? html`
                <div className="user-pill">
                  <span className="user-avatar">
                    ${(user.name || "F").trim().charAt(0).toUpperCase()}
                  </span>
                  <span>${user.name.split(" ")[0]}</span>
                </div>
                <button
                  type="button"
                  className="nav-link desktop-auth"
                  onClick=${onLogout}
                  title=${t("logout")}
                >
                  <${Icons.LogOut} size=${16} />
                  <span>${t("logout")}</span>
                </button>
              `
            : html`
                <button type="button" className="nav-link desktop-auth" onClick=${() => navTo("/login")}>
                  ${t("login")}
                </button>
                <button type="button" className="btn btn-gold btn-sm desktop-auth" onClick=${() => navTo("/register")}>
                  ${t("register")}
                </button>
              `}

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle menu"
            onClick=${() => setMenuOpen((o) => !o)}
          >
            ${menuOpen ? html`<${Icons.X} size=${20} />` : html`<${Icons.Menu} size=${20} />`}
          </button>
        </div>
      </div>

      <div className=${`mobile-drawer ${menuOpen ? "open" : ""}`}>
        ${links.map(
          (l) => html`
            <button
              key=${l.path}
              type="button"
              className=${`nav-link ${isActive(l.path) ? "active" : ""}`}
              onClick=${() => navTo(l.path)}
            >
              <${l.icon} size=${17} />
              <span>${l.label}</span>
            </button>
          `
        )}
        ${user
          ? html`
              <button type="button" className="nav-link" onClick=${() => { setMenuOpen(false); onLogout(); }}>
                <${Icons.LogOut} size=${17} />
                <span>${t("logout")} (${user.name})</span>
              </button>
            `
          : html`
              <button type="button" className="nav-link" onClick=${() => navTo("/login")}>
                <${Icons.User} size=${17} />
                <span>${t("login")}</span>
              </button>
              <button type="button" className="btn btn-gold btn-sm" onClick=${() => navTo("/register")}>
                ${t("register")}
              </button>
            `}
      </div>
    </header>
  `;
}
