import { React, html } from "../html.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";

function formatINR(value = 0) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

export function ExpensesPage({ meta, lang, navigate, notify, t }) {
  const categories = (meta && meta.expense_categories) || [
    { value: "Seeds", en: "Seeds", kn: "ಬೀಜ" },
    { value: "Fertiliser", en: "Fertiliser", kn: "ಗೊಬ್ಬರ" },
    { value: "Labour", en: "Labour", kn: "ಕಾರ್ಮಿಕರು" },
    { value: "Crop sale", en: "Crop sale", kn: "ಬೆಳೆ ಮಾರಾಟ" },
    { value: "Other", en: "Other", kn: "ಇತರೆ" },
  ];

  const [ledger, setLedger] = React.useState({ entries: [], months: [], spent: 0, earned: 0, net: 0, today: "" });
  const [form, setForm] = React.useState({ day: new Date().toISOString().slice(0, 10), kind: "Expense", category: "Seeds", amount: "", note: "" });
  const [busy, setBusy] = React.useState(false);

  const load = () => {
    api.listExpenses().then((res) => { setLedger(res); setForm((f) => ({ ...f, day: f.day || res.today })); }).catch((err) => notify(err.message, "error"));
  };

  React.useEffect(load, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.addExpense({ ...form, amount: Number(form.amount) });
      setForm((f) => ({ ...f, amount: "", note: "" }));
      notify("Entry saved successfully.", "success");
      load();
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteExpense(id);
      notify("Entry deleted.", "info");
      load();
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const maxBar = Math.max(1, ...ledger.months.map((m) => Math.max(m.expense || 0, m.income || 0)));

  return html`
    <section className="page-section fade-up">
      <div className="container">
        <div className="page-topbar">
          <div>
            <button type="button" className="back-link" onClick=${() => navigate("/dashboard")}><${Icons.ArrowLeft} size=${16} /> ${t("back_dashboard")}</button>
            <h1 className="page-title">${t("feat_expenses_title")}</h1>
            <p className="page-subtitle">${t("feat_expenses_desc")}</p>
          </div>
        </div>

        <div className="kpi-grid expense-kpi-grid">
          <div className="stat-card"><div className="stat-icon stat-icon-terra"><${Icons.TrendingDown} size=${20} /></div><div><div className="stat-value">${formatINR(ledger.spent)}</div><div className="stat-label">${t("total_spent")}</div></div></div>
          <div className="stat-card"><div className="stat-icon"><${Icons.TrendingUp} size=${20} /></div><div><div className="stat-value">${formatINR(ledger.earned)}</div><div className="stat-label">${t("total_income")}</div></div></div>
          <div className="stat-card"><div className=${`stat-icon ${ledger.net >= 0 ? "" : "stat-icon-terra"}`}><${Icons.Wallet} size=${20} /></div><div><div className=${`stat-value ${ledger.net >= 0 ? "text-income" : "text-expense"}`}>${formatINR(Math.abs(ledger.net))}</div><div className="stat-label">${ledger.net >= 0 ? t("profit") : t("loss")}</div></div></div>
        </div>

        <form className="card mb-3" onSubmit=${handleAdd}>
          <h2 style=${{ margin: "0 0 1rem", fontSize: "1.05rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.4rem" }}><${Icons.Plus} size=${18} /> ${t("add_entry")}</h2>
          <div className="form-grid expense-form-grid">
            <label className="field"><span className="field-label">${t("date")}</span><input type="date" className="input" required value=${form.day} onChange=${(e) => setForm({ ...form, day: e.target.value })} /></label>
            <label className="field"><span className="field-label">Type</span><select className="select" value=${form.kind} onChange=${(e) => setForm({ ...form, kind: e.target.value })}><option value="Expense">${t("expense")}</option><option value="Income">${t("income")}</option></select></label>
            <label className="field"><span className="field-label">${t("category")}</span><select className="select" value=${form.category} onChange=${(e) => setForm({ ...form, category: e.target.value })}>${categories.map((c) => html`<option key=${c.value} value=${c.value}>${lang === "kn" ? c.kn : c.en}</option>`)}</select></label>
            <label className="field"><span className="field-label">${t("amount")}</span><input type="number" step="0.01" min="0.01" className="input" required placeholder="0.00" value=${form.amount} onChange=${(e) => setForm({ ...form, amount: e.target.value })} /></label>
            <label className="field"><span className="field-label">${t("note")}</span><input type="text" className="input" placeholder="e.g. Paddy seeds bag" value=${form.note} onChange=${(e) => setForm({ ...form, note: e.target.value })} /></label>
            <button type="submit" className="btn btn-primary" disabled=${busy}>${t("save")}</button>
          </div>
        </form>

        ${ledger.months.length > 0 &&
        html`
          <div className="card mb-3">
            <h2 style=${{ margin: "0 0 0.5rem", fontSize: "1.05rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.45rem" }}><${Icons.BarChart} size=${18} /> ${t("monthly_summary")}</h2>
            <div className="chart-bars">
              ${[...ledger.months].reverse().map(
                (m) => html`
                  <div key=${m.month} className="chart-group">
                    <div className="chart-pair">
                      <div className="chart-bar chart-bar-income" style=${{ height: `${Math.max(4, (m.income / maxBar) * 136)}px` }} title=${`Income: ${formatINR(m.income)}`}></div>
                      <div className="chart-bar chart-bar-expense" style=${{ height: `${Math.max(4, (m.expense / maxBar) * 136)}px` }} title=${`Expense: ${formatINR(m.expense)}`}></div>
                    </div>
                    <span className="chart-label">${m.month}</span>
                  </div>
                `
              )}
            </div>
            <div className="chart-legend">
              <span><span className="legend-dot" style=${{ background: "var(--forest-600)" }}></span>${t("income")}</span>
              <span><span className="legend-dot" style=${{ background: "var(--terracotta-600)" }}></span>${t("expense")}</span>
            </div>
          </div>
        `}

        <div className="card">
          <h2 style=${{ margin: "0 0 1rem", fontSize: "1.05rem", fontWeight: 800 }}>${t("ledger_history")}</h2>
          ${ledger.entries.length === 0
            ? html`<div className="empty-state"><div className="empty-icon"><${Icons.Wallet} size=${26} /></div><h3>${t("no_entries")}</h3></div>`
            : html`
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>${t("date")}</th><th>Type</th><th>${t("category")}</th><th>${t("note")}</th><th>${t("amount")}</th><th>Action</th></tr></thead>
                    <tbody>
                      ${ledger.entries.map(
                        (r) => html`
                          <tr key=${r.id}>
                            <td style=${{ whiteSpace: "nowrap" }}>${r.day}</td>
                            <td><span className=${`badge ${r.kind === "Income" ? "badge-green" : "badge-terracotta"}`}>${r.kind === "Income" ? t("income") : t("expense")}</span></td>
                            <td>${r.category}</td>
                            <td className="muted">${r.note || "—"}</td>
                            <td className=${r.kind === "Income" ? "text-income" : "text-expense"}>${r.kind === "Income" ? "+" : "-"}${formatINR(r.amount)}</td>
                            <td><button type="button" className="btn btn-danger-ghost btn-sm" onClick=${() => handleDelete(r.id)} title=${t("delete")}><${Icons.Trash} size=${15} /></button></td>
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
