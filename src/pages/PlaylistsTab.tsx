import React, { useState } from "react";
import { Play, Music, Trash2, Edit, Crown } from "lucide-react";
import { Song } from "@/types/Song";

/* ================= TYPES ================= */

export interface Playlist {
  _id: string;
  name: string;
  songs: Song[];
}

interface PlaylistsTabProps {
  playlists: Playlist[];

  onCreatePlaylist: (name: string) => void;

  // ▶ phát playlist từ bài đầu
  onPlayPlaylist: (playlist: Playlist) => void;

  // ▶ phát 1 bài trong playlist (giữ queue)
  onPlaySongInPlaylist: (playlist: Playlist, song: Song) => void;

  onRenamePlaylist: (playlistId: string, name: string) => void;
  onDeletePlaylist: (playlistId: string) => void;
  onRemoveSong: (playlistId: string, songId: string) => void;
}

/* ================= COMPONENT ================= */

const PlaylistsTab: React.FC<PlaylistsTabProps> = ({
  playlists,
  onCreatePlaylist,
  onPlayPlaylist,
  onPlaySongInPlaylist,
  onRenamePlaylist,
  onDeletePlaylist,
  onRemoveSong,
}) => {
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const handleCreate = () => {
    if (!newPlaylistName.trim()) return;
    onCreatePlaylist(newPlaylistName.trim());
    setNewPlaylistName("");
  };

  return (
    <div className="space-y-6">
      {/* CREATE PLAYLIST */}
      <div className="flex gap-3 mb-4">
        <input
          value={newPlaylistName}
          onChange={(e) => setNewPlaylistName(e.target.value)}
          placeholder="Tên playlist mới..."
          className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-cyan-400"
        />
        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600"
        >
          Tạo playlist
        </button>
      </div>

      {playlists.length === 0 && (
        <p className="text-gray-500 italic">Bạn chưa có playlist nào.</p>
      )}

      <div className="space-y-4">
        {playlists.map((playlist) => {
          const isExpanded = expandedId === playlist._id;

          return (
            <div
              key={playlist._id}
              className="border rounded-lg bg-white shadow-sm"
            >
              {/* HEADER */}
              <div
                className="flex justify-between items-center px-4 py-3 cursor-pointer hover:bg-gray-50"
                onClick={() =>
                  setExpandedId(isExpanded ? null : playlist._id)
                }
              >
                <div className="flex items-center gap-3">
                  <Music className="w-5 h-5 text-gray-500" />

                  {editingId === playlist._id ? (
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onBlur={() => {
                        onRenamePlaylist(playlist._id, editName.trim());
                        setEditingId(null);
                      }}
                      autoFocus
                      className="border px-2 py-1 rounded focus:ring-2 focus:ring-cyan-400"
                    />
                  ) : (
                    <h3 className="font-semibold">{playlist.name}</h3>
                  )}

                  <span className="text-sm text-gray-400">
                    ({playlist.songs.length} bài)
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingId(playlist._id);
                      setEditName(playlist.name);
                    }}
                    className="text-blue-500 hover:text-blue-700 text-sm flex gap-1"
                  >
                    <Edit className="w-4 h-4" /> Đổi tên
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeletePlaylist(playlist._id);
                    }}
                    className="text-red-500 hover:text-red-700 text-sm flex gap-1"
                  >
                    <Trash2 className="w-4 h-4" /> Xóa
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayPlaylist(playlist);
                    }}
                    disabled={!playlist.songs.length}
                    className="text-cyan-600 hover:text-cyan-700 text-sm flex gap-1 disabled:opacity-40"
                  >
                    <Play className="w-4 h-4" /> Phát
                  </button>
                </div>
              </div>

              {/* SONG LIST */}
              {isExpanded && (
                <div className="px-4 py-2 border-t bg-gray-50 space-y-2">
                  {playlist.songs.map((song) => (
                    <div
                      key={song._id}
                      className="flex justify-between items-center p-2 rounded hover:bg-white"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12">
                          <img
                            src={song.coverUrl || "/default-cover.jpg"}
                            className="w-12 h-12 rounded object-cover"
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
                                size={16}
                                className="text-yellow-400 drop-shadow-lg"
                              />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{song.title}</p>
                          <p className="text-sm text-gray-500">
                            {song.artist}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() =>
                            onPlaySongInPlaylist(playlist, song)
                          }
                        >
                          <Play className="w-5 h-5 text-cyan-600" />
                        </button>

                        <button
                          onClick={() =>
                            onRemoveSong(playlist._id, song._id)
                          }
                        >
                          <Trash2 className="w-5 h-5 text-red-500" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PlaylistsTab;
