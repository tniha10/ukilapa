import crypto from "node:crypto";
import { getCaseSummaryByIdForAuthorizedAccess, getOwnedCaseSummary } from "../cases/cases.service.js";
import { getLawyerForConsultation } from "../lawyers/lawyers.service.js";
import {
  createConsultationMessage,
  createConsultationRequest,
  findConsultationRequestById,
  getConsultationStatsForAdmin,
  getConsultationStatsForLawyerUser,
  getConsultationStatsForUser,
  listAllConsultationRequests,
  listConsultationMessages,
  listConsultationRequestsForLawyerUser,
  listConsultationRequestsForUser,
  updateConsultationRequestStatus,
} from "./consultations.repository.js";

const ALLOWED_STATUSES = new Set(["pending", "accepted", "declined", "closed"]);
const PHONE_PATTERN = /^[0-9+()\-\s]{7,20}$/;

function makeHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function normalizeText(value) {
  return String(value || "").trim();
}

function toPublicRequest(row) {
  return {
    id: row.id,
    lawyerId: row.lawyer_id,
    lawyerName: row.lawyer_name,
    clientName: row.client_name,
    message: row.message,
    contactPhone: row.contact_phone,
    caseSummaryId: row.case_summary_id,
    status: row.status,
    createdAt: row.created_at,
  };
}

function toPublicMessage(row) {
  return {
    id: row.id,
    requestId: row.request_id,
    senderId: row.sender_id,
    senderName: row.sender_name,
    senderRole: row.sender_role,
    body: row.body,
    createdAt: row.created_at,
  };
}

async function getRequestOr404(requestId) {
  const row = await findConsultationRequestById(requestId);
  if (!row) {
    throw makeHttpError(404, "Consultation request not found");
  }
  return row;
}

function canAccessRequest(row, user) {
  if (user.role === "admin") return true;
  if (user.role === "client" && row.user_id === user.id) return true;
  if (user.role === "lawyer" && row.lawyer_user_id === user.id) return true;
  return false;
}

function assertRequestAccess(row, user) {
  if (!canAccessRequest(row, user)) {
    throw makeHttpError(404, "Consultation request not found");
  }
}

function assertMessageAccess(row, user) {
  const isClientOwner = user.role === "client" && row.user_id === user.id;
  const isAddressedLawyer = user.role === "lawyer" && row.lawyer_user_id === user.id;
  if (!isClientOwner && !isAddressedLawyer) {
    throw makeHttpError(403, "Not available for your role");
  }
}

export async function createRequest(user, payload) {
  if (user.role !== "client") {
    throw makeHttpError(403, "Only clients can create consultation requests");
  }

  const lawyerId = normalizeText(payload.lawyerId);
  const message = normalizeText(payload.message);
  const contactPhone = normalizeText(payload.contactPhone);
  const caseSummaryId = normalizeText(payload.caseSummaryId) || null;

  if (!lawyerId) {
    throw makeHttpError(400, "Lawyer is required");
  }

  if (message.length < 10) {
    throw makeHttpError(400, "Message must be at least 10 characters");
  }

  if (contactPhone && !PHONE_PATTERN.test(contactPhone)) {
    throw makeHttpError(400, "Contact phone is invalid");
  }

  const lawyer = await getLawyerForConsultation(lawyerId);
  if (lawyer.isSample || !lawyer.userId) {
    throw makeHttpError(400, "This lawyer cannot receive consultation requests");
  }

  let attachedCaseSummaryId = null;
  if (caseSummaryId) {
    // Attach only if the client owns the summary.
    const owned = await getOwnedCaseSummary(user.id, caseSummaryId);
    attachedCaseSummaryId = owned.id;
  }

  const id = crypto.randomUUID();
  await createConsultationRequest({
    id,
    lawyerId: lawyer.id,
    userId: user.id,
    message,
    contactPhone: contactPhone || null,
    caseSummaryId: attachedCaseSummaryId,
  });

  const row = await getRequestOr404(id);
  return toPublicRequest(row);
}

export async function listRequests(user) {
  let rows;
  if (user.role === "client") {
    rows = await listConsultationRequestsForUser(user.id);
  } else if (user.role === "lawyer") {
    rows = await listConsultationRequestsForLawyerUser(user.id);
  } else if (user.role === "admin") {
    rows = await listAllConsultationRequests();
  } else {
    throw makeHttpError(403, "Not available for your role");
  }

  return rows.map(toPublicRequest);
}

export async function getRequest(user, requestId) {
  const row = await getRequestOr404(requestId);
  assertRequestAccess(row, user);
  return toPublicRequest(row);
}

export async function updateRequestStatus(user, requestId, status) {
  const nextStatus = normalizeText(status).toLowerCase();
  if (!ALLOWED_STATUSES.has(nextStatus)) {
    throw makeHttpError(400, "Invalid status");
  }

  const row = await getRequestOr404(requestId);
  const isAddressedLawyer = user.role === "lawyer" && row.lawyer_user_id === user.id;
  if (!isAddressedLawyer) {
    throw makeHttpError(403, "Only the addressed lawyer can update this request");
  }

  await updateConsultationRequestStatus(requestId, nextStatus);
  const updated = await getRequestOr404(requestId);
  return toPublicRequest(updated);
}

export async function getMessages(user, requestId) {
  const row = await getRequestOr404(requestId);
  assertMessageAccess(row, user);
  const rows = await listConsultationMessages(requestId);
  return rows.map(toPublicMessage);
}

export async function sendMessage(user, requestId, payload) {
  const row = await getRequestOr404(requestId);
  assertMessageAccess(row, user);

  const body = normalizeText(payload.body);
  if (!body) {
    throw makeHttpError(400, "Message body is required");
  }
  if (body.length > 2000) {
    throw makeHttpError(400, "Message body is too long");
  }

  const created = await createConsultationMessage({
    id: crypto.randomUUID(),
    requestId,
    senderId: user.id,
    body,
  });

  // Return full message shape including sender name/role from current user context.
  return {
    id: created.id,
    requestId: created.request_id,
    senderId: created.sender_id,
    senderName: user.fullName,
    senderRole: user.role,
    body: created.body,
    createdAt: created.created_at,
  };
}

export async function getAttachedSummary(user, requestId) {
  const row = await getRequestOr404(requestId);
  const isAddressedLawyer = user.role === "lawyer" && row.lawyer_user_id === user.id;
  if (!isAddressedLawyer) {
    throw makeHttpError(403, "Only the addressed lawyer can view the attached summary");
  }

  if (!row.case_summary_id) {
    throw makeHttpError(404, "No case summary attached to this request");
  }

  return getCaseSummaryByIdForAuthorizedAccess(row.case_summary_id);
}

export async function getConsultationPreview(user) {
  if (user.role === "client") {
    const row = await getConsultationStatsForUser(user.id);
    return { requestCount: row.request_count || 0, latestStatus: row.latest_status || null };
  }
  if (user.role === "lawyer") {
    const row = await getConsultationStatsForLawyerUser(user.id);
    return { requestCount: row.request_count || 0, latestStatus: row.latest_status || null };
  }
  if (user.role === "admin") {
    const row = await getConsultationStatsForAdmin();
    return { totalRequests: row.total_requests || 0, pendingRequests: row.pending_requests || 0 };
  }
  return null;
}
