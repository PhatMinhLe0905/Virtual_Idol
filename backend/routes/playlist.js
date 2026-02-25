import express from "express";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import {
  getPlaylists,
  createPlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist,
  renamePlaylist,
  deletePlaylist,
} from "../controllers/playlistController.js";

const router = express.Router();

router.get("/", authenticateJWT, getPlaylists);
router.post("/", authenticateJWT, createPlaylist);
router.put("/:playlistId", authenticateJWT, renamePlaylist);
router.delete("/:playlistId", authenticateJWT, deletePlaylist);

router.post("/:playlistId/songs/:songId", authenticateJWT, addSongToPlaylist);
router.delete(
  "/:playlistId/songs/:songId",
  authenticateJWT,
  removeSongFromPlaylist
);

export default router;
