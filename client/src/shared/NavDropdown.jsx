import { useEffect, useRef, useState } from "react";

export default function NavDropdown({
  label,
  ariaLabel,
  className = "dropdown",
  triggerClassName = "dropdown-toggle",
  children,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className={className} ref={containerRef}>
      <button
        type="button"
        className={triggerClassName}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={ariaLabel}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{label}</span>
        <span className="dropdown-chevron" aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="dropdown-menu">
          {typeof children === "function" ? children(() => setOpen(false)) : children}
        </div>
      )}
    </div>
  );
}
