import { useEffect, useState } from "react";
import { deactivateAdminUser, deleteAdminUser, getAdminUsers } from "../../shared/api.js";
import ConfirmAction from "./ConfirmAction.jsx";

const ROLE_FILTERS = [
  { value: "", label: "All" },
  { value: "client", label: "Clients" },
  { value: "witness", label: "Witnesses" },
  { value: "lawyer", label: "Lawyers" },
  { value: "admin", label: "Admins" },
];

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);
  const [workingId, setWorkingId] = useState(null);

  async function loadUsers(selectedRole) {
    setLoading(true);
    setError("");
    try {
      const data = await getAdminUsers(selectedRole || undefined);
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message || "Could not load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers(role);
  }, [role]);

  async function handleConfirm() {
    if (!confirmAction) return;
    const { type, user } = confirmAction;
    setWorkingId(user.id);
    setError("");
    setMessage("");
    try {
      if (type === "deactivate") {
        await deactivateAdminUser(user.id);
        setMessage(`${user.fullName} deactivated and sessions cleared.`);
      } else {
        await deleteAdminUser(user.id);
        setMessage(`${user.fullName} deleted and sessions cleared.`);
      }
      setConfirmAction(null);
      await loadUsers(role);
    } catch (err) {
      setError(err.message || "Could not update account.");
      setConfirmAction(null);
    } finally {
      setWorkingId(null);
    }
  }

  return (
    <main className="page">
      <section className="card wide-card">
        <p className="eyebrow">Admin</p>
        <h1>User accounts</h1>
        <p className="lead">List accounts by role. Deactivating clears active sessions. Admin accounts cannot be deactivated or deleted.</p>

        <div className="actions-row">
          {ROLE_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={`nav-button ${role === filter.value ? "tab-active" : ""}`}
              onClick={() => {
                setMessage("");
                setConfirmAction(null);
                setRole(filter.value);
              }}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {loading && <p className="muted">Loading users...</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        {!loading && !error && users.length === 0 && <p className="muted">No users found for this role.</p>}

        {!loading && users.length > 0 && (
          <div className="table-wrap" role="region" aria-label="Users" tabIndex={0}>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Role</th>
                  <th scope="col">District</th>
                  <th scope="col">Status</th>
                  <th scope="col">Created</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td data-label="Name">{user.fullName}</td>
                    <td data-label="Email">{user.email}</td>
                    <td data-label="Phone">{user.phone || "Not set"}</td>
                    <td data-label="Role">{user.role}</td>
                    <td data-label="District">{user.district || "Not set"}</td>
                    <td data-label="Status">
                      <span className={`role-badge ${user.isActive ? "badge-verified" : "badge-unverified"}`}>
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td data-label="Created">{formatDateTime(user.createdAt)}</td>
                    <td data-label="Actions">
                      {user.role === "admin" ? (
                        <span className="small-text muted">Protected</span>
                      ) : (
                        <div className="actions-row">
                          <button
                            className="nav-button"
                            type="button"
                            disabled={workingId === user.id || !user.isActive}
                            onClick={() => {
                              setError("");
                              setMessage("");
                              setConfirmAction({ type: "deactivate", user });
                            }}
                          >
                            Deactivate
                          </button>
                          <button
                            className="nav-button"
                            type="button"
                            disabled={workingId === user.id}
                            onClick={() => {
                              setError("");
                              setMessage("");
                              setConfirmAction({ type: "delete", user });
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                      {confirmAction?.user.id === user.id && (
                        <ConfirmAction
                          title={
                            confirmAction.type === "deactivate"
                              ? `Deactivate ${user.fullName} and clear their sessions?`
                              : `Permanently delete ${user.fullName} and clear their sessions?`
                          }
                          confirmLabel={confirmAction.type === "deactivate" ? "Deactivate" : "Delete"}
                          onConfirm={handleConfirm}
                          onCancel={() => setConfirmAction(null)}
                          busy={workingId === user.id}
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
