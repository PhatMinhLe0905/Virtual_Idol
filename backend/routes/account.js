// routes/account.js
import express from "express";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import {
  getAccountInfo,
  changePassword,
  addRecentlyPlayed,
} from "../controllers/accountController.js";

const router = express.Router();

router.get("/", authenticateJWT, getAccountInfo);
router.post("/change-password", authenticateJWT, changePassword);
router.post(
  "/recently-played/:songId",
  authenticateJWT,
  addRecentlyPlayed
);

export default router;
