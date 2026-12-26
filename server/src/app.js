import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import healthRoutes from "./features/health/health.routes.js";
import authRoutes from "./features/auth/auth.routes.js";
import incidentRoutes from "./features/incidents/incidents.routes.js";
import profileRoutes from "./features/profile/profile.routes.js";
import dashboardRoutes from "./features/dashboard/dashboard.routes.js";
import caseRoutes from "./features/cases/cases.routes.js";
import lawyerRoutes from "./features/lawyers/lawyers.routes.js";
import consultationRoutes from "./features/consultations/consultations.routes.js";
import referralRoutes from "./features/referrals/referrals.routes.js";
import userRoutes from "./features/users/users.routes.js";
import resourceRoutes from "./features/resources/resources.routes.js";
import assistantRoutes from "./features/assistant/assistant.routes.js";
import communityRoutes from "./features/community/community.routes.js";
import { errorHandler, notFoundHandler } from "./shared/errorHandler.js";

const app = express();

app.use(
  cors({
    origin: env.FRONTEND_ORIGIN,
  })
);
app.use(express.json());

app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/cases", caseRoutes);
app.use("/api/lawyers", lawyerRoutes);
app.use("/api/consultations", consultationRoutes);
app.use("/api/referrals", referralRoutes);
app.use("/api/users", userRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/assistant", assistantRoutes);
app.use("/api/community", communityRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
