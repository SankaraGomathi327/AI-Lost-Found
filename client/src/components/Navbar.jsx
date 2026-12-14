
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import {
  Sparkles,
  Search,
  PlusCircle,
  Bell,
  MessageSquare,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  FileCheck,
  ArrowUpRight,
  User
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { unreadCount } = useNotifications();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const linkStyle = (path) =>
    `relative flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
      isActive(path)
        ? 'bg-white/15 text-white shadow-inner shadow-white/10'
        : 'text-slate-300 hover:text-white hover:bg-white/10'
    }`;

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMobileMenu();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 w-full px-3 sm:px-6 pt-3">
      <div className="max-w-[1450px] mx-auto">

        {/* Glass Navigation Header */}
        <div className="relative rounded-2xl border border-white/10 bg-slate-950/65 backdrop-blur-2xl shadow-[0_8px_40px_rgba(0,0,0,0.35)]">

          {/* Subtle top light */}
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent" />

          <div className="flex items-center justify-between min-h-[76px] px-4 sm:px-6 lg:px-7">

            {/* Logo */}
            <Link
              to="/"
              onClick={closeMobileMenu}
              className="flex items-center gap-3 group shrink-0"
            >
              <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-300 via-blue-500 to-indigo-600 p-[1px] shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-400/50 group-hover:scale-105 transition-all duration-300">
                <div className="w-full h-full rounded-2xl bg-slate-950 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-cyan-300 group-hover:rotate-12 transition-transform duration-300" />
                </div>
              </div>

              <div>
                <span className="block text-white text-lg sm:text-xl font-bold tracking-tight">
                  AI Lost <span className="text-cyan-300">&</span> Found
                </span>
                <span className="block text-[9px] sm:text-[10px] tracking-[2px] text-slate-400 uppercase">
                  Find What Matters
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden xl:flex items-center gap-1">

              <Link to="/discovery" className={linkStyle('/discovery')}>
                <Search size={16} />
                Explore
              </Link>

              <Link
                to="/lost-items/create"
                className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium text-rose-300 hover:text-white hover:bg-rose-500/15 transition-all duration-300"
              >
                <PlusCircle size={16} />
                Report Lost
              </Link>

              <Link
                to="/found-items/create"
                className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium text-emerald-300 hover:text-white hover:bg-emerald-500/15 transition-all duration-300"
              >
                <PlusCircle size={16} />
                Report Found
              </Link>

              {isAuthenticated && (
                <>
                  <Link to="/matches" className={linkStyle('/matches')}>
                    <Sparkles size={16} className="text-purple-300" />
                    AI Matches
                  </Link>

                  <Link to="/claims" className={linkStyle('/claims')}>
                    <FileCheck size={16} />
                    Claims
                  </Link>

                  <Link to="/messages" className={linkStyle('/messages')}>
                    <MessageSquare size={16} />
                    Messages
                  </Link>
                </>
              )}

              {isAdmin && (
                <Link
                  to="/admin/dashboard"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium text-purple-300 bg-purple-500/10 border border-purple-400/20 hover:bg-purple-500/20 transition-all duration-300"
                >
                  <ShieldAlert size={16} />
                  Admin
                </Link>
              )}
            </div>

            {/* Right Actions */}
            <div className="hidden md:flex items-center gap-3">

              {isAuthenticated ? (
                <>
                  {/* Notifications */}
                  <Link
                    to="/notifications"
                    className="relative flex items-center justify-center w-10 h-10 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-300"
                    aria-label="Notifications"
                  >
                    <Bell size={19} />

                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-bold flex items-center justify-center animate-pulse">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </Link>

                  {/* Profile */}
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>

                    <span className="text-sm text-slate-200 max-w-[100px] truncate">
                      {user?.name?.split(' ')[0]}
                    </span>
                  </Link>

                  {/* Logout */}
                  <button
                    onClick={handleLogout}
                    title="Logout"
                    className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-300"
                  >
                    <LogOut size={18} />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-4 py-2.5 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-300"
                  >
                    Log In
                  </Link>

                  <Link
                    to="/register"
                    className="group flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/40 hover:-translate-y-0.5 transition-all duration-300"
                  >
                    Get Started
                    <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="xl:hidden flex items-center gap-2">

              {isAuthenticated && (
                <Link
                  to="/notifications"
                  className="relative w-10 h-10 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10"
                >
                  <Bell size={19} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-cyan-400 text-slate-950 text-[9px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>
              )}

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="w-10 h-10 rounded-full border border-white/10 bg-white/5 text-white flex items-center justify-center hover:bg-white/15 transition-all duration-300"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="xl:hidden border-t border-white/10 bg-slate-950/95 backdrop-blur-2xl rounded-b-2xl p-4 space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">

              <Link
                to="/discovery"
                onClick={closeMobileMenu}
                className={linkStyle('/discovery') + ' w-full'}
              >
                <Search size={17} />
                Explore Items
              </Link>

              <Link
                to="/lost-items/create"
                onClick={closeMobileMenu}
                className="flex items-center gap-2 w-full px-4 py-3 rounded-xl text-rose-300 hover:bg-rose-500/10 transition-all"
              >
                <PlusCircle size={17} />
                Report Lost Item
              </Link>

              <Link
                to="/found-items/create"
                onClick={closeMobileMenu}
                className="flex items-center gap-2 w-full px-4 py-3 rounded-xl text-emerald-300 hover:bg-emerald-500/10 transition-all"
              >
                <PlusCircle size={17} />
                Report Found Item
              </Link>

              {isAuthenticated && (
                <>
                  <Link to="/matches" onClick={closeMobileMenu} className={linkStyle('/matches') + ' w-full'}>
                    <Sparkles size={17} />
                    AI Matches
                  </Link>

                  <Link to="/claims" onClick={closeMobileMenu} className={linkStyle('/claims') + ' w-full'}>
                    <FileCheck size={17} />
                    My Claims
                  </Link>

                  <Link to="/messages" onClick={closeMobileMenu} className={linkStyle('/messages') + ' w-full'}>
                    <MessageSquare size={17} />
                    Messages
                  </Link>

                  <Link to="/profile" onClick={closeMobileMenu} className={linkStyle('/profile') + ' w-full'}>
                    <User size={17} />
                    My Profile
                  </Link>
                </>
              )}

              {isAdmin && (
                <Link
                  to="/admin/dashboard"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2 w-full px-4 py-3 rounded-xl text-purple-300 hover:bg-purple-500/10 transition-all"
                >
                  <ShieldAlert size={17} />
                  Admin Panel
                </Link>
              )}

              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-4 py-3 rounded-xl text-rose-300 hover:bg-rose-500/10 transition-all"
                >
                  <LogOut size={17} />
                  Log Out
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10">
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className="text-center px-4 py-3 rounded-xl bg-white/5 text-white hover:bg-white/10 transition-all"
                  >
                    Log In
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMobileMenu}
                    className="text-center px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
