import User from "../models/User.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { sendResetEmail } from "../utils/sendEmail.js";

/* ================= JWT ================= */
const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role || "user",
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

/* ================= PASSWORD ================= */
const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, salt, 1000, 64, "sha512")
    .toString("hex");
  return { salt, hash };
};

const verifyPassword = (password, salt, hash) => {
  const verify = crypto
    .pbkdf2Sync(password, salt, 1000, 64, "sha512")
    .toString("hex");
  return verify === hash;
};

/* ================= REGISTER ================= */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Thiếu email hoặc password" });
    }

    const existed = await User.findOne({ email, provider: "local" });
    if (existed) {
      // Nếu user đã tồn tại bằng Google
      if (existed.provider !== "local") {
        return res.status(400).json({
          message: "Email đã đăng ký bằng Google/Facebook. Vui lòng đăng nhập bằng mạng xã hội.",
        });
      }

      return res.status(400).json({ message: "Email đã tồn tại" });
    }

    const { salt, hash } = hashPassword(password);

    const user = await User.create({
      name,
      email,
      passwordHash: hash,
      salt,
      provider: "local",
      role: "user",
    });

    const token = generateToken(user);

    res.json({
      message: "Đăng ký thành công",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || null,
        provider: user.provider,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email, provider: "local" });

    if (!user) {
      return res.json({
        message: "Nếu email tồn tại, link reset sẽ được gửi",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");

    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
    await user.save();

    const resetLink = `http://localhost:5173/reset-password/${token}`;

    try {
      await sendResetEmail(user.email, resetLink);
    } catch (mailErr) {
      console.error("MAIL ERROR:", mailErr.message);
      // ❗ KHÔNG return 500
    }

    res.json({
      message: "Nếu email tồn tại, link reset sẽ được gửi",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({
        message: "Mật khẩu phải có ít nhất 6 ký tự",
      });
    }
    const token = req.params.token.trim();
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res
        .status(400)
        .json({ message: "Link không hợp lệ hoặc đã hết hạn" });
    }

    const { salt, hash } = hashPassword(password);

    user.passwordHash = hash;
    user.salt = salt;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.json({ message: "Đổi mật khẩu thành công" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= LOGIN ================= */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, provider: "local" });
    if (!user) {
      return res.status(400).json({ message: "Sai email hoặc mật khẩu" });
    }

    const valid = verifyPassword(password, user.salt, user.passwordHash);
    if (!valid) {
      return res.status(400).json({ message: "Sai email hoặc mật khẩu" });
    }

    const token = generateToken(user);

    res.json({
      message: "Đăng nhập thành công",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || null,
        provider: user.provider,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= SOCIAL SUCCESS ================= */
export const socialLoginSuccess = (req, res) => {
  if (!req.user) {
    return res.redirect("http://localhost:5173/login?error=auth_failed");
  }

  const token = generateToken(req.user);

  res.redirect(`http://localhost:5173/home-music?token=${token}`);
};
