import { useEffect, useState } from "react";
import {
  createAdminResource,
  deleteAdminResource,
  getAdminResources,
  retireAdminResource,
  updateAdminResource,
} from "../../shared/api.js";
import ConfirmAction from "./ConfirmAction.jsx";

const EMPTY_FORM = {
  title: "",
  sourceUrl: "",
  topic: "",
  sourceDate: "",
  lawName: "",
  section: "",
  textBn: "",
  textEn: "",
  content: "",
};

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString();
}

export default function AdminResourcesPage() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [working, setWorking] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  async function loadResources() {
    setLoading(true);
    setError("");
    try {
      const data = await getAdminResources();
      setResources(data.resources || []);
    } catch (err) {
      setError(err.message || "Could not load legal resources.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResources();
  }, []);

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.textBn.trim() && !form.textEn.trim()) {
      setError("Enter Bangla text or English text (at least one is required).");
      return;
    }
    setWorking(true);
    setError("");
    setMessage("");
    try {
      if (editingId) {
        await updateAdminResource(editingId, form);
        setMessage("Legal resource updated.");
      } else {
        await createAdminResource(form);
        setMessage("Legal resource added.");
      }
      resetForm();
      await loadResources();
    } catch (err) {
      setError(err.message || "Could not save legal resource.");
    } finally {
      setWorking(false);
    }
  }

  function startEdit(resource) {
    setEditingId(resource.id);
    setForm({
      title: resource.title || "",
      sourceUrl: resource.sourceUrl || "",
      topic: resource.topic || "",
      sourceDate: resource.sourceDate || "",
      lawName: resource.lawName || "",
      section: resource.section || "",
      textBn: resource.textBn || "",
      textEn: resource.textEn || "",
      content: resource.content || "",
    });
    setError("");
    setMessage("");
  }

  async function handleConfirm() {
    if (!confirmAction) return;
    const { type, resource } = confirmAction;
    setWorking(true);
    setError("");
    setMessage("");
    try {
      if (type === "retire") {
        await retireAdminResource(resource.id);
        setMessage(`"${resource.title}" retired.`);
      } else {
        await deleteAdminResource(resource.id);
        setMessage(`"${resource.title}" removed.`);
      }
      setConfirmAction(null);
      await loadResources();
    } catch (err) {
      setError(err.message || "Could not update legal resource.");
      setConfirmAction(null);
    } finally {
      setWorking(false);
    }
  }

  return (
    <main className="page">
      <section className="card wide-card">
        <p className="eyebrow">Admin</p>
        <h1>Legal resources</h1>
        <p className="lead">Manage approved legal information links. Retired resources stay listed; removed resources are deleted.</p>

        {loading && <p className="muted">Loading legal resources...</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        {!loading && !error && resources.length === 0 && <p className="muted">No legal resources yet.</p>}

        {!loading && resources.length > 0 && (
          <div className="report-list">
            {resources.map((resource) => (
              <article key={resource.id} className="report-item">
                <div className="report-item-header">
                  <span className="report-tracking">
                    <a href={resource.sourceUrl} target="_blank" rel="noopener noreferrer">{resource.title}</a>
                  </span>
                  <span className={`role-badge ${resource.status === "approved" ? "badge-verified" : "badge-unverified"}`}>
                    {resource.status}
                  </span>
                </div>
                <div className="report-meta">
                  <span><strong>Topic:</strong> {resource.topic}</span>
                  {resource.lawName && <span><strong>Law:</strong> {resource.lawName}</span>}
                  {resource.section && <span><strong>Section:</strong> {resource.section}</span>}
                  <span><strong>Source date:</strong> {formatDate(resource.sourceDate)}</span>
                  <span><strong>URL:</strong> {resource.sourceUrl}</span>
                </div>
                {resource.textBn && <p className="summary-text"><strong>Bangla text:</strong> {resource.textBn}</p>}
                {resource.textEn && <p className="summary-text"><strong>English text:</strong> {resource.textEn}</p>}
                {resource.content && <p className="summary-text">{resource.content}</p>}
                <div className="actions-row" style={{ marginTop: "0.75rem" }}>
                  <button
                    className="nav-button"
                    type="button"
                    disabled={working}
                    onClick={() => {
                      setError("");
                      setMessage("");
                      startEdit(resource);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="nav-button"
                    type="button"
                    disabled={working || resource.status === "retired"}
                    onClick={() => {
                      setError("");
                      setMessage("");
                      setConfirmAction({ type: "retire", resource });
                    }}
                  >
                    Retire
                  </button>
                  <button
                    className="nav-button"
                    type="button"
                    disabled={working}
                    onClick={() => {
                      setError("");
                      setMessage("");
                      setConfirmAction({ type: "delete", resource });
                    }}
                  >
                    Remove
                  </button>
                </div>
                {confirmAction?.resource.id === resource.id && (
                  <ConfirmAction
                    title={
                      confirmAction.type === "retire"
                        ? `Retire "${resource.title}"?`
                        : `Permanently remove "${resource.title}"?`
                    }
                    confirmLabel={confirmAction.type === "retire" ? "Retire" : "Remove"}
                    onConfirm={handleConfirm}
                    onCancel={() => setConfirmAction(null)}
                    busy={working}
                  />
                )}
              </article>
            ))}
          </div>
        )}

        <div className="section-block">
          <h2 className="subsection-title">{editingId ? "Edit legal resource" : "Add legal resource"}</h2>
          <form className="form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Title</span>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Resource title"
              />
            </label>
            <label className="field">
              <span>Source URL (http:// or https://)</span>
              <input
                type="url"
                required
                value={form.sourceUrl}
                onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
                placeholder="https://example.org/guide"
              />
            </label>
            <div className="filter-grid">
              <label className="field">
                <span>Topic</span>
                <input
                  type="text"
                  required
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  placeholder="e.g. Family law"
                />
              </label>
              <label className="field">
                <span>Source date</span>
                <input
                  type="date"
                  value={form.sourceDate}
                  onChange={(e) => setForm({ ...form, sourceDate: e.target.value })}
                />
              </label>
            </div>
            <div className="filter-grid">
              <label className="field">
                <span>Law name</span>
                <input
                  type="text"
                  value={form.lawName}
                  onChange={(e) => setForm({ ...form, lawName: e.target.value })}
                  placeholder="Name of the law"
                />
              </label>
              <label className="field">
                <span>Section</span>
                <input
                  type="text"
                  value={form.section}
                  onChange={(e) => setForm({ ...form, section: e.target.value })}
                  placeholder="Section or provision"
                />
              </label>
            </div>
            <label className="field">
              <span>Bangla text (at least one of Bangla or English text is required)</span>
              <textarea
                rows={5}
                value={form.textBn}
                onChange={(e) => setForm({ ...form, textBn: e.target.value })}
                placeholder="অনুমোদিত বাংলা পাঠ এখানে দিন"
              />
            </label>
            <label className="field">
              <span>English text</span>
              <textarea
                rows={5}
                value={form.textEn}
                onChange={(e) => setForm({ ...form, textEn: e.target.value })}
                placeholder="Paste the approved English passage here"
              />
            </label>
            <label className="field">
              <span>Content (verified passage used by the legal assistant)</span>
              <textarea
                rows={6}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Paste the approved source text here"
              />
            </label>
            <div className="actions-row">
              <button className="button secondary-button" type="submit" disabled={working}>
                {editingId ? "Save resource" : "Add resource"}
              </button>
              {editingId && (
                <button className="nav-button" type="button" disabled={working} onClick={resetForm}>
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
