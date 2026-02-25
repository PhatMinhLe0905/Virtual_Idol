import React, { useEffect, useState } from "react";
import axios from "axios";

/* ================= TYPES ================= */
export interface Article {
  _id: string;
  title: string;
  content: string;
  cover?: string;
  createdAt: string;
}

/* ================= CONFIG ================= */
const API = "http://localhost:5000/api/articles";
const BACKEND_URL = "http://localhost:5000";

/* ================= COMPONENT ================= */
const ArticleManagement: React.FC = () => {
  const token = localStorage.getItem("admin_token");

  const [articles, setArticles] = useState<Article[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  const [form, setForm] = useState({ title: "", content: "" });

  /* ================= LOAD ================= */
  const fetchArticles = async () => {
    const res = await axios.get<Article[]>(API);
    setArticles(res.data || []);
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  /* ================= SUBMIT ================= */
  const submit = async () => {
    if (!token) return alert("Chưa đăng nhập");
    if (!form.title || !form.content) return alert("Thiếu dữ liệu");

    const data = new FormData();
    data.append("title", form.title);
    data.append("content", form.content);
    if (coverFile) data.append("cover", coverFile);

    if (editingId) {
      await axios.put(`${API}/${editingId}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } else {
      await axios.post(API, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
    }

    resetForm();
    fetchArticles();
  };

  const editArticle = (a: Article) => {
    setEditingId(a._id);
    setForm({ title: a.title, content: a.content });
    setCoverFile(null);
  };

  const deleteArticle = async (id: string) => {
    if (!confirm("Xóa bài viết này?")) return;
    await axios.delete(`${API}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchArticles();
  };

  const resetForm = () => {
    setEditingId(null);
    setCoverFile(null);
    setForm({ title: "", content: "" });
  };

  /* ================= UI ================= */
  return (
    <div className="p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-6">
        {editingId ? "✏️ Sửa bài viết" : "➕ Thêm bài viết"}
      </h2>

      <div className="space-y-4 mb-6">
        <input
          className="border p-2 rounded w-full"
          placeholder="Tiêu đề"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />

        <div className="border rounded p-4">
          <p className="font-semibold mb-2">🖼 Ảnh cover</p>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
          />
        </div>

        <textarea
          className="border p-2 rounded w-full h-48"
          placeholder="Nội dung"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
        />
      </div>

      <div className="flex gap-4 mb-8">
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

      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2">Cover</th>
            <th className="border p-2">Tiêu đề</th>
            <th className="border p-2">Ngày tạo</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {articles.map((a) => (
            <tr key={a._id}>
              <td className="border p-2">
                {a.cover && (
                  <img
                    src={`${BACKEND_URL}${a.cover}`}
                    className="w-16 h-16 object-cover rounded"
                  />
                )}
              </td>
              <td className="border p-2">{a.title}</td>
              <td className="border p-2">
                {new Date(a.createdAt).toLocaleDateString()}
              </td>
              <td className="border p-2 space-x-2">
                <button
                  onClick={() => editArticle(a)}
                  className="bg-yellow-400 text-white px-2 py-1 rounded"
                >
                  Sửa
                </button>
                <button
                  onClick={() => deleteArticle(a._id)}
                  className="bg-red-500 text-white px-2 py-1 rounded"
                >
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ArticleManagement;
