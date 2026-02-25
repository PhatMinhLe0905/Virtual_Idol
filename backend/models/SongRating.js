import mongoose from "mongoose";

const SongRatingSchema = new mongoose.Schema(
  {
    song: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Song",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
  },
  { timestamps: true }
);

/* Mỗi user chỉ được rate 1 lần cho 1 bài */
SongRatingSchema.index({ song: 1, user: 1 }, { unique: true });

export default mongoose.model("SongRating", SongRatingSchema);
