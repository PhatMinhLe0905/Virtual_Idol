import React, { useState } from "react";
import { useParams, useOutletContext } from "react-router-dom";
import { ChevronLeft, ChevronRight, Crown } from "lucide-react";
import { Play } from "lucide-react";
import { Song } from "@/types/Song";
import { Article } from "@/pages/Admin/ArticleManagement";
import { SECTIONS } from "@/constants/sections";

/* ================= CONTEXT ================= */
export interface SectionPageOutletContext {
  songs: Song[];
  articles: Article[];
  onPlaySong: (song: Song) => void;
}

/* ================= COMPONENT ================= */
const SectionPage: React.FC = () => {
  const { key } = useParams<{ key: string }>();
  const outlet = useOutletContext<SectionPageOutletContext | undefined>();
  const [carouselIndex, setCarouselIndex] = useState(0);

  /* ================= GUARD ================= */
  if (!outlet) {
    return <EmptyState message="Không có dữ liệu để hiển thị." />;
  }

  const { songs, articles, onPlaySong } = outlet;

  /* ================= FEATURED EVENTS ================= */
  if (key === "featured-events") {
    const visible = 2;
    const maxIndex = Math.max(0, articles.length - visible);

    return (
      <div className="p-6">
        {/* ===== HEADER ===== */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">✨ Sự kiện nổi bật</h1>

          <div className="flex gap-2">
            <button
              onClick={() => setCarouselIndex((i) => Math.max(0, i - 1))}
              disabled={carouselIndex === 0}
              className="p-2 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
            >
              <ChevronLeft />
            </button>

            <button
              onClick={() =>
                setCarouselIndex((i) => Math.min(maxIndex, i + 1))
              }
              disabled={carouselIndex === maxIndex}
              className="p-2 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
            >
              <ChevronRight />
            </button>
          </div>
        </div>

        {/* ===== CONTENT ===== */}
        {articles.length === 0 ? (
          <EmptyState message="Chưa có sự kiện nào." />
        ) : (
          <div className="flex gap-6 overflow-hidden">
            {articles
              .slice(carouselIndex, carouselIndex + visible)
              .map((article) => (
                <div
                  key={article._id}
                  className="bg-white rounded-xl shadow w-[45%] min-w-[45%]"
                >
                  {article.cover && (
                    <img
                      src={article.cover}
                      alt={article.title}
                      className="w-full h-64 object-cover rounded-t-xl"
                    />
                  )}

                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2">
                      {article.title}
                    </h3>
                    <p className="text-gray-600 line-clamp-3">
                      {article.content}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    );
  }

  /* ================= MUSIC SECTIONS ================= */
  const section = SECTIONS.find((s) => s.key === key);

  if (!section) {
    return <EmptyState message="Không tìm thấy mục này." />;
  }

  const sectionSongs = songs.filter(section.filter);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">{section.title}</h1>

      {sectionSongs.length === 0 ? (
        <EmptyState message="Chưa có bài hát trong mục này." />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {sectionSongs.map((song) => (
            <div
              key={song._id}
              className="bg-white rounded-xl shadow overflow-hidden"
            >
              {/* COVER + PLAY */}
              <div className="relative group">
                <img
                  src={song.coverUrl || "/default-cover.jpg"}
                  alt={song.title}
                  className="h-40 w-full object-cover"
                />
                {song.isPremium && (
                  <div className="
                    absolute top-2 right-2
                    bg-gradient-to-br from-yellow-400
                    text-white p-1.5 rounded-full shadow
                  ">
                    <Crown size={16} />
                  </div>
                )}

                <button
                  onClick={() => onPlaySong(song)}
                  className="
                    absolute bottom-3 right-3
                    w-11 h-11 rounded-full
                    bg-yellow-400 text-black
                    flex items-center justify-center
                    shadow-lg
                    opacity-0 scale-90
                    group-hover:opacity-100 group-hover:scale-100
                    transition-all
                    hover:bg-yellow-500
                  "
                  title="Phát nhạc"
                >
                  <Play size={20} fill="black" />
                </button>
              </div>

              {/* INFO */}
              <div className="p-3">
                <h3 className="font-semibold truncate">{song.title}</h3>
                <p className="text-sm text-gray-500 truncate">
                  {song.artist}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ================= EMPTY STATE ================= */
const EmptyState: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex items-center justify-center py-20 text-gray-400">
    <p className="text-lg">{message}</p>
  </div>
);

export default SectionPage;
