import User from "../models/User.js";
import crypto from "crypto";

/* ================= PASSWORD UTILS ================= */

const verifyPassword = (password, salt, hash) => {
  const verify = crypto
    .pbkdf2Sync(password, salt, 1000, 64, "sha512")
    .toString("hex");
  return verify === hash;
};

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, salt, 1000, 64, "sha512")
    .toString("hex");
  return { salt, hash };
};

/* ================= GET ACCOUNT INFO ================= */
/**
 * GET /api/account
 * Header: Authorization: Bearer <token>
 */
export const getAccountInfo = async (req, res) => {
  try {
    // ⚠️ req.user PHẢI tồn tại (được set từ authenticateJWT)
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findById(req.user._id)
      .populate("recentlyPlayed.song")
      .select(
        "name email provider favorites playlists recentlyPlayed avatar role"
      );

    if (!user) {
      return res.status(404).json({ message: "User không tồn tại" });
    }

    res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        provider: user.provider,
        role: user.role,
      },
      favoritesCount: user.favorites?.length || 0,
      playlistCount: user.playlists?.length || 0, // ✅ FIX TRẮNG TRANG
      totalPlayed: user.recentlyPlayed?.length || 0,
      recentlyPlayed: (user.recentlyPlayed || [])
        .sort((a, b) => b.playedAt - a.playedAt)
        .slice(0, 10)
        .map((item) => item.song)
        .filter(Boolean),
    });
  } catch (err) {
    console.error("❌ Get account error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= CHANGE PASSWORD ================= */
/**
 * POST /api/account/change-password
 * Body: { oldPassword, newPassword }
 */
export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!oldPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Thiếu mật khẩu cũ hoặc mới" });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User không tồn tại" });
    }

    if (user.provider !== "local") {
      return res.status(400).json({
        message: "Tài khoản Google/Facebook không có mật khẩu",
      });
    }

    const valid = verifyPassword(
      oldPassword,
      user.salt,
      user.passwordHash
    );

    if (!valid) {
      return res.status(400).json({ message: "Mật khẩu cũ không đúng" });
    }

    const { salt, hash } = hashPassword(newPassword);
    user.salt = salt;
    user.passwordHash = hash;
    await user.save();

    res.json({ message: "Đổi mật khẩu thành công" });
  } catch (err) {
    console.error("❌ Change password error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const addRecentlyPlayed = async (req, res) => {
  try {
    const { songId } = req.params;

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Xóa bài trùng nếu đã nghe trước đó
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { recentlyPlayed: { song: songId } },
    });

    // Thêm bài mới lên đầu danh sách
    await User.findByIdAndUpdate(req.user._id, {
      $push: {
        recentlyPlayed: {
          $each: [{ song: songId }],
          $position: 0,
          $slice: 10, // chỉ giữ 10 bài gần nhất
        },
      },
    });

    res.json({ success: true });
  } catch (err) {
    console.error("❌ Add recently played error:", err);
    res.status(500).json({ message: "Server error" });
  }
};