import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="page">
      <section className="card">
        <p className="eyebrow">404</p>
        <h1>Page not found</h1>
        <p className="lead">The page you are looking for does not exist.</p>
        <Link className="link-button" to="/">
          Go to Home
        </Link>
      </section>
    </main>
  );
}
