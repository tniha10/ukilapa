import { useEffect, useState } from "react";
import { getMyIncidents, trackIncident } from "../../shared/api.js";
import { useAuth } from "../auth/AuthContext.jsx";

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString();
}

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

export default function IncidentStatusPage() {
  const { user } = useAuth();
  const [trackingId, setTrackingId] = useState("");
  const [trackResult, setTrackResult] = useState(null);
  const [trackError, setTrackError] = useState("");
  const [tracking, setTracking] = useState(false);

  const [myReports, setMyReports] = useState([]);
  const [myReportsLoading, setMyReportsLoading] = useState(false);
  const [myReportsError, setMyReportsError] = useState("");

  const canViewMyReports = user?.role === "client" || user?.role === "witness";

  useEffect(() => {
    if (!canViewMyReports) return;

    let active = true;
    setMyReportsLoading(true);
    setMyReportsError("");

    getMyIncidents()
      .then((data) => {
        if (active) setMyReports(data.incidents || []);
      })
      .catch((err) => {
        if (active) setMyReportsError(err.message || "Could not load your reports.");
      })
      .finally(() => {
        if (active) setMyReportsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [canViewMyReports]);

  async function handleTrack(event) {
    event.preventDefault();
    setTrackError("");
    setTrackResult(null);
    setTracking(true);

    try {
      const data = await trackIncident(trackingId);
      setTrackResult(data.incident);
    } catch (err) {
      setTrackError(err.message || "No report found for this tracking ID.");
    } finally {
      setTracking(false);
    }
  }

  return (
    <main className="page page-stack">
      <section className="card wide-card">
        <p className="eyebrow">Track report</p>
        <h1>Check report status</h1>
        <p className="lead">Enter a tracking ID to see the current status.</p>

        <form className="form inline-form" onSubmit={handleTrack}>
          <label className="field">
            <span>Tracking ID</span>
            <input
              type="text"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              placeholder="Enter tracking ID"
              required
            />
          </label>
          <button className="button" type="submit" disabled={tracking}>
            {tracking ? "Checking..." : "Track"}
          </button>
        </form>

        {trackError && <p className="form-error" role="alert">{trackError}</p>}

        {trackResult && (
          <div className="result-box">
            <div className="details-row">
              <span className="details-label">Tracking ID</span>
              <span>{trackResult.trackingId}</span>
            </div>
            <div className="details-row">
              <span className="details-label">Status</span>
              <span className="role-badge">{trackResult.status}</span>
            </div>
            <div className="details-row">
              <span className="details-label">Date</span>
              <span>{formatDateTime(trackResult.date)}</span>
            </div>
          </div>
        )}
      </section>

      {canViewMyReports && (
        <section className="card wide-card">
          <p className="eyebrow">My reports</p>
          <h2 className="section-title">Reports you submitted</h2>
          <p className="lead">These are your reports. Keep tracking IDs private.</p>

          {myReportsLoading && <p className="muted">Loading your reports...</p>}
          {myReportsError && <p className="form-error" role="alert">{myReportsError}</p>}

          {!myReportsLoading && !myReportsError && myReports.length === 0 && (
            <p className="muted">You have not submitted any reports yet.</p>
          )}

          {!myReportsLoading && !myReportsError && myReports.length > 0 && (
            <div className="report-list">
              {myReports.map((report) => (
                <article key={report.trackingId} className="report-item">
                  <div className="report-item-header">
                    <span className="report-tracking">{report.trackingId}</span>
                    <span className="role-badge">{report.status}</span>
                  </div>
                  <div className="report-meta">
                    <span><strong>Type:</strong> {report.incidentType.replace(/_/g, " ")}</span>
                    <span><strong>Incident date:</strong> {formatDate(report.incidentDate)}</span>
                    <span><strong>District:</strong> {report.district}</span>
                    <span><strong>Priority:</strong> {report.priority}</span>
                    <span><strong>Submitted:</strong> {formatDateTime(report.createdAt)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
