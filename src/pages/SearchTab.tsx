import React, { useMemo, useState, useEffect } from "react";
import { Search, Sparkles, Play, Heart, Crown } from "lucide-react";
import { Song } from "@/types/Song";

/* ================= API ================= */
const AI_SEARCH_API = "http://localhost:5000/api/ai-search/analyze";

/* ================= PROPS ================= */
interface SearchTabProps {
  songs: Song[];
  favorites: Song[];
  onPlay: (song: Song) => void;
  onToggleFavorite: (song: Song) => void;
}

/* ================= COMPONENT ================= */
const SearchTab: React.FC<SearchTabProps> = ({
  songs,
  favorites,
  onPlay,
  onToggleFavorite,
}) => {
  const [query, setQuery] = useState("");
  const [useAI, setUseAI] = useState(false);

  /* ===== AI STATE ===== */
  const [aiGenres, setAiGenres] = useState<string[]>([]);
  const [loadingAI, setLoadingAI] = useState(false);

  /* ===== CALL AI SEARCH ===== */
  useEffect(() => {
    if (!useAI || !query.trim()) {
      setAiGenres([]);
      return;
    }

    const runAISearch = async () => {
      setLoadingAI(true);
      try {
        const res = await fetch(AI_SEARCH_API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query }),
        });

        const data = await res.json();
        setAiGenres(data.genres || []);
      } catch (err) {
        console.error("AI Search error:", err);
        setAiGenres([]);
      } finally {
        setLoadingAI(false);
      }
    };

    const debounce = setTimeout(runAISearch, 500);
    return () => clearTimeout(debounce);
  }, [query, useAI]);

  /* ===== SEARCH LOGIC ===== */
  const filteredSongs = useMemo(() => {
    if (!query.trim()) return songs;

    /* 🤖 AI SEARCH */
    if (useAI) {
      if (aiGenres.length === 0) return [];
      return songs.filter((song) =>
        aiGenres.every((g) => song.genres?.includes(g))
      );
    }

    /* 🔍 NORMAL SEARCH */
    const q = query.toLowerCase();
    return songs
      .filter(
        (song) =>
          song.title.toLowerCase().includes(q) ||
          song.artist.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [query, songs, useAI, aiGenres]);

  const isFavorite = (song: Song) =>
    favorites.some((fav) => fav._id === song._id);

  return (
    <div className="space-y-10">
      {/* ===== SEARCH BAR ===== */}
      <section>
        <div className="relative">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              useAI
                ? "Ví dụ: nhạc việt buồn, nhạc chill..."
                : "Tìm bài hát, nghệ sĩ..."
            }
            className="w-full px-5 py-4 pr-14 rounded-2xl shadow text-lg focus:ring-2 focus:ring-purple-400 outline-none"
          />
          <Search className="absolute right-4 top-4 text-gray-400" />
        </div>

        <div className="flex gap-3 mt-4">
          <button
            onClick={() => setUseAI(false)}
            className={`px-4 py-2 rounded-full ${
              !useAI ? "bg-purple-600 text-white" : "bg-gray-100"
            }`}
          >
            🔍 Tìm theo tên
          </button>

          <button
            onClick={() => setUseAI(true)}
            className={`px-4 py-2 rounded-full flex gap-1 items-center ${
              useAI ? "bg-purple-600 text-white" : "bg-gray-100"
            }`}
          >
            <Sparkles size={16} /> Tìm kiếm thông minh
          </button>
        </div>

        {/* ===== AI INFO ===== */}
        {useAI && (
          <p className="mt-2 text-sm text-purple-600 italic">
            🤖 AI hiểu:{" "}
            {loadingAI ? "đang phân tích..." : aiGenres.join(", ") || "không rõ"}
          </p>
        )}
      </section>

      {/* ===== RESULTS ===== */}
      <section>
        <h2 className="text-xl font-bold mb-4">🎶 Kết quả tìm kiếm</h2>

        {filteredSongs.length === 0 ? (
          <p className="italic text-gray-500">Không tìm thấy bài hát.</p>
        ) : (
          <div className="space-y-3">
            {filteredSongs.map((song) => (
              <div
                key={song._id}
                className="flex items-center gap-4 p-3 bg-white rounded-xl shadow hover:bg-gray-50"
              >
                <div className="relative w-14 h-14">
                  <img
                    src={song.coverUrl}
                    className="w-14 h-14 rounded-lg object-cover"
                  />

                  {song.isPremium && (
                    <div className="
                      absolute inset-0
                      flex items-center justify-center
                      rounded-lg
                    "
                    title="Bài hát Premium"
                    >
                      <Crown
                        size={22}
                        className="text-yellow-400 drop-shadow"
                      />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <h4 className="font-medium">{song.title}</h4>
                  <p className="text-sm text-gray-500">{song.artist}</p>
                </div>

                <button
                  onClick={() => onPlay(song)}
                  className="p-2 rounded-full hover:bg-gray-200"
                >
                  <Play />
                </button>

                <button
                  onClick={() => onToggleFavorite(song)}
                  className={`p-2 rounded-full ${
                    isFavorite(song)
                      ? "text-red-500"
                      : "text-gray-400 hover:text-red-400"
                  }`}
                >
                  <Heart fill={isFavorite(song) ? "currentColor" : "none"} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default SearchTab;
