import nodemailer from "nodemailer";

import { env } from "../config/env.js";

function isEmailConfigured() {
  return env.email.host && env.email.user && env.email.pass;
}

function createTransport() {
  return nodemailer.createTransport({
    host: env.email.host,
    port: env.email.port,
    secure: env.email.port === 465,
    auth: {
      user: env.email.user,
      pass: env.email.pass
    }
  });
}

export async function sendEmail({ to, subject, text }) {
  if (!isEmailConfigured()) {
    console.warn(`Email skipped because SMTP is not configured. Subject: ${subject}`);
    return { skipped: true };
  }

  const transporter = createTransport();

  await transporter.sendMail({
    from: env.email.from,
    to,
    subject,
    text
  });

  return { skipped: false };
}

export async function sendStatusChangeEmail({ complaint }) {
  return sendEmail({
    to: complaint.resident_email,
    subject: `Complaint status updated: ${complaint.status}`,
    text: [
      `Hello ${complaint.resident_name},`,
      "",
      `Your complaint in category "${complaint.category}" is now marked as "${complaint.status}".`,
      complaint.resolved_at ? "This complaint is now closed." : "You can log in to view the full status history.",
      "",
      "Society Maintenance Tracker"
    ].join("\n")
  });
}

export async function sendImportantNoticeEmail({ residents, notice }) {
  if (!residents.length) return { skipped: true };

  return sendEmail({
    to: residents.map((resident) => resident.email).join(","),
    subject: `Important notice: ${notice.title}`,
    text: [
      "Hello,",
      "",
      notice.title,
      "",
      notice.message,
      "",
      "Society Maintenance Tracker"
    ].join("\n")
  });
}
