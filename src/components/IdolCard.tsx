import { useNavigate } from 'react-router-dom';

interface IdolCardProps {
  label: string;
}

const IdolCard = ({ label }: IdolCardProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (label === 'Create New') {
      navigate('/create-idol');
    }
    // Nếu muốn xử lý thêm idol đã tạo thì đặt thêm điều kiện tại đây
  };

  return (
    <div
      onClick={handleClick}
      className="flex flex-col items-center gap-2 cursor-pointer"
    >
      <div className="w-28 h-28 sm:w-32 sm:h-32 bg-pink-100 rounded-xl shadow hover:shadow-md flex items-center justify-center text-3xl text-pink-500 transition hover:scale-105">
        +
      </div>
      <span className="text-sm font-semibold text-gray-700">{label}</span>
    </div>
  );
};

export default IdolCard;
