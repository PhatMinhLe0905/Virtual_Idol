import express from "express";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import {
  upgradePremium,
} from "../controllers/premiumController.js";

const router = express.Router();

/* ===== NÂNG CẤP PREMIUM ===== */
router.post("/upgrade", authenticateJWT, upgradePremium);

export default router;
