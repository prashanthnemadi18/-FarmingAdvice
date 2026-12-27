import { React, ReactDOM, html } from "./html.js";
import { api } from "./api.js";
import { createTranslator } from "./i18n.js";
import { Navbar } from "./components/Navbar.js";
import { Footer } from "./components/Footer.js";
import { ToastStack } from "./components/Toast.js";
import { HomePage } from "./pages/Home.js";
import { LoginPage, RegisterPage } from "./pages/Auth.js";
import { DashboardPage } from "./pages/Dashboard.js";
import { RecommendationPage } from "./pages/Recommendation.js";
import { HistoryPage } from "./pages/History.js";
import { CropGridPage } from "./pages/CropGrid.js";
import { CropDetailPage } from "./pages/CropDetail.js";
import { CalendarPage } from "./pages/Calendar.js";
import { ExpensesPage } from "./pages/Expenses.js";

function getPathname() {
  return window.location.pathname || "/";
}

function App() {
  const [route, setRoute] = React.useState(getPathname());
  const [meta, setMeta] = React.useState(null);
  const [user, setUser] = React.useState(null);
  const [lang, setLang] = React.useState("en");
  const [booted, setBooted] = React.useState(false);
  const [toasts, setToasts] = React.useState([]);

  const t = React.useMemo(() => createTranslator(lang), [lang]);

  const notify = React.useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = React.useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = React.useCallback((to) => {
    if (to !== window.location.pathname + window.location.search) {
      window.history.pushState({}, "", to);
    }
    setRoute(to.split("?")[0] || "/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  React.useEffect(() => {
    const onPop = () => setRoute(getPathname());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const loadMeta = React.useCallback(async () => {
    const data = await api.meta();
    setMeta(data);
    setLang(data.lang || "en");
    setUser(data.user || null);
    document.documentElement.lang = data.lang === "kn" ? "kn" : "en";
  }, []);

  React.useEffect(() => {
    loadMeta().finally(() => setBooted(true));
  }, [loadMeta]);

  const handleLangChange = async (nextLang) => {
    try {
      await api.setLanguage(nextLang);
      setLang(nextLang);
      document.documentElement.lang = nextLang === "kn" ? "kn" : "en";
      const data = await api.meta();
      setMeta(data);
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleAuthSuccess = async (loggedInUser) => {
    setUser(loggedInUser);
    const data = await api.meta();
    setMeta(data);
    navigate("/dashboard");
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    notify("You have been logged out.", "info");
    navigate("/");
  };

  if (!booted) {
    return html`
      <div className="boot-loader">
        <div className="boot-spinner"></div>
        <p>Loading Krishi Salahe...</p>
      </div>
    `;
  }

  const protectedPaths = ["/dashboard", "/recommendation", "/recommendation-history", "/expenses"];
  const isProtected = protectedPaths.includes(route);

  let view;
  if (isProtected && !user) {
    view = html`<${LoginPage} onAuthSuccess=${handleAuthSuccess} navigate=${navigate} notify=${notify} t=${t} />`;
  } else if (route === "/" || route === "") {
    view = user
      ? html`<${DashboardPage} user=${user} navigate=${navigate} t=${t} />`
      : html`<${HomePage} meta=${meta} navigate=${navigate} t=${t} />`;
  } else if (route === "/login") {
    view = user
      ? html`<${DashboardPage} user=${user} navigate=${navigate} t=${t} />`
      : html`<${LoginPage} onAuthSuccess=${handleAuthSuccess} navigate=${navigate} notify=${notify} t=${t} />`;
  } else if (route === "/register" || route === "/complete-registration") {
    view = user
      ? html`<${DashboardPage} user=${user} navigate=${navigate} t=${t} />`
      : html`<${RegisterPage} onAuthSuccess=${handleAuthSuccess} navigate=${navigate} notify=${notify} t=${t} />`;
  } else if (route === "/dashboard") {
    view = html`<${DashboardPage} user=${user} navigate=${navigate} t=${t} />`;
  } else if (route === "/recommendation") {
    view = html`<${RecommendationPage} meta=${meta} lang=${lang} navigate=${navigate} notify=${notify} t=${t} />`;
  } else if (route === "/recommendation-history") {
    view = html`<${HistoryPage} lang=${lang} navigate=${navigate} notify=${notify} t=${t} />`;
  } else if (route === "/guidance") {
    view = html`<${CropGridPage} mode="guidance" lang=${lang} navigate=${navigate} t=${t} />`;
  } else if (route.startsWith("/guidance/")) {
    const cropName = decodeURIComponent(route.replace("/guidance/", ""));
    view = html`<${CropDetailPage} cropName=${cropName} lang=${lang} navigate=${navigate} notify=${notify} t=${t} />`;
  } else if (route === "/calendar") {
    view = html`<${CropGridPage} mode="calendar" lang=${lang} navigate=${navigate} t=${t} />`;
  } else if (route.startsWith("/calendar/")) {
    const cropName = decodeURIComponent(route.replace("/calendar/", ""));
    view = html`<${CalendarPage} cropName=${cropName} meta=${meta} lang=${lang} navigate=${navigate} notify=${notify} t=${t} />`;
  } else if (route === "/expenses") {
    view = html`<${ExpensesPage} meta=${meta} lang=${lang} navigate=${navigate} notify=${notify} t=${t} />`;
  } else {
    view = html`<${HomePage} meta=${meta} navigate=${navigate} t=${t} />`;
  }

  return html`
    <div className="app-shell">
      <${Navbar}
        user=${user}
        lang=${lang}
        onLangChange=${handleLangChange}
        route=${route}
        navigate=${navigate}
        onLogout=${handleLogout}
        t=${t}
      />
      <main className="app-main">${view}</main>
      <${Footer} navigate=${navigate} t=${t} />
      <${ToastStack} toasts=${toasts} onDismiss=${dismissToast} />
    </div>
  `;
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(html`<${App} />`);
