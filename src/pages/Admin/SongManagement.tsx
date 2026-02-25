import React, { useEffect, useState } from "react";
import axios from "axios";

/* ================= TYPES ================= */
export interface Song {
  _id: string;
  title: string;
  artist: string;
  audioUrl: string;
  coverUrl?: string;
  genres: string[];
  isPremium?: boolean;
}

interface SongUploadRequest {
  _id: string;
  title: string;
  artist: string;
  genres: string[];
  audioUrl: string;
  coverUrl?: string;
  isPremium: boolean;
  status: "pending" | "approved" | "rejected";
  adminNote?: string;
  user: {
    _id: string;
    email: string;
  };
  createdAt: string;
}

/* ================= CONFIG ================= */
const API = "http://localhost:5000/api/songs";
const BACKEND_URL = "http://localhost:5000";

/* ================= COMPONENT ================= */
const SongManagement: React.FC = () => {
  const token = localStorage.getItem("admin_token");

  const [songs, setSongs] = useState<Song[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [uploadingMp3, setUploadingMp3] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const REQUEST_API = "http://localhost:5000/api/song-requests";

  const [requests, setRequests] = useState<SongUploadRequest[]>([]);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [showAllRequests, setShowAllRequests] = useState(false);

  const [form, setForm] = useState({
    title: "",
    artist: "",
    genres: "",
    audioUrl: "",
    coverUrl: "",
    isPremium: false,
  });


  /* ================= LOAD ================= */
  const fetchSongs = async () => {
    const res = await axios.get<Song[]>(API);
    setSongs(res.data || []);
  };

  useEffect(() => {
    fetchSongs();
  }, []);

  /* ================= UPLOAD MP3 ================= */
  const uploadMp3 = async (file: File) => {
    if (!token) return alert("Bạn chưa đăng nhập");

    const data = new FormData();
    data.append("file", file);

    setUploadingMp3(true);
    try {
      const res = await axios.post(`${API}/upload`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setForm((f) => ({ ...f, audioUrl: res.data.audioUrl }));
    } catch {
      alert("Upload MP3 thất bại");
    } finally {
      setUploadingMp3(false);
    }
  };

  /* ================= UPLOAD COVER ================= */
  const uploadCover = async (file: File) => {
    if (!token) return alert("Bạn chưa đăng nhập");

    const data = new FormData();
    data.append("file", file);

    setUploadingCover(true);
    try {
      const res = await axios.post(`${API}/upload-cover`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setForm((f) => ({ ...f, coverUrl: res.data.coverUrl }));
    } catch {
      alert("Upload cover thất bại");
    } finally {
      setUploadingCover(false);
    }
  };

  /* ================= SUBMIT ================= */
  const submit = async () => {
    if (!form.title || !form.artist || !form.audioUrl) {
      return alert("Thiếu dữ liệu bắt buộc");
    }

    const payload = {
      title: form.title,
      artist: form.artist,
      audioUrl: form.audioUrl,
      coverUrl: form.coverUrl || undefined,
      isPremium: form.isPremium,
      genres: form.genres
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean),
    };

    if (editingId) {
      await axios.put(`${API}/${editingId}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } else {
      await axios.post(API, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
    }

    resetForm();
    fetchSongs();
  };

  const editSong = (s: Song) => {
    setEditingId(s._id);
    setForm({
      title: s.title,
      artist: s.artist,
      genres: s.genres.join(", "),
      audioUrl: s.audioUrl,
      coverUrl: s.coverUrl || "",
      isPremium: s.isPremium ?? false,
    });
  };

  const deleteSong = async (id: string) => {
    if (!confirm("Xóa bài hát này?")) return;
    await axios.delete(`${API}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchSongs();
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ title: "", artist: "", genres: "", audioUrl: "", coverUrl: "", isPremium: false });
  };

  const fetchUploadRequests = async () => {
    if (!token) return;
    const res = await axios.get<SongUploadRequest[]>(REQUEST_API, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setRequests(res.data || []);
  };

  const reviewRequest = async (
    id: string,
    status: "approved" | "rejected"
  ) => {
    await axios.put(
      `${REQUEST_API}/${id}/review`,
      { status, adminNote },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setAdminNote("");
    setReviewingId(null);
    fetchUploadRequests();
    fetchSongs(); // nếu approved → có bài mới
  };

  useEffect(() => {
    fetchSongs();
    fetchUploadRequests();
  }, []);
  const latestRequests = requests.slice(0, 3);
  /* ================= UI ================= */
  return (
    <div className="p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-6">
        {editingId ? "✏️ Sửa bài hát" : "➕ Thêm bài hát"}
      </h2>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="space-y-3">
          <input
            className="border p-2 rounded w-full"
            placeholder="Tên bài hát"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            className="border p-2 rounded w-full"
            placeholder="Nghệ sĩ"
            value={form.artist}
            onChange={(e) => setForm({ ...form, artist: e.target.value })}
          />
          <input
            className="border p-2 rounded w-full"
            placeholder="Genres (chill, us-uk, sad,...)"
            value={form.genres}
            onChange={(e) => setForm({ ...form, genres: e.target.value })}
          />
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isPremium}
              onChange={(e) =>
                setForm({ ...form, isPremium: e.target.checked })
              }
            />
            <span className="font-medium text-yellow-600">
              🌟 Bài hát Premium
            </span>
          </label>
        </div>

        <div className="space-y-4">
          <div className="border rounded p-4">
            <p className="font-semibold mb-2">🎧 MP3</p>
            <input
              type="file"
              accept="audio/mpeg"
              onChange={(e) => e.target.files && uploadMp3(e.target.files[0])}
            />
            {uploadingMp3 && <p className="text-blue-500">Uploading...</p>}
            {form.audioUrl && <p className="text-green-600">✔ Đã upload</p>}
          </div>

          <div className="border rounded p-4">
            <p className="font-semibold mb-2">🖼 Cover</p>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => e.target.files && uploadCover(e.target.files[0])}
            />
            {uploadingCover && <p className="text-blue-500">Uploading...</p>}
            {form.coverUrl && (
              <img
                src={`${BACKEND_URL}${form.coverUrl}`}
                className="w-32 h-32 object-cover rounded mt-2"
              />
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <button
          onClick={submit}
          className="bg-blue-600 text-white px-6 py-2 rounded"
        >
          {editingId ? "💾 Cập nhật" : "➕ Thêm"}
        </button>
        {editingId && (
          <button onClick={resetForm} className="text-gray-500">
            Hủy
          </button>
        )}
      </div>
      {/* ================= UPLOAD REQUESTS ================= */}
      <div className="mt-10">
        <h2 className="text-2xl font-bold mb-4">
          📩 Yêu cầu upload nhạc từ người dùng
        </h2>

        {requests.length === 0 ? (
          <p className="text-gray-500 italic">
            Không có yêu cầu nào
          </p>
        ) : (
          <table className="w-full border">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">User</th>
                <th className="border p-2">Bài hát</th>
                <th className="border p-2">Premium</th>
                <th className="border p-2">Trạng thái</th>
                <th className="border p-2">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {latestRequests.map((r) => (
                <tr key={r._id}>
                  <td className="border p-2">
                    {r.user?.email}
                  </td>

                  <td className="border p-2">
                    <div className="font-semibold">{r.title}</div>
                    <div className="text-sm text-gray-500">
                      {r.artist}
                    </div>
                    <audio
                      controls
                      src={`${BACKEND_URL}${r.audioUrl}`}
                      className="mt-1 w-40"
                    />
                  </td>

                  <td className="border p-2 text-center">
                    {r.isPremium ? "👑 Premium" : "Free"}
                  </td>

                  <td className="border p-2 text-center">
                    {r.status === "pending" && (
                      <span className="text-orange-500 font-semibold">
                        Chờ duyệt
                      </span>
                    )}
                    {r.status === "approved" && (
                      <span className="text-green-600 font-semibold">
                        Đã duyệt
                      </span>
                    )}
                    {r.status === "rejected" && (
                      <span className="text-red-500 font-semibold">
                        Từ chối
                      </span>
                    )}
                  </td>

                  <td className="border p-2">
                    {r.status === "pending" ? (
                      <div className="flex flex-col gap-2">
                        <textarea
                          placeholder="Ghi chú cho user (tuỳ chọn)"
                          className="border rounded p-1 text-sm"
                          value={reviewingId === r._id ? adminNote : ""}
                          onChange={(e) => {
                            setReviewingId(r._id);
                            setAdminNote(e.target.value);
                          }}
                        />

                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              reviewRequest(r._id, "approved")
                            }
                            className="bg-green-500 text-white px-3 py-1 rounded"
                          >
                            Duyệt
                          </button>
                          <button
                            onClick={() =>
                              reviewRequest(r._id, "rejected")
                            }
                            className="bg-red-500 text-white px-3 py-1 rounded"
                          >
                            Từ chối
                          </button>
                        </div>
                      </div>
                    ) : (
                      <span className="text-gray-400 italic">
                        Đã xử lý
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {requests.length > 3 && (
          <div className="mt-3 text-right">
            <button
              onClick={() => setShowAllRequests(true)}
              className="text-blue-600 hover:underline font-medium"
            >
              Xem tất cả yêu cầu upload
            </button>
          </div>
        )}
      </div>

      <table className="w-full border mt-10">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2">Cover</th>
            <th className="border p-2">Title</th>
            <th className="border p-2">Artist</th>
            <th className="border p-2">Genres</th>
            <th className="border p-2">Premium</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {songs.map((s) => (
            <tr key={s._id}>
              <td className="border p-2">
                {s.coverUrl && (
                  <img
                    src={`${BACKEND_URL}${s.coverUrl}`}
                    className="w-12 h-12 object-cover rounded"
                  />
                )}
              </td>
              <td className="border p-2">{s.title}</td>
              <td className="border p-2">{s.artist}</td>
              <td className="border p-2">{s.genres.join(", ")}</td>
              <td className="border p-2 text-center">
                {s.isPremium ? (
                  <span className="text-yellow-600 font-bold">🌟 Premium</span>
                ) : (
                  <span className="text-gray-500">Free</span>
                )}
              </td>
              <td className="border p-2 space-x-2">
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => editSong(s)}
                    className="bg-yellow-400 text-white px-2 py-1 rounded"
                  >
                    Sửa
                  </button>

                  <button
                    onClick={() => deleteSong(s._id)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    Xóa
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {showAllRequests && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white w-[90%] max-w-6xl rounded shadow-lg p-6 relative max-h-[80vh] overflow-y-auto">
            
            <h3 className="text-2xl font-bold mb-4">
              📋 Tất cả yêu cầu upload nhạc
            </h3>

            <button
              onClick={() => setShowAllRequests(false)}
              className="absolute top-3 right-4 text-gray-500 hover:text-black text-xl"
            >
              ✖
            </button>

            <table className="w-full border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-2">User</th>
                  <th className="border p-2">Bài hát</th>
                  <th className="border p-2">Premium</th>
                  <th className="border p-2">Trạng thái</th>
                  <th className="border p-2">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r._id}>
                    <td className="border p-2">{r.user?.email}</td>

                    <td className="border p-2">
                      <div className="font-semibold">{r.title}</div>
                      <div className="text-sm text-gray-500">{r.artist}</div>
                      <audio
                        controls
                        src={`${BACKEND_URL}${r.audioUrl}`}
                        className="mt-1 w-40"
                      />
                    </td>

                    <td className="border p-2 text-center">
                      {r.isPremium ? "👑 Premium" : "Free"}
                    </td>

                    <td className="border p-2 text-center">
                      {r.status === "pending" && (
                        <span className="text-orange-500 font-semibold">
                          Chờ duyệt
                        </span>
                      )}
                      {r.status === "approved" && (
                        <span className="text-green-600 font-semibold">
                          Đã duyệt
                        </span>
                      )}
                      {r.status === "rejected" && (
                        <span className="text-red-500 font-semibold">
                          Từ chối
                        </span>
                      )}
                    </td>

                    <td className="border p-2">
                      {r.status === "pending" ? (
                        <div className="flex flex-col gap-2">
                          <textarea
                            className="border rounded p-1 text-sm"
                            placeholder="Ghi chú cho user"
                            value={reviewingId === r._id ? adminNote : ""}
                            onChange={(e) => {
                              setReviewingId(r._id);
                              setAdminNote(e.target.value);
                            }}
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => reviewRequest(r._id, "approved")}
                              className="bg-green-500 text-white px-3 py-1 rounded"
                            >
                              Duyệt
                            </button>
                            <button
                              onClick={() => reviewRequest(r._id, "rejected")}
                              className="bg-red-500 text-white px-3 py-1 rounded"
                            >
                              Từ chối
                            </button>
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">
                          Đã xử lý
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SongManagement;
