import express from "express";
import User from "../models/User.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import { authorizeAdmin } from "../middleware/authorizeAdmin.js";

const router = express.Router();

/* ================= ADMIN GUARD ================= */
router.use(authenticateJWT, authorizeAdmin);

/* ================= GET ALL USERS ================= */
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select(
      "name email role provider createdAt"
    );

    res.json(users);
  } catch (err) {
    console.error("Get users error:", err);
    res.status(500).json({
      message: "Không thể lấy danh sách user",
    });
  }
});

export default router;
