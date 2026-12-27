import { html } from "../html.js";
import { Icons } from "../icons.js";

export function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return html`
    <div className="toast-stack" role="status" aria-live="polite">
      ${toasts.map(
        (toast) => html`
          <div key=${toast.id} className=${`toast toast-${toast.type || "info"}`}>
            ${toast.type === "error"
              ? html`<${Icons.AlertTriangle} size=${17} />`
              : toast.type === "success"
                ? html`<${Icons.CheckCircle} size=${17} />`
                : html`<${Icons.Info} size=${17} />`}
            <span>${toast.message}</span>
            <button
              type="button"
              onClick=${() => onDismiss(toast.id)}
              style=${{ background: "transparent", border: "none", color: "#fff", cursor: "pointer", padding: 0, marginLeft: "0.25rem" }}
              aria-label="Dismiss notification"
            >
              <${Icons.X} size=${15} />
            </button>
          </div>
        `
      )}
    </div>
  `;
}
