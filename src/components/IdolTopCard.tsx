interface CardProps {
  label: string;
}

const IdolTopCard: React.FC<CardProps> = ({ label }) => (
  <div className="flex flex-col items-center gap-2">
    <div className="w-28 h-28 sm:w-32 sm:h-32 bg-white border border-pink-300 rounded-xl shadow hover:shadow-md flex items-center justify-center text-center p-2 transition hover:scale-105 cursor-pointer">
      <span className="text-sm font-semibold text-pink-600">{label}</span>
    </div>
    <span className="text-xs text-gray-500">Name</span>
  </div>
);

export default IdolTopCard;
