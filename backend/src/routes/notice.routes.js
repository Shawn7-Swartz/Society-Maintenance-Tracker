import { Router } from "express";

import { getNotices } from "../controllers/notice.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, getNotices);

export default router;
