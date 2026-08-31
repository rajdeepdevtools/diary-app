'use client';
// cspell:ignore ANUPRIYA SABAR Anupriya Sabar Panshuahar anurudh

import React, { useState } from 'react';
import { login } from '../../services/auth.service';
import { Eye, EyeOff, Lock, User, CheckCircle2 } from 'lucide-react';
import { Button, Input, Card } from '../../components/ui';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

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
    <div className="min-h-screen flex bg-zinc-50 dark:bg-zinc-950 font-sans">
      {/* Left side panel (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0B1528] to-[#122240] text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Subtle decorative background circles */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-3xl -mr-40 -mt-40"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-3xl -ml-40 -mb-40"></div>

        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-white border border-white/20 p-0.5 shadow-sm">
            <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover rounded-full" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white leading-tight font-heading">ANUPRIYA</h1>
            <p className="text-[10px] text-blue-400 font-extrabold tracking-wider leading-none mt-0.5">SABAR DIARY</p>
          </div>
        </div>

        <div className="space-y-6 relative z-10 max-w-lg">
          <h2 className="text-4xl font-extrabold font-heading tracking-tight leading-tight text-white">
            Manage your dairy business <span className="text-blue-400">smarter</span> and faster.
          </h2>
          <p className="text-zinc-300 text-base leading-relaxed">
            Real-time milk collection tracker, smart ledgers, auto-invoicing, expense analytics, and CRM tools specifically built for modern dairy enterprises.
          </p>

          <div className="space-y-3 pt-6 border-t border-white/10">
            <div className="flex items-center gap-2.5 text-sm text-zinc-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>Bulk milk collection shift entries in seconds.</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-zinc-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>Auto-generated branded invoices & receipts.</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-zinc-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>One-click WhatsApp balance updates & statements.</span>
            </div>
          </div>
        </div>

        <div className="text-xs text-zinc-400 relative z-10 flex justify-between">
          <span>© 2026 Anupriya Sabar Diary & Panshuahar Kendra.</span>
          <span>v2.0 (Premium)</span>
        </div>
      </div>

      {/* Right side panel (Login Form) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
        <div className="w-full max-w-md space-y-8">
          {/* Logo visible on Mobile only */}
          <div className="lg:hidden flex flex-col items-center text-center space-y-3">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-white border border-zinc-200 p-0.5 shadow-sm">
              <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover rounded-full" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white leading-tight font-heading">ANUPRIYA SABAR DIARY</h1>
              <p className="text-xs text-zinc-500 font-semibold tracking-wider uppercase mt-1">Dairy ERP & CRM</p>
            </div>
          </div>

          <div className="space-y-2 text-center lg:text-left">
            <h3 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight font-heading">Welcome Back</h3>
            <p className="text-sm text-zinc-500">Sign in to manage your dairy control room.</p>
          </div>

          <Card className="p-6 sm:p-8">
            <form onSubmit={handleLogin} className="space-y-5">
              <Input
                label="Username / Mobile Number"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. anurudh_owner"
                icon={<User className="h-4 w-4" />}
              />

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    Password
                  </label>
                  <a href="#" className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
                    Forgot password?
                  </a>
                </div>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none text-sm pl-10 pr-10 py-2"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-zinc-300 rounded"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-zinc-650 dark:text-zinc-300">
                    Remember me
                  </label>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200/50 dark:border-red-900/30 rounded-lg text-red-650 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
                  <span>⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 font-bold tracking-wide"
              >
                {loading ? 'Authenticating...' : 'Sign In'}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
