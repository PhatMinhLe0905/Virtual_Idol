import express from "express";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import { uploadArticleCover } from "../middleware/uploadMiddleware.js";
import {
  getArticles,
  createArticle,
  updateArticle,
  deleteArticle,
} from "../controllers/articleController.js";

const router = express.Router();

router.get("/", getArticles);

router.post(
  "/",
  authenticateJWT,
  uploadArticleCover.single("cover"),
  createArticle
);

router.put(
  "/:id",
  authenticateJWT,
  uploadArticleCover.single("cover"),
  updateArticle
);

router.delete("/:id", authenticateJWT, deleteArticle);

export default router;
