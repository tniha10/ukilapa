import { useEffect, useState } from "react";
import {
  addAdminIncidentNote,
  getAdminIncidentDetail,
  getAdminIncidents,
  updateAdminIncidentCategory,
  updateAdminIncidentStatus,
} from "../../shared/api.js";

const STATUS_OPTIONS = ["submitted", "under_review", "connected_to_support", "closed"];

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

export default function AdminIncidentsPage() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [working, setWorking] = useState(false);

  async function loadIncidents() {
    setLoading(true);
    setError("");
    try {
      const data = await getAdminIncidents();
      setIncidents(data.incidents || []);
    } catch (err) {
      setError(err.message || "Could not load incidents.");
    } finally {
      setLoading(false);
    }
  }

  async function loadDetail(id) {
    setDetailLoading(true);
    setDetailError("");
    try {
      const data = await getAdminIncidentDetail(id);
      setDetail(data.incident);
      setCategory(data.incident.category || "");
    } catch (err) {
      setDetailError(err.message || "Could not load incident detail.");
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  }

  useEffect(() => {
    loadIncidents();
  }, []);

  const visible = tab === "urgent" ? incidents.filter((i) => i.priority === "critical") : incidents;

  async function handleSelect(id) {
    setSelectedId(id);
    setActionMessage("");
    setActionError("");
    setNote("");
    await loadDetail(id);
  }

  async function handleCategorySave() {
    if (!detail) return;
    setWorking(true);
    setActionError("");
    setActionMessage("");
    try {
      await updateAdminIncidentCategory(detail.id, category);
      setActionMessage("Category updated.");
      await Promise.all([loadIncidents(), loadDetail(detail.id)]);
    } catch (err) {
      setActionError(err.message || "Could not update category.");
    } finally {
      setWorking(false);
    }
  }

  async function handleAddNote(event) {
    event.preventDefault();
    if (!detail) return;
    setWorking(true);
    setActionError("");
    setActionMessage("");
    try {
      await addAdminIncidentNote(detail.id, note);
      setNote("");
      setActionMessage("Note added.");
      await loadDetail(detail.id);
    } catch (err) {
      setActionError(err.message || "Could not add note.");
    } finally {
      setWorking(false);
    }
  }

  async function handleStatusChange(status) {
    if (!detail) return;
    setWorking(true);
    setActionError("");
    setActionMessage("");
    try {
      await updateAdminIncidentStatus(detail.id, status);
      setActionMessage("Status updated.");
      await Promise.all([loadIncidents(), loadDetail(detail.id)]);
    } catch (err) {
      setActionError(err.message || "Could not update status.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <main className="page page-stack">
      <section className="card wide-card">
        <p className="eyebrow">Admin</p>
        <h1>Incident reports</h1>
        <p className="lead">Review reports by priority. Submitter identity is not shown.</p>

        <div className="actions-row">
          <button className={`nav-button ${tab === "all" ? "tab-active" : ""}`} type="button" onClick={() => setTab("all")}>
            All
          </button>
          <button className={`nav-button ${tab === "urgent" ? "tab-active" : ""}`} type="button" onClick={() => setTab("urgent")}>
            Urgent (critical)
          </button>
        </div>

        {loading && <p className="muted">Loading incidents...</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {!loading && !error && visible.length === 0 && <p className="muted">No incidents found.</p>}

        {!loading && !error && visible.length > 0 && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Type</th>
                  <th>Incident date</th>
                  <th>District</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((incident) => (
                  <tr key={incident.id}>
                    <td>{incident.trackingId}</td>
                    <td>{incident.incidentType.replace(/_/g, " ")}</td>
                    <td>{formatDate(incident.incidentDate)}</td>
                    <td>{incident.district}</td>
                    <td>{incident.priority}</td>
                    <td>{incident.status.replace(/_/g, " ")}</td>
                    <td>{formatDateTime(incident.createdAt)}</td>
                    <td>
                      <button className="nav-button" type="button" onClick={() => handleSelect(incident.id)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedId && (
        <section className="card wide-card">
          <p className="eyebrow">Report detail</p>
          <h2 className="section-title">Incident detail</h2>
          {detailLoading && <p className="muted">Loading detail...</p>}
          {detailError && <p className="form-error" role="alert">{detailError}</p>}

          {detail && !detailLoading && (
            <>
              <div className="details">
                <div className="details-row"><span className="details-label">Submitter</span><span>{detail.submitter}</span></div>
                <div className="details-row"><span className="details-label">Tracking ID</span><span>{detail.trackingId}</span></div>
                <div className="details-row"><span className="details-label">Type</span><span>{detail.incidentType.replace(/_/g, " ")}</span></div>
                <div className="details-row"><span className="details-label">Incident date</span><span>{formatDate(detail.incidentDate)}</span></div>
                <div className="details-row"><span className="details-label">District</span><span>{detail.district}</span></div>
                <div className="details-row"><span className="details-label">Priority</span><span>{detail.priority}</span></div>
                <div className="details-row"><span className="details-label">Status</span><span className="role-badge">{detail.status.replace(/_/g, " ")}</span></div>
                <div className="details-row"><span className="details-label">Category</span><span>{detail.category || "Not set"}</span></div>
                <div className="details-row"><span className="details-label">Description</span><span>{detail.description}</span></div>
              </div>

              <div className="section-block">
                <h3 className="subsection-title">Set category</h3>
                <div className="inline-action">
                  <input className="text-input" type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" />
                  <button className="button secondary-button" type="button" onClick={handleCategorySave} disabled={working}>Save category</button>
                </div>
              </div>

              <div className="section-block">
                <h3 className="subsection-title">Change status</h3>
                <div className="actions-row">
                  {STATUS_OPTIONS.map((status) => (
                    <button key={status} type="button" className="nav-button" disabled={working || detail.status === status} onClick={() => handleStatusChange(status)}>
                      {status.replace(/_/g, " ")}
                    </button>
                  ))}
                </div>
              </div>

              <div className="section-block">
                <h3 className="subsection-title">Internal notes</h3>
                <form className="form" onSubmit={handleAddNote}>
                  <label className="field">
                    <span>Add note</span>
                    <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} required placeholder="Internal note" />
                  </label>
                  <button className="button secondary-button" type="submit" disabled={working}>Add note</button>
                </form>
                {detail.notes.length === 0 ? (
                  <p className="muted">No notes yet.</p>
                ) : (
                  <div className="messages-list">
                    {detail.notes.map((n) => (
                      <div key={n.id} className="message-item">
                        <div className="message-meta"><span className="muted">{formatDateTime(n.createdAt)}</span></div>
                        <p className="message-body">{n.note}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="section-block">
                <h3 className="subsection-title">Status history</h3>
                {detail.statusHistory.length === 0 ? (
                  <p className="muted">No status changes yet.</p>
                ) : (
                  <div className="report-list">
                    {detail.statusHistory.map((entry) => (
                      <div key={entry.id} className="report-item">
                        <p className="small-text"><strong>From:</strong> {entry.fromStatus || "-"} <strong>To:</strong> {entry.toStatus}</p>
                        <p className="small-text muted">{formatDateTime(entry.createdAt)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {actionMessage && <p className="form-success" role="status">{actionMessage}</p>}
              {actionError && <p className="form-error" role="alert">{actionError}</p>}
            </>
          )}
        </section>
      )}
    </main>
  );
}
