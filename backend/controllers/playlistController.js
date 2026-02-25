// controllers/playlistController.js
import User from "../models/User.js";

/* ================= GET PLAYLISTS ================= */
export const getPlaylists = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate(
      "playlists.songs"
    );

    if (!user) {
      return res.status(404).json({ message: "User không tồn tại" });
    }

    res.json(user.playlists);
  } catch (err) {
    res.status(500).json({ message: "Lỗi load playlist" });
  }
};

/* ================= CREATE PLAYLIST ================= */
export const createPlaylist = async (req, res) => {
  try {
    const { name } = req.body;

    const user = await User.findById(req.user._id);
    user.playlists.push({ name, songs: [] });

    await user.save();
    res.json(user.playlists);
  } catch (err) {
    res.status(500).json({ message: "Không tạo được playlist" });
  }
};

/* ================= RENAME PLAYLIST ================= */
export const renamePlaylist = async (req, res) => {
  try {
    const { playlistId } = req.params;
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Tên playlist không hợp lệ" });
    }

    const user = await User.findById(req.user._id);
    const playlist = user.playlists.id(playlistId);

    if (!playlist) {
      return res.status(404).json({ message: "Playlist không tồn tại" });
    }

    playlist.name = name.trim();
    await user.save();

    res.json({ message: "Đổi tên playlist thành công" });
  } catch (err) {
    res.status(500).json({ message: "Không đổi được tên playlist" });
  }
};

/* ================= DELETE PLAYLIST ================= */
export const deletePlaylist = async (req, res) => {
  try {
    const { playlistId } = req.params;

    const user = await User.findById(req.user._id);

    const playlist = user.playlists.id(playlistId);
    if (!playlist) {
      return res.status(404).json({ message: "Playlist không tồn tại" });
    }

    playlist.deleteOne();
    await user.save();

    res.json({ message: "Đã xoá playlist" });
  } catch (err) {
    res.status(500).json({ message: "Không xoá được playlist" });
  }
};

/* ================= ADD SONG ================= */
export const addSongToPlaylist = async (req, res) => {
  try {
    const { playlistId, songId } = req.params;

    const user = await User.findById(req.user._id);
    const playlist = user.playlists.id(playlistId);

    if (!playlist) {
      return res.status(404).json({ message: "Playlist không tồn tại" });
    }

    if (!playlist.songs.includes(songId)) {
      playlist.songs.push(songId);
    }

    await user.save();
    res.json({ message: "Đã thêm bài hát vào playlist" });
  } catch (err) {
    res.status(500).json({ message: "Không thêm được bài hát" });
  }
};

/* ================= REMOVE SONG ================= */
export const removeSongFromPlaylist = async (req, res) => {
  try {
    const { playlistId, songId } = req.params;

    const user = await User.findById(req.user._id);
    const playlist = user.playlists.id(playlistId);

    if (!playlist) {
      return res.status(404).json({ message: "Playlist không tồn tại" });
    }

    playlist.songs = playlist.songs.filter(
      (id) => id.toString() !== songId
    );

    await user.save();
    res.json({ message: "Đã xoá bài hát khỏi playlist" });
  } catch (err) {
    res.status(500).json({ message: "Không xoá được bài hát" });
  }
};
