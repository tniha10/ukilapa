import { useState } from "react";
import { Link } from "react-router-dom";
import { createIncident } from "../../shared/api.js";

const INCIDENT_TYPES = [
  { value: "domestic_violence", label: "Domestic violence" },
  { value: "sexual_harassment", label: "Sexual harassment" },
  { value: "stalking", label: "Stalking" },
  { value: "workplace_harassment", label: "Workplace harassment" },
  { value: "assault", label: "Assault" },
  { value: "other", label: "Other" },
];

const URGENCY_OPTIONS = [
  { value: "immediate_danger", label: "Immediate danger — someone is in danger now" },
  { value: "needs_help", label: "Needs help — support or guidance is needed" },
  { value: "already_happened", label: "Already happened — the incident has already happened" },
];

const initialForm = {
  incidentType: "domestic_violence",
  incidentDate: "",
  district: "",
  description: "",
  urgencyAnswer: "needs_help",
  contactPhone: "",
  consent: false,
};

export default function IncidentReportPage() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [trackingId, setTrackingId] = useState("");

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const result = await createIncident(form);
      setTrackingId(result.trackingId);
      setForm(initialForm);
    } catch (err) {
      setError(err.message || "Could not submit the report.");
    } finally {
      setSubmitting(false);
    }
  }

  if (trackingId) {
    return (
      <main className="page">
        <section className="card">
          <p className="eyebrow">Report submitted</p>
          <h1>Thank you</h1>
          <p className="lead">
            Your report has been submitted. Save this tracking ID to check its status.
          </p>
          <div className="tracking-box">
            <span className="details-label">Tracking ID</span>
            <p className="tracking-id">{trackingId}</p>
          </div>
          <p className="note">
            Keep this ID private. It is the only way to track this report.
          </p>
          <div className="actions">
            <Link className="link-button" to="/incidents/status">
              Track report status
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="card form-card wide-card">
        <p className="eyebrow">Incident report</p>
        <h1>Report an incident</h1>
        <p className="lead">
          Share information to request support. You can track the report later using a tracking ID.
        </p>

        <div className="warning-box" role="alert">
          <p className="warning-title">Emergency notice</p>
          <p>
            If you are in immediate danger, call <strong>999</strong> or <strong>109</strong> now.
          </p>
          <p>
            Submitting a report on UkilApa does <strong>not</strong> contact emergency services.
          </p>
        </div>

        <div className="notice-box">
          <p>
            <strong>Privacy warning:</strong> Do not type identifying details of the reporter or the
            victim (such as full names, addresses, or ID numbers) in the description.
          </p>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Incident type</span>
            <select name="incidentType" value={form.incidentType} onChange={handleChange} required>
              {INCIDENT_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Incident date</span>
            <input
              name="incidentDate"
              type="date"
              value={form.incidentDate}
              onChange={handleChange}
              required
            />
          </label>

          <label className="field">
            <span>District</span>
            <input
              name="district"
              type="text"
              value={form.district}
              onChange={handleChange}
              minLength={2}
              required
              placeholder="e.g. Dhaka"
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              minLength={20}
              required
              rows={5}
              placeholder="Describe what happened without naming people."
            />
          </label>

          <fieldset className="field fieldset">
            <legend>How urgent is the situation?</legend>
            <div className="radio-group">
              {URGENCY_OPTIONS.map((option) => (
                <label key={option.value} className="radio-option">
                  <input
                    type="radio"
                    name="urgencyAnswer"
                    value={option.value}
                    checked={form.urgencyAnswer === option.value}
                    onChange={handleChange}
                    required
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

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
              name="consent"
              type="checkbox"
              checked={form.consent}
              onChange={handleChange}
              required
            />
            <span>I consent to submitting this report for support and review.</span>
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="button" type="submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit report"}
          </button>
        </form>
      </section>
    </main>
  );
}
