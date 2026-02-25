import multer from "multer";
import path from "path";
import fs from "fs";

/* ================= HELPERS ================= */
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const safeName = (name) =>
  name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9.-]/g, "");

/* ================= SONG AUDIO ================= */
const songAudioStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/songs";
    ensureDir(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${safeName(file.originalname)}`);
  },
});

/* ================= SONG COVER ================= */
const songCoverStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/covers";
    ensureDir(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${safeName(file.originalname)}`);
  },
});

/* ================= ARTICLE COVER ================= */
const articleCoverStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/articles";
    ensureDir(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${safeName(file.originalname)}`);
  },
});

/* ================= EXPORT ================= */
export const uploadSongAudio = multer({ storage: songAudioStorage });
export const uploadSongCover = multer({ storage: songCoverStorage });
export const uploadArticleCover = multer({ storage: articleCoverStorage });
