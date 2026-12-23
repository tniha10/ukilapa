import { getIncidentStats, getMyIncidentSummary } from "../incidents/incidents.service.js";
import { getProfile, getUsersByRoleSummary } from "../profile/profile.service.js";
import { getMyCaseSummaryStats } from "../cases/cases.service.js";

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
      const caseSummary = await getMyCaseSummaryStats(user.id);
      return {
        role: user.role,
        reportSummary,
        caseSummary,
      };
    }

    return {
      role: user.role,
      reportSummary,
    };
  }

  if (user.role === "lawyer") {
    const { profile, lawyerProfile } = await getProfile(user.id);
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
    };
  }

  if (user.role === "admin") {
    const [usersByRole, incidentStats] = await Promise.all([
      getUsersByRoleSummary(),
      getIncidentStats(),
    ]);

    return {
      role: user.role,
      usersByRole,
      incidentStats,
    };
  }

  throw makeHttpError(403, "Not available for your role");
}
