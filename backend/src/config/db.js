import pg from "pg";

import { env } from "./env.js";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: env.databaseUrl || undefined
});

export async function query(text, params = []) {
  const result = await pool.query(text, params);
  return result;
}

export async function testDatabaseConnection() {
  if (!env.databaseUrl) {
    console.warn("DATABASE_URL is not set. Database routes will fail until it is configured.");
    return;
  }

  await pool.query("SELECT 1");
  console.log("Database connection verified");
}
