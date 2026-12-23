import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { createConsultationRequest, getLawyer, getMyCaseSummaries } from "../../shared/api.js";
import { useAuth } from "../auth/AuthContext.jsx";

function statusLabel(lawyer) {
  if (lawyer.isSample) return "Sample record";
  if (lawyer.isVerified) return "Verified";
  return "Unverified";
}

export default function LawyerProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [caseSummaries, setCaseSummaries] = useState([]);
  const [form, setForm] = useState({
    message: "",
    contactPhone: "",
    shareSummary: false,
    caseSummaryId: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getLawyer(id)
      .then((data) => {
        if (active) setLawyer(data.lawyer);
      })
      .catch((err) => {
        if (active) setError(err.message || "Lawyer not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (user?.role !== "client") return;
    let active = true;
    getMyCaseSummaries()
      .then((data) => {
        if (active) setCaseSummaries(data.summaries || []);
      })
      .catch(() => {
        if (active) setCaseSummaries([]);
      });
    return () => {
      active = false;
    };
  }, [user]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");
    setSubmitting(true);

    try {
      await createConsultationRequest({
        lawyerId: id,
        message: form.message,
        contactPhone: form.contactPhone,
        caseSummaryId: form.shareSummary ? form.caseSummaryId : "",
      });
      setSubmitSuccess("Consultation request sent.");
      setForm({ message: "", contactPhone: "", shareSummary: false, caseSummaryId: "" });
    } catch (err) {
      setSubmitError(err.message || "Could not send request.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="page">
        <section className="card"><p className="muted">Loading lawyer profile...</p></section>
      </main>
    );
  }

  if (error || !lawyer) {
    return (
      <main className="page">
        <section className="card">
          <p className="eyebrow">Lawyer directory</p>
          <h1>Lawyer not found</h1>
          <p className="lead">The lawyer profile you requested could not be found.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="page page-stack">
      <section className="card wide-card">
        <p className="eyebrow">Lawyer profile</p>
        <div className="report-item-header">
          <h1>{lawyer.fullName}</h1>
          <span className={`role-badge ${lawyer.isSample ? "badge-sample" : lawyer.isVerified ? "badge-verified" : "badge-unverified"}`}>
            {statusLabel(lawyer)}
          </span>
        </div>
        <div className="details">
          <div className="details-row"><span className="details-label">District</span><span>{lawyer.district || "Not set"}</span></div>
          <div className="details-row"><span className="details-label">Practice areas</span><span>{lawyer.practiceAreas?.length ? lawyer.practiceAreas.join(", ") : "Not listed"}</span></div>
          <div className="details-row"><span className="details-label">Years of experience</span><span>{lawyer.yearsExperience ?? "Not listed"}</span></div>
          <div className="details-row"><span className="details-label">Languages</span><span>{lawyer.languages || "Not listed"}</span></div>
          <div className="details-row"><span className="details-label">Bio</span><span>{lawyer.shortBio || "Not provided"}</span></div>
        </div>
      </section>

      {user?.role === "client" && (
        <section className="card wide-card">
          <p className="eyebrow">Consultation request</p>
          <h2 className="section-title">Request a consultation</h2>
          {lawyer.isSample ? (
            <p className="muted">This is a sample record and cannot receive consultation requests.</p>
          ) : (
            <form className="form" onSubmit={handleSubmit}>
              <label className="field">
                <span>Message</span>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  minLength={10}
                  rows={4}
                  required
                  placeholder="Describe what you need help with (at least 10 characters)."
                />
              </label>

              <label className="field">
                <span>Contact phone (optional)</span>
                <input
                  name="contactPhone"
                  type="tel"
                  value={form.contactPhone}
                  onChange={handleChange}
                  placeholder="Optional phone number"
                />
              </label>

              <label className="checkbox-field">
                <input
                  name="shareSummary"
                  type="checkbox"
                  checked={form.shareSummary}
                  onChange={handleChange}
                />
                <span>Share one of my case summaries with this lawyer</span>
              </label>

              {form.shareSummary && (
                <label className="field">
                  <span>Select a case summary</span>
                  <select name="caseSummaryId" value={form.caseSummaryId} onChange={handleChange} required>
                    <option value="">Select a summary</option>
                    {caseSummaries.map((item) => (
                      <option key={item.id} value={item.id}>{item.title}</option>
                    ))}
                  </select>
                  {caseSummaries.length === 0 && (
                    <p className="muted small-text">You have no case summaries to share.</p>
                  )}
                </label>
              )}

              {submitError && <p className="form-error" role="alert">{submitError}</p>}
              {submitSuccess && <p className="form-success" role="status">{submitSuccess}</p>}

              <button className="button" type="submit" disabled={submitting}>
                {submitting ? "Sending..." : "Send request"}
              </button>
            </form>
          )}
        </section>
      )}
    </main>
  );
}
