import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getLawyers } from "../../shared/api.js";

function statusLabel(lawyer) {
  if (lawyer.isSample) return "Sample record";
  if (lawyer.isVerified) return "Verified";
  return "Unverified";
}

export default function LawyersPage() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ name: "", practiceArea: "", district: "" });
  const [search, setSearch] = useState({ name: "", practiceArea: "", district: "" });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getLawyers(search)
      .then((data) => {
        if (active) setLawyers(data.lawyers || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load lawyers.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSearch({ ...filters });
  }

  function handleClear() {
    const empty = { name: "", practiceArea: "", district: "" };
    setFilters(empty);
    setSearch(empty);
  }

  return (
    <main className="page page-stack">
      <section className="card wide-card">
        <p className="eyebrow">Lawyer directory</p>
        <h1>Find a lawyer</h1>
        <p className="lead">Search by name and filter by practice area or district.</p>

        <form className="form" onSubmit={handleSubmit}>
          <div className="filter-grid">
            <label className="field">
              <span>Name</span>
              <input name="name" value={filters.name} onChange={handleChange} placeholder="Search name" />
            </label>
            <label className="field">
              <span>Practice area</span>
              <input name="practiceArea" value={filters.practiceArea} onChange={handleChange} placeholder="e.g. Child custody" />
            </label>
            <label className="field">
              <span>District</span>
              <input name="district" value={filters.district} onChange={handleChange} placeholder="e.g. Dhaka" />
            </label>
          </div>
          <div className="actions-row">
            <button className="button" type="submit">Search</button>
            <button className="button secondary-button" type="button" onClick={handleClear}>Clear</button>
          </div>
        </form>
      </section>

      <section className="card wide-card">
        <h2 className="section-title">Lawyers</h2>
        {loading && <p className="muted">Loading lawyers...</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {!loading && !error && lawyers.length === 0 && <p className="muted">No lawyers found.</p>}

        {!loading && !error && lawyers.length > 0 && (
          <div className="directory-grid">
            {lawyers.map((lawyer) => (
              <article key={lawyer.id} className="directory-card">
                <div className="report-item-header">
                  <h3 className="card-title">{lawyer.fullName}</h3>
                  <span className={`role-badge ${lawyer.isSample ? "badge-sample" : lawyer.isVerified ? "badge-verified" : "badge-unverified"}`}>
                    {statusLabel(lawyer)}
                  </span>
                </div>
                <p className="muted small-text">{lawyer.district || "District not set"}</p>
                <p className="small-text">
                  <strong>Practice areas:</strong>{" "}
                  {lawyer.practiceAreas?.length ? lawyer.practiceAreas.join(", ") : "Not listed"}
                </p>
                <p className="small-text">
                  <strong>Experience:</strong>{" "}
                  {lawyer.yearsExperience === null || lawyer.yearsExperience === undefined
                    ? "Not listed"
                    : `${lawyer.yearsExperience} years`}
                </p>
                <Link className="nav-link" to={`/lawyer/${encodeURIComponent(lawyer.id)}`}>
                  View profile
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
