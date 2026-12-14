
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  UserPlus,
  AlertCircle,
  ShieldCheck,
  Search,
  ArrowLeft,
  MapPin,
  Mail,
  Lock,
  Phone,
  User,
  CheckCircle2,
} from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    location: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await register(formData);
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Registration failed. Try a different email.'
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-white/10 bg-[#080e20]/80 py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 outline-none transition-all duration-300 focus:border-cyan-400/70 focus:bg-[#101a32] focus:ring-2 focus:ring-cyan-400/10';

  const labelClass =
    'mb-2 block text-xs font-semibold tracking-wide text-slate-300';

  return (
    <div className="relative min-h-[calc(100vh-90px)] overflow-hidden bg-[#050816] px-4 py-8 sm:px-6">

      <style>{`
        @keyframes registerEnter {
          from {
            opacity: 0;
            transform: translateY(25px);
            filter: blur(5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0);
          }
        }

        @keyframes registerFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }

        @keyframes registerGlow {
          0%, 100% { opacity: .25; }
          50% { opacity: .65; }
        }

        .register-enter {
          animation: registerEnter .8s cubic-bezier(.16,1,.3,1) both;
        }

        .register-delay {
          animation-delay: .2s;
        }

        .register-float {
          animation: registerFloat 7s ease-in-out infinite;
        }

        .register-glow {
          animation: registerGlow 5s ease-in-out infinite;
        }

        .register-button {
          transition: all .3s ease;
        }

        .register-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 35px rgba(6,182,212,.3);
        }

        @media (prefers-reduced-motion: reduce) {
          .register-enter, .register-float, .register-glow {
            animation: none !important;
          }
        }
      `}</style>

      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0">
        <div className="register-glow absolute -left-40 top-10 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="register-float absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(148,163,184,.4) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,.4) 1px, transparent 1px)',
            backgroundSize: '55px 55px',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">

        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-300"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <div className="register-enter grid overflow-hidden rounded-3xl border border-white/10 bg-[#0b1224]/90 shadow-2xl shadow-black/30 backdrop-blur-2xl lg:grid-cols-[0.85fr_1.15fr]">

          {/* LEFT BRAND PANEL */}
          <div className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-gradient-to-br from-cyan-950/60 via-[#101a35] to-indigo-950/70 p-10 lg:flex">

            <div className="absolute -right-24 top-20 h-72 w-72 rounded-full bg-cyan-400/10 blur-[80px]" />

            <div className="relative z-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300/30 bg-cyan-400/10 text-cyan-300 shadow-lg shadow-cyan-500/10">
                <Sparkles size={28} />
              </div>

              <p className="mt-8 text-xs font-bold uppercase tracking-[.25em] text-cyan-300">
                AI Lost & Found
              </p>

              <h1 className="mt-5 text-4xl font-black leading-tight text-white">
                Every Lost Item
                <span className="mt-2 block bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">
                  Deserves To Be Found.
                </span>
              </h1>

              <p className="mt-5 max-w-sm text-sm leading-7 text-slate-300">
                Join a smarter community that brings lost belongings back
                to their rightful owners through intelligent AI matching.
              </p>
            </div>

            <div className="relative z-10 space-y-5">

              {[
                [ShieldCheck, 'Safe Ownership Verification'],
                [Sparkles, 'Intelligent AI Matching'],
                [Search, 'Smart Lost Item Discovery'],
              ].map(([Icon, label]) => (
                <div key={label} className="flex items-center gap-3 text-sm text-slate-300">
                  <div className="rounded-lg bg-cyan-400/10 p-2 text-cyan-300">
                    <Icon size={18} />
                  </div>
                  {label}
                  <CheckCircle2 className="ml-auto text-emerald-400" size={16} />
                </div>
              ))}

              <p className="border-t border-white/10 pt-5 text-xs text-slate-500">
                Find what matters. Reconnect what belongs.
              </p>
            </div>
          </div>

          {/* RIGHT REGISTRATION FORM */}
          <div className="p-6 sm:p-9 lg:p-10">

            <div className="mb-7 text-center lg:text-left">

              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 text-cyan-300 lg:mx-0">
                <UserPlus size={23} />
              </div>

              <span className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">
                Join The Community
              </span>

              <h2 className="mt-2 text-3xl font-black text-white">
                Create Account<span className="text-cyan-400">.</span>
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Enter your details and get started.
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
                <AlertCircle size={17} className="shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Name and Email */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label className={labelClass}>Full Name *</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Email Address *</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                </div>

              </div>

              {/* Password and Phone */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label className={labelClass}>Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
                    <input
                      type="password"
                      name="password"
                      required
                      minLength={6}
                      placeholder="At least 6 characters"
                      value={formData.password}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
                    <input
                      type="text"
                      name="phone"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                </div>

              </div>

              {/* Location */}
              <div>
                <label className={labelClass}>City / Region</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
                  <input
                    type="text"
                    name="location"
                    placeholder="e.g. Chennai, Tamil Nadu"
                    value={formData.location}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="register-button mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3.5 font-bold text-white shadow-lg shadow-cyan-500/20 disabled:opacity-50"
              >
                {loading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <UserPlus size={18} />
                    Create My Account
                  </>
                )}
              </button>

            </form>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-slate-500">ALREADY A MEMBER?</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <p className="text-center text-sm text-slate-400">
              Already registered?{' '}
              <Link
                to="/login"
                className="font-bold text-cyan-400 transition hover:text-cyan-300"
              >
                Sign In
              </Link>
            </p>

            <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={15} className="text-emerald-400" />
              Your information is protected and secure.
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}
