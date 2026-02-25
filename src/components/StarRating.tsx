import { Star } from "lucide-react";

interface StarRatingProps {
  value: number; // ví dụ 4.5
  size?: number;
}

const StarRating = ({ value, size = 14 }: StarRatingProps) => {
  return (
    <div className="flex items-center gap-1 text-yellow-400">
      <Star size={size} fill="currentColor" />
      <span className="text-sm font-medium text-gray-700">
        {value.toFixed(1)}
      </span>
    </div>
  );
};

export default StarRating;
