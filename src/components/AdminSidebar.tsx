import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Music, Users, FileText } from "lucide-react";

const AdminSidebar: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { label: "Quản lý bài hát", icon: <Music />, path: "/admin/songs" },
    { label: "Quản lý bài viết", icon: <FileText />, path: "/admin/articles" },
    { label: "Người dùng", icon: <Users />, path: "/admin/users" },
  ];

  return (
    <aside className="w-64 bg-gray-900 text-white p-6 flex flex-col">
      {/* ✅ CLICK VỀ DASHBOARD */}
      <Link to="/admin" className="mb-8">
        <h1 className="text-2xl font-bold hover:text-gray-300 transition">
          Admin Panel
        </h1>
      </Link>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-2 p-2 rounded hover:bg-gray-800 transition ${
              location.pathname.startsWith(item.path) ? "bg-gray-800" : ""
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default AdminSidebar;
