import { useAuth } from "../auth/AuthContext.jsx";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <main className="page">
      <section className="card">
        <p className="eyebrow">Dashboard</p>
        <h1>Welcome, {user.fullName}</h1>
        <p className="lead">Your account is active.</p>
        <div className="details">
          <div className="details-row">
            <span className="details-label">Name</span>
            <span>{user.fullName}</span>
          </div>
          <div className="details-row">
            <span className="details-label">Role</span>
            <span className="role-badge">{user.role}</span>
          </div>
        </div>
      </section>
    </main>
  );
}
