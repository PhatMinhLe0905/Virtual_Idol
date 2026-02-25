import User from "../models/User.js";
import crypto from "crypto";

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, salt, 1000, 64, "sha512")
    .toString("hex");
  return { salt, hash };
};

const initAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "Admin";

  if (!email || !password) {
    console.warn("⚠️ ADMIN_EMAIL or ADMIN_PASSWORD not set");
    return;
  }

  const exists = await User.findOne({ email, role: "admin" });
  if (exists) {
    console.log("✅ Admin already exists");
    return;
  }

  const { salt, hash } = hashPassword(password);

  await User.create({
    name,
    email,
    passwordHash: hash,
    salt,
    role: "admin",
    provider: "local",
  });

  console.log("🚀 Default admin created:", email);
};

export default initAdmin;
