import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, Key, Sparkles, Heart } from 'lucide-react';
import axios from '../api/axios';

const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showHelper, setShowHelper] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // >>> MOCK LOGIN - XÓA ĐOẠN NÀY KHI CÓ BACKEND >>>
      if (username.trim() === 'admin' && password.trim() === '123456') {
        const mockEmployee = {
          _id: 'EMP-ADMIN-001',
          firstName: 'Quản trị viên',
          lastName: 'Admin',
          username: 'admin',
          account: { isAdmin: true, isBatchManager: false }
        };
        localStorage.setItem('activeEmployee', JSON.stringify(mockEmployee));
        localStorage.setItem('authToken', 'mock-jwt-token-admin');
        navigate('/');
        return;
      }
      // <<< MOCK LOGIN - XÓA ĐOẠN NÀY KHI CÓ BACKEND <<<

      const response = await axios.post('/api/auth/login', {
        username: username.trim(),
        password: password.trim()
      });
      
      // Store employee information and credentials
      localStorage.setItem('activeEmployee', JSON.stringify(response.data.employee));
      localStorage.setItem('authToken', response.data.token);
      
      // Redirect to POS dashboard
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (user) => {
    setUsername(user);
    setPassword('123456');
    setError('');
  };

  const sampleAccounts = [
    { name: 'Võ Tiến Khoa (Nhân viên)', user: 'khoa.vt' },
    { name: 'Hồ Minh Khang (Quản trị viên)', user: 'khang.hm' },
    { name: 'Nguyễn Khánh Quân (Thủ kho)', user: 'quan.nk' },
    { name: 'Trần Đình Sĩ (Nhân viên)', user: 'si.td' }
  ];

  return (
    <div className="relative flex min-h-screen w-screen items-center justify-center p-4 bg-slate-950 overflow-hidden">
      
      {/* Liquid Glass Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-gradient-to-tr from-emerald-500/15 to-teal-500/10 blur-3xl pointer-events-none animate-liquid-1"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-gradient-to-br from-teal-500/15 to-emerald-500/10 blur-3xl pointer-events-none animate-liquid-2"></div>
      <div className="absolute top-1/3 right-1/4 w-[300px] h-[300px] bg-gradient-to-r from-emerald-400/8 to-teal-400/8 blur-3xl pointer-events-none animate-liquid-3"></div>

      {/* Glassmorphic Form Card */}
      <div className="relative w-full max-w-md glass-panel rounded-2xl p-8 animate-fade-in shadow-2xl z-10">
        
        {/* Logo and Greeting */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 mb-4 shadow-lg shadow-emerald-500/25">
            <Heart className="w-8 h-8 fill-current text-slate-950" />
          </div>
          <h2 className="text-2xl font-bold tracking-wide bg-gradient-to-r from-emerald-300 via-teal-200 to-emerald-400 bg-clip-text text-transparent">
            HỆ THỐNG AN KHANG
          </h2>
          <p className="text-slate-400 text-sm mt-1">Đăng nhập cổng thông tin nhân viên</p>
        </div>

        {/* Action Error Alerts */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/15 border border-red-500/20 text-red-300 text-sm leading-relaxed animate-pulse">
            {error}
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 pl-1">
              Tài khoản / Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Nhập tên đăng nhập hoặc email..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm font-medium focus:ring-1 focus:ring-emerald-500"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 pl-1">
              Mật khẩu
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Nhập mật khẩu..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-3 rounded-xl glass-input text-sm font-medium focus:ring-1 focus:ring-emerald-500"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                disabled={loading}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-semibold tracking-wide hover:from-emerald-400 hover:to-teal-400 transition-all duration-300 transform active:scale-[0.98] shadow-lg shadow-emerald-500/20 flex justify-center items-center gap-2 cursor-pointer"
            disabled={loading}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Key className="w-4 h-4" />
                Đăng Nhập Hệ Thống
              </>
            )}
          </button>
        </form>

        {/* Interactive Helper Box for Local testing */}
        <div className="mt-8 pt-6 border-t border-slate-800 bg-transparent text-center">
          <button
            type="button"
            onClick={() => setShowHelper(!showHelper)}
            className="text-xs text-pharmacy-400 hover:text-pharmacy-300 transition-all flex items-center justify-center gap-1.5 mx-auto py-1 px-3.5 rounded-full border border-pharmacy-500/20 bg-pharmacy-500/5 hover:bg-pharmacy-500/10 cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-emerald-400 animate-pulse" />
            {showHelper ? 'Ẩn tài khoản dùng thử' : 'Xem tài khoản dùng thử'}
          </button>

          {showHelper && (
            <div className="mt-4 text-left p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 text-xs text-slate-400 space-y-2 animate-fade-in">
              <p className="font-semibold text-slate-300 mb-1 text-center border-b border-slate-800 pb-1">
                Click vào tài khoản để điền nhanh:
              </p>
              <div className="grid grid-cols-1 gap-1.5 pt-1">
                {sampleAccounts.map((acc, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => fillCredentials(acc.user)}
                    className="flex justify-between items-center px-3 py-1.5 rounded bg-slate-900 border border-slate-800 hover:border-emerald-500/50 hover:text-emerald-300 transition-all cursor-pointer"
                  >
                    <span>{acc.name}</span>
                    <span className="font-mono bg-slate-950 px-1.5 py-0.5 rounded text-[10px] text-emerald-400">
                      {acc.user}
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 text-center italic mt-1">
                * Mật khẩu thử nghiệm là: <strong className="text-slate-400 font-mono">123456</strong>
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Login;
