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
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-gray-200 shadow-sm space-y-6">
        <div className="text-center">
          <div className="inline-flex p-3 rounded-2xl bg-blue-50 text-blue-600 mb-2">
            <Home className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Sign in to RentPulse</h2>
          <p className="text-xs text-gray-500 mt-1">
            Access your tenant portal, lease ledger, or property dashboard
          </p>
        </div>

        {sessionExpired && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
            Your session has expired. Please authenticate again to continue.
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
                className="w-full text-xs pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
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
                className="w-full text-xs pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-gray-100 text-center text-xs text-gray-500">
          Don't have an account yet?{' '}
          <Link to="/register" className="font-semibold text-blue-600 hover:underline">
            Register now
          </Link>
        </div>

        {/* Demo Credentials Helper */}
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-200 text-[11px] text-gray-600 space-y-1">
          <div className="font-bold text-gray-700">Demo Accounts Available:</div>
          <div>Tenant: <code className="bg-gray-200 px-1 rounded">tenant@rental.com</code> / <code className="bg-gray-200 px-1 rounded">Tenant@123456</code></div>
          <div>Owner: <code className="bg-gray-200 px-1 rounded">owner@rental.com</code> / <code className="bg-gray-200 px-1 rounded">Owner@123456</code></div>
          <div>Admin: <code className="bg-gray-200 px-1 rounded">admin@rental.com</code> / <code className="bg-gray-200 px-1 rounded">Admin@123456</code></div>
        </div>
      </div>
    </div>
  );
};
