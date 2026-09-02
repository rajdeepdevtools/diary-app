'use client';
// cspell:ignore ANUPRIYA SABAR Anupriya Sabar Panshuahar anurudh

import React, { useState, useEffect } from 'react';
import { login } from '../../services/auth.service';
import { 
  Eye, 
  EyeOff, 
  Lock, 
  User, 
  Droplet, 
  Users, 
  TrendingUp, 
  FileText, 
  MessageSquare,
  ShieldCheck,
  Headphones,
  Sun,
  Moon
} from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleDarkMode = () => {
    const dark = document.documentElement.classList.toggle('dark');
    setIsDark(dark);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await login({ username, password });
      if (res.success) {
        window.location.href = '/';
      } else {
        setError(res.message || 'Invalid username or password');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Server connection failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-zinc-50 dark:bg-zinc-950 font-sans">
      {/* Left side panel (Blue/Dark gradient with background image) */}
      <div 
        className="w-full lg:w-[45%] xl:w-[50%] bg-cover bg-center text-white p-8 lg:p-12 flex flex-col justify-between relative min-h-[500px] lg:min-h-screen"
        style={{ 
          backgroundImage: "linear-gradient(135deg, rgba(11, 21, 40, 0.96) 20%, rgba(18, 34, 64, 0.88) 60%, rgba(0, 0, 0, 0.75) 100%), url('/dairy_farm_background.jpg')" 
        }}
      >
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-white border border-white/20 p-0.5 shadow-md flex items-center justify-center">
            <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover rounded-full" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-white leading-tight font-heading">ANUPRIYA</h1>
            <p className="text-[11px] text-blue-400 font-black tracking-wider leading-none mt-0.5 uppercase">Sabar Diary</p>
            <p className="text-[9px] text-zinc-400 tracking-wide mt-0.5">Panshuahar Kendra</p>
          </div>
        </div>

        <div className="my-auto py-12 relative z-10 max-w-lg space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl lg:text-5xl font-black font-heading tracking-tight leading-tight text-white">
              Manage your dairy<br />
              business <span className="text-blue-400">smarter</span><br />
              <span className="text-blue-400">and faster</span>
            </h2>
            <div className="w-14 h-1 bg-blue-500 rounded-full mt-2"></div>
          </div>
          
          <p className="text-zinc-300 text-sm leading-relaxed max-w-md">
            Real-time control room for modern dairy enterprises. Track milk collection, manage finances, generate invoices, and grow your business with confidence.
          </p>

          {/* Features List */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 flex-shrink-0">
                <Droplet className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">Bulk Milk Collection</p>
                <p className="text-xs text-zinc-400 mt-0.5">Shift entries in seconds</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 flex-shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">Auto Invoices & Receipts</p>
                <p className="text-xs text-zinc-400 mt-0.5">Branded & professional documents</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">WhatsApp Integration</p>
                <p className="text-xs text-zinc-400 mt-0.5">Share balances & statements instantly</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 flex-shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">Smart Analytics</p>
                <p className="text-xs text-zinc-400 mt-0.5">Real-time insights & reports</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Panel (overlay) */}
        <div className="relative z-10 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-4 grid grid-cols-4 gap-2 text-white text-center mt-auto">
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1 text-blue-400 mb-0.5">
              <Droplet className="w-3.5 h-3.5" />
              <span className="text-xs font-extrabold font-mono sm:text-sm">486.5 L</span>
            </div>
            <span className="text-[9px] text-zinc-400 font-medium">Today's Milk</span>
          </div>

          <div className="flex flex-col items-center border-l border-white/10">
            <div className="flex items-center gap-1 text-blue-400 mb-0.5 pl-1.5">
              <Users className="w-3.5 h-3.5" />
              <span className="text-xs font-extrabold font-mono sm:text-sm">128</span>
            </div>
            <span className="text-[9px] text-zinc-400 font-medium pl-1.5">Total Customers</span>
          </div>

          <div className="flex flex-col items-center border-l border-white/10">
            <div className="flex items-center gap-0.5 text-emerald-400 mb-0.5 pl-1.5">
              <span className="text-xs font-extrabold font-mono sm:text-sm">₹24,650</span>
            </div>
            <span className="text-[9px] text-zinc-400 font-medium pl-1.5">Today's Collection</span>
          </div>

          <div className="flex flex-col items-center border-l border-white/10">
            <div className="flex items-center gap-1 text-emerald-400 mb-0.5 pl-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="text-xs font-extrabold font-mono sm:text-sm">8.4%</span>
            </div>
            <span className="text-[9px] text-zinc-400 font-medium pl-1.5">Growth vs Yesterday</span>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-[10px] text-zinc-400 relative z-10 flex justify-between mt-6 pt-4 border-t border-white/10">
          <span>© 2026 Anupriya Sabar Diary & Panshuahar Kendra</span>
          <span>v2.0 Premium</span>
        </div>
      </div>

      {/* Right side panel (Login Form) */}
      <div className="w-full lg:w-[55%] xl:w-[50%] flex flex-col justify-center items-center p-6 sm:p-12 relative min-h-screen">
        {/* Theme Toggle in top-right */}
        <div className="absolute top-6 right-6 z-20">
          <button 
            type="button" 
            onClick={toggleDarkMode} 
            className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-xs font-semibold shadow-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            {isDark ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>

        <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-14 h-14 rounded-full overflow-hidden bg-white border border-zinc-200 dark:border-zinc-800 p-0.5 shadow-md flex items-center justify-center">
              <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover rounded-full" />
            </div>
            <h2 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight font-heading mt-2">Welcome Back</h2>
            <p className="text-xs text-zinc-550 dark:text-zinc-400 font-medium">Sign in to continue to your dairy control room</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mb-1.5">
                Username / Mobile Number
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-405">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. anurudh_owner or 8651693758"
                  className="block w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none text-sm pl-10 pr-3 py-2.5"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
                  Password
                </label>
                <a href="#" className="text-xs font-bold text-blue-600 hover:text-blue-750 dark:text-blue-400 transition-colors">
                  Forgot password?
                </a>
              </div>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-405">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="block w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none text-sm pl-10 pr-10 py-2.5"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-650 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 text-blue-650 focus:ring-blue-500 border-zinc-300 rounded cursor-pointer"
              />
              <label htmlFor="remember-me" className="ml-2 block text-xs font-bold text-zinc-600 dark:text-zinc-300 cursor-pointer">
                Remember me
              </label>
            </div>

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200/50 dark:border-red-900/30 rounded-lg text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-700 to-blue-900 hover:from-blue-800 hover:to-blue-950 text-white font-extrabold text-sm py-2.5 rounded-lg shadow-md hover:shadow-lg active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800"></div>
            <span className="flex-shrink mx-4 text-[9px] font-black text-zinc-450 uppercase tracking-widest">Or Sign In With</span>
            <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800"></div>
          </div>

          {/* Social login buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              className="flex items-center justify-center gap-2 py-2 px-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-bold text-zinc-750 dark:text-zinc-350 shadow-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all active:scale-[0.98]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.9h6.69c-.29 1.5-.1.97-.99 2.22v1.85h3.04c1.78-1.64 2.81-4.06 2.81-5.9z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.04-1.85c-.84.56-1.92.89-3.04.89-3.05 0-5.63-2.06-6.55-4.83H1.2v1.94C3.18 21.03 7.39 24 12 24z" />
                <path fill="#FBBC05" d="M5.45 15.3c-.23-.7-.36-1.45-.36-2.23s.13-1.53.36-2.23V6.9H1.2C.43 8.43 0 10.16 0 12s.43 3.57 1.2 5.1l4.25-2.8z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.94 1.19 15.24 0 12 0 7.39 0 3.18 2.97 1.2 6.9l4.25 2.8c.92-2.77 3.5-4.83 6.55-4.83z" />
              </svg>
              <span>Google</span>
            </button>
            
            <button
              type="button"
              className="flex items-center justify-center gap-2 py-2 px-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-bold text-zinc-750 dark:text-zinc-350 shadow-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all active:scale-[0.98]"
            >
              <svg className="w-4 h-4 fill-emerald-500" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.635-1.022-5.11-2.884-6.974C16.592 1.909 14.119.884 11.487.884 6.05 1.884 1.625 6.305 1.62 11.742c-.001 1.754.463 3.467 1.341 4.966L1.875 21.8l5.244-1.378-.472-.268z" />
              </svg>
              <span>WhatsApp</span>
            </button>
          </div>

          {/* Secure indicator */}
          <div className="flex items-center justify-center gap-2 text-[10px] text-zinc-550 dark:text-zinc-400 mt-2 bg-zinc-50 dark:bg-zinc-950 p-2.5 rounded-lg border border-zinc-150 dark:border-zinc-800">
            <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <span>
              <strong>Your data is safe and encrypted</strong><br />
              Protected by enterprise-grade security
            </span>
          </div>
        </div>

        {/* Support helper */}
        <div className="mt-8 flex items-center justify-center">
          <a
            href="https://wa.me/917301232069?text=Namaskar%2C%20mujhe%20Anupriya%20Dairy%20ERP%20login%20support%20chahiye"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50/80 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 border border-blue-200 dark:border-blue-900/30 text-xs font-semibold text-blue-700 dark:text-blue-300 shadow-sm transition"
          >
            <Headphones className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Need help? Contact Developer: <strong className="text-blue-900 dark:text-white">+91 7301232069</strong></span>
          </a>
        </div>
      </div>
    </div>
  );
}
