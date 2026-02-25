import express from "express";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import {
  uploadSongAudio,
  uploadSongCover,
} from "../middleware/uploadMiddleware.js";
import {
  getSongs,
  createSong,
  updateSong,
  deleteSong,
  playSong,
  getMyUploadedSongs,
} from "../controllers/songController.js";
import { getMySongRating, rateSong } from "../controllers/ratingController.js";
const router = express.Router();

/* ================= CRUD ================= */
router.get("/", getSongs);
router.get("/play/:id", authenticateJWT, playSong);
router.get("/my", authenticateJWT, getMyUploadedSongs);
router.post("/", authenticateJWT, createSong);
router.put("/:id", authenticateJWT, updateSong);
router.delete("/:id", authenticateJWT, deleteSong);

/* ================= UPLOAD ================= */

// Upload MP3
router.post(
  "/upload",
  authenticateJWT,
  uploadSongAudio.single("file"),
  (req, res) => {
    res.json({
      audioUrl: `/uploads/songs/${req.file.filename}`,
    });
  }
);

// Upload Cover
router.post(
  "/upload-cover",
  authenticateJWT,
  uploadSongCover.single("file"),
  (req, res) => {
    res.json({
      coverUrl: `/uploads/covers/${req.file.filename}`,
    });
  }
);

/* ⭐ Rating */
router.post("/rate", authenticateJWT, rateSong);
router.get("/:id/my-rating", authenticateJWT, getMySongRating);
export default router;
