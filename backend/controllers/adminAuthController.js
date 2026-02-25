import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";

const hashPassword = (password, salt) =>
  crypto
    .pbkdf2Sync(password, salt, 1000, 64, "sha512")
    .toString("hex");

export const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({
    email,
    role: "admin",
    provider: "local",
  });

  if (!user) {
    return res.status(403).json({ message: "Không có quyền admin" });
  }

  const hashed = hashPassword(password, user.salt);
  if (hashed !== user.passwordHash) {
    return res.status(401).json({ message: "Sai mật khẩu" });
  }

  const token = jwt.sign(
    {
      userId: user._id,
      role: user.role, // 🔥 admin
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({
    token,
    user: {
      _id: user._id,
      email: user.email,
      role: user.role,
    },
  });
};
