import { html } from "../html.js";
import { Icons } from "../icons.js";
import { CropCard } from "../components/CropCard.js";
import { bannerFallbackDataUri } from "../cropImages.js";

export function HomePage({ meta, navigate, t }) {
  const stats = (meta && meta.stats) || { districts: 31, crops: 40, languages: 2, categories: 9 };
  const featured = (meta && meta.featured_crops) || [];

  const features = [
    { icon: Icons.Sparkles, tone: "", title: t("feat_recommend_title"), desc: t("feat_recommend_desc"), path: "/recommendation" },
    { icon: Icons.Calendar, tone: "feature-icon-amber", title: t("feat_calendar_title"), desc: t("feat_calendar_desc"), path: "/calendar" },
    { icon: Icons.BookOpen, tone: "feature-icon-sage", title: t("feat_guidance_title"), desc: t("feat_guidance_desc"), path: "/guidance" },
    { icon: Icons.Wallet, tone: "feature-icon-terra", title: t("feat_expenses_title"), desc: t("feat_expenses_desc"), path: "/expenses" },
  ];

  return html`
    <div className="fade-up">
      <section className="hero-wrap">
        <div className="container">
          <div className="hero">
            <img
              className="hero-bg"
              src="/static/images/hero-farm.jpg"
              alt="Lush green agricultural fields in Karnataka"
              onError=${(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = bannerFallbackDataUri();
              }}
            />
            <div className="hero-scrim"></div>
            <div className="hero-content">
              <span className="eyebrow eyebrow-light">
                <${Icons.MapPin} size=${14} /> ${t("hero_eyebrow")}
              </span>
              <h1 className="hero-title">${t("hero_title")}</h1>
              <p className="hero-desc">${t("hero_desc")}</p>
              <div className="hero-actions">
                <button type="button" className="btn btn-gold btn-lg" onClick=${() => navigate("/register")}>
                  <span>${t("get_started")}</span>
                  <${Icons.ArrowRight} size=${18} />
                </button>
                <button type="button" className="btn btn-outline-light btn-lg" onClick=${() => navigate("/guidance")}>
                  <${Icons.BookOpen} size=${18} />
                  <span>${t("explore_crops")}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="hero-stats">
            <div className="stat-card">
              <div className="stat-icon"><${Icons.MapPin} size=${20} /></div>
              <div><div className="stat-value">${stats.districts}</div><div className="stat-label">${t("stat_districts")}</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon stat-icon-amber"><${Icons.Sprout} size=${20} /></div>
              <div><div className="stat-value">${stats.crops}</div><div className="stat-label">${t("stat_crops")}</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon stat-icon-terra"><${Icons.Layers} size=${20} /></div>
              <div><div className="stat-value">${stats.categories}</div><div className="stat-label">${t("stat_categories")}</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon"><${Icons.Globe} size=${20} /></div>
              <div><div className="stat-value">${stats.languages}</div><div className="stat-label">${t("stat_languages")}</div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="container">
          <div className="section-head">
            <div><span className="eyebrow">PLATFORM MODULES</span><h2>Everything a beginner farmer needs</h2></div>
          </div>
          <div className="feature-grid">
            ${features.map(
              (f) => html`
                <button key=${f.path} type="button" className="feature-card" onClick=${() => navigate(f.path)}>
                  <div className=${`feature-icon ${f.tone}`}><${f.icon} size=${24} /></div>
                  <h3>${f.title}</h3>
                  <p>${f.desc}</p>
                  <span className="feature-cta">${t("open_tool")} <${Icons.ArrowRight} size=${15} /></span>
                </button>
              `
            )}
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="container">
          <div className="section-head">
            <div><span className="eyebrow">SIMPLE WORKFLOW</span><h2>${t("how_title")}</h2></div>
          </div>
          <div className="steps-grid">
            <div className="step-card"><div className="step-num">1</div><h3>${t("step1_t")}</h3><p>${t("step1_d")}</p></div>
            <div className="step-card"><div className="step-num">2</div><h3>${t("step2_t")}</h3><p>${t("step2_d")}</p></div>
            <div className="step-card"><div className="step-num">3</div><h3>${t("step3_t")}</h3><p>${t("step3_d")}</p></div>
          </div>
        </div>
      </section>

      ${featured.length > 0 &&
      html`
        <section className="home-section">
          <div className="container">
            <div className="section-head">
              <div><span className="eyebrow">${t("featured_eyebrow")}</span><h2>${t("featured_title")}</h2></div>
              <button type="button" className="btn btn-outline btn-sm" onClick=${() => navigate("/guidance")}>
                <span>${t("view_all")}</span> <${Icons.ArrowRight} size=${15} />
              </button>
            </div>
            <div className="crop-grid">
              ${featured.map(
                (crop) => html`<${CropCard} key=${crop.name} crop=${crop} onClick=${() => navigate(`/guidance/${encodeURIComponent(crop.name)}`)} />`
              )}
            </div>
          </div>
        </section>
      `}
    </div>
  `;
}
