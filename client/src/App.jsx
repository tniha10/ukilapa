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
import AdminIncidentsPage from "./features/admin/AdminIncidentsPage.jsx";
import AdminLawyersPage from "./features/admin/AdminLawyersPage.jsx";
import AdminUsersPage from "./features/admin/AdminUsersPage.jsx";
import AdminResourcesPage from "./features/admin/AdminResourcesPage.jsx";
import HomePage from "./features/home/HomePage.jsx";
import NotFoundPage from "./features/notFound/NotFoundPage.jsx";

function Navbar() {
  const { user, logout, loading } = useAuth();
  const isReporter = user?.role === "client" || user?.role === "witness";
  const isClient = user?.role === "client";
  const canUseConsultations = user?.role === "client" || user?.role === "lawyer" || user?.role === "admin";
  const isAdmin = user?.role === "admin";

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand brand-link" to="/">
          UkilApa
        </Link>
        <nav className="nav" aria-label="Main navigation">
          <Link className="nav-link" to="/">
            Home
          </Link>
          {!loading && user && (
            <>
              {isReporter && (
                <Link className="nav-link" to="/incidents">
                  Report Incident
                </Link>
              )}
              <Link className="nav-link" to="/incidents/status">
                Report Status
              </Link>
              {isClient && (
                <Link className="nav-link" to="/cases">
                  Case Summaries
                </Link>
              )}
              <Link className="nav-link" to="/lawyers">
                Lawyers
              </Link>
              {canUseConsultations && (
                <Link className="nav-link" to="/consultations">
                  Consultations
                </Link>
              )}
              <Link className="nav-link" to="/assistant">
                Legal Assistant
              </Link>
              {isAdmin && (
                <>
                  <Link className="nav-link" to="/admin/incidents">
                    Admin Incidents
                  </Link>
                  <Link className="nav-link" to="/admin/lawyers">
                    Admin Lawyers
                  </Link>
                  <Link className="nav-link" to="/admin/users">
                    Admin Users
                  </Link>
                  <Link className="nav-link" to="/admin/resources">
                    Admin Resources
                  </Link>
                </>
              )}
              <Link className="nav-link" to="/dashboard">
                Dashboard
              </Link>
              <Link className="nav-link" to="/profile">
                Profile
              </Link>
              <span className="nav-user">Hi, {user.fullName}</span>
              <button className="nav-button" type="button" onClick={logout}>
                Log out
              </button>
            </>
          )}
          {!loading && !user && (
            <>
              <Link className="nav-link" to="/login">
                Log in
              </Link>
              <Link className="nav-link nav-link-primary" to="/register">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app">
          <Navbar />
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
      </BrowserRouter>
    </AuthProvider>
  );
}
