import Song from "../models/Song.js";
import SongRating from "../models/SongRating.js";

export const rateSong = async (req, res) => {
  try {
    const { songId, rating } = req.body;
    const userId = req.user._id;

    const numericRating = Number(rating);

    if (!songId || !numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: "Invalid rating data" });
    }

    const song = await Song.findById(songId);
    if (!song) {
      return res.status(404).json({ message: "Song not found" });
    }

    const existingRating = await SongRating.findOne({
      song: songId,
      user: userId,
    });

    /* ===== UPDATE RATING ===== */
    if (existingRating) {
      const oldRating = existingRating.rating;

      existingRating.rating = numericRating;
      await existingRating.save();

      song.ratingAvg =
        (song.ratingAvg * song.ratingCount - oldRating + numericRating) /
        song.ratingCount;

      await song.save();

      return res.json({
        message: "Rating updated",
        ratingAvg: song.ratingAvg,
        ratingCount: song.ratingCount,
        userRating: numericRating,
      });
    }

    /* ===== CREATE NEW RATING ===== */
    await SongRating.create({
      song: songId,
      user: userId,
      rating: numericRating,
    });

    song.ratingAvg =
      (song.ratingAvg * song.ratingCount + numericRating) /
      (song.ratingCount + 1);

    song.ratingCount += 1;

    await song.save();

    res.json({
      message: "Rating created",
      ratingAvg: song.ratingAvg,
      ratingCount: song.ratingCount,
      userRating: numericRating,
    });
  } catch (err) {
    console.error("Rate song error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMySongRating = async (req, res) => {
  try {
    const songId = req.params.id;
    const userId = req.user._id;

    const rating = await SongRating.findOne({
      song: songId,
      user: userId,
    });

    res.json({ rating: rating ? rating.rating : 0 });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
