import { Router } from "express";

import { getMe, login, register } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { loginValidator, registerValidator } from "../validators/auth.validators.js";

const router = Router();

router.post("/register", registerValidator, register);

router.post("/login", loginValidator, login);

router.get("/me", requireAuth, getMe);

export default router;
