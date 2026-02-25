import jwt from "jsonwebtoken";
import User from "../models/User.js";

/* ================= AUTHENTICATE JWT ================= */
export const authenticateJWT = async (req, res, next) => {
  try {
    /* ===== CHECK HEADER ===== */
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Chưa đăng nhập",
      });
    }

    const token = authHeader.split(" ")[1];

    /* ===== VERIFY TOKEN ===== */
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded?.userId) {
      return res.status(401).json({
        message: "Token không hợp lệ",
      });
    }

    /* ===== LOAD USER ===== */
    const user = await User.findById(decoded.userId).select(
      "_id role isPremium premiumExpiresAt"
    );

    if (!user) {
      return res.status(401).json({
        message: "User không tồn tại",
      });
    }

    /* ===== CHECK PREMIUM EXPIRE ===== */
    if (
      user.role === "premium" &&
      user.premiumExpiresAt &&
      user.premiumExpiresAt < new Date()
    ) {
      user.role = "user";
      user.premiumExpiresAt = null;
      await user.save();
    }

    /* ===== ATTACH USER (CHUẨN HOÁ) ===== */
    req.user = {
      _id: user._id.toString(),
      role: user.role,
    };

    next();
  } catch (err) {
    console.error("JWT Error:", err.message);
    return res.status(401).json({
      message: "Token không hợp lệ hoặc đã hết hạn",
    });
  }
};

