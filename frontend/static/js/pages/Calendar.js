import { React, html } from "../html.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";
import { handleCropImgError } from "../cropImages.js";

export function CalendarPage({ cropName, meta, lang, navigate, notify, t }) {
  const initialSeason = new URLSearchParams(window.location.search).get("season") || "Kharif";
  const [season, setSeason] = React.useState(initialSeason);
  const [start, setStart] = React.useState("");
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  const load = (nextSeason, nextStart) => {
    setLoading(true);
    api.cropCalendar(cropName, nextSeason, nextStart).then((res) => { setData(res); setStart(res.start); }).catch((err) => { notify(err.message, "error"); navigate("/calendar"); }).finally(() => setLoading(false));
  };

  React.useEffect(() => { load(season, ""); }, [cropName, lang]);

  const seasons = (meta && meta.seasons) || [
    { value: "Kharif", label: "Rainy Season (Kharif)" },
    { value: "Rabi", label: "Winter Season (Rabi)" },
    { value: "Summer", label: "Summer Season" },
    { value: "Whole Year", label: "Whole Year" },
  ];

  const handleSubmit = (e) => { e.preventDefault(); load(season, start); };

  if (loading && !data) {
    return html`<section className="page-section"><div className="container"><p className="muted">Loading crop calendar...</p></div></section>`;
  }
  if (!data) return null;

  return html`
    <section className="page-section fade-up">
      <div className="container container-narrow">
        <div className="page-topbar">
          <button type="button" className="back-link" onClick=${() => navigate("/calendar")}><${Icons.ArrowLeft} size=${16} /> Choose another crop</button>
          <button type="button" className="btn btn-outline btn-sm" onClick=${() => navigate(`/guidance/${encodeURIComponent(data.name)}`)}><${Icons.BookOpen} size=${15} /> ${t("open_guidance")}</button>
        </div>

        <article className="detail-hero">
          <div className="detail-hero-media">
            <img src=${data.image_photo} alt=${data.name} onError=${(e) => handleCropImgError(e, { name: data.display_name, type: data.type, categoryUrl: data.image_category })} />
          </div>
          <div className="detail-hero-body">
            <span className="badge badge-amber mb-1">${data.type_label}</span>
            <h1 className="page-title" style=${{ marginTop: "0.2rem" }}>${data.display_name} — ${t("calendar")}</h1>
            <p className="muted" style=${{ margin: 0 }}>${data.sow_text} · ${data.duration_text}</p>
          </div>
        </article>

        ${!data.season_ok && html`<div className="alert alert-warning mb-2"><${Icons.AlertTriangle} size=${17} /><span>${data.warning}</span></div>`}

        <form className="card mb-3" onSubmit=${handleSubmit}>
          <div className="form-grid calendar-form-grid">
            <label className="field">
              <span className="field-label"><${Icons.Calendar} size=${14} /> ${t("sowing_date")}</span>
              <input type="date" className="input" value=${start} onChange=${(e) => setStart(e.target.value)} required />
            </label>
            <label className="field">
              <span className="field-label"><${Icons.Sun} size=${14} /> ${t("season")}</span>
              <select className="select" value=${season} onChange=${(e) => setSeason(e.target.value)}>
                ${seasons.map((s) => html`<option key=${s.value} value=${s.value}>${s.label}</option>`)}
              </select>
            </label>
            <button type="submit" className="btn btn-primary" disabled=${loading}>${loading ? "Updating..." : t("update_calendar")}</button>
          </div>
        </form>

        <div className="timeline">
          ${data.stages.map(
            (st, idx) => html`
              <div key=${idx} className=${`timeline-item status-${st.status}`}>
                <span className="timeline-dot"></span>
                <div className="timeline-head">
                  <h3>${st.stage}</h3>
                  <span className=${`badge ${st.status === "current" ? "badge-amber" : st.status === "completed" ? "badge-green" : "badge-blue"}`}>
                    ${st.status === "current" ? t("current_stage") : st.status === "completed" ? t("completed_stage") : t("upcoming_stage")}
                  </span>
                </div>
                <div className="muted mb-1" style=${{ fontSize: "0.84rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <${Icons.Clock} size=${13} /> <span>${st.from_text} — ${st.to_text}</span>
                </div>
                <p style=${{ margin: 0, fontSize: "0.92rem", color: "var(--ink-700)" }}>${st.task}</p>
              </div>
            `
          )}
        </div>

        <div className="alert alert-info mt-3"><${Icons.Info} size=${17} /><span>${data.note}</span></div>
      </div>
    </section>
  `;
}
