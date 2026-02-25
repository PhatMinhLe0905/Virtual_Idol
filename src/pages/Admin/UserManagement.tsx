// src/pages/Admin/UserManagement.tsx
import React, { useEffect, useState } from "react";
import axios from "axios";

/* ================= CONFIG ================= */
const BACKEND_URL = "http://localhost:5000";
const USER_API = `${BACKEND_URL}/api/admin/users`;

/* ================= TYPES ================= */
export interface User {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  provider: "local" | "google" | "facebook";
  createdAt: string;
}

/* ================= COMPONENT ================= */
const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  /* ================= AUTH ================= */
  const authHeader = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("admin_token")}`,
    },
  });

  /* ================= LOAD USERS ================= */
  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get<User[]>(USER_API, authHeader());
      setUsers(res.data);
    } catch (err) {
      console.error("Load users failed", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  /* ================= RENDER ================= */
  return (
    <div className="bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-6">
        Danh sách người dùng
      </h2>

      {loading ? (
        <p className="text-gray-500">Đang tải...</p>
      ) : (
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Tên</th>
              <th className="p-2 border">Email</th>
              <th className="p-2 border">Provider</th>
              <th className="p-2 border">Role</th>
              <th className="p-2 border">Ngày tạo</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="hover:bg-gray-50">
                <td className="p-2 border">
                  {user.name || "-"}
                </td>

                <td className="p-2 border">
                  {user.email}
                </td>

                <td className="p-2 border capitalize">
                  {user.provider}
                </td>

                <td className="p-2 border">
                  <span
                    className={`px-2 py-1 rounded text-sm ${
                      user.role === "admin"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {user.role}
                  </span>
                </td>

                <td className="p-2 border text-sm text-gray-600">
                  {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default UserManagement;
