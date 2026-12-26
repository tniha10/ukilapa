import { useEffect, useRef } from "react";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SCRIPT_URL = "https://accounts.google.com/gsi/client";

let scriptPromise;

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_URL;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        scriptPromise = undefined;
        reject(new Error("Could not load Google sign-in"));
      };
      document.head.appendChild(script);
    });
  }

  return scriptPromise;
}

export default function GoogleSignInButton({ text, onCredential, onError }) {
  const containerRef = useRef(null);
  const handlers = useRef({ onCredential, onError });

  // Keep the latest handlers, so the chosen account type is never out of date.
  handlers.current = { onCredential, onError };

  useEffect(() => {
    if (!CLIENT_ID) return undefined;
    let active = true;

    loadGoogleScript()
      .then(() => {
        const container = containerRef.current;
        if (!active || !container) return;

        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (response) => handlers.current.onCredential(response.credential),
        });
        window.google.accounts.id.renderButton(container, {
          theme: "outline",
          size: "large",
          text,
          locale: "en",
          width: Math.min(container.offsetWidth || 320, 400),
        });
      })
      .catch((error) => {
        if (active) handlers.current.onError(error.message);
      });

    return () => {
      active = false;
    };
  }, [text]);

  if (!CLIENT_ID) return null;

  return <div ref={containerRef} style={{ marginTop: "1rem" }} />;
}
