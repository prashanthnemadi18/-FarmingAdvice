/** Clean REST API client for the Flask backend. */
export async function apiRequest(path, options = {}) {
  const res = await fetch(path, {
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const isJson = (res.headers.get("content-type") || "").includes("application/json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  meta: () => apiRequest("/api/meta"),
  setLanguage: (lang) =>
    apiRequest("/api/language", { method: "POST", body: JSON.stringify({ lang }) }),
  me: () => apiRequest("/api/auth/me"),
  login: (payload) =>
    apiRequest("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  registerEmail: (email) =>
    apiRequest("/api/auth/register/email", { method: "POST", body: JSON.stringify({ email }) }),
  registerComplete: (payload) =>
    apiRequest("/api/auth/register/complete", { method: "POST", body: JSON.stringify(payload) }),
  logout: () => apiRequest("/api/auth/logout", { method: "POST" }),
  dashboard: () => apiRequest("/api/dashboard"),
  listRecommendations: () => apiRequest("/api/recommendations"),
  createRecommendation: (payload) =>
    apiRequest("/api/recommendations", { method: "POST", body: JSON.stringify(payload) }),
  listCrops: (type = "", q = "") => {
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    if (q) params.set("q", q);
    return apiRequest(`/api/crops?${params.toString()}`);
  },
  cropDetail: (name) => apiRequest(`/api/crops/${encodeURIComponent(name)}`),
  cropCalendar: (name, season = "Kharif", start = "") => {
    const params = new URLSearchParams({ season });
    if (start) params.set("start", start);
    return apiRequest(`/api/calendar/${encodeURIComponent(name)}?${params.toString()}`);
  },
  listExpenses: () => apiRequest("/api/expenses"),
  addExpense: (payload) =>
    apiRequest("/api/expenses", { method: "POST", body: JSON.stringify(payload) }),
  deleteExpense: (id) => apiRequest(`/api/expenses/${id}`, { method: "DELETE" }),
};
