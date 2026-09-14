import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Home, User, LogOut, PlusCircle, Shield, Key } from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Main Nav */}
          <div className="flex items-center space-x-6">
            <Link to="/" className="flex items-center space-x-2 font-bold text-xl tracking-tight">
              <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center font-black text-white text-sm shadow-sm">
                RP
              </div>
              <span className="text-gray-900">RentPulse <span className="text-blue-600 font-extrabold text-sm uppercase tracking-wider ml-0.5 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">India</span></span>
            </Link>

            <div className="hidden md:flex space-x-2">
              <Link
                to="/"
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Explore Rentals
              </Link>

              {isAuthenticated && user?.role === 'TENANT' && (
                <Link
                  to="/tenant/dashboard"
                  className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  My Rentals & Leases
                </Link>
              )}

              {isAuthenticated && (user?.role === 'OWNER' || user?.role === 'ADMIN') && (
                <Link
                  to="/owner/dashboard"
                  className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Owner Dashboard
                </Link>
              )}

              {isAuthenticated && user?.role === 'ADMIN' && (
                <Link
                  to="/admin/dashboard"
                  className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Admin Oversight
                </Link>
              )}
            </div>
          </div>

          {/* User Menu / Auth Buttons */}
          <div className="flex items-center space-x-3">
            {/* Post Ad CTA (NoBroker style) */}
            <Link
              to={isAuthenticated && user?.role === 'OWNER' ? '/owner/dashboard' : '/register'}
              className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 border border-emerald-500 text-emerald-700 hover:bg-emerald-50 rounded-lg text-xs font-bold transition-all shadow-xs"
            >
              <PlusCircle className="h-3.5 w-3.5 text-emerald-600" />
              <span>Post Free Property Ad</span>
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-gray-900">
                    {user.firstName} {user.lastName}
                  </span>
                  <span className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider">
                    {user.role}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  className="inline-flex items-center space-x-1 text-gray-500 hover:text-rose-600 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-blue-600 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm"
                >
                  Join Free
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
