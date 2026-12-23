import { useEffect, useState } from "react";
import { checkHealth } from "../../shared/api.js";

export default function HomePage() {
  const [apiStatus, setApiStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    async function loadHealth() {
      try {
        const data = await checkHealth();
        if (!active) return;
        setApiStatus(data.status === "ok" ? "reachable" : "unexpected response");
      } catch {
        if (!active) return;
        setApiStatus("unreachable");
      }
    }

    loadHealth();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page">
      <section className="card">
        <p className="eyebrow">Women-centric legal aid</p>
        <h1>UkilApa</h1>
        <p className="lead">
          A safe starting point for accessing legal support and guidance.
        </p>
        <div className="status" role="status" aria-live="polite">
          <span className="status-label">API status:</span>
          <span className={`status-value status-${apiStatus.replace(/\s+/g, "-")}`}>
            {apiStatus === "checking" ? "Checking..." : apiStatus}
          </span>
        </div>
      </section>
    </main>
  );
}
