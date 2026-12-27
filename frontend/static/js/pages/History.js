import { React, html } from "../html.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";
import { handleCropImgError } from "../cropImages.js";

export function HistoryPage({ lang, navigate, notify, t }) {
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api.listRecommendations().then((res) => setItems(res.items || [])).catch((err) => notify(err.message, "error")).finally(() => setLoading(false));
  }, []);

  return html`
    <section className="page-section fade-up">
      <div className="container">
        <div className="page-topbar">
          <div>
            <button type="button" className="back-link" onClick=${() => navigate("/dashboard")}><${Icons.ArrowLeft} size=${16} /> ${t("back_dashboard")}</button>
            <h1 className="page-title">${t("rec_history")}</h1>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick=${() => navigate("/recommendation")}><${Icons.Plus} size=${15} /> ${t("new_rec")}</button>
        </div>

        <div className="card">
          ${loading
            ? html`<p className="muted">Loading history...</p>`
            : items.length === 0
              ? html`<div className="empty-state"><div className="empty-icon"><${Icons.History} size=${26} /></div><h3>${t("no_history")}</h3><button type="button" className="btn btn-primary btn-sm mt-2" onClick=${() => navigate("/recommendation")}>${t("new_rec")}</button></div>`
              : html`
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>${t("date")}</th><th>${t("district")}</th><th>${t("soil")}</th><th>${t("season")}</th><th>Recommended Crop</th><th>${t("match_score")}</th><th>Report</th></tr></thead>
                      <tbody>
                        ${items.map(
                          (r) => html`
                            <tr key=${r.id}>
                              <td style=${{ whiteSpace: "nowrap", fontSize: "0.83rem" }}>${r.created_at.replace("T", " ")}</td>
                              <td>${r.district_label}</td>
                              <td>${r.soil}</td>
                              <td>${r.season_label}</td>
                              <td><div className="table-crop-cell"><img className="table-thumb" src=${r.image_photo} alt=${r.crop} onError=${(e) => handleCropImgError(e, { name: r.crop, type: r.crop_type, categoryUrl: r.image_category })} /><strong>${lang === "kn" ? r.crop_kn : r.crop}</strong></div></td>
                              <td><span className="badge badge-green">${Number(r.score).toFixed(1)}%</span></td>
                              <td><a className="btn btn-outline btn-sm" href=${`/api/recommendations/${r.id}/pdf`}><${Icons.Download} size=${14} /> PDF</a></td>
                            </tr>
                          `
                        )}
                      </tbody>
                    </table>
                  </div>
                `}
        </div>
      </div>
    </section>
  `;
}
