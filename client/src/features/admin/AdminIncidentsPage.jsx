import { useEffect, useState } from "react";
import {
  addAdminIncidentNote,
  createAdminReferral,
  getAdminIncidentDetail,
  getAdminIncidents,
  getAdminReferrals,
  updateAdminIncidentCategory,
  updateAdminIncidentStatus,
  updateAdminReferral,
} from "../../shared/api.js";

const STATUS_OPTIONS = [
  "submitted",
  "under_review",
  "connected_to_support",
  "referred",
  "in_progress",
  "resolved",
  "closed",
];

const EMPTY_REFERRAL_FORM = {
  authorityName: "",
  referralDate: "",
  referenceDetails: "",
  followUp: "",
  outcome: "",
};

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
  const [referrals, setReferrals] = useState([]);
  const [referralsLoading, setReferralsLoading] = useState(false);
  const [referralsError, setReferralsError] = useState("");
  const [referralForm, setReferralForm] = useState(EMPTY_REFERRAL_FORM);
  const [editingReferralId, setEditingReferralId] = useState(null);
  const [contactVerified, setContactVerified] = useState(false);
  const [resolutionOutcome, setResolutionOutcome] = useState("");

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
    setReferralsLoading(true);
    setReferralsError("");
    try {
      const [detailData, referralData] = await Promise.all([
        getAdminIncidentDetail(id),
        getAdminReferrals(id),
      ]);
      setDetail(detailData.incident);
      setCategory(detailData.incident.category || "");
      setReferrals(referralData.referrals || []);
    } catch (err) {
      setDetailError(err.message || "Could not load incident detail.");
      setDetail(null);
      setReferrals([]);
    } finally {
      setDetailLoading(false);
      setReferralsLoading(false);
    }
  }

  useEffect(() => {
    loadIncidents();
  }, []);

  const visible = tab === "urgent" ? incidents.filter((i) => i.priority === "critical") : incidents;

  function resetReferralForm() {
    setReferralForm(EMPTY_REFERRAL_FORM);
    setEditingReferralId(null);
    setContactVerified(false);
  }

  async function handleSelect(id) {
    setSelectedId(id);
    setActionMessage("");
    setActionError("");
    setNote("");
    setResolutionOutcome("");
    resetReferralForm();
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

  async function handleStatusChange(status) {
    if (!detail) return;
    setWorking(true);
    setActionError("");
    setActionMessage("");
    try {
      const outcome = status === "resolved" ? resolutionOutcome.trim() : "";
      await updateAdminIncidentStatus(detail.id, status, outcome ? { outcome } : undefined);
      setResolutionOutcome("");
      setActionMessage("Status updated.");
      await Promise.all([loadIncidents(), loadDetail(detail.id)]);
    } catch (err) {
      setActionError(err.message || "Could not update status.");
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

  function startReferralEdit(referral) {
    setEditingReferralId(referral.id);
    setReferralForm({
      authorityName: referral.authorityName || "",
      referralDate: referral.referralDate || "",
      referenceDetails: referral.referenceDetails || "",
      followUp: referral.followUp || "",
      outcome: referral.outcome || "",
    });
    setContactVerified(false);
    setActionError("");
    setActionMessage("");
  }

  async function handleReferralSubmit(event) {
    event.preventDefault();
    if (!detail) return;
    if (!contactVerified) {
      setActionError("Confirm that the contact is verified before saving a referral.");
      return;
    }

    setWorking(true);
    setActionError("");
    setActionMessage("");
    try {
      const payload = { ...referralForm, contactVerified };
      if (editingReferralId) {
        await updateAdminReferral(editingReferralId, payload);
        setActionMessage("Referral updated.");
      } else {
        await createAdminReferral(detail.id, payload);
        setActionMessage("Referral added.");
      }
      resetReferralForm();
      await loadDetail(detail.id);
    } catch (err) {
      setActionError(err.message || "Could not save referral.");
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
          <div className="table-wrap" role="region" aria-label="Incidents" tabIndex={0}>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Tracking ID</th>
                  <th scope="col">Type</th>
                  <th scope="col">Incident date</th>
                  <th scope="col">District</th>
                  <th scope="col">Priority</th>
                  <th scope="col">Status</th>
                  <th scope="col">Submitted</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((incident) => (
                  <tr key={incident.id}>
                    <td data-label="Tracking ID">{incident.trackingId}</td>
                    <td data-label="Type">{incident.incidentType.replace(/_/g, " ")}</td>
                    <td data-label="Incident date">{formatDate(incident.incidentDate)}</td>
                    <td data-label="District">{incident.district}</td>
                    <td data-label="Priority">{incident.priority}</td>
                    <td data-label="Status">{incident.status.replace(/_/g, " ")}</td>
                    <td data-label="Submitted">{formatDateTime(incident.createdAt)}</td>
                    <td data-label="Action">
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
                  <label className="sr-only" htmlFor="incident-category">Category</label>
                  <input id="incident-category" className="text-input" type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" />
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
                <label className="field" style={{ marginTop: "0.75rem" }}>
                  <span>Resolution outcome (required to mark resolved; recorded on the latest referral)</span>
                  <input
                    type="text"
                    value={resolutionOutcome}
                    onChange={(e) => setResolutionOutcome(e.target.value)}
                    placeholder="Optional if an outcome is already recorded on a referral"
                  />
                </label>
              </div>

              <div className="section-block">
                <h3 className="subsection-title">Referrals</h3>
                {referralsLoading && <p className="muted">Loading referrals...</p>}
                {referralsError && <p className="form-error" role="alert">{referralsError}</p>}
                {!referralsLoading && !referralsError && referrals.length === 0 && (
                  <p className="muted">No referrals recorded. Referring never resolves a report.</p>
                )}
                {!referralsLoading && !referralsError && referrals.length > 0 && (
                  <div className="report-list">
                    {referrals.map((referral) => (
                      <article key={referral.id} className="report-item">
                        <div className="report-item-header">
                          <span className="report-tracking">{referral.authorityName}</span>
                          <span className="role-badge">{formatDate(referral.referralDate)}</span>
                        </div>
                        <div className="report-meta">
                          <span><strong>Reference:</strong> {referral.referenceDetails || "Not set"}</span>
                          <span><strong>Follow up:</strong> {referral.followUp || "Not set"}</span>
                          <span><strong>Outcome:</strong> {referral.outcome || "Not recorded"}</span>
                        </div>
                        <div className="actions-row" style={{ marginTop: "0.75rem" }}>
                          <button className="nav-button" type="button" disabled={working} onClick={() => startReferralEdit(referral)}>
                            Edit referral
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                <form className="form" onSubmit={handleReferralSubmit}>
                  <h4 className="subsection-title">{editingReferralId ? "Edit referral" : "Add referral"}</h4>
                  <div className="filter-grid">
                    <label className="field">
                      <span>Authority name</span>
                      <input
                        type="text"
                        required
                        value={referralForm.authorityName}
                        onChange={(e) => setReferralForm({ ...referralForm, authorityName: e.target.value })}
                        placeholder="Authority or office"
                      />
                    </label>
                    <label className="field">
                      <span>Referral date</span>
                      <input
                        type="date"
                        required
                        value={referralForm.referralDate}
                        onChange={(e) => setReferralForm({ ...referralForm, referralDate: e.target.value })}
                      />
                    </label>
                  </div>
                  <label className="field">
                    <span>Reference details</span>
                    <textarea
                      rows={2}
                      value={referralForm.referenceDetails}
                      onChange={(e) => setReferralForm({ ...referralForm, referenceDetails: e.target.value })}
                      placeholder="Case or reference number, contact notes"
                    />
                  </label>
                  <label className="field">
                    <span>Follow up</span>
                    <textarea
                      rows={2}
                      value={referralForm.followUp}
                      onChange={(e) => setReferralForm({ ...referralForm, followUp: e.target.value })}
                      placeholder="Follow up actions or dates"
                    />
                  </label>
                  <label className="field">
                    <span>Outcome</span>
                    <textarea
                      rows={2}
                      value={referralForm.outcome}
                      onChange={(e) => setReferralForm({ ...referralForm, outcome: e.target.value })}
                      placeholder="Recorded outcome (required before resolving)"
                    />
                  </label>
                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={contactVerified}
                      onChange={(e) => setContactVerified(e.target.checked)}
                    />
                    <span>I confirm that the contact is verified</span>
                  </label>
                  <div className="actions-row">
                    <button className="button secondary-button" type="submit" disabled={working}>
                      {editingReferralId ? "Save referral" : "Add referral"}
                    </button>
                    {editingReferralId && (
                      <button className="nav-button" type="button" disabled={working} onClick={resetReferralForm}>
                        Cancel edit
                      </button>
                    )}
                  </div>
                </form>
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
