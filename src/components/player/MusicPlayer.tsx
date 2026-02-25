import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Heart,
  VolumeX,
  Volume1,
  Volume2,
  Gauge,
  ListPlus,
} from "lucide-react";
import ProgressBar from "./ProgressBar";
import VolumeControl from "./VolumeControl";
import { Song } from "@/types/Song";
import StarRating from "@/components/StarRating";
import RateSongModal from "@/components/RateSongModal";
import axios from "axios";
/* ================= CONSTANT ================= */
const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

/* ================= TYPES ================= */
export interface Playlist {
  _id: string;
  name: string;
  songs?: Song[];
}

type RepeatMode = "off" | "all" | "one";

/* ================= PROPS ================= */
interface MusicPlayerProps {
  queue: Song[];
  currentSong: Song | null;
  favorites: Song[];
  playlists: Playlist[];

  onChangeSong: (song: Song) => void;
  onToggleFavorite: (song: Song) => void;
  onAddToPlaylist: (song: Song, playlistId: string) => void;
  onUpdateSongRating: (
    songId: string,
    ratingAvg: number,
    ratingCount: number,
    userRating: number
  ) => void;
  onRate: (song: Song) => void;
}

/* ================= COMPONENT ================= */
const MusicPlayer: React.FC<MusicPlayerProps> = ({
  queue,
  currentSong,
  favorites,
  playlists,
  onChangeSong,
  onToggleFavorite,
  onAddToPlaylist,
  onUpdateSongRating,
  onRate
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speedRef = useRef<HTMLDivElement | null>(null);
  const playlistRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [lastVolume, setLastVolume] = useState(0.8);
  const [playbackRate, setPlaybackRate] = useState(1);

  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
  const [rateModalOpen, setRateModalOpen] = useState(false);
  /* ================= EFFECTS ================= */

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  // Khi đổi bài
  const prevSongIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!currentSong) return;

    if (prevSongIdRef.current !== currentSong._id) {
      audioRef.current.src = currentSong.audioUrl;

      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true); // ✅ QUAN TRỌNG
        })
        .catch(() => {});
      prevSongIdRef.current = currentSong._id;
    }
  }, [currentSong?._id]);

  // Đồng bộ index khi currentSong hoặc queue đổi
  useEffect(() => {
    if (!currentSong || queue.length === 0) return;

    const index = queue.findIndex((s) => s._id === currentSong._id);
    if (index !== -1) setCurrentIndex(index);
  }, [currentSong, queue]);

  // Click ngoài → đóng menu
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (speedRef.current && !speedRef.current.contains(e.target as Node)) {
        setShowSpeedMenu(false);
      }
      if (
        playlistRef.current &&
        !playlistRef.current.contains(e.target as Node)
      ) {
        setShowPlaylistMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ================= CONTROLS ================= */

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.pause();
    else audioRef.current.play().catch(() => {});
    setIsPlaying(!isPlaying);
  };

  // ▶️ NEXT
  const playNext = () => {
    if (queue.length === 0) return;

    // 🔁 Repeat One
    if (repeatMode === "one" && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      return;
    }

    // 🔀 Shuffle
    if (isShuffle && queue.length > 1) {
      let nextIndex = currentIndex;
      while (nextIndex === currentIndex) {
        nextIndex = Math.floor(Math.random() * queue.length);
      }
      setCurrentIndex(nextIndex);
      onChangeSong(queue[nextIndex]);
      return;
    }

    // ▶️ Normal / Repeat All
    const nextIndex = currentIndex + 1;

    if (nextIndex < queue.length) {
      setCurrentIndex(nextIndex);
      onChangeSong(queue[nextIndex]);
    } else if (repeatMode === "all") {
      setCurrentIndex(0);
      onChangeSong(queue[0]);
    } else {
      setIsPlaying(false);
    }
  };

  // ⏮ PREV
  const playPrev = () => {
    if (queue.length === 0) return;

    // 🔁 Repeat One
    if (repeatMode === "one" && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      return;
    }

    // 🔀 Shuffle
    if (isShuffle && queue.length > 1) {
      let prevIndex = currentIndex;
      while (prevIndex === currentIndex) {
        prevIndex = Math.floor(Math.random() * queue.length);
      }
      setCurrentIndex(prevIndex);
      onChangeSong(queue[prevIndex]);
      return;
    }

    const prevIndex =
      currentIndex - 1 >= 0 ? currentIndex - 1 : queue.length - 1;

    setCurrentIndex(prevIndex);
    onChangeSong(queue[prevIndex]);
  };

  const toggleShuffle = () => setIsShuffle((v) => !v);

  const toggleRepeat = () => {
    setRepeatMode((prev) =>
      prev === "off" ? "all" : prev === "all" ? "one" : "off"
    );
  };

  const toggleMute = () => {
    if (volume === 0) setVolume(lastVolume);
    else {
      setLastVolume(volume);
      setVolume(0);
    }
  };

  const VolumeIcon =
    volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const isFavorite =
    !!currentSong && favorites.some((s) => s._id === currentSong._id);

  if (!currentSong) return null;

  /* ================= RENDER ================= */
  return (
    <div className="fixed bottom-0 left-0 right-0 h-24 bg-gradient-to-r from-[#1f2933] to-[#111827] text-white px-6 flex items-center gap-6 z-50">
      {/* LEFT */}
      <div className="flex items-center gap-4 w-1/4 min-w-[240px]">
        <img
          src={currentSong.coverUrl ?? "/default-cover.jpg"}
          alt={currentSong.title}
          className="w-14 h-14 rounded-md object-cover"
        />
        <div>
          <h4 className="font-semibold leading-tight">
            {currentSong.title}
          </h4>
          <p className="text-sm text-gray-400">
            {currentSong.artist}
          </p>
        </div>
      </div>

      {/* CENTER */}
      <div className="flex flex-col items-center gap-2 w-2/4">
        <div className="relative w-full flex items-center">
          {/* ⭐ RATING (lệch trái, KHÔNG ảnh hưởng center) */}
          <button
            onClick={() => onRate(currentSong)}
            className="absolute left-6"
          >
            <StarRating value={currentSong?.ratingAvg ?? 0} />
          </button>

          {/* PLAYER CONTROLS (luôn CENTER) */}
          <div className="mx-auto flex items-center gap-5">
            <Shuffle
              onClick={toggleShuffle}
              className={`w-5 h-5 cursor-pointer ${
                isShuffle ? "text-cyan-400" : "text-gray-500"
              }`}
            />

            <SkipBack
              onClick={playPrev}
              className="w-6 h-6 cursor-pointer"
            />

            <button
              onClick={togglePlay}
              className="w-12 h-12 rounded-full bg-cyan-400 flex items-center justify-center text-black"
            >
              {isPlaying ? <Pause /> : <Play />}
            </button>

            <SkipForward
              onClick={playNext}
              className="w-6 h-6 cursor-pointer"
            />

            <div
              onClick={toggleRepeat}
              className="relative cursor-pointer select-none"
            >
              <Repeat
                className={`w-5 h-5 ${
                  repeatMode !== "off"
                    ? "text-cyan-400"
                    : "text-gray-500"
                }`}
              />

              {repeatMode === "one" && (
                <span
                  className="
                    absolute -bottom-1 -right-1
                    w-3.5 h-3.5
                    bg-cyan-400 text-black
                    rounded-full
                    text-[10px] font-bold
                    flex items-center justify-center
                  "
                >
                  1
                </span>
              )}
            </div>
          </div>
        </div>

        <ProgressBar
          currentTime={currentTime}
          duration={duration}
          onSeek={(time) => {
            if (audioRef.current)
              audioRef.current.currentTime = time;
          }}
        />
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-4 w-1/4 justify-end">
        {/* SPEED */}
        <div ref={speedRef} className="relative">
          <Gauge
            className="w-5 h-5 cursor-pointer text-gray-400 hover:text-white"
            onClick={() => setShowSpeedMenu((v) => !v)}
          />
          {showSpeedMenu && (
            <div className="absolute bottom-8 right-0 bg-gray-800 rounded-lg p-2 space-y-1">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setPlaybackRate(s);
                    setShowSpeedMenu(false);
                  }}
                  className={`block w-full px-3 py-1 text-sm rounded ${
                    playbackRate === s
                      ? "bg-cyan-400 text-black"
                      : "text-gray-300 hover:bg-gray-700"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ADD TO PLAYLIST */}
        <div ref={playlistRef} className="relative">
          <ListPlus
            className="w-5 h-5 cursor-pointer text-gray-400 hover:text-white"
            onClick={() => setShowPlaylistMenu((v) => !v)}
          />
          {showPlaylistMenu && (
            <div className="absolute bottom-8 right-0 bg-gray-800 rounded-lg p-2 min-w-[180px]">
              {playlists.map((pl) => {
                const isInPlaylist = pl.songs?.some(
                  (s) => s._id === currentSong._id
                );
                return (
                  <button
                    key={pl._id}
                    onClick={() => {
                      if (!isInPlaylist)
                        onAddToPlaylist(currentSong, pl._id);
                      setShowPlaylistMenu(false);
                    }}
                    className={`block w-full text-left px-3 py-2 text-sm rounded ${
                      isInPlaylist
                        ? "bg-blue-400 text-black"
                        : "text-gray-200 hover:bg-gray-700"
                    }`}
                  >
                    {pl.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* FAVORITE */}
        <Heart
          onClick={() => onToggleFavorite(currentSong)}
          className={`w-5 h-5 cursor-pointer ${
            isFavorite
              ? "text-red-500 fill-red-500"
              : "text-gray-400 hover:text-white"
          }`}
        />

        {/* VOLUME */}
        <VolumeIcon
          className="w-5 h-5 cursor-pointer"
          onClick={toggleMute}
        />
        <VolumeControl volume={volume} onChange={setVolume} />
      </div>

      {/* AUDIO */}
      <audio
        ref={audioRef}
        src={currentSong.audioUrl}
        onTimeUpdate={(e) =>
          setCurrentTime(e.currentTarget.currentTime)
        }
        onLoadedMetadata={(e) =>
          setDuration(e.currentTarget.duration)
        }
        onEnded={() => {
          if (repeatMode === "one" && audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => {});
          } else {
            playNext();
          }
        }}
      />

      {/* ⭐ MODAL ĐÁNH GIÁ */}
      <RateSongModal
        open={rateModalOpen}
        onClose={() => setRateModalOpen(false)}
        initialRating={currentSong?.userRating ?? 0}
        onSubmit={async (rating) => {
          const token = localStorage.getItem("token");
          if (!token || !currentSong) return;

          try {
            const res = await axios.post(
              "http://localhost:5000/api/songs/rate",
              {
                songId: currentSong._id,
                rating,
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            onUpdateSongRating(
              currentSong._id,
              res.data.ratingAvg,
              res.data.ratingCount,
              res.data.userRating
            );
          } catch (err) {
            console.error("Rate song error:", err);
          }
        }}
      />
    </div>
  );
};

export default MusicPlayer;
