import { React, html } from "../html.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";
import { bannerFallbackDataUri } from "../cropImages.js";

function formatINR(value = 0) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export function DashboardPage({ user, navigate, t }) {
  const [summary, setSummary] = React.useState(null);

  React.useEffect(() => {
    let active = true;
    api.dashboard().then((data) => { if (active) setSummary(data); }).catch(() => {});
    return () => { active = false; };
  }, []);

  const cards = [
    { path: "/recommendation", title: t("feat_recommend_title"), desc: t("feat_recommend_desc"), icon: Icons.Sparkles, tone: "" },
    { path: "/calendar", title: t("feat_calendar_title"), desc: t("feat_calendar_desc"), icon: Icons.Calendar, tone: "feature-icon-amber" },
    { path: "/guidance", title: t("feat_guidance_title"), desc: t("feat_guidance_desc"), icon: Icons.BookOpen, tone: "feature-icon-sage" },
    { path: "/expenses", title: t("feat_expenses_title"), desc: t("feat_expenses_desc"), icon: Icons.Wallet, tone: "feature-icon-terra" },
  ];

  const net = summary ? summary.net : 0;

  return html`
    <section className="page-section fade-up">
      <div className="container">
        <div className="dash-banner">
          <img
            src="/static/images/dashboard-banner.jpg"
            alt="Karnataka farmland rows"
            onError=${(e) => { e.currentTarget.onerror = null; e.currentTarget.src = bannerFallbackDataUri(); }}
          />
          <div className="dash-banner-scrim"></div>
          <div className="dash-banner-content">
            <div>
              <span className="eyebrow eyebrow-light">${t("workspace")}</span>
              <h1>${t("welcome")}, ${user ? user.name : ""}</h1>
              <p>${t("choose_service")}</p>
            </div>
            <button type="button" className="btn btn-gold" onClick=${() => navigate("/recommendation")}>
              <${Icons.Sparkles} size=${17} /> <span>${t("new_rec")}</span>
            </button>
          </div>
        </div>

        <div className="kpi-grid">
          <div className="stat-card"><div className="stat-icon"><${Icons.Award} size=${20} /></div><div><div className="stat-value">${summary ? summary.recommendations_count : "—"}</div><div className="stat-label">${t("rec_history")}</div></div></div>
          <div className="stat-card"><div className="stat-icon stat-icon-amber"><${Icons.Sprout} size=${20} /></div><div><div className="stat-value">${summary ? summary.crops_count : 40}</div><div className="stat-label">${t("stat_crops")}</div></div></div>
          <div className="stat-card"><div className="stat-icon stat-icon-terra"><${Icons.TrendingDown} size=${20} /></div><div><div className="stat-value">${summary ? formatINR(summary.spent) : "—"}</div><div className="stat-label">${t("total_spent")}</div></div></div>
          <div className="stat-card"><div className="stat-icon">${net >= 0 ? html`<${Icons.TrendingUp} size=${20} />` : html`<${Icons.TrendingDown} size=${20} />`}</div><div><div className="stat-value">${summary ? formatINR(Math.abs(net)) : "—"}</div><div className="stat-label">${net >= 0 ? t("profit") : t("loss")}</div></div></div>
        </div>

        <div className="feature-grid feature-grid-2">
          ${cards.map(
            (c) => html`
              <button key=${c.path} type="button" className="feature-card" onClick=${() => navigate(c.path)}>
                <div className=${`feature-icon ${c.tone}`}><${c.icon} size=${24} /></div>
                <h3>${c.title}</h3>
                <p>${c.desc}</p>
                <span className="feature-cta">${t("open_tool")} <${Icons.ArrowRight} size=${15} /></span>
              </button>
            `
          )}
        </div>
      </div>
    </section>
  `;
}
