// backend/index.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import passport from "passport";
import connectDB from "./config/db.js";

import "./config/passport.js";

import authRoutes from "./routes/auth.js";
import songRoutes from "./routes/song.js";
import articleRoutes from "./routes/article.js";
import favoriteRoutes from "./routes/favorite.js";
import playlistRoutes from "./routes/playlist.js";
import accountRoutes from "./routes/account.js";
import chatRoutes from "./routes/chat.js";
import userAIRoutes from "./routes/user.js";
import adminUserRoutes from "./routes/adminUser.js";
import adminStatsRoutes from "./routes/adminStats.js";
import aiSearchRoute from "./routes/aiSearch.js";
import premiumRoutes from "./routes/premium.js";
import songUploadRequestRoutes from "./routes/songUploadRequest.js";

dotenv.config();
connectDB();

const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

// ================= STATIC FILES =================
// Serve tất cả các uploads
app.use("/uploads", express.static("uploads"));

// ================= ROUTES =================
app.use("/api/auth", authRoutes);
app.use("/api/songs", songRoutes);
app.use("/api/song-requests", songUploadRequestRoutes);

app.use("/api/articles", articleRoutes);

app.use("/api/favorites", favoriteRoutes);

app.use("/api/playlists", playlistRoutes);

app.use("/api/account", accountRoutes);

app.use("/api/ai-search", aiSearchRoute);

/* ================= PREMIUM ================= */
app.use("/api/premium", premiumRoutes);

/* ================= CHAT AI (ADD) ================= */
app.use("/api/chat", chatRoutes);
app.use("/api/user", userAIRoutes);

app.use("/api/admin", adminUserRoutes);
app.use("/api/admin", adminStatsRoutes);
// ================= TEST =================
app.get("/", (req, res) => {
  res.send("🚀 Server is running");
});

// ================= START SERVER =================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend running at http://localhost:${PORT}`);
});
