// routes/favoriteRoutes.js
import express from "express";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import {
  addFavorite,
  removeFavorite,
  getFavorites,
} from "../controllers/favoriteController.js";

const router = express.Router();

router.get("/", authenticateJWT, getFavorites);
router.post("/:songId", authenticateJWT, addFavorite);
router.delete("/:songId", authenticateJWT, removeFavorite);

export default router;
