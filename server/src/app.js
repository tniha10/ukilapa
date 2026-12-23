import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import healthRoutes from "./features/health/health.routes.js";
import { errorHandler, notFoundHandler } from "./shared/errorHandler.js";

const app = express();

app.use(
  cors({
    origin: env.FRONTEND_ORIGIN,
  })
);
app.use(express.json());

app.use("/api", healthRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
