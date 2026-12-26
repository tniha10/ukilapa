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

export async function googleAuth(payload) {
  return request("/api/auth/google", {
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

export async function getLawyers(params = {}) {
  const search = new URLSearchParams();
  if (params.name) search.set("name", params.name);
  if (params.practiceArea) search.set("practiceArea", params.practiceArea);
  if (params.district) search.set("district", params.district);
  const query = search.toString();
  return request(`/api/lawyers${query ? `?${query}` : ""}`, { auth: true });
}

export async function getLawyer(id) {
  return request(`/api/lawyers/${encodeURIComponent(id)}`, { auth: true });
}

export async function createConsultationRequest(payload) {
  return request("/api/consultations", {
    method: "POST",
    body: payload,
    auth: true,
  });
}

export async function getConsultations() {
  return request("/api/consultations", { auth: true });
}

export async function updateConsultationStatus(id, status) {
  return request(`/api/consultations/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status },
    auth: true,
  });
}

export async function getConsultationMessages(id) {
  return request(`/api/consultations/${encodeURIComponent(id)}/messages`, { auth: true });
}

export async function sendConsultationMessage(id, body) {
  return request(`/api/consultations/${encodeURIComponent(id)}/messages`, {
    method: "POST",
    body: { body },
    auth: true,
  });
}

export async function getAttachedConsultationSummary(id) {
  return request(`/api/consultations/${encodeURIComponent(id)}/attached-summary`, { auth: true });
}

export async function getAdminIncidents() {
  return request("/api/incidents/admin", { auth: true });
}

export async function getAdminIncidentDetail(id) {
  return request(`/api/incidents/admin/${encodeURIComponent(id)}`, { auth: true });
}

export async function updateAdminIncidentCategory(id, category) {
  return request(`/api/incidents/admin/${encodeURIComponent(id)}/category`, {
    method: "PATCH",
    body: { category },
    auth: true,
  });
}

export async function addAdminIncidentNote(id, note) {
  return request(`/api/incidents/admin/${encodeURIComponent(id)}/notes`, {
    method: "POST",
    body: { note },
    auth: true,
  });
}

export async function updateAdminIncidentStatus(id, status, extra = {}) {
  return request(`/api/incidents/admin/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status, ...extra },
    auth: true,
  });
}

export async function getAdminLawyers() {
  return request("/api/lawyers/admin/list", { auth: true });
}

export async function updateLawyerVerification(id, isVerified) {
  return request(`/api/lawyers/admin/${encodeURIComponent(id)}/verification`, {
    method: "PATCH",
    body: { isVerified },
    auth: true,
  });
}

export async function getAdminReferrals(incidentId) {
  return request(`/api/referrals/incident/${encodeURIComponent(incidentId)}`, { auth: true });
}

export async function createAdminReferral(incidentId, payload) {
  return request(`/api/referrals/incident/${encodeURIComponent(incidentId)}`, {
    method: "POST",
    body: payload,
    auth: true,
  });
}

export async function updateAdminReferral(id, payload) {
  return request(`/api/referrals/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
    auth: true,
  });
}

export async function getAdminUsers(role) {
  const query = role ? `?role=${encodeURIComponent(role)}` : "";
  return request(`/api/users${query}`, { auth: true });
}

export async function deactivateAdminUser(id) {
  return request(`/api/users/${encodeURIComponent(id)}/deactivate`, {
    method: "PATCH",
    auth: true,
  });
}

export async function deleteAdminUser(id) {
  return request(`/api/users/${encodeURIComponent(id)}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function getAdminResources() {
  return request("/api/resources", { auth: true });
}

export async function createAdminResource(payload) {
  return request("/api/resources", {
    method: "POST",
    body: payload,
    auth: true,
  });
}

export async function updateAdminResource(id, payload) {
  return request(`/api/resources/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: payload,
    auth: true,
  });
}

export async function retireAdminResource(id) {
  return request(`/api/resources/${encodeURIComponent(id)}/retire`, {
    method: "PATCH",
    auth: true,
  });
}

export async function deleteAdminResource(id) {
  return request(`/api/resources/${encodeURIComponent(id)}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function askAssistant(question, lang = "en") {
  return request("/api/assistant/ask", {
    method: "POST",
    body: { question, lang },
    auth: true,
  });
}

export async function getCommunityPosts() {
  return request("/api/community/posts", { auth: true });
}

export async function createCommunityPost(body) {
  return request("/api/community/posts", {
    method: "POST",
    body: { body },
    auth: true,
  });
}

export async function deleteCommunityPost(id) {
  return request(`/api/community/posts/${encodeURIComponent(id)}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function flagCommunityPost(id) {
  return request(`/api/community/posts/${encodeURIComponent(id)}/flag`, {
    method: "POST",
    auth: true,
  });
}

export async function hideCommunityPost(id) {
  return request(`/api/community/posts/${encodeURIComponent(id)}/hide`, {
    method: "PATCH",
    auth: true,
  });
}

export async function createCommunityComment(postId, body) {
  return request(`/api/community/posts/${encodeURIComponent(postId)}/comments`, {
    method: "POST",
    body: { body },
    auth: true,
  });
}

export async function deleteCommunityComment(id) {
  return request(`/api/community/comments/${encodeURIComponent(id)}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function flagCommunityComment(id) {
  return request(`/api/community/comments/${encodeURIComponent(id)}/flag`, {
    method: "POST",
    auth: true,
  });
}

export async function hideCommunityComment(id) {
  return request(`/api/community/comments/${encodeURIComponent(id)}/hide`, {
    method: "PATCH",
    auth: true,
  });
}
