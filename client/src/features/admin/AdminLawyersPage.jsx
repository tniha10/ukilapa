import { useEffect, useState } from "react";
import { getAdminLawyers, updateLawyerVerification } from "../../shared/api.js";

function statusLabel(lawyer) {
  if (lawyer.isSample) return "Sample record";
  if (lawyer.isVerified) return "Verified";
  return "Unverified";
}

export default function AdminLawyersPage() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [workingId, setWorkingId] = useState(null);

  async function loadLawyers() {
    setLoading(true);
    setError("");
    try {
      const data = await getAdminLawyers();
      setLawyers(data.lawyers || []);
    } catch (err) {
      setError(err.message || "Could not load lawyers.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLawyers();
  }, []);

  async function handleVerification(lawyerId, isVerified) {
    setWorkingId(lawyerId);
    setError("");
    setMessage("");
    try {
      await updateLawyerVerification(lawyerId, isVerified);
      setMessage(isVerified ? "Lawyer verified." : "Lawyer unverified.");
      await loadLawyers();
    } catch (err) {
      setError(err.message || "Could not update verification.");
    } finally {
      setWorkingId(null);
    }
  }

  return (
    <main className="page">
      <section className="card wide-card">
        <p className="eyebrow">Admin</p>
        <h1>Lawyer verification</h1>
        <p className="lead">Verify or unverify lawyer profiles. Sample records cannot be changed.</p>

        {loading && <p className="muted">Loading lawyers...</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        {!loading && !error && lawyers.length === 0 && <p className="muted">No lawyers found.</p>}

        {!loading && lawyers.length > 0 && (
          <div className="report-list">
            {lawyers.map((lawyer) => (
              <article key={lawyer.id} className="report-item">
                <div className="report-item-header">
                  <span className="report-tracking">{lawyer.fullName}</span>
                  <span className={`role-badge ${lawyer.isSample ? "badge-sample" : lawyer.isVerified ? "badge-verified" : "badge-unverified"}`}>
                    {statusLabel(lawyer)}
                  </span>
                </div>
                <div className="report-meta">
                  <span><strong>District:</strong> {lawyer.district || "Not set"}</span>
                  <span><strong>Practice areas:</strong> {lawyer.practiceAreas?.length ? lawyer.practiceAreas.join(", ") : "Not listed"}</span>
                  <span><strong>Sample:</strong> {lawyer.isSample ? "Yes" : "No"}</span>
                </div>
                <div className="actions-row" style={{ marginTop: "0.75rem" }}>
                  <button
                    className="button secondary-button"
                    type="button"
                    disabled={workingId === lawyer.id || lawyer.isSample || lawyer.isVerified}
                    onClick={() => handleVerification(lawyer.id, true)}
                  >
                    Verify
                  </button>
                  <button
                    className="button secondary-button"
                    type="button"
                    disabled={workingId === lawyer.id || lawyer.isSample || !lawyer.isVerified}
                    onClick={() => handleVerification(lawyer.id, false)}
                  >
                    Unverify
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
