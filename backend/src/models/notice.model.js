import { query } from "../config/db.js";

export async function createNotice({ title, message, isImportant, createdBy }) {
  const result = await query(
    `INSERT INTO notices (title, message, is_important, created_by)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [title, message, isImportant, createdBy]
  );

  return result.rows[0];
}

export async function listNotices() {
  const result = await query(
    `SELECT n.*, u.name AS created_by_name
     FROM notices n
     LEFT JOIN users u ON u.id = n.created_by
     ORDER BY n.is_important DESC, n.created_at DESC`
  );

  return result.rows;
}
