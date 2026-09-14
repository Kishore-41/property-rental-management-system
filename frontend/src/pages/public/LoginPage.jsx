import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { Home, Lock, Mail } from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const queryParams = new URLSearchParams(location.search);
  const sessionExpired = queryParams.get('sessionExpired');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login({ email, password });
      addToast(`Welcome back, ${data.user.firstName}!`, 'success');

      // Role-aware routing
      const redirectPath =
        data.user.role === 'ADMIN'
          ? '/admin/dashboard'
          : data.user.role === 'OWNER'
          ? '/owner/dashboard'
          : '/tenant/dashboard';

      navigate(location.state?.from?.pathname || redirectPath, { replace: true });
    } catch (err) {
      addToast(err.message || 'Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left Side: Real Estate Visual Hero */}
        <div className="relative hidden md:flex flex-col justify-between p-8 bg-gray-900 text-white overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80"
            alt="Modern Residence"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-900/60 to-transparent" />

          {/* Top Brand */}
          <div className="relative z-10">
            <div className="flex items-center space-x-2">
              <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-md">
                RP
              </div>
              <span className="text-xl font-black tracking-tight">RentPulse <span className="text-blue-400">India</span></span>
            </div>
            <p className="text-xs text-gray-300 mt-2">Madurai's premium verified rental management platform.</p>
          </div>

          {/* Bottom Testimonial / Value prop */}
          <div className="relative z-10 space-y-3">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 text-xs">
              <p className="italic text-gray-200">
                "Signing digital rental agreements and managing rent payments has never been this seamless in Tamil Nadu."
              </p>
              <div className="mt-2 font-bold text-amber-300 text-[11px]">
                ★ ★ ★ ★ ★ — Karthik R., Anna Nagar
              </div>
            </div>
            <div className="flex items-center justify-between text-[11px] text-gray-400">
              <span>Zero Brokerage Fees</span>
              <span>•</span>
              <span>100% Verified Listings</span>
              <span>•</span>
              <span>Instant Lease</span>
            </div>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Welcome Back</h2>
            <p className="text-xs text-gray-500 mt-1">
              Sign in to manage your rental agreements, properties, and payments.
            </p>
          </div>

          {sessionExpired && (
            <div className="p-3 mb-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
              Your session has expired. Please sign in again to continue.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full text-xs pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-gray-700">Password</label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all shadow-md hover:shadow-lg disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="pt-6 mt-6 border-t border-gray-100 text-center text-xs text-gray-500">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-blue-600 hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
