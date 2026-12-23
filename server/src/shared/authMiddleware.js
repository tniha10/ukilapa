import { getSessionUser } from "../features/auth/auth.service.js";

function getBearerToken(req) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
}

export async function requireAuth(req, res, next) {
  try {
    const token = getBearerToken(req);
    const sessionUser = await getSessionUser(token);

    req.authToken = token;
    req.user = {
      id: sessionUser.id,
      fullName: sessionUser.full_name,
      email: sessionUser.email,
      phone: sessionUser.phone,
      role: sessionUser.role,
      bio: sessionUser.bio,
      district: sessionUser.district,
      isActive: sessionUser.is_active,
      createdAt: sessionUser.created_at,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Not available for your role" });
    }

    return next();
  };
}
