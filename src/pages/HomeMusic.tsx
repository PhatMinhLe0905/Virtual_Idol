import React, { useEffect, useState, useCallback } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Music, Home, Search, Heart, User, ListMusic } from "lucide-react";
import axios from "axios";

import HomeTab from "./HomeTab";
import SearchTab from "./SearchTab";
import FavoritesTab from "./FavoritesTab";
import AccountTab from "./AccountTab";
import PlaylistsTab, { Playlist } from "./PlaylistsTab";
import RateSongModal from "@/components/RateSongModal";

import MusicPlayer from "@/components/player/MusicPlayer";
import { Song } from "@/types/Song";
import { Article } from "@/pages/Admin/ArticleManagement";
import { AccountUser } from "@/types/User";

/* ================= CONFIG ================= */

const BACKEND_URL = "http://localhost:5000";
const SONG_API = `${BACKEND_URL}/api/songs`;
const ARTICLE_API = `${BACKEND_URL}/api/articles`;
const FAVORITE_API = `${BACKEND_URL}/api/favorites`;
const PLAYLIST_API = `${BACKEND_URL}/api/playlists`;
const ACCOUNT_API = `${BACKEND_URL}/api/account`;

/* ================= TYPES ================= */

type TabKey = "home" | "search" | "favorites" | "playlist" | "account";

/* ================= COMPONENT ================= */

const HomeMusic: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [songs, setSongs] = useState<Song[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [favorites, setFavorites] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>([]);
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [queue, setQueue] = useState<Song[]>([]);

  const [user, setUser] = useState<AccountUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [ratingSong, setRatingSong] = useState<Song | null>(null);

  const isSectionPage = location.pathname.includes("/section/");


  const openRateModal = async (song: Song) => {
    const token = localStorage.getItem("token");
    let userRating = song.userRating ?? 0;

    if (token) {
      try {
        const res = await axios.get(
          `${SONG_API}/${song._id}/my-rating`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        userRating = res.data.userRating ?? 0;
      } catch (err) {
        console.warn("Get my rating failed", err);
      }
    }

    setRatingSong({ ...song, userRating });
    setRateModalOpen(true);
  };
  /* ================= HELPERS ================= */

  const fixSongUrls = useCallback(
    (song: Song): Song => ({
      ...song,
      audioUrl: song.audioUrl.startsWith("http")
        ? song.audioUrl
        : `${BACKEND_URL}${song.audioUrl}`,
      coverUrl: song.coverUrl
        ? song.coverUrl.startsWith("http")
          ? song.coverUrl
          : `${BACKEND_URL}${song.coverUrl}`
        : "/default-cover.jpg",
    }),
    []
  );

  const fixPlaylistCovers = useCallback(
    (pls: Playlist[]): Playlist[] =>
      pls.map((pl) => ({
        ...pl,
        songs: (pl.songs || []).map(fixSongUrls),
      })),
    [fixSongUrls]
  );

  const fixArticleCovers = useCallback(
    (arts: Article[]): Article[] =>
      arts.map((a) => ({
        ...a,
        cover: a.cover
          ? a.cover.startsWith("http")
            ? a.cover
            : `${BACKEND_URL}${a.cover}`
          : "/default-cover.jpg",
      })),
    []
  );

  /* ================= SOCIAL LOGIN ================= */

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (token) {
      localStorage.setItem("token", token);
      window.history.replaceState({}, "", "/home-music/home");
    }
  }, []);

  /* ================= TAB SYNC ================= */

  useEffect(() => {
    const path = location.pathname.replace("/home-music/", "") as TabKey;
    const validTabs: TabKey[] = [
      "home",
      "search",
      "favorites",
      "playlist",
      "account",
    ];

    if (validTabs.includes(path)) {
      setActiveTab(path);
    } else if (location.pathname === "/home-music") {
      navigate("/home-music/home", { replace: true });
    }
  }, [location.pathname, navigate]);

  /* ================= LOAD BASE ================= */

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const config = {
      headers: { Authorization: `Bearer ${token}` },
    };

    axios.get<Song[]>(SONG_API, config).then((res) => {
      setSongs(res.data.map(fixSongUrls));
    });

    axios.get<Article[]>(ARTICLE_API, config).then((res) => {
      setArticles(fixArticleCovers(res.data));
    });
  }, [fixSongUrls, fixArticleCovers, navigate]);

  /* ================= ACCOUNT ================= */

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    axios
      .get(ACCOUNT_API, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setUser(res.data.user as AccountUser);
        setRecentlyPlayed(
          (res.data.recentlyPlayed || []).map(fixSongUrls)
        );
      })
      .catch(() => {
        localStorage.clear();
        navigate("/login");
      })
      .finally(() => setLoadingUser(false));
  }, [navigate, fixSongUrls]);

  /* ================= FAVORITES ================= */

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem("token");
    if (!token) return;

    axios
      .get<Song[]>(FAVORITE_API, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setFavorites(res.data.map(fixSongUrls)));
  }, [user, fixSongUrls]);

  /* ================= PLAYLIST ================= */

  const getAuthHeader = () => {
    const token = localStorage.getItem("token");
    return token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : null;
  };

  const reloadPlaylists = useCallback(async () => {
    const config = getAuthHeader();
    if (!config) return;

    const res = await axios.get<Playlist[]>(PLAYLIST_API, config);
    setPlaylists(fixPlaylistCovers(res.data));
  }, [fixPlaylistCovers]);

  useEffect(() => {
    if (user) reloadPlaylists();
  }, [user, reloadPlaylists]);

  const handlePlayPlaylist = (playlist: Playlist) => {
    if (playlist.songs.length === 0) return;
    handlePlaySong(playlist.songs[0], playlist.songs);
  };

  const handlePlaySongInPlaylist = (playlist: Playlist, song: Song) => {
    handlePlaySong(song, playlist.songs);
  };
  const handleCreatePlaylist = async (name: string) => {
    const config = getAuthHeader();
    if (!config) return;
    await axios.post(PLAYLIST_API, { name }, config);
    reloadPlaylists();
  };

  const handleRenamePlaylist = async (playlistId: string, name: string) => {
    const config = getAuthHeader();
    if (!config) return;
    await axios.put(`${PLAYLIST_API}/${playlistId}`, { name }, config);
    reloadPlaylists();
  };

  const handleDeletePlaylist = async (playlistId: string) => {
    const config = getAuthHeader();
    if (!config) return;
    await axios.delete(`${PLAYLIST_API}/${playlistId}`, config);
    reloadPlaylists();
  };

  const handleRemoveSongFromPlaylist = async (
    playlistId: string,
    songId: string
  ) => {
    const config = getAuthHeader();
    if (!config) return;
    await axios.delete(
      `${PLAYLIST_API}/${playlistId}/songs/${songId}`,
      config
    );
    reloadPlaylists();
  };

  const handleAddSongToPlaylist = async (song: Song, playlistId: string) => {
    const config = getAuthHeader();
    if (!config) return;
    await axios.post(
      `${PLAYLIST_API}/${playlistId}/songs/${song._id}`,
      null,
      config
    );
    reloadPlaylists();
  };

  /* ================= PLAY ================= */
  const playWithQueue = (songsQueue: Song[], song: Song) => {
    setQueue(songsQueue);
    setCurrentSong(song);
  };
  const handleChangeSong = (song: Song) => {
    setCurrentSong(song);
  };
  const handlePlaySong = async (song: Song, sourceQueue: Song[]) => {
    // 🚫 CHẶN USER FREE PLAY PREMIUM
    if (song.isPremium && user?.role === "user") {
      alert("🌟 Bài hát này chỉ dành cho tài khoản Premium");
      return;
    }
    setCurrentSong((prev) => {
      // ✅ Nếu click lại đúng bài đang phát → KHÔNG replay
      if (prev?._id === song._id) {
        return {
          ...prev,
          ...song, // update ratingAvg, ratingCount, userRating nếu có
        };
      }
      // ❗ Chỉ khi ĐỔI BÀI MỚI → mới play
      playWithQueue(sourceQueue, song);
      return song;
    });

    const token = localStorage.getItem("token");
    if (token) {
      await axios.post(
        `${ACCOUNT_API}/recently-played/${song._id}`,
        null,
        { headers: { Authorization: `Bearer ${token}` } }
      );
    }

    setRecentlyPlayed((prev) =>
      [song, ...prev.filter((s) => s._id !== song._id)].slice(0, 10)
    );
  };

  /* ================= FAVORITE ================= */

  const handleToggleFavorite = async (song: Song) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const isFav = favorites.some((s) => s._id === song._id);

    if (isFav) {
      await axios.delete(`${FAVORITE_API}/${song._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFavorites((prev) => prev.filter((s) => s._id !== song._id));
    } else {
      await axios.post(`${FAVORITE_API}/${song._id}`, null, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFavorites((prev) => [...prev, song]);
    }
  };

  const handleUpdateSongRating = (
    songId: string,
    ratingAvg: number,
    ratingCount: number,
    userRating: number
  ) => {
    // 1️⃣ Songs (HomeTab, Search, Favorites dùng)
    setSongs((prev) =>
      prev.map((s) =>
        s._id === songId
          ? { ...s, ratingAvg, ratingCount, userRating }
          : s
      )
    );

    // 2️⃣ CurrentSong (MusicPlayer dùng)
    setCurrentSong((prev) =>
      prev && prev._id === songId
        ? { ...prev, ratingAvg, ratingCount, userRating }
        : prev
    );

    // 3️⃣ Queue (next / prev bài vẫn đúng sao)
    setQueue((prev) =>
      prev.map((s) =>
        s._id === songId
          ? { ...s, ratingAvg, ratingCount, userRating }
          : s
      )
    );
  };

  /* ================= LOGOUT ================= */

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  /* ================= LOADING ================= */

  if (loadingUser) {
    return (
      <div className="h-screen flex items-center justify-center text-gray-500">
        Đang tải...
      </div>
    );
  }

  if (!user) return null;

  /* ================= RENDER ================= */

  return (
    <div className="flex h-screen bg-gray-100">
      {/* SIDEBAR */}
      <aside className="w-64 bg-gray-900 text-white p-6">
        <h1
          onClick={() => navigate("/home-music")}
          className="
            text-2xl font-bold mb-8 flex items-center gap-2
            cursor-pointer select-none
            hover:text-primary active:scale-95
            transition-all
          "
        >
          <Music size={28} />
          MyMusic
        </h1>

        <nav className="space-y-4">
          <SidebarButton icon={<Home />} label="Trang chủ" active={activeTab === "home"} onClick={() => navigate("/home-music/home")} />
          <SidebarButton icon={<Search />} label="Tìm kiếm" active={activeTab === "search"} onClick={() => navigate("/home-music/search")} />
          <SidebarButton icon={<Heart />} label="Yêu thích" active={activeTab === "favorites"} onClick={() => navigate("/home-music/favorites")} />
          <SidebarButton icon={<ListMusic />} label="Playlist" active={activeTab === "playlist"} onClick={() => navigate("/home-music/playlist")} />
          <SidebarButton icon={<User />} label="Tài khoản" active={activeTab === "account"} onClick={() => navigate("/home-music/account")} />
          {/* ======== ChatBox Music button (TRỰC TIẾP) ======== */}
          <button
            onClick={() => navigate("/chatbox")}
            className="mt-6 w-full py-3 px-4 rounded-full 
              bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 
              text-white font-semibold text-center 
              shadow-lg hover:shadow-xl 
              transform hover:-translate-y-1 transition-all duration-200"
            >
            🎧 ChatBox Music
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto pb-32">
        {activeTab === "home" && !isSectionPage && ( <HomeTab songs={songs} user={user} articles={articles} onRate={openRateModal} onUpdateSongRating={handleUpdateSongRating} onPlay={(song) => handlePlaySong(song, songs)}/>)}
        {activeTab === "search" && (
          <SearchTab songs={songs} favorites={favorites} onPlay={(song) => handlePlaySong(song, songs)} onToggleFavorite={handleToggleFavorite} />
        )}
        {activeTab === "favorites" && (
          <FavoritesTab favorites={favorites} onPlay={(song) => handlePlaySong(song, favorites)} onRemoveFavorite={handleToggleFavorite} />
        )}
        {activeTab === "playlist" && (
          <PlaylistsTab
            playlists={playlists}
            onCreatePlaylist={handleCreatePlaylist}
            onPlayPlaylist={handlePlayPlaylist}
            onPlaySongInPlaylist={handlePlaySongInPlaylist}
            onRenamePlaylist={handleRenamePlaylist}
            onDeletePlaylist={handleDeletePlaylist}
            onRemoveSong={handleRemoveSongFromPlaylist}
          />
        )}
        {activeTab === "account" && (
          <AccountTab
            user={user}
            favoritesCount={favorites.length}
            totalPlayed={recentlyPlayed.length}
            recentlyPlayed={recentlyPlayed}
            playlistCount={playlists.length}
            onLogout={handleLogout}
            onGoFavorites={() => navigate("/home-music/favorites")}
            onGoPlaylists={() => navigate("/home-music/playlist")}
          />
        )}
        <Outlet
          context={{
            songs,
            articles,
            onPlaySong: (song: Song) => handlePlaySong(song, songs),
          }}
        />
      </main>

      <MusicPlayer
        queue={queue}
        currentSong={currentSong}
        favorites={favorites}
        playlists={playlists}
        onChangeSong={handleChangeSong}
        onToggleFavorite={handleToggleFavorite}
        onAddToPlaylist={handleAddSongToPlaylist}
        onUpdateSongRating={handleUpdateSongRating}
        onRate={openRateModal}
      />
      <RateSongModal
        open={rateModalOpen}
        onClose={() => setRateModalOpen(false)}
        initialRating={ratingSong?.userRating ?? 0}
        onSubmit={async (rating) => {
          if (!ratingSong) return;

          const token = localStorage.getItem("token");
          if (!token) return;

          const res = await axios.post(
            `${SONG_API}/rate`,
            {
              songId: ratingSong._id,
              rating,
            },
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );

          handleUpdateSongRating(
            ratingSong._id,
            res.data.ratingAvg,
            res.data.ratingCount,
            rating
          );
          setRatingSong((prev) =>
            prev ? { ...prev, userRating: rating } : prev
          );

          setRateModalOpen(false);
        }}
      />
    </div>
  );
};

/* ================= SIDEBAR BUTTON ================= */

const SidebarButton = ({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 ${
      active ? "text-yellow-400" : "hover:text-yellow-400"
    }`}
  >
    {icon} {label}
  </button>
);

export default HomeMusic;
