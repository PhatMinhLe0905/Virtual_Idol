import React, { useState, useEffect } from "react";
import {
  User as UserIcon,
  LogOut,
  Music,
  Heart,
  Lock,
  X,
  ListMusic,
} from "lucide-react";
import { Song } from "@/types/Song";
import PaymentModal from "@/components/PaymentModal";
import UploadSongForm from "@/components/UploadSongForm";

/* ================= TYPES ================= */
export type AuthProvider = "local" | "google" | "facebook";

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  provider: AuthProvider;
  role: "user" | "premium" | "admin";
}

interface AccountTabProps {
  user: User;
  favoritesCount: number;
  totalPlayed: number;
  playlistCount: number;
  recentlyPlayed?: Song[];
  onLogout: () => void;
  onChangePassword?: (oldPass: string, newPass: string) => Promise<void>;
  onGoFavorites: () => void;
  onGoPlaylists: () => void;
  onGoUploadedSongs?: () => void;
  onGoUpload?: () => void;
  uploadedCount?: number;
}

/* ================= CONFIG ================= */
const BACKEND_URL = "http://localhost:5000";

/* ================= COMPONENT ================= */
const AccountTab: React.FC<AccountTabProps> = ({
  user,
  favoritesCount,
  playlistCount,
  recentlyPlayed = [],
  onLogout,
  onChangePassword,
  onGoFavorites,
  onGoPlaylists,

}) => {
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const isPremium = user.role === "premium" || user.role === "admin";
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadedSongs, setUploadedSongs] = useState<Song[]>([]);
  const [showAllUploaded, setShowAllUploaded] = useState(false);
  
/* ===== FETCH MY SONGS ===== */
  const fetchMySongs = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/songs/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      const fixed = data.map((song: Song) => ({
        ...song,
        coverUrl: song.coverUrl
          ? song.coverUrl.startsWith("http")
            ? song.coverUrl
            : `${BACKEND_URL}${song.coverUrl}`
          : "/default-cover.png",
        audioUrl: song.audioUrl.startsWith("http")
          ? song.audioUrl
          : `${BACKEND_URL}${song.audioUrl}`,
      }));

      setUploadedSongs(fixed);
    } catch (err) {
      console.error("Lỗi lấy nhạc đã upload", err);
    }
  };
  const isSocialLogin =
    user.provider === "google" || user.provider === "facebook";

  /* ===== AVATAR FIX (GG / FB) ===== */
  const avatarUrl =
    user.avatar && user.avatar.trim() !== ""
      ? user.avatar.replace("http://", "https://")
      : "https://api.dicebear.com/7.x/avataaars/svg?seed=music";

  const handleSubmitPassword = async () => {
    if (!oldPass || !newPass || !onChangePassword) return;
    await onChangePassword(oldPass, newPass);
    setOldPass("");
    setNewPass("");
    setShowPasswordModal(false);
  };

  const handleUpgradePremium = async () => {
    try {
      const token = localStorage.getItem("token");
      await fetch("http://localhost:5000/api/premium/upgrade", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      alert("🎉 Tài khoản đã được nâng cấp Premium");
      window.location.reload();
    } catch {
      alert("❌ Nâng cấp thất bại");
    }
  };

  useEffect(() => {
    if (!isPremium) return;
    fetchMySongs();
  }, [isPremium]);

  return (
    <div className="space-y-10">
      {/* ================= PROFILE ================= */}
      <div className="bg-white rounded-2xl shadow p-6 flex items-center gap-6">
        <img
          src={avatarUrl}
          alt="avatar"
          className="w-20 h-20 rounded-full object-cover"
          referrerPolicy="no-referrer"
        />

        <div className="flex-1">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <UserIcon /> {user.name || "Người dùng"}
          </h2>
          <p className="text-gray-500">{user.email}</p>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full"
        >
          <LogOut size={18} />
          Đăng xuất
        </button>
      </div>

      {/* ================= STATS ================= */}
      <div className="grid md:grid-cols-3 gap-6">
        <StatCardText
          icon={<Music />}
          text="10 bài hát đã nghe gần nhất"
          onClick={() => setShowHistoryModal(true)}
        />
        <StatCard
          icon={<Heart />}
          label="Yêu thích"
          value={favoritesCount}
          onClick={onGoFavorites}
        />
        <StatCard
          icon={<ListMusic />}
          label="Playlist"
          value={playlistCount}
          onClick={onGoPlaylists}
        />
      </div>

      {/* ================= UPLOADED SONGS ================= */}
      {isPremium && (
        <div className="bg-white rounded-2xl shadow p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Music className="text-purple-600" />
              <div>
                <h3 className="font-bold text-lg">Nhạc đã upload</h3>
                <p className="text-sm text-gray-500">
                  Quản lý các bài hát bạn đã đăng
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowUploadModal(true)}
              className="bg-purple-600 text-white px-4 py-2 rounded-full hover:bg-purple-700"
            >
              ➕ Upload nhạc
            </button>
          </div>

          {/* 👇 LIST PREVIEW */}
          {uploadedSongs.length === 0 ? (
            <p className="text-gray-400 mt-4">
              Bạn chưa upload bài hát nào
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {[...uploadedSongs]
                .sort(
                  (a, b) =>
                    new Date(b.createdAt!).getTime() -
                    new Date(a.createdAt!).getTime()
                )
                .slice(0, 3)
                .map((song) => (
                <li
                  key={song._id}
                  className="flex items-center gap-3 text-sm"
                >
                  <img
                    src={song.coverUrl?.trim() ? song.coverUrl : "/default-cover.png"}
                    onError={(e) =>
                      ((e.target as HTMLImageElement).src = "/default-cover.png")
                    }
                    className="w-10 h-10 rounded object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-medium">{song.title}</p>
                    <p className="text-gray-500">{song.artist}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* 👇 VIEW ALL */}
          <button
            onClick={() => setShowAllUploaded(true)}
            className="mt-4 text-purple-600 font-semibold hover:underline"
          >
            Xem tất cả ({uploadedSongs.length} bài)
          </button>
        </div>
      )}

      {!isPremium && (
        <div className="bg-gray-100 border border-dashed rounded-2xl p-6 text-center">
          <Lock className="mx-auto mb-2 text-gray-400" />
          <p className="font-semibold text-gray-600">
            Upload nhạc chỉ dành cho tài khoản Premium
          </p>
          <button
            onClick={() => setShowPremiumModal(true)}
            className="mt-3 text-orange-500 font-semibold hover:underline"
          >
            Nâng cấp ngay
          </button>
        </div>
      )}


      {/* ================= PREMIUM ================= */}
      <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-2xl shadow p-6 text-white">
        {isPremium ? (
          <div className="flex items-center gap-4">
            <div className="text-4xl">👑</div>
            <div>
              <h3 className="text-xl font-bold">Tài khoản Premium</h3>
              <p className="text-sm opacity-90">
                Bạn đang sử dụng đầy đủ các tính năng cao cấp
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Lock /> Tài khoản thường
              </h3>
              <p className="text-sm opacity-90">
                Nâng cấp Premium để nghe toàn bộ bài hát không giới hạn
              </p>
            </div>

            <button
              onClick={() => setShowPremiumModal(true)}
              className="bg-white text-orange-600 font-semibold px-6 py-2 rounded-full hover:scale-105 transition"
            >
              🚀 Nâng cấp Premium
            </button>
          </div>
        )}
      </div>

      {/* ================= SECURITY ================= */}
      <div className="bg-white rounded-2xl shadow p-6">
        {isSocialLogin ? (
          <div className="flex items-center gap-3 text-gray-500">
            <Lock />
            <span>
              Tài khoản đăng nhập bằng{" "}
              <b>{user.provider === "google" ? "Google" : "Facebook"}</b> nên
              không sử dụng mật khẩu.
            </span>
          </div>
        ) : (
          <button
            onClick={() => setShowPasswordModal(true)}
            className="flex items-center gap-3 hover:text-purple-600"
          >
            <Lock />
            <span className="font-semibold">Đổi mật khẩu</span>
          </button>
        )}
      </div>

      {/* ================= HISTORY MODAL ================= */}
      {showHistoryModal && (
        <Modal
          title="Lịch sử nghe gần đây"
          onClose={() => setShowHistoryModal(false)}
        >
          {recentlyPlayed.length === 0 ? (
            <p className="text-gray-400 text-center py-6">
              Chưa có lịch sử nghe
            </p>
          ) : (
            <ul className="space-y-3">
              {recentlyPlayed.map((song) => (
                <li key={song._id} className="flex items-center gap-3">
                  <img
                    src={song.coverUrl}
                    alt={song.title}
                    className="w-10 h-10 rounded object-cover"
                  />
                  <div>
                    <p className="font-medium">{song.title}</p>
                    <p className="text-sm text-gray-500">{song.artist}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}

      {/* ================= PASSWORD MODAL ================= */}
      {showPasswordModal && (
        <Modal
          title="Đổi mật khẩu"
          onClose={() => setShowPasswordModal(false)}
        >
          <input
            type="password"
            placeholder="Mật khẩu cũ"
            value={oldPass}
            onChange={(e) => setOldPass(e.target.value)}
            className="w-full border rounded px-4 py-2"
          />
          <input
            type="password"
            placeholder="Mật khẩu mới"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            className="w-full border rounded px-4 py-2"
          />

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setShowPasswordModal(false)}
              className="px-4 py-2 rounded-full border"
            >
              Hủy
            </button>
            <button
              onClick={handleSubmitPassword}
              className="px-4 py-2 rounded-full bg-purple-600 text-white"
            >
              Xác nhận
            </button>
          </div>
        </Modal>
      )}

      {/* ================= PREMIUM INFO MODAL ================= */}
      {showPremiumModal && (
        <Modal
          title="Nâng cấp tài khoản Premium"
          onClose={() => setShowPremiumModal(false)}
        >
          <ul className="space-y-2 text-gray-700 mb-4">
            <li>✅ Nghe toàn bộ bài hát Premium</li>
            <li>✅ Sử dụng tính năng upload nhạc</li>
            <li>✅ Trải nghiệm âm nhạc đầy đủ</li>
          </ul>

          <div className="bg-yellow-100 border rounded-lg p-4 text-center mb-4">
            <p className="text-lg font-bold text-yellow-700">
              49.000đ / tháng
            </p>
          </div>

          <button
            onClick={() => {
              setShowPremiumModal(false);
              setShowPaymentModal(true);
            }}
            className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white py-3 rounded-full font-semibold"
          >
            Xác nhận nâng cấp
          </button>
        </Modal>
      )}

      {/* ================= PAYMENT MODAL ================= */}
      {showPaymentModal && (
        <PaymentModal
          onClose={() => setShowPaymentModal(false)}
          onSuccess={() => {
            setShowPaymentModal(false);
            handleUpgradePremium(); // 👉 gọi API upgrade ở đây
          }}
        />
      )}

      {/* ================= UPLOAD SONG MODAL ================= */}
      {showUploadModal && (
        <Modal
          title="🎵 Upload bài hát"
          onClose={() => setShowUploadModal(false)}
        >
          <UploadSongForm />
        </Modal>
      )}

      {showAllUploaded && (
        <Modal
          title="🎵 Tất cả nhạc đã upload"
          onClose={() => setShowAllUploaded(false)}
        >
          {uploadedSongs.length === 0 ? (
            <p className="text-gray-400 text-center py-6">
              Bạn chưa upload bài hát nào
            </p>
          ) : (
            <ul className="space-y-3">
              {[...uploadedSongs]
                .sort(
                  (a, b) =>
                    new Date(b.createdAt!).getTime() -
                    new Date(a.createdAt!).getTime()
                )
                .map((song) => (
                  <li
                    key={song._id}
                    className="flex items-center gap-3"
                  >
                    <img
                      src={song.coverUrl}
                      onError={(e) =>
                        ((e.target as HTMLImageElement).src =
                          "/default-cover.png")
                      }
                      className="w-12 h-12 rounded object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium">{song.title}</p>
                      <p className="text-sm text-gray-500">
                        {song.artist}
                      </p>
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </Modal>
      )}
    </div>
  );
};

/* ================= SHARED COMPONENTS ================= */
interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  onClick: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  icon,
  label,
  value,
  onClick,
}) => (
  <button
    onClick={onClick}
    className="bg-white rounded-2xl shadow p-6 text-center hover:shadow-lg transition"
  >
    <div className="flex justify-center mb-2">{icon}</div>
    <h4 className="text-2xl font-bold">{value}</h4>
    <p className="text-gray-500">{label}</p>
  </button>
);

interface StatCardTextProps {
  icon: React.ReactNode;
  text: string;
  onClick: () => void;
}

const StatCardText: React.FC<StatCardTextProps> = ({
  icon,
  text,
  onClick,
}) => (
  <button
    onClick={onClick}
    className="bg-white rounded-2xl shadow p-6 text-center hover:shadow-lg transition"
  >
    <div className="flex justify-center mb-3">{icon}</div>
    <p className="text-lg font-semibold">{text}</p>
  </button>
);

interface ModalProps {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}

const Modal: React.FC<ModalProps> = ({ title, children, onClose }) => (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div
      className="
        bg-white rounded-2xl
        w-full max-w-md
        p-6 relative
        max-h-[60vh]
        flex flex-col
      "
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-gray-400 hover:text-black"
      >
        <X />
      </button>
      <h3 className="text-xl font-bold flex-shrink-0">{title}</h3>

      <div className="overflow-y-auto pr-1 flex-1">
        {children}
      </div>
    </div>
  </div>
);

export default AccountTab;
