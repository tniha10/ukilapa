import crypto from "node:crypto";
import { pool } from "../config/db.js";
import { env } from "../config/env.js";
import { hashPassword } from "../shared/password.js";

async function run() {
  const name = String(env.ADMIN_NAME || "").trim();
  const email = String(env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(env.ADMIN_PASSWORD || "");

  if (!name || !email || !password) {
    throw new Error("ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD are required");
  }

  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters");
  }

  const passwordHash = hashPassword(password);
  const id = crypto.randomUUID();

  const result = await pool.query(
    `
      INSERT INTO users (id, full_name, email, password_hash, role)
      VALUES ($1, $2, $3, $4, 'admin')
      ON CONFLICT (email) DO NOTHING
      RETURNING id, email
    `,
    [id, name, email, passwordHash]
  );

  if (result.rowCount === 0) {
    console.log("Admin user already exists.");
  } else {
    console.log(`Admin user created: ${result.rows[0].email}`);
  }
}

run()
  .catch((error) => {
    console.error("Admin seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
