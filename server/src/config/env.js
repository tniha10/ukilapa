import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT) || 3001;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN;
const DATABASE_URL = process.env.DATABASE_URL;
const DB_SSL = process.env.DB_SSL === "true";
const ADMIN_NAME = process.env.ADMIN_NAME;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const AI_SERVICE_URL = process.env.AI_SERVICE_URL;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;

if (!FRONTEND_ORIGIN) {
  throw new Error("FRONTEND_ORIGIN is required");
}

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is required");
}

export const env = {
  PORT,
  FRONTEND_ORIGIN,
  DATABASE_URL,
  DB_SSL,
  ADMIN_NAME,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  AI_SERVICE_URL,
  GOOGLE_CLIENT_ID,
};
