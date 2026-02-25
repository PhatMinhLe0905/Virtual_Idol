// components/player/PlayerControls.tsx
import React from "react";
import { Play, Pause, SkipBack, SkipForward } from "lucide-react";

interface PlayerControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
}

const PlayerControls: React.FC<PlayerControlsProps> = ({
  isPlaying,
  onPlayPause,
  onNext,
  onPrev,
}) => {
  return (
    <div className="flex items-center justify-center gap-6">
      <button onClick={onPrev}>
        <SkipBack />
      </button>

      <button
        onClick={onPlayPause}
        className="bg-white text-black rounded-full p-2"
      >
        {isPlaying ? <Pause /> : <Play />}
      </button>

      <button onClick={onNext}>
        <SkipForward />
      </button>
    </div>
  );
};

export default PlayerControls;
