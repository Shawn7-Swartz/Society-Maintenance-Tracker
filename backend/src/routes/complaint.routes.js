import { Router } from "express";

import {
  createResidentComplaint,
  getComplaintDetails,
  getMyComplaints
} from "../controllers/complaint.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { createComplaintValidator } from "../validators/complaint.validators.js";

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole("resident"),
  upload.single("photo"),
  createComplaintValidator,
  createResidentComplaint
);

router.get("/my", requireAuth, requireRole("resident"), getMyComplaints);

router.get("/:id", requireAuth, getComplaintDetails);

export default router;
