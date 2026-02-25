import express from "express";
import User from "../models/User.js";
import Song from "../models/Song.js";
import Article from "../models/Article.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import { authorizeAdmin } from "../middleware/authorizeAdmin.js";

const router = express.Router();

router.use(authenticateJWT, authorizeAdmin);

router.get("/stats", async (req, res) => {
  try {
    const usersCount = await User.countDocuments();
    const songsCount = await Song.countDocuments();
    const articlesCount = await Article.countDocuments();

    // 👉 nếu CHƯA có hệ thống tracking thì tạm để 0
    const visitsCount = 0;

    res.json({
      users: usersCount,
      songs: songsCount,
      articles: articlesCount,
      visits: visitsCount,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Không thể lấy thống kê" });
  }
});

export default router;
