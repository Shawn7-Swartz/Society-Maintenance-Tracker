import bcrypt from "bcryptjs";

import { pool } from "../config/db.js";
import { createUser, findUserByEmail, toPublicUser } from "../models/user.model.js";

const adminName = process.env.ADMIN_NAME || "Society Admin";
const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;

async function createAdmin() {
  if (!adminEmail || !adminPassword) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set before running create-admin");
  }

  if (adminPassword.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters");
  }

  const existingUser = await findUserByEmail(adminEmail);

  if (existingUser) {
    console.log("Admin/user already exists:", toPublicUser(existingUser));
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  const admin = await createUser({
    name: adminName,
    email: adminEmail,
    passwordHash,
    role: "admin"
  });

  console.log("Admin created:", toPublicUser(admin));
}

createAdmin()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
