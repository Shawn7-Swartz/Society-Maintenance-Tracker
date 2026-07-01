import { validationResult } from "express-validator";

import { listResidentEmails } from "../models/admin.model.js";
import { createNotice, listNotices } from "../models/notice.model.js";
import { sendImportantNoticeEmail } from "../services/email.service.js";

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

export async function getNotices(_req, res, next) {
  try {
    const notices = await listNotices();
    return res.json({ notices });
  } catch (error) {
    return next(error);
  }
}

export async function postNotice(req, res, next) {
  try {
    if (validationFailed(req, res)) return;

    const notice = await createNotice({
      title: req.body.title,
      message: req.body.message,
      isImportant: Boolean(req.body.isImportant),
      createdBy: req.user.id
    });

    if (notice.is_important) {
      const residents = await listResidentEmails();
      await sendImportantNoticeEmail({ residents, notice });
    }

    return res.status(201).json({ notice });
  } catch (error) {
    return next(error);
  }
}
