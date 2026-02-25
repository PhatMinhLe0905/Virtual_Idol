import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const UserDropdown = () => {
  const navigate = useNavigate();

  const goBackHome = () => {
    navigate("/home-music");
  };

  return (
    <div className="flex justify-start">
      <button
        onClick={goBackHome}
        title="Quay lại Home Music"
        className="
          flex items-center gap-2
          px-4 py-2
          rounded-full
          bg-gradient-to-r from-blue-500 to-indigo-600
          text-white text-sm font-medium
          shadow-md
          hover:shadow-lg
          hover:scale-105
          active:scale-95
          transition-all
        "
      >
        <ArrowLeft size={18} />
        <span>Back</span>
      </button>
    </div>
  );
};

export default UserDropdown;
