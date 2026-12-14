
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  LogIn,
  AlertCircle,
  Shield,
  ArrowLeft,
  Search,
  CheckCircle2,
  UserRound
} from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setLoading(true);
    setError('');

    try {
      await login(demoEmail, demoPassword);
      navigate(from, { replace: true });
    } catch (err) {
      setError('Demo login failed. Ensure database is seeded.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page relative isolate flex min-h-[calc(100vh-100px)] items-center justify-center overflow-hidden bg-[#030712] px-4 py-5 sm:px-6">

      <style>{`
        @keyframes loginEnter {
          from { opacity: 0; transform: translateY(25px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes loginFloat {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(20px, -18px); }
        }

        @keyframes loginGlow {
          0%, 100% { opacity: .25; }
          50% { opacity: .65; }
        }

        .login-panel {
          animation: loginEnter .8s cubic-bezier(.16,1,.3,1) both;
        }

        .login-feature {
          animation: loginEnter .7s ease both;
        }

        .login-orb {
          animation: loginFloat 10s ease-in-out infinite;
        }

        .login-glow {
          animation: loginGlow 5s ease-in-out infinite;
        }

        .login-input {
          transition: all .25s ease;
        }

        .login-input:focus {
          border-color: #22d3ee;
          box-shadow: 0 0 0 3px rgba(34,211,238,.10);
          outline: none;
        }

        .login-action {
          transition: all .25s ease;
        }

        .login-action:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(34,211,238,.25);
        }

        .login-demo {
          transition: all .2s ease;
        }

        .login-demo:hover:not(:disabled) {
          transform: translateY(-2px);
          border-color: rgba(34,211,238,.55);
          background: rgba(34,211,238,.08);
        }

        @media (prefers-reduced-motion: reduce) {
          .login-panel, .login-feature, .login-orb, .login-glow {
            animation: none !important;
          }
        }
      `}</style>

      {/* Background */}
      <div className="absolute inset-0 -z-20 bg-[#030712]" />

      <div className="login-glow absolute -top-40 left-1/3 -z-10 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />

      <div className="login-orb absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-indigo-600/15 blur-[130px]" />

      <div className="absolute inset-0 -z-10 opacity-[0.045] [background-image:linear-gradient(rgba(148,163,184,.4)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.4)_1px,transparent_1px)] [background-size:45px_45px]" />

      {/* Main Split Layout */}
      <div className="login-panel grid w-full max-w-5xl overflow-hidden rounded-[26px] border border-white/10 bg-slate-900/70 shadow-[0_25px_100px_rgba(0,0,0,.5)] backdrop-blur-2xl md:min-h-[540px] md:grid-cols-2">

        {/* LEFT BRANDING PANEL */}
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-gradient-to-br from-cyan-950/50 via-indigo-950/60 to-slate-950 p-9 md:flex lg:p-11">

          <div className="absolute -right-24 top-20 h-72 w-72 rounded-full bg-cyan-500/10 blur-[90px]" />

          <div className="relative z-10">
            <Link to="/" className="mb-8 inline-flex items-center gap-2 text-xs text-slate-400 transition hover:text-cyan-300">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>

            <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 shadow-lg shadow-cyan-500/10">
              <Sparkles className="h-6 w-6 text-cyan-300" />
            </div>

            <p className="mb-3 text-[10px] font-bold tracking-[.25em] text-cyan-300">
              AI LOST & FOUND
            </p>

            <h1 className="max-w-sm text-3xl font-black leading-tight text-white lg:text-4xl">
              Every Lost Item
              <span className="mt-1 block bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                Deserves To Be Found.
              </span>
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-300">
              Welcome back to a smarter community that reconnects lost belongings with their rightful owners through intelligent AI matching.
            </p>
          </div>

          <div className="relative z-10 space-y-4">
            {[
              { icon: Shield, text: 'Safe Ownership Verification' },
              { icon: Sparkles, text: 'Intelligent AI Matching' },
              { icon: Search, text: 'Smart Lost Item Discovery' }
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.text}
                  className="login-feature flex items-center gap-3"
                  style={{ animationDelay: `${index * .15}s` }}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/10">
                    <Icon className="h-4 w-4 text-cyan-300" />
                  </div>
                  <span className="flex-1 text-xs font-medium text-slate-300">
                    {item.text}
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </div>
              );
            })}

            <div className="border-t border-white/10 pt-5">
              <p className="text-[10px] tracking-widest text-slate-500">
                FIND WHAT MATTERS
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT LOGIN PANEL */}
        <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-11">

          {/* Mobile back link */}
          <Link
            to="/"
            className="mb-5 inline-flex items-center gap-2 text-xs text-slate-400 hover:text-cyan-300 md:hidden"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>

          <div className="mb-6">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/20 to-indigo-600/20">
              <UserRound className="h-6 w-6 text-cyan-300" />
            </div>

            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3 py-1.5 text-[9px] font-bold tracking-[.18em] text-cyan-300">
              <Shield className="h-3 w-3" />
              SECURE ACCESS
            </div>

            <h2 className="text-3xl font-black tracking-tight text-white">
              Welcome <span className="bg-gradient-to-r from-cyan-300 to-blue-500 bg-clip-text text-transparent">Back.</span>
            </h2>

            <p className="mt-2 text-xs text-slate-400">
              Sign in to manage reports, view AI matches, and claim items.
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                Email Address
              </label>

              <input
                type="email"
                required
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="login-input w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3.5 text-sm text-white placeholder:text-slate-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                Password
              </label>

              <input
                type="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="login-input w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3.5 text-sm text-white placeholder:text-slate-600"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="login-action flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 disabled:opacity-50"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Demo Login */}
          <div className="mt-5 border-t border-white/10 pt-4">
            <p className="mb-3 text-center text-[9px] font-bold uppercase tracking-[.18em] text-slate-500">
              Quick Demo Login
            </p>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('john@example.com', 'Password@123')}
                className="login-demo rounded-lg border border-white/10 bg-slate-950/60 px-1 py-2.5 text-[10px] font-semibold text-cyan-300 disabled:opacity-50"
              >
                John (Owner)
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('jane@example.com', 'Password@123')}
                className="login-demo rounded-lg border border-white/10 bg-slate-950/60 px-1 py-2.5 text-[10px] font-semibold text-emerald-300 disabled:opacity-50"
              >
                Jane (Finder)
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('admin@ailostfound.com', 'Admin@123456')}
                className="login-demo rounded-lg border border-white/10 bg-slate-950/60 px-1 py-2.5 text-[10px] font-semibold text-purple-300 disabled:opacity-50"
              >
                Admin
              </button>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-cyan-400 transition hover:text-cyan-200">
              Create Account
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}
