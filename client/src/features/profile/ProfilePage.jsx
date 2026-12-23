import { useEffect, useState } from "react";
import { getProfile, updateProfile } from "../../shared/api.js";
import { useAuth } from "../auth/AuthContext.jsx";

function toForm(profile, lawyerProfile) {
  return {
    fullName: profile?.fullName || "",
    phone: profile?.phone || "",
    bio: profile?.bio || "",
    district: profile?.district || "",
    practiceAreas: (lawyerProfile?.practiceAreas || []).join(", "),
    yearsExperience:
      lawyerProfile?.yearsExperience === null || lawyerProfile?.yearsExperience === undefined
        ? ""
        : String(lawyerProfile.yearsExperience),
    languages: lawyerProfile?.languages || "",
  };
}

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getProfile()
      .then((data) => {
        if (active) {
          setForm(toForm(data.profile, data.lawyerProfile));
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    const payload = {
      fullName: form.fullName,
      phone: form.phone,
      bio: form.bio,
      district: form.district,
    };

    if (user?.role === "lawyer") {
      payload.practiceAreas = form.practiceAreas
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      payload.yearsExperience = form.yearsExperience;
      payload.languages = form.languages;
    }

    try {
      const data = await updateProfile(payload);
      setForm(toForm(data.profile, data.lawyerProfile));
      await refreshUser();
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(err.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page">
      <section className="card form-card wide-card">
        <p className="eyebrow">Profile</p>
        <h1>Your profile</h1>
        <p className="lead">Update your personal information.</p>

        {loading && <p className="muted">Loading profile...</p>}
        {error && !loading && <p className="form-error" role="alert">{error}</p>}

        {!loading && form && (
          <form className="form" onSubmit={handleSubmit}>
            <div className="details profile-meta">
              <div className="details-row">
                <span className="details-label">Email</span>
                <span>{user?.email || "-"}</span>
              </div>
              <div className="details-row">
                <span className="details-label">Role</span>
                <span className="role-badge">{user?.role}</span>
              </div>
            </div>

            <label className="field">
              <span>Full name</span>
              <input
                name="fullName"
                type="text"
                value={form.fullName}
                onChange={handleChange}
                minLength={2}
                required
              />
            </label>

            <label className="field">
              <span>Phone</span>
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="Optional phone number"
              />
            </label>

            <label className="field">
              <span>District</span>
              <input
                name="district"
                type="text"
                value={form.district}
                onChange={handleChange}
                maxLength={100}
                placeholder="e.g. Dhaka"
              />
            </label>

            <label className="field">
              <span>Bio</span>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                maxLength={1000}
                rows={4}
                placeholder="A short bio"
              />
            </label>

            {user?.role === "lawyer" && (
              <>
                <div className="section-divider">
                  <p className="eyebrow">Lawyer details</p>
                  <h2 className="section-title">Professional information</h2>
                </div>

                <label className="field">
                  <span>Practice areas</span>
                  <input
                    name="practiceAreas"
                    type="text"
                    value={form.practiceAreas}
                    onChange={handleChange}
                    placeholder="Comma-separated (e.g. Family law, Domestic violence)"
                  />
                </label>

                <label className="field">
                  <span>Years of experience</span>
                  <input
                    name="yearsExperience"
                    type="number"
                    min="0"
                    max="80"
                    value={form.yearsExperience}
                    onChange={handleChange}
                    placeholder="e.g. 5"
                  />
                </label>

                <label className="field">
                  <span>Languages</span>
                  <input
                    name="languages"
                    type="text"
                    value={form.languages}
                    onChange={handleChange}
                    maxLength={200}
                    placeholder="e.g. Bangla, English"
                  />
                </label>
              </>
            )}

            {success && <p className="form-success" role="status">{success}</p>}
            {error && <p className="form-error" role="alert">{error}</p>}

            <button className="button" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save profile"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
