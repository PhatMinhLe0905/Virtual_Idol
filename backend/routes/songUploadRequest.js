import express from "express";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import {
  createSongUploadRequest,
  getAllUploadRequests,
  reviewUploadRequest,
} from "../controllers/songUploadRequestController.js";

const router = express.Router();

/* ================= USER ================= */

// User gửi yêu cầu upload
router.post("/", authenticateJWT, createSongUploadRequest);

/* ================= ADMIN ================= */

// Admin xem tất cả request
router.get("/", authenticateJWT, getAllUploadRequests);

// Admin duyệt / từ chối
router.put("/:id/review", authenticateJWT, reviewUploadRequest);

export default router;
