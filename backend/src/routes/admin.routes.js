import { Router } from "express";

import {
  getAdminSettings,
  getDashboard,
  patchAdminSettings
} from "../controllers/admin.controller.js";
import {
  changeComplaintPriority,
  changeComplaintStatus,
  getAdminComplaints
} from "../controllers/complaint.controller.js";
import { postNotice } from "../controllers/notice.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { updateSettingsValidator } from "../validators/admin.validators.js";
import {
  adminComplaintFilterValidator,
  updatePriorityValidator,
  updateStatusValidator
} from "../validators/complaint.validators.js";
import { createNoticeValidator } from "../validators/notice.validators.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/complaints", adminComplaintFilterValidator, getAdminComplaints);

router.patch("/complaints/:id/status", updateStatusValidator, changeComplaintStatus);

router.patch("/complaints/:id/priority", updatePriorityValidator, changeComplaintPriority);

router.get("/dashboard", getDashboard);

router.get("/settings", getAdminSettings);

router.patch("/settings", updateSettingsValidator, patchAdminSettings);

router.post("/notices", createNoticeValidator, postNotice);

export default router;
