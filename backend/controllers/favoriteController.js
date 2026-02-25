import User from "../models/User.js";

/* =========================
   GET FAVORITES
========================= */
export const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("favorites");

    res.json(user.favorites || []);
  } catch (err) {
    console.error("Get favorites error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   ADD FAVORITE
========================= */
export const addFavorite = async (req, res) => {
  try {
    const { songId } = req.params;

    const user = await User.findById(req.user._id);

    if (!user.favorites.includes(songId)) {
      user.favorites.push(songId);
      await user.save();
    }

    res.json({ message: "Added to favorites" });
  } catch (err) {
    console.error("Add favorite error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   REMOVE FAVORITE
========================= */
export const removeFavorite = async (req, res) => {
  try {
    const { songId } = req.params;

    const user = await User.findById(req.user._id);

    user.favorites = user.favorites.filter(
      (id) => id.toString() !== songId
    );

    await user.save();

    res.json({ message: "Removed from favorites" });
  } catch (err) {
    console.error("Remove favorite error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
