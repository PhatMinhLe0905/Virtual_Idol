// models/User.js
import mongoose from "mongoose";

/* ================= PLAYLIST ================= */
const playlistSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    songs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Song",
      },
    ],
  },
  {
    timestamps: true,
  }
);

/* ================= RECENTLY PLAYED ================= */
const recentlyPlayedSchema = new mongoose.Schema(
  {
    song: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Song",
      required: true,
    },
    playedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: false,
  }
);

/* ================= USER ================= */
const userSchema = new mongoose.Schema(
  {
    /* ===== BASIC INFO ===== */
    name: {
      type: String,
      trim: true,
      default: "",
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      index: true,
      unique: true,
      sparse: true,
    },

    avatar: {
      type: String,
      default: "",
    },

    /* ===== LOCAL AUTH ===== */
    passwordHash: {
      type: String,
      default: "",
    },
    salt: {
      type: String,
      default: "",
    },

    /* ===== SOCIAL AUTH ===== */
    provider: {
      type: String,
      enum: ["local", "google", "facebook"],
      default: "local",
    },

    providerId: {
      type: String,
      index: true,
      default: "",
    },

    resetPasswordToken: {
      type: String,
      default: "",
    },
    resetPasswordExpires: {
      type: Date,
    },

    /* ===== ROLE ===== */
    role: {
      type: String,
      enum: ["user", "premium", "admin"],
      default: "user",
    },
    
    /* ===== PREMIUM / SUBSCRIPTION ===== */

    premiumExpiresAt: {
      type: Date,
      default: null,
    },

    premiumPlan: {
      type: String,
      enum: ["monthly", "yearly"],
      default: null,
    },

    /* ===== FAVORITES ===== */
    favorites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Song",
      },
    ],

    /* ===== PLAYLISTS ===== */
    playlists: {
      type: [playlistSchema],
      default: [],
    },

    /* ===== RECENTLY PLAYED ===== */
    recentlyPlayed: {
      type: [recentlyPlayedSchema],
      default: [],
    },

    /* ===== AI MODEL INFO (✨ THÊM MỚI) ===== */
    aiName: {
      type: String,
      default: "AI",
      trim: true,
    },

    personality: {
      type: String,
      enum: ["default", "funny", "calm"],
      default: "default",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("User", userSchema);
