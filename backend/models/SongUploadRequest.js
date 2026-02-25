// models/SongUploadRequest.js
import mongoose from "mongoose";

const songUploadRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    artist: {
      type: String,
      required: true,
      trim: true,
    },

    genres: [{ type: String }],

    audioUrl: {
      type: String,
      required: true,
    },

    coverUrl: {
      type: String,
    },

    /* ⭐ PREMIUM FLAG (USER ĐỀ XUẤT) */
    isPremium: {
      type: Boolean,
      default: false,
    },

    /* ADMIN DUYỆT */
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    adminNote: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model(
  "SongUploadRequest",
  songUploadRequestSchema
);
