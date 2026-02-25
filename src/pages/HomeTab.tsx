import React, { useState } from "react";
import { Play, ChevronRight, ChevronLeft, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { Song } from "@/types/Song";
import { SECTIONS } from "@/constants/sections";
import { Article } from "@/pages/Admin/ArticleManagement";

import StarRating from "@/components/StarRating";
import RateSongModal from "@/components/RateSongModal";
import { AccountUser } from "@/types/User";

/* ================= CONFIG ================= */
const BACKEND_URL = "http://localhost:5000";

/* ================= PROPS ================= */
interface HomeTabProps {
  songs: Song[];
  articles: Article[];
  onPlay: (song: Song) => void;
  onRate: (song: Song) => void; // ✅ THÊM
  onUpdateSongRating: (
    songId: string,
    ratingAvg: number,
    ratingCount: number,
    userRating: number
  ) => void;
  user: AccountUser;
}

/* ================= COMPONENT ================= */
const HomeTab: React.FC<HomeTabProps> = ({
  songs,
  articles,
  onPlay,
  onUpdateSongRating,
}) => {
  const navigate = useNavigate();

  const [carouselIndex, setCarouselIndex] = useState(0);
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);


  /* ================= FEATURED EVENTS ================= */

  const renderFeaturedEvents = () => {
    const visible = 2;
    const maxIndex = Math.max(0, articles.length - visible);

    return (
      <section className="mb-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">✨ Sự kiện nổi bật</h2>

          <div className="flex gap-2">
            <button
              onClick={() => setCarouselIndex((i) => Math.max(0, i - 1))}
              disabled={carouselIndex === 0}
              className="p-2 rounded bg-gray-200 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={() =>
                setCarouselIndex((i) => Math.min(maxIndex, i + 1))
              }
              disabled={carouselIndex === maxIndex}
              className="p-2 rounded bg-gray-200 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {articles.length === 0 ? (
          <div className="py-10 text-center text-gray-400">
            Chưa có sự kiện nào
          </div>
        ) : (
          <div className="flex gap-6 overflow-hidden">
            {articles
              .slice(carouselIndex, carouselIndex + visible)
              .map((article) => (
                <div
                  key={article._id}
                  className="bg-white rounded-xl shadow w-[48%]"
                >
                  {article.cover && (
                    <img
                      src={article.cover}
                      alt={article.title}
                      className="w-full h-48 object-cover rounded-t-xl"
                    />
                  )}

                  <div className="p-4">
                    <h3 className="font-bold line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-gray-600 text-sm mt-1 line-clamp-3">
                      {article.content}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>
    );
  };

  /* ================= MUSIC SECTIONS ================= */

  const renderMusicSections = () =>
    SECTIONS.map((section) => {
      const list = songs
        .filter(section.filter)
        .slice(0, 4);

      return (
        <section key={section.key} className="space-y-4">
          <div
            className="flex justify-between items-center cursor-pointer group"
            onClick={() =>
              navigate(`/home-music/section/${section.key}`)
            }
          >
            <h2 className="text-xl font-bold">{section.title}</h2>
            <ChevronRight className="group-hover:translate-x-1 transition" />
          </div>

          {list.length === 0 ? (
            <div className="py-10 text-center text-gray-400">
              Chưa có bài hát
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {list.map((song) => (
                <div
                  key={song._id}
                  className="bg-white rounded-xl shadow hover:shadow-lg transition"
                >
                  <div className="relative group">
                    <img
                      src={song.coverUrl ?? "/default-cover.jpg"}
                      alt={song.title}
                      className="h-40 w-full object-cover rounded-t-xl"
                    />
                    {song.isPremium && (
                      <div className="absolute top-2 right-2 bg-yellow-400 text-white p-1.5 rounded-full shadow">
                        <Crown size={16} />
                      </div>
                    )}

                    {/* ⭐ + ▶ */}
                    <div
                      className="absolute bottom-3 left-3 right-3
                                flex justify-between items-center
                                opacity-0 group-hover:opacity-100
                                transition-opacity duration-200
                                pointer-events-none group-hover:pointer-events-auto z-10"
                    >
                      <div
                        onClick={() => {
                          setSelectedSong(song);
                          setRateModalOpen(true);
                        }}
                        className="cursor-pointer bg-white/90 px-2 py-1 rounded-full shadow flex items-center gap-1"
                      >
                        <StarRating value={song.ratingAvg ?? 0} />
                      </div>

                      <button
                        onClick={() => onPlay(song)}
                        className="
                          p-2 rounded-full shadow
                          bg-yellow-400 hover:scale-105
                        "
                      >
                        <Play size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="p-3">
                    <h3 className="font-semibold truncate">
                      {song.title}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">
                      {song.artist}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      );
    });

  return (
    <>
      <div className="space-y-12">
        {renderFeaturedEvents()}
        {renderMusicSections()}
      </div>

      {/* ⭐ MODAL ĐÁNH GIÁ */}
      <RateSongModal
        open={rateModalOpen}
        onClose={() => setRateModalOpen(false)}
        initialRating={selectedSong?.userRating ?? 0}
        onSubmit={async (rating) => {
          if (!selectedSong) return;

          const token = localStorage.getItem("token");
          if (!token) return;

          try {
            const res = await axios.post(
              `${BACKEND_URL}/api/songs/rate`,
              {
                songId: selectedSong._id,
                rating,
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            onUpdateSongRating(
              selectedSong._id,
              res.data.ratingAvg,
              res.data.ratingCount,
              rating
            );

            setRateModalOpen(false);
          } catch (err) {
            console.error("Rate song error:", err);
          }
        }}
      />
    </>
  );
};

export default HomeTab;
