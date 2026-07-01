import { validationResult } from "express-validator";

import {
  createComplaint,
  getComplaintById,
  getComplaintNotificationDetails,
  listAdminComplaints,
  listResidentComplaints,
  updateComplaintPriority,
  updateComplaintStatus
} from "../models/complaint.model.js";
import { sendStatusChangeEmail } from "../services/email.service.js";
import { uploadComplaintPhoto } from "../services/upload.service.js";

function validationFailed(req, res) {
  const errors = validationResult(req);

  if (errors.isEmpty()) return false;

  res.status(400).json({
    message: "Validation failed",
    errors: errors.array().map((error) => ({
      field: error.path,
      message: error.msg
    }))
  });
  return true;
}

export async function createResidentComplaint(req, res, next) {
  try {
    if (validationFailed(req, res)) return;

    const photoUrl = await uploadComplaintPhoto(req.file);
    const complaint = await createComplaint({
      residentId: req.user.id,
      category: req.body.category,
      description: req.body.description,
      photoUrl
    });

    return res.status(201).json({ complaint });
  } catch (error) {
    return next(error);
  }
}

export async function getMyComplaints(req, res, next) {
  try {
    const complaints = await listResidentComplaints(req.user.id);
    return res.json({ complaints });
  } catch (error) {
    return next(error);
  }
}

export async function getComplaintDetails(req, res, next) {
  try {
    const complaint = await getComplaintById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const ownsComplaint = complaint.resident_id === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!ownsComplaint && !isAdmin) {
      return res.status(403).json({ message: "You cannot view this complaint" });
    }

    return res.json({ complaint });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminComplaints(req, res, next) {
  try {
    if (validationFailed(req, res)) return;

    const complaints = await listAdminComplaints({
      category: req.query.category,
      status: req.query.status,
      dateFrom: req.query.dateFrom,
      dateTo: req.query.dateTo
    });

    return res.json({ complaints });
  } catch (error) {
    return next(error);
  }
}

export async function changeComplaintPriority(req, res, next) {
  try {
    if (validationFailed(req, res)) return;

    const complaint = await updateComplaintPriority({
      complaintId: req.params.id,
      priority: req.body.priority
    });

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const notificationComplaint = await getComplaintNotificationDetails(complaint.id);
    await sendStatusChangeEmail({ complaint: notificationComplaint });

    return res.json({ complaint });
  } catch (error) {
    return next(error);
  }
}

export async function changeComplaintStatus(req, res, next) {
  try {
    if (validationFailed(req, res)) return;

    const complaint = await updateComplaintStatus({
      complaintId: req.params.id,
      actorId: req.user.id,
      newStatus: req.body.status,
      note: req.body.note
    });

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    return res.json({ complaint });
  } catch (error) {
    return next(error);
  }
}
