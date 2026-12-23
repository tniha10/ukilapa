import { Link } from "react-router-dom";

export function PleaseLogIn() {
  return (
    <main className="page">
      <section className="card">
        <p className="eyebrow">Access required</p>
        <h1>Please log in</h1>
        <p className="lead">You need to be logged in to view this page.</p>
        <Link className="link-button" to="/login">
          Go to Log in
        </Link>
      </section>
    </main>
  );
}

export function NotAvailableForRole() {
  return (
    <main className="page">
      <section className="card">
        <p className="eyebrow">Access denied</p>
        <h1>Not available for your role</h1>
        <p className="lead">This page is not available for your account type.</p>
        <Link className="link-button" to="/">
          Go to Home
        </Link>
      </section>
    </main>
  );
}
