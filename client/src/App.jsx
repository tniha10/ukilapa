import { useState } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./features/auth/AuthContext.jsx";
import LoginPage from "./features/auth/LoginPage.jsx";
import RegisterPage from "./features/auth/RegisterPage.jsx";
import ProtectedRoute from "./features/auth/ProtectedRoute.jsx";
import DashboardPage from "./features/dashboard/DashboardPage.jsx";
import IncidentReportPage from "./features/incidents/IncidentReportPage.jsx";
import IncidentStatusPage from "./features/incidents/IncidentStatusPage.jsx";
import ProfilePage from "./features/profile/ProfilePage.jsx";
import CasesPage from "./features/cases/CasesPage.jsx";
import LawyersPage from "./features/lawyers/LawyersPage.jsx";
import LawyerProfilePage from "./features/lawyers/LawyerProfilePage.jsx";
import ConsultationsPage from "./features/consultations/ConsultationsPage.jsx";
import AssistantPage from "./features/assistant/AssistantPage.jsx";
import CommunityPage from "./features/community/CommunityPage.jsx";
import AdminIncidentsPage from "./features/admin/AdminIncidentsPage.jsx";
import AdminLawyersPage from "./features/admin/AdminLawyersPage.jsx";
import AdminUsersPage from "./features/admin/AdminUsersPage.jsx";
import AdminResourcesPage from "./features/admin/AdminResourcesPage.jsx";
import HomePage from "./features/home/HomePage.jsx";
import NotFoundPage from "./features/notFound/NotFoundPage.jsx";
import { LanguageProvider, useLanguage } from "./shared/LanguageContext.jsx";
import NavDropdown from "./shared/NavDropdown.jsx";

function Navbar() {
  const { user, logout, quickExit, loading } = useAuth();
  const { copy, language, toggleLanguage } = useLanguage();
  const nav = copy.nav;
  const topBar = copy.topBar;
  const [menuOpen, setMenuOpen] = useState(false);

  const isReporter = user?.role === "client" || user?.role === "witness";
  const isClient = user?.role === "client";
  const canUseConsultations =
    user?.role === "client" || user?.role === "lawyer" || user?.role === "admin";
  const isAdmin = user?.role === "admin";

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleLogout(closeDropdown) {
    closeDropdown?.();
    closeMenu();
    await logout();
  }

  function handleQuickExit() {
    quickExit();
    closeMenu();
    window.location.replace("https://www.google.com");
  }

  return (
    <header className="site-header">
      <div className="top-bar">
        <div className="container top-bar-inner">
          <span className="top-bar-label">{topBar.label}</span>
          <ul className="top-bar-numbers">
            <li>
              <a href="tel:109" aria-label={`109 ${topBar.women}`}>
                <strong>109</strong>{" "}
                <span className="top-bar-number-label" aria-hidden="true">{topBar.women}</span>
              </a>
            </li>
            <li>
              <a href="tel:999" aria-label={`999 ${topBar.emergency}`}>
                <strong>999</strong>{" "}
                <span className="top-bar-number-label" aria-hidden="true">{topBar.emergency}</span>
              </a>
            </li>
            <li>
              <a href="tel:16699" aria-label={`16699 ${topBar.legalAid}`}>
                <strong>16699</strong>{" "}
                <span className="top-bar-number-label" aria-hidden="true">{topBar.legalAid}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="container header-inner">
        <Link className="brand brand-link" to="/" onClick={closeMenu}>
          UkilApa
        </Link>

        <nav
          id="main-navigation"
          className={`nav ${menuOpen ? "nav-open" : ""}`}
          aria-label={nav.mainNavigation}
        >
          <Link className="nav-link" to="/" onClick={closeMenu}>
            {nav.home}
          </Link>
          {!loading && user && (
            <>
              {isReporter && (
                <Link className="nav-link" to="/incidents" onClick={closeMenu}>
                  {nav.reportIncident}
                </Link>
              )}
              <Link className="nav-link" to="/incidents/status" onClick={closeMenu}>
                {nav.reportStatus}
              </Link>
              {isClient && (
                <Link className="nav-link" to="/cases" onClick={closeMenu}>
                  {nav.caseSummaries}
                </Link>
              )}
              <Link className="nav-link" to="/lawyers" onClick={closeMenu}>
                {nav.lawyers}
              </Link>
              {canUseConsultations && (
                <Link className="nav-link" to="/consultations" onClick={closeMenu}>
                  {nav.consultations}
                </Link>
              )}
              <Link className="nav-link" to="/assistant" onClick={closeMenu}>
                {nav.assistant}
              </Link>
              <Link className="nav-link" to="/community" onClick={closeMenu}>
                {nav.community}
              </Link>
              {isAdmin && (
                <NavDropdown
                  className="nav-group-wrap"
                  label={nav.admin}
                  ariaLabel={nav.adminMenu}
                >
                  {(closeDropdown) => (
                    <>
                      <Link className="dropdown-item" to="/admin/incidents" onClick={() => { closeDropdown(); closeMenu(); }}>
                        {nav.adminIncidents}
                      </Link>
                      <Link className="dropdown-item" to="/admin/lawyers" onClick={() => { closeDropdown(); closeMenu(); }}>
                        {nav.adminLawyers}
                      </Link>
                      <Link className="dropdown-item" to="/admin/users" onClick={() => { closeDropdown(); closeMenu(); }}>
                        {nav.adminUsers}
                      </Link>
                      <Link className="dropdown-item" to="/admin/resources" onClick={() => { closeDropdown(); closeMenu(); }}>
                        {nav.adminResources}
                      </Link>
                    </>
                  )}
                </NavDropdown>
              )}
            </>
          )}
          {!loading && !user && (
            <>
              <Link className="nav-link" to="/login" onClick={closeMenu}>
                {nav.login}
              </Link>
              <Link className="nav-link nav-link-primary" to="/register" onClick={closeMenu}>
                {nav.register}
              </Link>
            </>
          )}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="menu-button"
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen((current) => !current)}
          >
            {menuOpen ? nav.closeMenu : nav.menu}
          </button>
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
          {!loading && user && (
            <NavDropdown
              label={user.fullName}
              ariaLabel={nav.profileMenu}
              triggerClassName="dropdown-toggle profile-toggle"
            >
              {(closeDropdown) => (
                <>
                  <div className="dropdown-header">
                    <span className="dropdown-name">{user.fullName}</span>
                    <span className="dropdown-role">{user.role}</span>
                  </div>
                  <Link
                    className="dropdown-item"
                    to="/dashboard"
                    onClick={() => { closeDropdown(); closeMenu(); }}
                  >
                    {nav.dashboard}
                  </Link>
                  <Link
                    className="dropdown-item"
                    to="/profile"
                    onClick={() => { closeDropdown(); closeMenu(); }}
                  >
                    {nav.myProfile}
                  </Link>
                  <button
                    type="button"
                    className="dropdown-item dropdown-item-logout"
                    onClick={() => handleLogout(closeDropdown)}
                  >
                    {nav.logout}
                  </button>
                </>
              )}
            </NavDropdown>
          )}
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { copy, language, toggleLanguage } = useLanguage();
  const footer = copy.footer;
  const nav = copy.nav;

  return (
    <footer className="site-footer">
      <div className="container">
        <Link className="footer-brand" to="/">UkilApa</Link>
        <p className="footer-description">{footer.description}</p>

        <div className="footer-columns">
          <section>
            <h2 className="footer-heading">{footer.explore}</h2>
            <ul className="footer-links">
              <li><Link to="/">{footer.home}</Link></li>
              <li><Link to="/register">{footer.register}</Link></li>
              <li><Link to="/lawyers">{footer.lawyers}</Link></li>
            </ul>
          </section>
          <section>
            <h2 className="footer-heading">{footer.support}</h2>
            <ul className="footer-links">
              <li><Link to="/assistant">{footer.assistant}</Link></li>
              <li><Link to="/cases">{footer.cases}</Link></li>
              <li><Link to="/incidents">{footer.incidents}</Link></li>
              <li><Link to="/incidents/status">{footer.status}</Link></li>
            </ul>
          </section>
          <section>
            <h2 className="footer-heading">{footer.helplines}</h2>
            <p className="footer-helplines">
              <span>{footer.womenHelpline}</span>
              <span>{footer.emergency}</span>
              <span>{footer.legalAid}</span>
            </p>
          </section>
        </div>

        <p className="footer-notice">{footer.aiNotice}</p>
        <div className="footer-bottom">
          <span>{footer.copyright.replace("{year}", String(new Date().getFullYear()))}</span>
          <button
            type="button"
            className="language-toggle"
            aria-label={nav.languageLabel}
            lang={language === "en" ? "bn" : "en"}
            onClick={toggleLanguage}
          >
            {nav.languageToggle}
          </button>
        </div>
      </div>
    </footer>
  );
}

function Shell() {
  const { copy } = useLanguage();

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">{copy.nav.skipToContent}</a>
      <Navbar />
      <div id="main-content" className="app-main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/incidents"
            element={
              <ProtectedRoute roles={["client", "witness"]}>
                <IncidentReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/incidents/status"
            element={
              <ProtectedRoute>
                <IncidentStatusPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cases"
            element={
              <ProtectedRoute roles={["client"]}>
                <CasesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lawyers"
            element={
              <ProtectedRoute>
                <LawyersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lawyer/:id"
            element={
              <ProtectedRoute>
                <LawyerProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/consultations"
            element={
              <ProtectedRoute roles={["client", "lawyer", "admin"]}>
                <ConsultationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assistant"
            element={
              <ProtectedRoute>
                <AssistantPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/community"
            element={
              <ProtectedRoute>
                <CommunityPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/incidents"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminIncidentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/lawyers"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminLawyersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/resources"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminResourcesPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Shell />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
