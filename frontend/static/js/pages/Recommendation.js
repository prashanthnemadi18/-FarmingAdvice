import { React, html } from "../html.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";
import { handleCropImgError } from "../cropImages.js";

export function RecommendationPage({ meta, lang, navigate, notify, t }) {
  const districts = (meta && meta.districts) || [];
  const seasons = (meta && meta.seasons) || [];
  const soils = (meta && meta.soils) || [];
  const waters = (meta && meta.waters) || [];

  const [form, setForm] = React.useState({
    district: districts[0] ? districts[0].value : "",
    season: seasons[0] ? seasons[0].value : "Kharif",
    soil: soils[0] ? soils[0].value : "Red",
    water: waters[0] ? waters[0].value : "Medium (some irrigation)",
  });
  const [results, setResults] = React.useState(null);
  const [savedId, setSavedId] = React.useState(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!form.district && districts.length) {
      setForm((f) => ({
        ...f,
        district: districts[0].value,
        season: seasons[0] ? seasons[0].value : f.season,
        soil: soils[0] ? soils[0].value : f.soil,
        water: waters[0] ? waters[0].value : f.water,
      }));
    }
  }, [districts.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.createRecommendation(form);
      setResults(res.results || []);
      setSavedId(res.saved_id);
      if (res.results && res.results.length) notify("Crop recommendations saved to your history.", "success");
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const top = results && results.length > 0 ? results[0] : null;
  const others = results && results.length > 1 ? results.slice(1) : [];

  return html`
    <section className="page-section fade-up">
      <div className="container">
        <div className="page-topbar">
          <div>
            <button type="button" className="back-link" onClick=${() => navigate("/dashboard")}><${Icons.ArrowLeft} size=${16} /> ${t("back_dashboard")}</button>
            <h1 className="page-title">${t("feat_recommend_title")}</h1>
            <p className="page-subtitle">${t("feat_recommend_desc")}</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick=${() => navigate("/recommendation-history")}><${Icons.History} size=${16} /> ${t("rec_history")}</button>
        </div>

        <form className="card mb-3" onSubmit=${handleSubmit}>
          <div className="form-grid form-grid-4">
            <label className="field">
              <span className="field-label"><${Icons.MapPin} size=${14} /> ${t("district")}</span>
              <select className="select" value=${form.district} onChange=${(e) => setForm({ ...form, district: e.target.value })} required>
                ${districts.map((d) => html`<option key=${d.value} value=${d.value}>${lang === "kn" ? d.label_kn : d.label}</option>`)}
              </select>
            </label>
            <label className="field">
              <span className="field-label"><${Icons.Sun} size=${14} /> ${t("season")}</span>
              <select className="select" value=${form.season} onChange=${(e) => setForm({ ...form, season: e.target.value })} required>
                ${seasons.map((s) => html`<option key=${s.value} value=${s.value}>${s.label}</option>`)}
              </select>
            </label>
            <label className="field">
              <span className="field-label"><${Icons.Layers} size=${14} /> ${t("soil")}</span>
              <select className="select" value=${form.soil} onChange=${(e) => setForm({ ...form, soil: e.target.value })} required>
                ${soils.map((s) => html`<option key=${s.value} value=${s.value}>${s.label}</option>`)}
              </select>
            </label>
            <label className="field">
              <span className="field-label"><${Icons.Droplets} size=${14} /> ${t("water")}</span>
              <select className="select" value=${form.water} onChange=${(e) => setForm({ ...form, water: e.target.value })} required>
                ${waters.map((w) => html`<option key=${w.value} value=${w.value}>${w.label}</option>`)}
              </select>
            </label>
          </div>
          <div className="mt-2" style=${{ display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="btn btn-primary" disabled=${busy}>
              <${Icons.Sparkles} size=${17} /> <span>${busy ? "Analyzing..." : t("get_rec")}</span>
            </button>
          </div>
        </form>

        ${results !== null &&
        (top
          ? html`
              <div className="fade-up">
                <article className="rec-top-card">
                  <div className="rec-top-media">
                    <img src=${top.image_photo} alt=${top.crop} onError=${(e) => handleCropImgError(e, { name: top.crop, type: top.crop_type, categoryUrl: top.image_category })} />
                  </div>
                  <div className="rec-top-body">
                    <div style=${{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                      <span className="badge badge-green"><${Icons.Award} size=${13} /> ${t("top_match")}</span>
                      <span className="badge badge-muted">${t("match_score")}: ${top.score}%</span>
                    </div>
                    <h2 style=${{ margin: 0, fontSize: "1.9rem", fontWeight: 800, color: "var(--forest-950)" }}>${lang === "kn" ? top.crop_kn : top.crop}</h2>
                    ${lang !== "kn" && top.crop_kn !== top.crop && html`<div className="muted" style=${{ marginTop: "-0.4rem" }}>${top.crop_kn}</div>`}
                    <div className="score-bar-track"><div className="score-bar-fill" style=${{ width: `${Math.max(4, top.score)}%` }}></div></div>
                    <div style=${{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                      ${top.notes.map((note, idx) => html`<span key=${idx} className=${`badge ${(idx === 0 ? top.soil_ok : top.water_ok) ? "badge-green" : "badge-amber"}`}>${(idx === 0 ? top.soil_ok : top.water_ok) ? html`<${Icons.CheckCircle} size=${12} />` : html`<${Icons.AlertTriangle} size=${12} />`} ${note}</span>`)}
                    </div>
                    <div style=${{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.35rem" }}>
                      ${savedId && html`<a className="btn btn-accent btn-sm" href=${`/api/recommendations/${savedId}/pdf`}><${Icons.Download} size=${15} /> ${t("download_pdf")}</a>`}
                      ${top.guidance_name && html`<button type="button" className="btn btn-outline btn-sm" onClick=${() => navigate(`/guidance/${encodeURIComponent(top.guidance_name)}`)}><${Icons.BookOpen} size=${15} /> ${t("open_guidance")}</button>`}
                      ${top.guidance_name && html`<button type="button" className="btn btn-outline btn-sm" onClick=${() => navigate(`/calendar/${encodeURIComponent(top.guidance_name)}?season=${form.season}`)}><${Icons.Calendar} size=${15} /> ${t("open_calendar")}</button>`}
                    </div>
                  </div>
                </article>
                ${others.length > 0 &&
                html`
                  <div className="mt-3">
                    <h3 style=${{ margin: "0 0 0.75rem", fontSize: "1.1rem", fontWeight: 800 }}>${t("other_options")}</h3>
                    <div className="rec-alt-list">
                      ${others.map(
                        (item) => html`
                          <div key=${item.crop} className="rec-alt-card">
                            <img className="rec-alt-thumb" src=${item.image_photo} alt=${item.crop} onError=${(e) => handleCropImgError(e, { name: item.crop, type: item.crop_type, categoryUrl: item.image_category })} />
                            <div>
                              <div style=${{ fontWeight: 800, color: "var(--forest-950)" }}>${lang === "kn" ? item.crop_kn : item.crop}</div>
                              <div className="muted" style=${{ fontSize: "0.82rem" }}>${item.notes.join(" · ")}</div>
                              <div className="score-bar-track mt-1" style=${{ height: "6px" }}><div className="score-bar-fill" style=${{ width: `${Math.max(4, item.score)}%` }}></div></div>
                            </div>
                            <div style=${{ textAlign: "right" }}>
                              <div style=${{ fontWeight: 800, color: "var(--forest-800)", fontSize: "1.05rem" }}>${item.score}%</div>
                              ${item.guidance_name && html`<button type="button" className="back-link" style=${{ fontSize: "0.78rem", marginTop: "0.2rem" }} onClick=${() => navigate(`/guidance/${encodeURIComponent(item.guidance_name)}`)}>Guide <${Icons.ArrowRight} size=${12} /></button>`}
                            </div>
                          </div>
                        `
                      )}
                    </div>
                  </div>
                `}
                <div className="alert alert-info mt-3"><${Icons.Info} size=${17} /><span>${t("rec_disclaimer")}</span></div>
              </div>
            `
          : html`<div className="card empty-state"><div className="empty-icon"><${Icons.Sprout} size=${26} /></div><h3>No crop records found</h3><p>No crop records matched this district and season. Try selecting another season.</p></div>`)}
      </div>
    </section>
  `;
}
