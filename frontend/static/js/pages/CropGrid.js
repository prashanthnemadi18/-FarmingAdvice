import { React, html } from "../html.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";
import { CropCard } from "../components/CropCard.js";

export function CropGridPage({ mode = "guidance", lang, navigate, t }) {
  const [items, setItems] = React.useState([]);
  const [types, setTypes] = React.useState([]);
  const [activeType, setActiveType] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    setLoading(true);
    api.listCrops(activeType, "").then((res) => { setItems(res.items || []); setTypes(res.types || []); }).finally(() => setLoading(false));
  }, [activeType, lang]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((c) => c.name.toLowerCase().includes(q) || c.kn.toLowerCase().includes(q));
  }, [items, query]);

  const isCalendar = mode === "calendar";
  const title = isCalendar ? t("feat_calendar_title") : t("feat_guidance_title");
  const subtitle = isCalendar
    ? "Pick any crop below to open its interactive stage-by-stage sowing and harvest calendar."
    : t("feat_guidance_desc");

  return html`
    <section className="page-section fade-up">
      <div className="container">
        <div className="page-topbar">
          <div>
            <button type="button" className="back-link" onClick=${() => navigate("/dashboard")}><${Icons.ArrowLeft} size=${16} /> ${t("back_dashboard")}</button>
            <h1 className="page-title">${title}</h1>
            <p className="page-subtitle">${subtitle}</p>
          </div>
          <span className="badge badge-green"><${Icons.Sprout} size=${13} /> ${filtered.length} crops</span>
        </div>

        <div className="filter-bar card">
          <div className="input-icon-wrap">
            <span className="input-icon"><${Icons.Search} size=${17} /></span>
            <input type="search" className="input" placeholder=${t("search_crops")} value=${query} onChange=${(e) => setQuery(e.target.value)} />
          </div>
          <div className="chip-row" role="tablist" aria-label="Crop categories">
            <button type="button" className=${`chip ${activeType === "" ? "active" : ""}`} onClick=${() => setActiveType("")}>${t("all_crops")}</button>
            ${types.map((ty) => html`<button key=${ty.value} type="button" className=${`chip ${activeType === ty.value ? "active" : ""}`} onClick=${() => setActiveType(ty.value)}>${ty.label}</button>`)}
          </div>
        </div>

        ${loading
          ? html`<p className="muted">Loading crops...</p>`
          : filtered.length === 0
            ? html`<div className="card empty-state"><div className="empty-icon"><${Icons.Search} size=${24} /></div><h3>No matching crops</h3><p>Try another keyword or clear the category filter.</p></div>`
            : html`<div className="crop-grid">${filtered.map((crop) => html`<${CropCard} key=${crop.name} crop=${crop} onClick=${() => navigate(`/${isCalendar ? "calendar" : "guidance"}/${encodeURIComponent(crop.name)}`)} />`)}</div>`}
      </div>
    </section>
  `;
}
