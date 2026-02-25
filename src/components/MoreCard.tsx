interface CardProps {
  label: string;
}

const MoreCard: React.FC<CardProps> = ({ label }) => (
  <div className="flex flex-col items-center justify-center gap-2">
    <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gray-300 rounded-full flex items-center justify-center text-lg font-bold text-gray-700 shadow hover:shadow-md cursor-pointer transition hover:scale-105">
      ...
    </div>
    <span className="text-xs text-gray-600">{label}</span>
  </div>
);

export default MoreCard;
