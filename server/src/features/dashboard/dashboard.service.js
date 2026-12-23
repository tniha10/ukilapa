import { getIncidentStats, getMyIncidentSummary } from "../incidents/incidents.service.js";
import { getProfile, getUsersByRoleSummary } from "../profile/profile.service.js";
import { getMyCaseSummaryStats } from "../cases/cases.service.js";
import { getConsultationPreview } from "../consultations/consultations.service.js";

function makeHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export async function getDashboardForUser(user) {
  if (!user?.id || !user?.role) {
    throw makeHttpError(401, "Authentication required");
  }

  if (user.role === "client" || user.role === "witness") {
    const reportSummary = await getMyIncidentSummary(user.id);

    if (user.role === "client") {
      const [caseSummary, consultationPreview] = await Promise.all([
        getMyCaseSummaryStats(user.id),
        getConsultationPreview(user),
      ]);
      return {
        role: user.role,
        reportSummary,
        caseSummary,
        consultationPreview,
      };
    }

    return {
      role: user.role,
      reportSummary,
    };
  }

  if (user.role === "lawyer") {
    const [{ profile, lawyerProfile }, consultationPreview] = await Promise.all([
      getProfile(user.id),
      getConsultationPreview(user),
    ]);
    return {
      role: user.role,
      profileSummary: {
        fullName: profile.fullName,
        email: profile.email,
        phone: profile.phone,
        district: profile.district,
        bio: profile.bio,
      },
      lawyerProfile,
      consultationPreview,
    };
  }

  if (user.role === "admin") {
    const [usersByRole, incidentStats, consultationPreview] = await Promise.all([
      getUsersByRoleSummary(),
      getIncidentStats(),
      getConsultationPreview(user),
    ]);

    return {
      role: user.role,
      usersByRole,
      incidentStats,
      consultationPreview,
    };
  }

  throw makeHttpError(403, "Not available for your role");
}
