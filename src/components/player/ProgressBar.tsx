// components/player/ProgressBar.tsx
import React from "react";

interface ProgressBarProps {
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
}

/* ================= HELPERS ================= */
const formatTime = (time: number) => {
  if (!time || isNaN(time)) return "0:00";

  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

const ProgressBar: React.FC<ProgressBarProps> = ({
  currentTime,
  duration,
  onSeek,
}) => {
  return (
    <div className="w-full flex items-center gap-3 text-xs text-gray-300">
      {/* CURRENT TIME */}
      <span className="w-10 text-right select-none">
        {formatTime(currentTime)}
      </span>

      {/* SLIDER */}
      <input
        type="range"
        min={0}
        max={duration || 0}
        value={currentTime}
        onChange={(e) => onSeek(Number(e.target.value))}
        className="
          flex-1
          accent-purple-500
          cursor-pointer
        "
      />

      {/* DURATION */}
      <span className="w-10 text-left select-none">
        {formatTime(duration)}
      </span>
    </div>
  );
};

export default ProgressBar;
