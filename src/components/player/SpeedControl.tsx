interface SpeedControlProps {
  speed: number;
  onChange: (value: number) => void;
}

const speeds = [0.75, 1, 1.25, 1.5, 2];

const SpeedControl: React.FC<SpeedControlProps> = ({
  speed,
  onChange,
}) => {
  return (
    <div className="relative">
      <select
        value={speed}
        onChange={(e) => onChange(Number(e.target.value))}
        className="bg-gray-800 text-white rounded px-2 py-1"
      >
        {speeds.map((s) => (
          <option key={s} value={s}>
            {s}x
          </option>
        ))}
      </select>
    </div>
  );
};

export default SpeedControl;
