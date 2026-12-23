import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboard } from "../../shared/api.js";
import { useAuth } from "../auth/AuthContext.jsx";

function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getDashboard()
      .then((data) => {
        if (active) setDashboard(data.dashboard);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page">
      <section className="card wide-card">
        <p className="eyebrow">Dashboard</p>
        <h1>Welcome, {user?.fullName}</h1>
        <p className="lead">
          Role: <span className="role-badge">{user?.role}</span>
        </p>

        {loading && <p className="muted">Loading dashboard...</p>}
        {error && <p className="form-error" role="alert">{error}</p>}

        {!loading && !error && dashboard?.role === "client" && (
          <div className="dashboard-section">
            <div className="actions-row">
              <Link className="link-button" to="/profile">Go to Profile</Link>
              <Link className="link-button secondary" to="/incidents">Report an Incident</Link>
              <Link className="link-button secondary" to="/cases">Case Summaries</Link>
            </div>

            <div className="section-block">
              <h2 className="section-title">Your report preview</h2>
              <div className="stats-grid">
                <StatCard label="Reports submitted" value={dashboard.reportSummary.reportCount} />
                <StatCard label="Latest status" value={dashboard.reportSummary.latestStatus || "No reports yet"} />
              </div>
              <p className="muted">
                <Link to="/incidents/status">View report status and My Reports</Link>
              </p>
            </div>

            <div className="section-block">
              <h2 className="section-title">Case summaries</h2>
              <div className="stats-grid">
                <StatCard label="Summaries saved" value={dashboard.caseSummary?.summaryCount ?? 0} />
                <StatCard label="Latest summary" value={dashboard.caseSummary?.latestTitle || "No summaries yet"} />
              </div>
              <p className="muted">
                <Link to="/cases">Open case summaries</Link>
              </p>
            </div>

            <div className="section-block">
              <h2 className="section-title">Consultations</h2>
              <div className="stats-grid">
                <StatCard label="Requests" value={dashboard.consultationPreview?.requestCount ?? 0} />
                <StatCard label="Latest status" value={dashboard.consultationPreview?.latestStatus || "No requests yet"} />
              </div>
              <p className="muted">
                <Link to="/consultations">View consultations</Link> · <Link to="/lawyers">Find a lawyer</Link>
              </p>
            </div>
          </div>
        )}

        {!loading && !error && dashboard?.role === "witness" && (
          <div className="dashboard-section">
            <div className="section-block notice-box">
              <p className="warning-title">Safety guidance</p>
              <p>
                If someone is in immediate danger, call <strong>999</strong> or <strong>109</strong>.
                Share only what is safe to share, and avoid including identifying details of the
                reporter or victim in reports.
              </p>
            </div>

            <div className="actions-row">
              <Link className="link-button" to="/incidents">Report an Incident</Link>
              <Link className="link-button secondary" to="/incidents/status">My Reports</Link>
            </div>
          </div>
        )}

        {!loading && !error && dashboard?.role === "lawyer" && (
          <div className="dashboard-section">
            <div className="section-block">
              <h2 className="section-title">Profile summary</h2>
              <div className="details">
                <div className="details-row">
                  <span className="details-label">Name</span>
                  <span>{dashboard.profileSummary.fullName}</span>
                </div>
                <div className="details-row">
                  <span className="details-label">Email</span>
                  <span>{dashboard.profileSummary.email}</span>
                </div>
                <div className="details-row">
                  <span className="details-label">Phone</span>
                  <span>{dashboard.profileSummary.phone || "Not set"}</span>
                </div>
                <div className="details-row">
                  <span className="details-label">District</span>
                  <span>{dashboard.profileSummary.district || "Not set"}</span>
                </div>
                <div className="details-row">
                  <span className="details-label">Bio</span>
                  <span>{dashboard.profileSummary.bio || "Not set"}</span>
                </div>
                <div className="details-row">
                  <span className="details-label">Practice areas</span>
                  <span>
                    {dashboard.lawyerProfile?.practiceAreas?.length
                      ? dashboard.lawyerProfile.practiceAreas.join(", ")
                      : "Not set"}
                  </span>
                </div>
                <div className="details-row">
                  <span className="details-label">Years of experience</span>
                  <span>
                    {dashboard.lawyerProfile?.yearsExperience ?? "Not set"}
                  </span>
                </div>
                <div className="details-row">
                  <span className="details-label">Languages</span>
                  <span>{dashboard.lawyerProfile?.languages || "Not set"}</span>
                </div>
              </div>
              <div className="actions-row">
                <Link className="link-button" to="/profile">Edit profile</Link>
              </div>
            </div>

            <div className="section-block">
              <h2 className="section-title">Consultations</h2>
              <div className="stats-grid">
                <StatCard label="Requests" value={dashboard.consultationPreview?.requestCount ?? 0} />
                <StatCard label="Latest status" value={dashboard.consultationPreview?.latestStatus || "No requests yet"} />
              </div>
              <p className="muted">
                <Link to="/consultations">View consultations</Link>
              </p>
            </div>
          </div>
        )}

        {!loading && !error && dashboard?.role === "admin" && (
          <div className="dashboard-section">
            <div className="section-block">
              <h2 className="section-title">Users by role</h2>
              <div className="stats-grid">
                <StatCard label="Total users" value={dashboard.usersByRole.total} />
                <StatCard label="Clients" value={dashboard.usersByRole.client} />
                <StatCard label="Witnesses" value={dashboard.usersByRole.witness} />
                <StatCard label="Lawyers" value={dashboard.usersByRole.lawyer} />
                <StatCard label="Admins" value={dashboard.usersByRole.admin} />
              </div>
            </div>

            <div className="section-block">
              <h2 className="section-title">Reports</h2>
              <div className="stats-grid">
                <StatCard label="Total reports" value={dashboard.incidentStats.totalReports} />
                <StatCard label="Critical" value={dashboard.incidentStats.byPriority.critical} />
                <StatCard label="High" value={dashboard.incidentStats.byPriority.high} />
                <StatCard label="Normal" value={dashboard.incidentStats.byPriority.normal} />
                <StatCard label="Submitted" value={dashboard.incidentStats.byStatus.submitted ?? 0} />
              </div>
            </div>

            <div className="section-block">
              <h2 className="section-title">Consultations</h2>
              <div className="stats-grid">
                <StatCard label="Total requests" value={dashboard.consultationPreview?.totalRequests ?? 0} />
                <StatCard label="Pending requests" value={dashboard.consultationPreview?.pendingRequests ?? 0} />
              </div>
              <p className="muted">
                <Link to="/consultations">View consultations</Link>
              </p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
