import { query } from "../config/db.js";

export async function getDashboardStats() {
  const [statusResult, categoryResult, overdueResult] = await Promise.all([
    query(
      `SELECT status, COUNT(*)::INTEGER AS count
       FROM complaints
       GROUP BY status
       ORDER BY status`
    ),
    query(
      `SELECT category, COUNT(*)::INTEGER AS count
       FROM complaints
       GROUP BY category
       ORDER BY count DESC, category`
    ),
    query(
      `SELECT COUNT(*)::INTEGER AS count
       FROM complaints c
       CROSS JOIN settings s
       WHERE c.status != 'Resolved'
         AND c.created_at < NOW() - (s.overdue_threshold_days || ' days')::INTERVAL`
    )
  ]);

  return {
    byStatus: statusResult.rows,
    byCategory: categoryResult.rows,
    overdueCount: overdueResult.rows[0]?.count || 0
  };
}

export async function getSettings() {
  const result = await query(
    `SELECT overdue_threshold_days
     FROM settings
     WHERE id = 1`
  );

  return result.rows[0] || { overdue_threshold_days: 7 };
}

export async function updateSettings({ overdueThresholdDays }) {
  const result = await query(
    `UPDATE settings
     SET overdue_threshold_days = $1
     WHERE id = 1
     RETURNING overdue_threshold_days`,
    [overdueThresholdDays]
  );

  return result.rows[0];
}

export async function listResidentEmails() {
  const result = await query(
    `SELECT name, email
     FROM users
     WHERE role = 'resident'
     ORDER BY created_at ASC`
  );

  return result.rows;
}
