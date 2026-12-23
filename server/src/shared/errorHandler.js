export function notFoundHandler(req, res) {
  res.status(404).json({ error: "Not found" });
}

export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = status === 500 ? "Internal server error" : err.message || "Error";

  if (status === 500) {
    console.error("Server error:", err.message);
  }

  res.status(status).json({ error: message });
}
