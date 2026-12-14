
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ItemCard from '../components/ItemCard';
import {
  Sparkles,
  Search,
  PlusCircle,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  MapPin,
  ShieldCheck as Shield,
} from 'lucide-react';

export default function Home() {
  const [recentLostItems, setRecentLostItems] = useState([]);
  const [recentFoundItems, setRecentFoundItems] = useState([]);
  const [stats, setStats] = useState({
    totalReported: 0,
    matchesGenerated: 0,
    itemsRecovered: 0,
    usersHelped: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [lostRes, foundRes] = await Promise.all([
          api.get('/lost-items?limit=4'),
          api.get('/found-items?limit=4'),
        ]);

        if (lostRes.data.success) {
          setRecentLostItems(lostRes.data.data.items || []);
        }

        if (foundRes.data.success) {
          setRecentFoundItems(foundRes.data.data.items || []);
        }

        const lostTotal = lostRes.data.data.pagination.total || 0;
        const foundTotal = foundRes.data.data.pagination.total || 0;
        const total = lostTotal + foundTotal;

        setStats({
          totalReported: total,
          matchesGenerated: Math.max(12, Math.round(total * 1.5)),
          itemsRecovered: Math.max(4, Math.round(total * 0.4)),
          usersHelped: Math.max(15, total * 2),
        });
      } catch (err) {
        console.error('Home data loading error:', err);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="home-page space-y-20 pb-16">

      <style>{`
        /* HOME PAGE ONLY */
        .home-page {
          zoom: 0.9;
          margin-top: -80px;
        }

        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(35px);
            filter: blur(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0);
          }
        }

        @keyframes blueFlow {
          0%, 100% {
            transform: translate(-8%, 0) rotate(-12deg) scale(1);
          }
          50% {
            transform: translate(15%, 12%) rotate(12deg) scale(1.25);
          }
        }

        @keyframes orangeFlow {
          0%, 100% {
            transform: translate(8%, -5%) rotate(15deg) scale(1);
          }
          50% {
            transform: translate(-15%, 12%) rotate(-15deg) scale(1.2);
          }
        }

        @keyframes purpleFlow {
          0%, 100% {
            transform: scale(1);
            opacity: .3;
          }
          50% {
            transform: scale(1.4);
            opacity: .7;
          }
        }

        @keyframes ribbonMove {
          0%, 100% {
            transform: translateX(-3%) translateY(0);
          }
          50% {
            transform: translateX(5%) translateY(-4%);
          }
        }

        @keyframes gradientFlow {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }

        @keyframes pulseGlow {
          0%, 100% {
            box-shadow: 0 0 15px rgba(34,211,238,.15);
          }
          50% {
            box-shadow: 0 0 35px rgba(34,211,238,.45);
          }
        }

        @keyframes floatCard {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }

        .hero-enter {
          animation: fadeUp 1s cubic-bezier(.16,1,.3,1) both;
        }

        .delay-1 { animation-delay: .15s; }
        .delay-2 { animation-delay: .35s; }
        .delay-3 { animation-delay: .55s; }
        .delay-4 { animation-delay: .75s; }
        .delay-5 { animation-delay: .95s; }

        .luminex-blue {
          background: radial-gradient(
            ellipse,
            rgba(0,91,255,.85),
            rgba(0,91,255,.12) 55%,
            transparent 75%
          );
          animation: blueFlow 13s ease-in-out infinite;
        }

        .luminex-orange {
          background: radial-gradient(
            ellipse,
            rgba(255,103,32,.75),
            rgba(255,103,32,.10) 55%,
            transparent 75%
          );
          animation: orangeFlow 16s ease-in-out infinite;
        }

        .luminex-purple {
          background: radial-gradient(
            ellipse,
            rgba(98,65,255,.55),
            transparent 70%
          );
          animation: purpleFlow 9s ease-in-out infinite;
        }

        .ribbon-one {
          animation: ribbonMove 12s ease-in-out infinite;
        }

        .ribbon-two {
          animation: ribbonMove 16s ease-in-out infinite reverse;
        }

        .ribbon-three {
          animation: ribbonMove 10s ease-in-out infinite;
        }

        .hero-gradient-text {
          background: linear-gradient(
            100deg,
            #ffffff,
            #9bdfff,
            #438bff,
            #ff9a62,
            #ffffff
          );
          background-size: 300% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: gradientFlow 7s linear infinite;
        }

        .hero-cta {
          transition: all .35s ease;
        }

        .hero-cta:hover {
          transform: translateY(-5px) scale(1.035);
          box-shadow: 0 12px 40px rgba(34,211,238,.3);
        }

        .hero-stat {
          transition: all .35s ease;
          backdrop-filter: blur(18px);
        }

        .hero-stat:hover {
          transform: translateY(-7px);
          border-color: rgba(96,165,250,.5);
          background: rgba(255,255,255,.12);
        }

        .floating-card {
          animation: floatCard 6s ease-in-out infinite;
        }

        .hero-badge {
          animation: pulseGlow 4s ease-in-out infinite;
        }

        @media (max-width: 768px) {
          .hero-stat-panel {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            width: 100%;
          }

          .hero-stat {
            padding: 12px 8px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-enter,
          .luminex-blue,
          .luminex-orange,
          .luminex-purple,
          .ribbon-one,
          .ribbon-two,
          .ribbon-three,
          .hero-gradient-text,
          .floating-card,
          .hero-badge {
            animation: none !important;
          }
        }
      `}</style>

      {/* LUMINEX CINEMATIC HERO */}
      <section className="relative isolate flex min-h-[780px] items-end overflow-hidden border-b border-white/10 bg-[#050505] sm:min-h-[850px] lg:min-h-[calc(100vh-80px)]">

        {/* Animated background */}
        <div className="absolute inset-0 -z-30 overflow-hidden bg-[#050505]">
          <div className="absolute inset-0 bg-gradient-to-br from-[#080b18] via-[#080808] to-[#10080b]" />

          <div className="luminex-blue absolute -left-[15%] top-[5%] h-[75%] w-[80%] rounded-[50%] blur-[100px]" />

          <div className="luminex-orange absolute -right-[20%] top-[10%] h-[70%] w-[80%] rounded-[50%] blur-[110px]" />

          <div className="luminex-purple absolute left-[25%] top-[25%] h-[50%] w-[50%] rounded-full blur-[120px]" />

          {/* Animated light ribbons */}
          <svg
            className="absolute inset-0 h-full w-full opacity-75"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
          >
            <defs>
              <linearGradient id="blueRibbon" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#164dff" stopOpacity="0" />
                <stop offset="50%" stopColor="#36b9ff" />
                <stop offset="100%" stopColor="#164dff" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="orangeRibbon" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ff6b21" stopOpacity="0" />
                <stop offset="50%" stopColor="#ff9b42" />
                <stop offset="100%" stopColor="#ff6b21" stopOpacity="0" />
              </linearGradient>
            </defs>

            <path
              className="ribbon-one"
              d="M-100 620 C250 100 550 950 900 400 S1300 100 1550 450"
              stroke="url(#blueRibbon)"
              strokeWidth="85"
              strokeLinecap="round"
            />

            <path
              className="ribbon-two"
              d="M-100 300 C300 850 650 50 1000 500 S1300 750 1550 250"
              stroke="url(#orangeRibbon)"
              strokeWidth="55"
              strokeLinecap="round"
            />

            <path
              className="ribbon-three"
              d="M-100 750 C350 300 700 900 1100 300 S1400 150 1550 550"
              stroke="url(#blueRibbon)"
              strokeWidth="22"
              strokeLinecap="round"
            />
          </svg>

          <div className="absolute inset-0 bg-black/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-black/15 to-black/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/10 to-transparent" />
        </div>

        {/* Hero content */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-end justify-between gap-12 px-5 pb-14 pt-36 sm:px-8 sm:pb-20 lg:flex-row lg:items-end lg:gap-8 lg:px-10 lg:pb-24">

          <div className="w-full max-w-3xl text-left">
            <div className="hero-enter delay-1 hero-badge mb-8 inline-flex items-center gap-3 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-5 py-3 text-xs font-semibold tracking-[0.18em] text-cyan-200 backdrop-blur-xl sm:text-sm">
              <Sparkles className="h-4 w-4" />
              AI POWERED LOST & FOUND
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
            </div>

            <h1 className="hero-enter delay-2 text-5xl font-black leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-8xl">
              Lost Something?
              <span className="hero-gradient-text mt-3 block">
                Let's Find It.
              </span>
            </h1>

            <p className="hero-enter delay-3 mt-7 max-w-xl text-base leading-8 text-slate-200/90 sm:text-lg">
              Lost something important? Let AI do the searching.
              Smart matching technology helps reconnect lost belongings
              with the people who matter.
            </p>

            {/* CTA buttons */}
            <div className="hero-enter delay-4 mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/lost-items/create"
                className="hero-cta inline-flex items-center justify-center gap-3 rounded-full bg-white px-8 py-4 text-sm font-bold text-slate-950 shadow-[0_10px_40px_rgba(255,255,255,.12)]"
              >
                <PlusCircle className="h-5 w-5" />
                Report Lost Item
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/discovery"
                className="hero-cta inline-flex items-center justify-center gap-3 rounded-full border border-white/30 bg-white/[0.08] px-8 py-4 text-sm font-bold text-white backdrop-blur-xl hover:border-cyan-300/60 hover:bg-white/15"
              >
                <Search className="h-5 w-5 text-cyan-300" />
                Explore Found Items
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="hero-enter delay-5 mt-10 flex flex-wrap items-center gap-x-7 gap-y-4 text-xs font-medium text-slate-300">
              <span className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-400" />
                Safe Ownership Verification
              </span>

              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-300" />
                Intelligent AI Matching
              </span>

              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-blue-300" />
                Location Based Discovery
              </span>
            </div>
          </div>

          {/* Statistics panel */}
          <div className="hero-enter delay-5 hero-stat-panel floating-card flex w-full flex-row gap-3 lg:w-[190px] lg:flex-col">
            <div className="hero-stat flex-1 rounded-2xl border border-white/15 bg-white/[0.07] p-5 text-right shadow-2xl backdrop-blur-2xl">
              <p className="text-3xl font-black text-white">
                {stats.totalReported}
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-300">
                Items Reported
              </p>
            </div>

            <div className="hero-stat flex-1 rounded-2xl border border-white/15 bg-white/[0.07] p-5 text-right shadow-2xl backdrop-blur-2xl">
              <p className="text-3xl font-black text-white">
                {stats.matchesGenerated}
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-300">
                AI Matches
              </p>
            </div>

            <div className="hero-stat flex-1 rounded-2xl border border-white/15 bg-white/[0.07] p-5 text-right shadow-2xl backdrop-blur-2xl">
              <p className="text-3xl font-black text-white">
                {stats.itemsRecovered}
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-300">
                Recovered
              </p>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-5 right-8 hidden items-center gap-3 text-[9px] font-semibold tracking-[0.3em] text-white/50 lg:flex">
          SCROLL TO EXPLORE
          <span className="h-8 w-px bg-gradient-to-b from-cyan-300 to-transparent" />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            How AI Lost & Found Works
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            A seamless 4-step workflow connecting lost items with verified owners.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="relative rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:-translate-y-2 hover:border-cyan-500/40">
            <span className="absolute right-4 top-4 text-4xl font-black text-slate-800">01</span>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400">
              <PlusCircle className="h-6 w-6" />
            </div>
            <h3 className="mb-2 text-lg font-bold text-white">1. Report Item</h3>
            <p className="text-xs leading-relaxed text-slate-400">
              Upload photos, enter location coordinates, date/time, and item characteristics.
            </p>
          </div>

          <div className="relative rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:-translate-y-2 hover:border-purple-500/40">
            <span className="absolute right-4 top-4 text-4xl font-black text-slate-800">02</span>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/20 text-purple-400">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="mb-2 text-lg font-bold text-white">2. AI Matches</h3>
            <p className="text-xs leading-relaxed text-slate-400">
              Multi-signal engine calculates visual, text, distance, and time similarity scores.
            </p>
          </div>

          <div className="relative rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:-translate-y-2 hover:border-emerald-500/40">
            <span className="absolute right-4 top-4 text-4xl font-black text-slate-800">03</span>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="mb-2 text-lg font-bold text-white">3. Ownership Proof</h3>
            <p className="text-xs leading-relaxed text-slate-400">
              Claimant provides hidden verification details without exposing sensitive info publicly.
            </p>
          </div>

          <div className="relative rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:-translate-y-2 hover:border-teal-500/40">
            <span className="absolute right-4 top-4 text-4xl font-black text-slate-800">04</span>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/20 text-teal-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mb-2 text-lg font-bold text-white">4. Safe Handover</h3>
            <p className="text-xs leading-relaxed text-slate-400">
              Communicate safely via in-app messenger and mark item as successfully recovered.
            </p>
          </div>
        </div>
      </section>

      {/* RECENT LOST AND FOUND ITEMS */}
      <section className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">

        {/* Recent Lost */}
        <div>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold text-white sm:text-2xl">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                Recently Reported Lost Items
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Real-time reports from users seeking lost items
              </p>
            </div>

            <Link
              to="/discovery?type=lost"
              className="flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              View All Lost <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recentLostItems.map((item) => (
              <ItemCard key={item._id} item={item} type="lost" />
            ))}
          </div>
        </div>

        {/* Recent Found */}
        <div>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold text-white sm:text-2xl">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Recently Reported Found Items
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Items awaiting verification from legitimate owners
              </p>
            </div>

            <Link
              to="/discovery?type=found"
              className="flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              View All Found <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recentFoundItems.map((item) => (
              <ItemCard key={item._id} item={item} type="found" />
            ))}
          </div>
        </div>
      </section>

      {/* TRUST AND SAFETY */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-8 rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-8 sm:p-12 md:flex-row">
          <div className="max-w-2xl space-y-4">
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
              Security & Privacy First
            </span>

            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              Safe, Verified Ownership Recovery
            </h2>

            <p className="text-sm leading-relaxed text-slate-300">
              We protect sensitive details and contact information. Finders hide unique verification questions, requiring claimants to provide proof before contact information is shared.
            </p>
          </div>

          <Link
            to="/register"
            className="hero-cta shrink-0 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-8 py-4 text-sm font-bold text-white shadow-xl shadow-cyan-500/20"
          >
            Create Free Account
          </Link>
        </div>
      </section>

    </div>
  );
}
