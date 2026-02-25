import React, { useEffect, useState } from "react";
import { Star } from "lucide-react";

interface RateSongModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (rating: number) => void;
  initialRating?: number;
}

const RateSongModal: React.FC<RateSongModalProps> = ({
  open,
  onClose,
  onSubmit,
  initialRating,
}) => {
  const [rating, setRating] = useState<number>(initialRating ?? 0);
  const [hover, setHover] = useState<number>(0);

  // ⭐ Khi mở modal → set rating cũ
    useEffect(() => {
    if (open) {
        setRating(initialRating ?? 0); // ✅ bắt buộc
        setHover(0);
    }
    }, [open, initialRating]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
      <div className="bg-white rounded-xl p-6 w-80">
        <h3 className="text-lg font-bold mb-4 text-center">
          Đánh giá bài hát
        </h3>

        {/* ⭐⭐⭐⭐⭐ */}
        <div className="flex justify-center gap-2 mb-6">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={32}
              className="cursor-pointer transition"
              fill={(hover > 0 ? hover : rating) >= star ? "#facc15" : "none"}
              stroke="#facc15"
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(star)}
            />
          ))}
        </div>

        {/* BUTTONS */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
          >
            Hủy
          </button>

          <button
            disabled={rating === 0}
            onClick={() => {
              onSubmit(rating);
              onClose();
            }}
            className="px-4 py-2 rounded bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50"
          >
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
};

export default RateSongModal;
