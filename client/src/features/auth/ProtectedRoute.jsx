import { useAuth } from "./AuthContext.jsx";
import { NotAvailableForRole, PleaseLogIn } from "./AccessScreens.jsx";

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="page">
        <section className="card">
          <p className="lead">Loading...</p>
        </section>
      </main>
    );
  }

  if (!user) {
    return <PleaseLogIn />;
  }

  if (roles && !roles.includes(user.role)) {
    return <NotAvailableForRole />;
  }

  return children;
}
