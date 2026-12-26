import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import GoogleSignInButton from "./GoogleSignInButton.jsx";

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  role: "",
};

const ACCOUNT_TYPES = [
  {
    value: "client",
    title: "Client",
    description: "I need legal help for myself.",
  },
  {
    value: "witness",
    title: "Witness",
    description: "I saw an incident and want to report it.",
  },
  {
    value: "lawyer",
    title: "Lawyer",
    description: "I provide legal services to clients.",
  },
];

export default function RegisterPage() {
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle(credential) {
    if (!form.role) {
      setError("Choose who you are registering as, then click the Google button again.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await loginWithGoogle({ credential, role: form.role });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Google sign-up failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page">
      <section className="card form-card">
        <p className="eyebrow">Create account</p>
        <h1>Register</h1>
        <p className="lead">Create an account to access UkilApa services.</p>

        <form className="form" onSubmit={handleSubmit}>
          <fieldset className="account-types">
            <legend>I am registering as</legend>
            {ACCOUNT_TYPES.map((type) => (
              <label key={type.value} className="account-type">
                <input
                  type="radio"
                  name="role"
                  value={type.value}
                  checked={form.role === type.value}
                  onChange={handleChange}
                  required
                />
                <span className="account-type-text">
                  <strong>{type.title}</strong>
                  <small>{type.description}</small>
                </span>
              </label>
            ))}
          </fieldset>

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
            <span>Email</span>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </label>

          <label className="field">
            <span>Phone (optional)</span>
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="e.g. 01XXXXXXXXX"
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              minLength={8}
              required
            />
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="button" type="submit" disabled={submitting}>
            {submitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <GoogleSignInButton text="signup_with" onCredential={handleGoogle} onError={setError} />

        <p className="form-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
}