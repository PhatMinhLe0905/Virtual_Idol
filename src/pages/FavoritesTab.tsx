import React from "react";
import { Play, HeartOff, Crown } from "lucide-react";
import { Song } from "@/types/Song";

interface FavoritesTabProps {
  favorites: Song[];
  onPlay: (song: Song) => void;
  onRemoveFavorite: (song: Song) => void;
}

const FavoritesTab: React.FC<FavoritesTabProps> = ({ favorites, onPlay, onRemoveFavorite }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">❤️ Yêu thích</h2>

      {favorites.length === 0 ? (
        <p className="text-gray-400 italic">Chưa có bài hát yêu thích</p>
      ) : (
        <div className="bg-white rounded-xl shadow divide-y">
          {favorites.map((song, index) => (
            <div key={song._id} className="flex items-center gap-4 p-4">
              <span className="w-6 text-gray-400">{index + 1}</span>

              <div className="relative w-14 h-14 group">
                <img
                  src={song.coverUrl ?? "/default-cover.jpg"}
                  alt={song.title}
                  className="w-14 h-14 rounded-lg object-cover"
                />

                {song.isPremium && (
                  <div
                    className="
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
                <h3>{song.title}</h3>
                <p className="text-sm text-gray-500">{song.artist}</p>
              </div>

              <button onClick={() => onPlay(song)}>
                <Play />
              </button>

              <button onClick={() => onRemoveFavorite(song)} className="text-red-500">
                <HeartOff />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesTab;
