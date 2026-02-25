import React from 'react';

type ModelCardProps = {
  name: string;
  imageUrl: string;
  isSelected?: boolean;
  onClick?: () => void;
};

const ModelCard = ({ name, imageUrl, isSelected = false, onClick }: ModelCardProps) => {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer border-2 rounded-lg transition-all duration-200
        ${isSelected ? 'border-green-500 ring-2 ring-green-300' : 'border-gray-300'}
        hover:scale-105 bg-white`}
    >
      {/* Dùng padding-top để giữ tỷ lệ hình vuông tuyệt đối */}
      <div className="relative w-full pt-[100%] rounded-md overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={name}
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>

    </div>
  );
};

export default ModelCard;
