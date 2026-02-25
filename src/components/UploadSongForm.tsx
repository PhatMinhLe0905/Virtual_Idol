import React, { useState } from "react";
import axios from "axios";

const UploadSongForm: React.FC = () => {
  const token = localStorage.getItem("token");

  const [uploadingMp3, setUploadingMp3] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    artist: "",
    genres: "",
    audioUrl: "",
    coverUrl: "",
    isPremium: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  /* ================= UPLOAD MP3 ================= */
  const uploadMp3 = async (file: File) => {
    try {
      setUploadingMp3(true);

      const data = new FormData();
      data.append("file", file);

      const res = await axios.post(
        "http://localhost:5000/api/songs/upload",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setForm(prev => ({ ...prev, audioUrl: res.data.audioUrl }));
    } catch {
      alert("❌ Upload MP3 thất bại");
    } finally {
      setUploadingMp3(false);
    }
  };

  /* ================= UPLOAD COVER ================= */
  const uploadCover = async (file: File) => {
    try {
      setUploadingCover(true);

      const data = new FormData();
      data.append("file", file);

      const res = await axios.post(
        "http://localhost:5000/api/songs/upload-cover",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setForm(prev => ({ ...prev, coverUrl: res.data.coverUrl }));
    } catch {
      alert("❌ Upload ảnh thất bại");
    } finally {
      setUploadingCover(false);
    }
  };

  /* ================= SUBMIT REQUEST ================= */
  const submit = async () => {
    if (!form.title || !form.artist || !form.audioUrl) {
      return alert("❌ Thiếu dữ liệu bắt buộc");
    }

    try {
      setSubmitting(true);

      await axios.post(
        "http://localhost:5000/api/song-requests",
        {
          title: form.title,
          artist: form.artist,
          genres: form.genres
            .split(",")
            .map((g) => g.trim())
            .filter(Boolean),
          audioUrl: form.audioUrl,
          coverUrl: form.coverUrl,
          isPremium: form.isPremium,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("✅ Đã gửi yêu cầu upload, chờ admin duyệt 🎵");

      setForm({
        title: "",
        artist: "",
        genres: "",
        audioUrl: "",
        coverUrl: "",
        isPremium: false,
      });
    } catch {
      alert("❌ Gửi yêu cầu thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow p-8 space-y-6">
      <h2 className="text-3xl font-bold">🎵 Gửi yêu cầu upload bài hát</h2>

      <input
        name="title"
        value={form.title}
        onChange={handleChange}
        placeholder="Tên bài hát"
        className="w-full border rounded px-4 py-2"
      />

      <input
        name="artist"
        value={form.artist}
        onChange={handleChange}
        placeholder="Nghệ sĩ"
        className="w-full border rounded px-4 py-2"
      />

      <input
        name="genres"
        value={form.genres}
        onChange={handleChange}
        placeholder="Thể loại (pop, rock, chill...)"
        className="w-full border rounded px-4 py-2"
      />

      {/* MP3 */}
      <div>
        <label className="font-semibold block mb-2">🎧 File MP3</label>
        <input
          type="file"
          accept="audio/*"
          onChange={(e) =>
            e.target.files && uploadMp3(e.target.files[0])
          }
        />
        {uploadingMp3 && (
          <p className="text-sm text-gray-500 mt-1">Đang upload MP3...</p>
        )}
        {form.audioUrl && (
          <audio controls src={form.audioUrl} className="mt-2 w-full" />
        )}
      </div>

      {/* COVER */}
      <div>
        <label className="font-semibold block mb-2">🖼 Ảnh bìa</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) =>
            e.target.files && uploadCover(e.target.files[0])
          }
        />
        {uploadingCover && (
          <p className="text-sm text-gray-500 mt-1">Đang upload ảnh...</p>
        )}
        {form.coverUrl && (
          <img
            src={form.coverUrl}
            className="w-32 h-32 mt-2 rounded object-cover"
          />
        )}
      </div>

      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          name="isPremium"
          checked={form.isPremium}
          onChange={handleChange}
        />
        <span className="font-semibold">
          Đánh dấu là bài hát Premium 👑
        </span>
      </label>

      <button
        onClick={submit}
        disabled={submitting}
        className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white py-3 rounded-full font-semibold"
      >
        📩 Gửi yêu cầu upload
      </button>
    </div>
  );
};

export default UploadSongForm;
