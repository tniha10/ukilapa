export default function ConfirmAction({ title, confirmLabel = "Confirm", onConfirm, onCancel, busy }) {
  return (
    <div className="confirm-box" role="group" aria-label={title}>
      <p className="small-text"><strong>{title}</strong></p>
      <div className="actions-row">
        <button className="button secondary-button" type="button" onClick={onConfirm} disabled={busy}>
          {confirmLabel}
        </button>
        <button className="nav-button" type="button" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
    </div>
  );
}
