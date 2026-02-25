import Song from "../models/Song.js";

export const getSongs = async (req, res) => {
  try {
    const songs = await Song.find().sort({ createdAt: -1 });
    res.json(songs);
  } catch (err) {
    res.status(500).json({ message: "Lỗi lấy danh sách bài hát" });
  }
};

export const createSong = async (req, res) => {
  try {
    const { title, artist, audioUrl, coverUrl, genres, isPremium } = req.body;

    if (!title || !artist || !audioUrl) {
      return res.status(400).json({ message: "Thiếu dữ liệu bắt buộc" });
    }

    const song = new Song({
      title,
      artist,
      audioUrl,
      coverUrl,
      genres: Array.isArray(genres) ? genres : [],
      isPremium: isPremium === true || isPremium === "true",
    });

    await song.save();
    res.json(song);
  } catch (err) {
    res.status(500).json({ message: "Lỗi tạo bài hát" });
  }
   console.log("REQ BODY:", req.body);
};

export const updateSong = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, artist, audioUrl, coverUrl, genres, isPremium } = req.body;

    const song = await Song.findByIdAndUpdate(
      id,
      {
        title,
        artist,
        audioUrl,
        coverUrl,
        genres: Array.isArray(genres) ? genres : [],
        isPremium: isPremium === true || isPremium === "true",
      },
      { new: true }
    );

    res.json(song);
  } catch (err) {
    res.status(500).json({ message: "Lỗi cập nhật bài hát" });
  }
};

export const deleteSong = async (req, res) => {
  const { id } = req.params;
  await Song.findByIdAndDelete(id);
  res.json({ message: "Deleted" });
};

export const playSong = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ message: "Bài hát không tồn tại" });
    }

    // 🔒 CHẶN FREE USER
    if (song.isPremium && req.user.role === "user") {
      return res.status(403).json({
        message: "Bài hát này chỉ dành cho tài khoản Premium",
        code: "PREMIUM_REQUIRED",
      });
    }

    res.json(song);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

export const getMyUploadedSongs = async (req, res) => {
  try {
    const userId = req.user._id;

    const songs = await Song.find({
      uploadedBy: userId,
    }).sort({ createdAt: -1 });

    res.json(songs);
  } catch (err) {
    console.error("Get my uploaded songs error:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};