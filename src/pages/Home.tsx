import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 via-pink-400 to-yellow-300 p-6">
      <div className="bg-white/20 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/30 p-10 max-w-2xl w-full text-center">

        <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-4 text-center drop-shadow-lg">
          ✨ Chào mừng bạn đến với ✨ <span className="text-pink-300">Music AI Idol</span>
        </h1>

        <p className="text-white/90 text-base md:text-lg text-center mb-6 italic">
          🎶 Âm nhạc chạm đến cảm xúc, và cảm xúc được lắng nghe 🎶
        </p>

        <div className="flex justify-center mb-6">
          <div className="w-48 h-48 rounded-full border-[6px] border-yellow-300 overflow-hidden shadow-lg">
            <img
              src="https://www-animeherald-com.exactdn.com/wp-content/uploads/2017/10/Karakai-Jozu-no-Takagi-san-Header-001-20171006.jpg"
              alt="AI Idol"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="flex justify-center gap-6">
          <Link
            to="/login"
            className="px-6 py-2 rounded-full bg-yellow-300 hover:bg-yellow-400 text-black font-semibold shadow-md"
          >
            Đăng nhập
          </Link>
          <Link
            to="/register"
            className="px-6 py-2 rounded-full bg-white hover:bg-gray-100 text-purple-700 font-semibold shadow-md"
          >
            Đăng ký
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Home;
