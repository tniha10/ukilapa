import { useEffect, useState } from "react";
import {
  createCaseSummary,
  generateCaseDraft,
  getMyCaseSummaries,
  updateCaseSummary,
} from "../../shared/api.js";

const CATEGORY_OPTIONS = [
  { value: "domestic_violence_dowry", label: "Domestic violence and dowry-related violence" },
  { value: "divorce_maintenance", label: "Divorce and maintenance" },
  { value: "child_custody", label: "Child custody" },
  { value: "sexual_harassment", label: "Sexual harassment" },
  { value: "child_marriage", label: "Child marriage" },
  { value: "inheritance", label: "Inheritance" },
  { value: "gender_based_discrimination", label: "Gender-based discrimination" },
];

const emptyForm = {
  title: "",
  category: "domestic_violence_dowry",
  parties: "",
  incidentDate: "",
  facts: "",
  desiredOutcome: "",
  summary: "",
  status: "draft",
};

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

export default function CasesPage() {
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadSummaries() {
    setLoading(true);
    setListError("");
    try {
      const data = await getMyCaseSummaries();
      setSummaries(data.summaries || []);
    } catch (err) {
      setListError(err.message || "Could not load case summaries.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSummaries();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function startNew() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
  }

  function openSummary(item) {
    setEditingId(item.id);
    setForm({
      title: item.title || "",
      category: item.category || "domestic_violence_dowry",
      parties: item.parties || "",
      incidentDate: item.incidentDate || "",
      facts: item.facts || "",
      desiredOutcome: item.desiredOutcome || "",
      summary: item.summary || "",
      status: item.status || "draft",
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleGenerateDraft() {
    setError("");
    setMessage("");
    setGenerating(true);
    try {
      const data = await generateCaseDraft(form);
      setForm((prev) => ({ ...prev, summary: data.summary }));
      setMessage("Draft generated. Review and edit it before saving.");
    } catch (err) {
      setError(err.message || "Could not generate draft.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      if (editingId) {
        const data = await updateCaseSummary(editingId, form);
        setMessage("Case summary updated.");
        setForm((prev) => ({ ...prev, summary: data.summary.summary }));
      } else {
        const data = await createCaseSummary(form);
        setEditingId(data.summary.id);
        setMessage("Case summary saved.");
      }
      await loadSummaries();
    } catch (err) {
      setError(err.message || "Could not save case summary.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page page-stack">
      <section className="card wide-card">
        <p className="eyebrow">Case summaries</p>
        <h1>{editingId ? "Edit case summary" : "Create a case summary"}</h1>
        <p className="lead">
          Prepare a structured summary before speaking to a lawyer.
        </p>

        <div className="notice-box">
          <p>
            <strong>Important:</strong> This is a preliminary draft, not legal advice.
          </p>
        </div>

        <form className="form" onSubmit={handleSave}>
          <label className="field">
            <span>Title</span>
            <input
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              minLength={3}
              required
              placeholder="Short title for this case"
            />
          </label>

          <label className="field">
            <span>Category</span>
            <select name="category" value={form.category} onChange={handleChange} required>
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Parties involved</span>
            <input
              name="parties"
              type="text"
              value={form.parties}
              onChange={handleChange}
              required
              placeholder="e.g. Me and my spouse (avoid names if possible)"
            />
          </label>

          <label className="field">
            <span>Incident date (optional)</span>
            <input
              name="incidentDate"
              type="date"
              value={form.incidentDate}
              onChange={handleChange}
            />
          </label>

          <label className="field">
            <span>Key facts</span>
            <textarea
              name="facts"
              value={form.facts}
              onChange={handleChange}
              minLength={20}
              rows={5}
              required
              placeholder="Describe the key facts. Do not invent details."
            />
          </label>

          <label className="field">
            <span>Desired outcome (optional)</span>
            <textarea
              name="desiredOutcome"
              value={form.desiredOutcome}
              onChange={handleChange}
              rows={3}
              placeholder="What outcome do you want?"
            />
          </label>

          <div className="actions-row">
            <button className="button secondary-button" type="button" onClick={handleGenerateDraft} disabled={generating}>
              {generating ? "Generating draft..." : "Generate draft"}
            </button>
            {editingId && (
              <button className="button secondary-button" type="button" onClick={startNew}>
                New summary
              </button>
            )}
          </div>

          <label className="field">
            <span>Summary (editable)</span>
            <textarea
              name="summary"
              value={form.summary}
              onChange={handleChange}
              minLength={20}
              rows={12}
              required
              placeholder="Generate a draft or write your own summary."
            />
          </label>

          {message && <p className="form-success" role="status">{message}</p>}
          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="button" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Save changes" : "Save summary"}
          </button>
        </form>
      </section>

      <section className="card wide-card">
        <p className="eyebrow">My summaries</p>
        <h2 className="section-title">Saved case summaries</h2>

        {loading && <p className="muted">Loading summaries...</p>}
        {listError && <p className="form-error" role="alert">{listError}</p>}
        {!loading && !listError && summaries.length === 0 && (
          <p className="muted">No case summaries yet.</p>
        )}

        {!loading && !listError && summaries.length > 0 && (
          <div className="report-list">
            {summaries.map((item) => (
              <article key={item.id} className="report-item">
                <div className="report-item-header">
                  <span className="report-tracking">{item.title}</span>
                  <span className="role-badge">{item.status}</span>
                </div>
                <div className="report-meta">
                  <span><strong>Category:</strong> {CATEGORY_OPTIONS.find((c) => c.value === item.category)?.label || item.category}</span>
                  <span><strong>Updated:</strong> {formatDateTime(item.updatedAt)}</span>
                </div>
                <div className="actions-row" style={{ marginTop: "0.75rem" }}>
                  <button className="nav-button" type="button" onClick={() => openSummary(item)}>
                    Reopen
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
