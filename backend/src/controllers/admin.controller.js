import { validationResult } from "express-validator";

import { getDashboardStats, getSettings, updateSettings } from "../models/admin.model.js";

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

export async function getDashboard(_req, res, next) {
  try {
    const dashboard = await getDashboardStats();
    return res.json({ dashboard });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminSettings(_req, res, next) {
  try {
    const settings = await getSettings();
    return res.json({ settings });
  } catch (error) {
    return next(error);
  }
}

export async function patchAdminSettings(req, res, next) {
  try {
    if (validationFailed(req, res)) return;

    const settings = await updateSettings({
      overdueThresholdDays: req.body.overdueThresholdDays
    });

    return res.json({ settings });
  } catch (error) {
    return next(error);
  }
}
