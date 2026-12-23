import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT) || 3001;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN;

if (!FRONTEND_ORIGIN) {
  throw new Error("FRONTEND_ORIGIN is required");
}

export const env = {
  PORT,
  FRONTEND_ORIGIN,
};
