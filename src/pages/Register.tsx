import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import SocialAuthButtons from '../components/SocialAuthButtons';

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [message, setMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', formData);

      localStorage.setItem('token', res.data.token);
      setMessage('Đăng ký thành công ✔');

      navigate('/home-music');
    } catch (err) {
      console.error(err);
      setMessage('❌ Đăng ký thất bại. Email đã tồn tại hoặc không hợp lệ.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-500 via-pink-400 to-yellow-300">
      <div className="bg-white/90 rounded-xl shadow-lg p-8 w-full max-w-md">

        <h2 className="text-2xl font-bold text-center mb-6">Đăng ký</h2>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <input type="text" name="name" placeholder="Họ và tên"
            className="w-full px-4 py-2 border rounded" required onChange={handleChange} />
          <input type="email" name="email" placeholder="Email"
            className="w-full px-4 py-2 border rounded" required onChange={handleChange} />
          <input type="password" name="password" placeholder="Mật khẩu"
            className="w-full px-4 py-2 border rounded" required onChange={handleChange} />

          <button className="w-full py-2 bg-yellow-400 rounded font-semibold hover:bg-yellow-500">
            Đăng ký
          </button>
        </form>

        {message && <p className="text-center text-red-600 mt-3">{message}</p>}

        <div className="my-4 text-center text-gray-500">Hoặc đăng ký với</div>
        <SocialAuthButtons />

        <p className="text-center mt-4 text-sm">
          Đã có tài khoản? <Link to="/login" className="text-blue-500 hover:underline">Đăng nhập</Link>
        </p>

      </div>
    </div>
  );
};

export default Register;
