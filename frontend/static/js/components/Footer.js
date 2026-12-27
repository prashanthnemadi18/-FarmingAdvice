import { html } from "../html.js";
import { Icons } from "../icons.js";

export function Footer({ navigate, t }) {
  return html`
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <div className="footer-title" style=${{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <${Icons.Sprout} size=${18} />
            <span>${t("brand")} — ${t("brand_sub")}</span>
          </div>
          <p className="footer-note">${t("footer_note")}</p>
        </div>
        <div className="footer-links">
          <button type="button" onClick=${() => navigate("/")}>Home</button>
          <button type="button" onClick=${() => navigate("/guidance")}>${t("guidance")}</button>
          <button type="button" onClick=${() => navigate("/calendar")}>${t("calendar")}</button>
          <button type="button" onClick=${() => navigate("/recommendation")}>${t("recommend")}</button>
        </div>
      </div>
    </footer>
  `;
}
