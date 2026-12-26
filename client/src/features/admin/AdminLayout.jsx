import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useLanguage } from "../../shared/LanguageContext.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

const SIDEBAR_ITEMS = [
  { to: "/admin", label: "dashboard", end: true },
  { to: "/admin/incidents", label: "reports" },
  { to: "/admin/lawyers", label: "lawyers" },
  { to: "/admin/users", label: "users" },
  { to: "/admin/resources", label: "resources" },
  { to: "/admin/community", label: "communityModeration" },
];

export default function AdminLayout() {
  const { user, logout, quickExit } = useAuth();
  const { copy, language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();
  const t = copy.admin;
  const nav = copy.nav;

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  function handleQuickExit() {
    quickExit();
    window.location.replace("https://www.google.com");
  }

  return (
    <div className="admin-shell">
      <a className="skip-link" href="#main-content">{nav.skipToContent}</a>

      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Link className="admin-brand-link" to="/admin">UkilApa</Link>
          <span className="admin-brand-subtitle">{t.title}</span>
        </div>

        <nav className="admin-nav" aria-label={t.navigation}>
          {SIDEBAR_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `admin-nav-link${isActive ? " admin-nav-link-active" : ""}`
              }
            >
              {t[item.label]}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <Link className="admin-sidebar-link" to="/">{t.backToSite}</Link>
        </div>
      </aside>

      <div className="admin-body">
        <header className="admin-topbar">
          <span className="admin-topbar-title">{t.title}</span>
          <div className="admin-topbar-actions">
            <span className="role-badge">{user?.role}</span>
            <button
              type="button"
              className="language-toggle"
              aria-label={nav.languageLabel}
              lang={language === "en" ? "bn" : "en"}
              onClick={toggleLanguage}
            >
              {nav.languageToggle}
            </button>
            <button type="button" className="quick-exit-button" onClick={handleQuickExit}>
              {nav.quickExit}
            </button>
            <button type="button" className="nav-button" onClick={handleLogout}>
              {nav.logout}
            </button>
          </div>
        </header>

        <div id="main-content" className="admin-main" tabIndex={-1}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
