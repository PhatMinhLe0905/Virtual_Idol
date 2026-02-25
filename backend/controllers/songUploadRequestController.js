import SongUploadRequest from "../models/SongUploadRequest.js";
import Song from "../models/Song.js";

/* =====================================================
   USER: GỬI YÊU CẦU UPLOAD BÀI HÁT
===================================================== */
export const createSongUploadRequest = async (req, res) => {
  try {
    const userId = req.user._id;

    const {
      title,
      artist,
      genres,
      audioUrl,
      coverUrl,
      isPremium = false,
    } = req.body;

    /* ===== VALIDATE ===== */
    if (!title || !artist || !audioUrl) {
      return res.status(400).json({
        message: "Thiếu dữ liệu bắt buộc",
      });
    }

    const request = await SongUploadRequest.create({
      user: userId,
      title,
      artist,
      genres,
      audioUrl,
      coverUrl,
      isPremium,
    });

    res.status(201).json({
      message: "🎵 Đã gửi yêu cầu upload, chờ admin duyệt",
      request,
    });
  } catch (err) {
    console.error("Create upload request error:", err);
    res.status(500).json({
      message: "Lỗi server",
    });
  }
};

/* =====================================================
   ADMIN: LẤY DANH SÁCH REQUEST
===================================================== */
export const getAllUploadRequests = async (req, res) => {
  try {
    const requests = await SongUploadRequest.find()
      .populate("user", "email role")
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

/* =====================================================
   ADMIN: DUYỆT / TỪ CHỐI
===================================================== */
export const reviewUploadRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Trạng thái không hợp lệ",
      });
    }

    const request = await SongUploadRequest.findById(id);
    if (!request) {
      return res.status(404).json({
        message: "Không tìm thấy yêu cầu",
      });
    }

    /* ===== APPROVE ===== */
    if (status === "approved") {
      const song = await Song.create({
        title: request.title,
        artist: request.artist,
        genres: request.genres,
        audioUrl: request.audioUrl,
        coverUrl: request.coverUrl,
        isPremium: request.isPremium,
        uploadedBy: request.user,
      });

      request.status = "approved";
      request.adminNote = adminNote;

      await request.save();

      return res.json({
        message: "✅ Đã duyệt và tạo bài hát",
        song,
      });
    }

    /* ===== REJECT ===== */
    request.status = "rejected";
    request.adminNote = adminNote;
    await request.save();

    res.json({
      message: "❌ Đã từ chối yêu cầu",
    });
  } catch (err) {
    console.error("Review request error:", err);
    res.status(500).json({
      message: "Lỗi server",
    });
  }
};
