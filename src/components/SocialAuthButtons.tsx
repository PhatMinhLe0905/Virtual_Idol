const SocialAuthButtons = () => {
  const handleGoogleLogin = () => {
    // Gọi đúng địa chỉ backend của bạn
    window.location.href = 'http://localhost:5000/api/auth/google';
  };

  const handleFacebookLogin = () => {
    // Nếu có login Facebook thì cập nhật tương ứng
    window.location.href = 'http://localhost:5000/api/auth/facebook';
  };

  return (
    <div className="flex flex-col space-y-2">
      <button
        onClick={handleGoogleLogin}
        className="flex items-center justify-center w-full py-2 border border-gray-300 rounded hover:bg-gray-100 transition"
      >
        <img
          src="https://www.svgrepo.com/show/355037/google.svg"
          alt="Google"
          className="w-5 h-5 mr-2"
        />
        Đăng nhập với Google
      </button>

      <button
        onClick={handleFacebookLogin}
        className="flex items-center justify-center w-full py-2 border border-gray-300 rounded hover:bg-blue-600 bg-blue-500 text-white font-semibold transition"
      >
        <img
          src="https://www.svgrepo.com/show/448224/facebook.svg"
          alt="Facebook"
          className="w-5 h-5 mr-2 bg-white rounded-full"
        />
        Đăng nhập với Facebook
      </button>
    </div>
  );
};

export default SocialAuthButtons;
