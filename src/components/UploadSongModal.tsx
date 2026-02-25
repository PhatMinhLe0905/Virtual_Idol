import React from "react";
import { X } from "lucide-react";

interface UploadSongModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const UploadSongModal: React.FC<UploadSongModalProps> = ({
  open,
  onClose,
  children,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
      <div
        className="
          bg-white
          w-full h-full
          md:w-[90%] md:h-[90%]
          rounded-none md:rounded-2xl
          shadow-xl
          relative
          overflow-hidden
          flex flex-col
        "
      >
        {/* CLOSE */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-black z-10"
        >
          <X size={28} />
        </button>

        {/* CONTENT */}
        <div className="overflow-y-auto p-6 flex-1">
          {children}
        </div>
      </div>
    </div>
  );
};

export default UploadSongModal;
