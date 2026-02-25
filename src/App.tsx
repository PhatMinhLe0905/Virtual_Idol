import { Routes, Route, Navigate } from "react-router-dom";

/* ================= PUBLIC ================= */

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

/* ================= MUSIC ================= */

import HomeMusic from "./pages/HomeMusic";
import SectionPage from "./pages/SectionPage";

/* ================= USER DASHBOARD ================= */

import DashboardChatBox from "./pages/DashboardChatbox";

/* ================= ADMIN ================= */

import AdminLogin from "./pages/Admin/AdminLogin";
import AdminLayout from "./pages/Admin/AdminLayout";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import SongManagement from "./pages/Admin/SongManagement";
import ArticleManagement from "./pages/Admin/ArticleManagement";
import UserManagement from "./pages/Admin/UserManagement";
import AdminRoute from "./routes/AdminRoute";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

/* ================= APP ================= */

function App() {
  return (
    <Routes>
      {/* ========= PUBLIC ========= */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* ========= MUSIC ========= */}
      <Route path="/home-music" element={<HomeMusic />}>
        {/* default */}
        <Route index element={<Navigate to="home" replace />} />

        {/* tabs */}
        <Route path="home" element={null} />
        <Route path="search" element={null} />
        <Route path="favorites" element={null} />
        <Route path="playlist" element={null} />
        <Route path="account" element={null} />

        {/* section */}
        <Route path="section/:key" element={<SectionPage />} />
      </Route>

      {/* ========= USER DASHBOARD ========= */}
      <Route path="/chatbox" element={<DashboardChatBox />} />

      {/* ========= ADMIN LOGIN ========= */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* ========= ADMIN (PROTECTED) ========= */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="songs" element={<SongManagement />} />
        <Route path="articles" element={<ArticleManagement />} />
        <Route path="users" element={<UserManagement />} />
      </Route>
    </Routes>
  );
}

export default App;
