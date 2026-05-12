import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Boxes, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-surface-950 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[400px] -right-[400px] w-[800px] h-[800px] rounded-full bg-brand-600/[0.04] blur-3xl" />
        <div className="absolute -bottom-[300px] -left-[300px] w-[600px] h-[600px] rounded-full bg-purple-600/[0.03] blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] rounded-full bg-brand-500/[0.02] blur-3xl" />
      </div>

      {/* Left branding panel (hidden on mobile) */}
      <div className="hidden lg:flex lg:flex-1 items-center justify-center relative">
        <div className="max-w-md text-center animate-fade-in">
          <div className="flex items-center justify-center w-20 h-20 rounded-3xl gradient-brand shadow-2xl shadow-brand-500/25 mx-auto mb-8">
            <Boxes className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl font-bold tracking-tight text-white mb-4">
            AI-Powered<br />
            <span className="gradient-text">Inventory Management</span>
          </h2>
          <p className="text-surface-200/50 text-sm leading-relaxed max-w-sm mx-auto">
            Intelligent stock tracking, predictive analytics, and automated reorder suggestions — all in one dashboard.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-2 mt-8">
            {['Real-time Tracking', 'Smart Analytics', 'Auto Reorder'].map((feat) => (
              <span
                key={feat}
                className="px-3.5 py-1.5 text-[11px] font-medium rounded-full bg-white/[0.04] border border-white/[0.06] text-surface-200/50"
              >
                {feat}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right login panel */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-[420px]">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center mb-10">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-11 h-11 rounded-xl gradient-brand shadow-lg shadow-brand-500/20">
                <Boxes className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">AI-IMS</h1>
                <p className="text-[10px] text-surface-200/40 tracking-wider uppercase">Inventory System</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-8 animate-slide-up">
            <div className="mb-8">
              <h3 className="text-xl font-bold text-white">Sign in</h3>
              <p className="text-sm text-surface-200/50 mt-1">Enter your credentials to continue</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Error message */}
              {error && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 animate-fade-in">
                  <p className="text-xs text-red-400 font-medium">{error}</p>
                </div>
              )}

              {/* Email */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-surface-200/60">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@aiims.com"
                  autoComplete="email"
                  className="w-full px-4 py-3 bg-surface-800/50 border border-white/[0.06] rounded-xl text-sm text-white placeholder-surface-200/25 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all"
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-surface-200/60">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full px-4 py-3 pr-11 bg-surface-800/50 border border-white/[0.06] rounded-xl text-sm text-white placeholder-surface-200/25 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-white/[0.06] transition cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 text-surface-200/40" />
                    ) : (
                      <Eye className="w-4 h-4 text-surface-200/40" />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-sm text-white gradient-brand hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-brand-500/20 hover:shadow-brand-500/30 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          <p className="text-center text-[11px] text-surface-200/30 mt-6">
            AI-IMS &middot; Intelligent Inventory Management System
          </p>
        </div>
      </div>
    </div>
  );
}
