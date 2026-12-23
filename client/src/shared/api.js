const API_URL = import.meta.env.VITE_API_URL;
const TOKEN_KEY = "ukilapa_token";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.error || "Request failed";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export async function checkHealth() {
  return request("/api/health");
}

export async function registerUser(payload) {
  return request("/api/auth/register", {
    method: "POST",
    body: payload,
  });
}

export async function loginUser(payload) {
  return request("/api/auth/login", {
    method: "POST",
    body: payload,
  });
}

export async function logoutUser() {
  return request("/api/auth/logout", {
    method: "POST",
    auth: true,
  });
}

export async function getCurrentUser() {
  return request("/api/auth/me", {
    auth: true,
  });
}

export async function createIncident(payload) {
  return request("/api/incidents", {
    method: "POST",
    body: payload,
    auth: true,
  });
}

export async function getMyIncidents() {
  return request("/api/incidents/mine", {
    auth: true,
  });
}

export async function trackIncident(trackingId) {
  return request(`/api/incidents/track/${encodeURIComponent(trackingId)}`, {
    auth: true,
  });
}

export async function getProfile() {
  return request("/api/profile", {
    auth: true,
  });
}

export async function updateProfile(payload) {
  return request("/api/profile", {
    method: "PUT",
    body: payload,
    auth: true,
  });
}

export async function getDashboard() {
  return request("/api/dashboard", {
    auth: true,
  });
}

export async function getCaseCategories() {
  return request("/api/cases/categories", {
    auth: true,
  });
}

export async function generateCaseDraft(payload) {
  return request("/api/cases/draft", {
    method: "POST",
    body: payload,
    auth: true,
  });
}

export async function createCaseSummary(payload) {
  return request("/api/cases", {
    method: "POST",
    body: payload,
    auth: true,
  });
}

export async function getMyCaseSummaries() {
  return request("/api/cases", {
    auth: true,
  });
}

export async function getCaseSummary(id) {
  return request(`/api/cases/${encodeURIComponent(id)}`, {
    auth: true,
  });
}

export async function updateCaseSummary(id, payload) {
  return request(`/api/cases/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: payload,
    auth: true,
  });
}
