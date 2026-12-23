import { useEffect, useState } from "react";
import {
  getAttachedConsultationSummary,
  getConsultationMessages,
  getConsultations,
  sendConsultationMessage,
  updateConsultationStatus,
} from "../../shared/api.js";
import { useAuth } from "../auth/AuthContext.jsx";

const STATUS_OPTIONS = ["pending", "accepted", "declined", "closed"];

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

export default function ConsultationsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [sending, setSending] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [attachedSummary, setAttachedSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const selected = requests.find((item) => item.id === selectedId) || null;
  const canMessage = user?.role === "client" || user?.role === "lawyer";
  const isAddressedLawyer = user?.role === "lawyer"; // server enforces actual addressing

  async function loadRequests() {
    setLoading(true);
    setError("");
    try {
      const data = await getConsultations();
      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message || "Could not load consultations.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  useEffect(() => {
    if (!selectedId || !canMessage) {
      setMessages([]);
      setMessagesError("");
      return;
    }

    let active = true;
    setMessagesLoading(true);
    setMessagesError("");

    getConsultationMessages(selectedId)
      .then((data) => {
        if (active) setMessages(data.messages || []);
      })
      .catch((err) => {
        if (active) {
          setMessages([]);
          setMessagesError(err.message || "Could not load messages.");
        }
      })
      .finally(() => {
        if (active) setMessagesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedId, canMessage]);

  async function handleSelect(requestId) {
    setSelectedId(requestId);
    setActionError("");
    setActionSuccess("");
    setAttachedSummary(null);
    setMessageBody("");
  }

  async function handleStatusChange(status) {
    if (!selected) return;
    setStatusUpdating(true);
    setActionError("");
    setActionSuccess("");
    try {
      const data = await updateConsultationStatus(selected.id, status);
      setRequests((prev) => prev.map((item) => (item.id === selected.id ? data.request : item)));
      setActionSuccess("Status updated.");
    } catch (err) {
      setActionError(err.message || "Could not update status.");
    } finally {
      setStatusUpdating(false);
    }
  }

  async function handleSendMessage(event) {
    event.preventDefault();
    if (!selected) return;
    setSending(true);
    setActionError("");
    setActionSuccess("");
    try {
      const data = await sendConsultationMessage(selected.id, messageBody);
      setMessages((prev) => [...prev, data.message]);
      setMessageBody("");
    } catch (err) {
      setActionError(err.message || "Could not send message.");
    } finally {
      setSending(false);
    }
  }

  async function handleLoadAttachedSummary() {
    if (!selected) return;
    setSummaryLoading(true);
    setActionError("");
    try {
      const data = await getAttachedConsultationSummary(selected.id);
      setAttachedSummary(data.summary);
    } catch (err) {
      setActionError(err.message || "Could not load attached summary.");
    } finally {
      setSummaryLoading(false);
    }
  }

  return (
    <main className="page page-stack">
      <section className="card wide-card">
        <p className="eyebrow">Consultations</p>
        <h1>Consultation requests</h1>
        <p className="lead">
          {user?.role === "client" && "View your consultation requests and messages."}
          {user?.role === "lawyer" && "View requests addressed to you, update status, and reply."}
          {user?.role === "admin" && "View all consultation requests."}
        </p>

        {loading && <p className="muted">Loading consultations...</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {!loading && !error && requests.length === 0 && <p className="muted">No consultation requests found.</p>}

        {!loading && !error && requests.length > 0 && (
          <div className="report-list">
            {requests.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`request-item ${selectedId === item.id ? "request-item-selected" : ""}`}
                onClick={() => handleSelect(item.id)}
              >
                <div className="report-item-header">
                  <span className="report-tracking">{item.lawyerName}</span>
                  <span className="role-badge">{item.status}</span>
                </div>
                <div className="report-meta">
                  <span><strong>Client:</strong> {item.clientName}</span>
                  <span><strong>Created:</strong> {formatDateTime(item.createdAt)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <section className="card wide-card">
          <p className="eyebrow">Request details</p>
          <h2 className="section-title">Request</h2>
          <div className="details">
            <div className="details-row"><span className="details-label">Lawyer</span><span>{selected.lawyerName}</span></div>
            <div className="details-row"><span className="details-label">Client</span><span>{selected.clientName}</span></div>
            <div className="details-row"><span className="details-label">Status</span><span className="role-badge">{selected.status}</span></div>
            <div className="details-row"><span className="details-label">Contact phone</span><span>{selected.contactPhone || "Not provided"}</span></div>
            <div className="details-row"><span className="details-label">Message</span><span>{selected.message}</span></div>
            <div className="details-row"><span className="details-label">Case summary attached</span><span>{selected.caseSummaryId ? "Yes" : "No"}</span></div>
          </div>

          {isAddressedLawyer && (
            <div className="section-block">
              <h3 className="subsection-title">Update status</h3>
              <div className="actions-row">
                {STATUS_OPTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className="nav-button"
                    disabled={statusUpdating || selected.status === status}
                    onClick={() => handleStatusChange(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isAddressedLawyer && selected.caseSummaryId && (
            <div className="section-block">
              <h3 className="subsection-title">Attached case summary</h3>
              <button className="button secondary-button" type="button" onClick={handleLoadAttachedSummary} disabled={summaryLoading}>
                {summaryLoading ? "Loading summary..." : "View attached summary"}
              </button>
              {attachedSummary && (
                <div className="summary-box">
                  <p><strong>Title:</strong> {attachedSummary.title}</p>
                  <p><strong>Category:</strong> {attachedSummary.category}</p>
                  <p><strong>Parties:</strong> {attachedSummary.parties}</p>
                  <p><strong>Facts:</strong> {attachedSummary.facts}</p>
                  <p><strong>Desired outcome:</strong> {attachedSummary.desiredOutcome || "Not provided"}</p>
                  <p><strong>Summary:</strong></p>
                  <pre className="summary-text">{attachedSummary.summary}</pre>
                </div>
              )}
            </div>
          )}

          {actionError && <p className="form-error" role="alert">{actionError}</p>}
          {actionSuccess && <p className="form-success" role="status">{actionSuccess}</p>}

          {canMessage && (
            <div className="section-block">
              <h3 className="subsection-title">Messages</h3>
              {messagesLoading && <p className="muted">Loading messages...</p>}
              {messagesError && <p className="form-error" role="alert">{messagesError}</p>}
              {!messagesLoading && !messagesError && messages.length === 0 && (
                <p className="muted">No messages yet.</p>
              )}
              {!messagesLoading && !messagesError && messages.length > 0 && (
                <div className="messages-list">
                  {messages.map((msg) => (
                    <div key={msg.id} className="message-item">
                      <div className="message-meta">
                        <strong>{msg.senderName}</strong> <span className="muted">({msg.senderRole})</span>
                        <span className="muted"> · {formatDateTime(msg.createdAt)}</span>
                      </div>
                      <p className="message-body">{msg.body}</p>
                    </div>
                  ))}
                </div>
              )}

              <form className="form" onSubmit={handleSendMessage}>
                <label className="field">
                  <span>New message</span>
                  <textarea
                    value={messageBody}
                    onChange={(e) => setMessageBody(e.target.value)}
                    rows={3}
                    maxLength={2000}
                    required
                    placeholder="Write a message"
                  />
                </label>
                <button className="button" type="submit" disabled={sending}>
                  {sending ? "Sending..." : "Send message"}
                </button>
              </form>
            </div>
          )}

          {user?.role === "admin" && (
            <p className="muted">Admins can view requests but cannot send messages.</p>
          )}
        </section>
      )}
    </main>
  );
}
