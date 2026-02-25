import jwt from "jsonwebtoken";
import Song from "../models/Song.js";

export const protectAudio = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Chưa đăng nhập" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const song = await Song.findOne({
      audioUrl: req.path,
    });

    if (!song) return next(); // file khác

    if (song.isPremium && decoded.role === "user") {
      return res
        .status(403)
        .json({ message: "Bài hát Premium" });
    }

    next();
  } catch {
    res.status(401).json({ message: "Không có quyền" });
  }
};