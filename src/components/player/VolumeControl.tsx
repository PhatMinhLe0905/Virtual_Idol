// components/player/VolumeControl.tsx
import React from "react";
import { Volume2 } from "lucide-react";

interface VolumeControlProps {
  volume: number;
  onChange: (v: number) => void;
}

const VolumeControl: React.FC<VolumeControlProps> = ({
  volume,
  onChange,
}) => {
  return (
    <div className="flex items-center gap-2 w-32">
      <Volume2 />
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
};

export default VolumeControl;
