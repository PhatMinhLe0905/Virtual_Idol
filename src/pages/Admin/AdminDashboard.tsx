import React, { useEffect, useState } from "react";
import axios from "axios";

const BACKEND_URL = "http://localhost:5000";
const STATS_API = `${BACKEND_URL}/api/admin/stats`;

interface Stats {
  users: number;
  songs: number;
  articles: number;
  visits: number;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);

  const authHeader = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("admin_token")}`,
    },
  });

  const loadStats = async () => {
    try {
      const res = await axios.get<Stats>(STATS_API, authHeader());
      setStats(res.data);
    } catch (err) {
      console.error("Load stats failed", err);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (!stats) {
    return <p className="text-gray-500">Đang tải thống kê...</p>;
  }

  return (
    <>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        Admin Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard label="Người dùng" value={stats.users} />
        <StatCard label="Bài hát" value={stats.songs} />
        <StatCard label="Bài viết" value={stats.articles} />
        <StatCard label="Lượt truy cập" value={stats.visits} />
      </div>
    </>
  );
};

const StatCard = ({
  label,
  value,
}: {
  label: string;
  value: number;
}) => (
  <div className="bg-white p-4 rounded shadow text-center">
    <p className="text-2xl font-bold">{value}</p>
    <p className="text-gray-500">{label}</p>
  </div>
);

export default AdminDashboard;
