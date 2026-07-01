import { pool, query } from "../config/db.js";

export async function createComplaint({ residentId, category, description, photoUrl }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const complaintResult = await client.query(
      `INSERT INTO complaints (resident_id, category, description, photo_url)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [residentId, category, description, photoUrl]
    );

    const complaint = complaintResult.rows[0];

    await client.query(
      `INSERT INTO complaint_history (complaint_id, actor_id, old_status, new_status, note)
       VALUES ($1, $2, NULL, $3, $4)`,
      [complaint.id, residentId, complaint.status, "Complaint created"]
    );

    await client.query("COMMIT");
    return complaint;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function listResidentComplaints(residentId) {
  const result = await query(
    `SELECT c.*,
            COALESCE(
              json_agg(ch ORDER BY ch.created_at ASC)
              FILTER (WHERE ch.id IS NOT NULL),
              '[]'
            ) AS history
     FROM complaints c
     LEFT JOIN complaint_history ch ON ch.complaint_id = c.id
     WHERE c.resident_id = $1
     GROUP BY c.id
     ORDER BY c.created_at DESC`,
    [residentId]
  );

  return result.rows;
}

export async function getComplaintById(id) {
  const result = await query(
    `SELECT c.*, u.name AS resident_name, u.email AS resident_email,
            COALESCE(
              json_agg(
                json_build_object(
                  'id', ch.id,
                  'oldStatus', ch.old_status,
                  'newStatus', ch.new_status,
                  'note', ch.note,
                  'createdAt', ch.created_at,
                  'actorName', actor.name,
                  'actorRole', actor.role
                )
                ORDER BY ch.created_at ASC
              ) FILTER (WHERE ch.id IS NOT NULL),
              '[]'
            ) AS history
     FROM complaints c
     JOIN users u ON u.id = c.resident_id
     LEFT JOIN complaint_history ch ON ch.complaint_id = c.id
     LEFT JOIN users actor ON actor.id = ch.actor_id
     WHERE c.id = $1
     GROUP BY c.id, u.name, u.email`,
    [id]
  );

  return result.rows[0] || null;
}

export async function getComplaintNotificationDetails(id) {
  const result = await query(
    `SELECT c.*, u.name AS resident_name, u.email AS resident_email
     FROM complaints c
     JOIN users u ON u.id = c.resident_id
     WHERE c.id = $1`,
    [id]
  );

  return result.rows[0] || null;
}

export async function listAdminComplaints({ category, status, dateFrom, dateTo }) {
  const filters = [];
  const values = [];

  if (category) {
    values.push(category);
    filters.push(`c.category = $${values.length}`);
  }

  if (status) {
    values.push(status);
    filters.push(`c.status = $${values.length}`);
  }

  if (dateFrom) {
    values.push(dateFrom);
    filters.push(`c.created_at >= $${values.length}`);
  }

  if (dateTo) {
    values.push(dateTo);
    filters.push(`c.created_at <= $${values.length}`);
  }

  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

  const result = await query(
    `SELECT c.*, u.name AS resident_name, u.email AS resident_email,
            (c.status != 'Resolved' AND c.created_at < NOW() - (s.overdue_threshold_days || ' days')::INTERVAL) AS is_overdue
     FROM complaints c
     JOIN users u ON u.id = c.resident_id
     CROSS JOIN settings s
     ${whereClause}
     ORDER BY is_overdue DESC,
              CASE c.priority WHEN 'High' THEN 3 WHEN 'Medium' THEN 2 ELSE 1 END DESC,
              c.created_at DESC`,
    values
  );

  return result.rows;
}

export async function updateComplaintPriority({ complaintId, priority }) {
  const result = await query(
    `UPDATE complaints
     SET priority = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING *`,
    [priority, complaintId]
  );

  return result.rows[0] || null;
}

export async function updateComplaintStatus({ complaintId, actorId, newStatus, note }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const currentResult = await client.query(
      `SELECT * FROM complaints WHERE id = $1 FOR UPDATE`,
      [complaintId]
    );
    const current = currentResult.rows[0];

    if (!current) {
      await client.query("ROLLBACK");
      return null;
    }

    if (current.status === "Resolved") {
      const error = new Error("Resolved complaints are closed and cannot be updated");
      error.statusCode = 400;
      throw error;
    }

    const updatedResult = await client.query(
      `UPDATE complaints
       SET status = $1,
           updated_at = NOW(),
           resolved_at = CASE WHEN $1 = 'Resolved' THEN NOW() ELSE resolved_at END
       WHERE id = $2
       RETURNING *`,
      [newStatus, complaintId]
    );

    await client.query(
      `INSERT INTO complaint_history (complaint_id, actor_id, old_status, new_status, note)
       VALUES ($1, $2, $3, $4, $5)`,
      [complaintId, actorId, current.status, newStatus, note || null]
    );

    await client.query("COMMIT");
    return updatedResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
