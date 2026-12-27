import { React, html } from "../html.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";
import { handleCropImgError } from "../cropImages.js";

const SECTION_ICONS = {
  sec_overview: Icons.Info, sec_soil: Icons.Layers, sec_sow: Icons.Sprout, sec_water: Icons.Droplets,
  sec_fert: Icons.Leaf, sec_pest: Icons.Bug, sec_harvest: Icons.Award, sec_tip: Icons.Sparkles,
};

export function CropDetailPage({ cropName, lang, navigate, notify, t }) {
  const [crop, setCrop] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    setLoading(true);
    api.cropDetail(cropName).then((res) => setCrop(res)).catch((err) => { notify(err.message, "error"); navigate("/guidance"); }).finally(() => setLoading(false));
  }, [cropName, lang]);

  if (loading || !crop) {
    return html`<section className="page-section"><div className="container"><p className="muted">Loading crop guide...</p></div></section>`;
  }

  return html`
    <section className="page-section fade-up">
      <div className="container">
        <div className="page-topbar">
          <button type="button" className="back-link" onClick=${() => navigate("/guidance")}><${Icons.ArrowLeft} size=${16} /> ${t("view_all")}</button>
          <button type="button" className="btn btn-primary btn-sm" onClick=${() => navigate(`/calendar/${encodeURIComponent(crop.name)}`)}><${Icons.Calendar} size=${15} /> ${t("open_calendar")}</button>
        </div>

        <article className="detail-hero">
          <div className="detail-hero-media">
            <img src=${crop.image_photo} alt=${crop.name} onError=${(e) => handleCropImgError(e, { name: crop.display_name, type: crop.type, categoryUrl: crop.image_category })} />
          </div>
          <div className="detail-hero-body">
            <span className="badge badge-green mb-1">${crop.type_label}</span>
            <h1 className="page-title" style=${{ marginTop: "0.25rem" }}>${crop.display_name}</h1>
            <div className="muted mb-2" style=${{ fontWeight: 600 }}>${crop.secondary_name}</div>
            <p style=${{ margin: 0, color: "var(--ink-700)", fontSize: "0.97rem" }}>${crop.why}</p>
            <div className="mt-2" style=${{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              ${(crop.soil_main || []).map((soil) => html`<span key=${soil} className="badge badge-muted">${soil} soil</span>`)}
              <span className="badge badge-amber"><${Icons.Droplets} size=${12} /> Water level ${crop.water_min}/3</span>
            </div>
          </div>
        </article>

        <div className="facts-grid">
          <div className="fact-box"><div className="fact-label">${t("days_label")}</div><div className="fact-value">${crop.duration_text}</div></div>
          <div className="fact-box"><div className="fact-label">${t("spacing_label")}</div><div className="fact-value">${crop.spacing}</div></div>
          <div className="fact-box"><div className="fact-label">${t("seed_label")}</div><div className="fact-value">${crop.seed_rate}</div></div>
          <div className="fact-box"><div className="fact-label">${t("sow_label")}</div><div className="fact-value" style=${{ fontSize: "0.86rem" }}>${crop.sow_text}</div></div>
        </div>

        <div className="guide-grid">
          ${(crop.sections || []).map((sec) => {
            const Icon = SECTION_ICONS[sec.key] || Icons.Info;
            return html`<section key=${sec.key} className="guide-section"><h3><${Icon} size=${18} /> <span>${sec.title}</span></h3>${sec.paragraphs.map((p, idx) => html`<p key=${idx}>${p}</p>`)}</section>`;
          })}
        </div>

        <div className="alert alert-info mt-3"><${Icons.Info} size=${17} /><span>${crop.disclaimer || t("footer_note")}</span></div>
      </div>
    </section>
  `;
}
