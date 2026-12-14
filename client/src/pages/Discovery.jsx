
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import ItemCard from '../components/ItemCard';
import {
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  PackageSearch,
  SlidersHorizontal,
  RefreshCcw
} from 'lucide-react';

const CATEGORIES = [
  'All',
  'Electronics',
  'Mobile Phone',
  'Laptop',
  'Tablet',
  'Wallet',
  'ID / Documents',
  'Keys',
  'Bag / Backpack',
  'Jewelry',
  'Clothing',
  'Books',
  'Accessories',
  'Pets',
  'Vehicles',
  'Other',
];

export default function Discovery() {
  const [searchParams] = useSearchParams();

  const [type, setType] = useState(searchParams.get('type') || 'lost');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [color, setColor] = useState('');
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 1
  });
  const [loading, setLoading] = useState(true);

  const fetchItems = async (page = 1) => {
    setLoading(true);

    try {
      const endpoint = type === 'lost' ? '/lost-items' : '/found-items';

      const params = {
        page,
        limit: 12,
        search: search.trim(),
        category: category !== 'All' ? category : undefined,
        color: color.trim() ? color.trim() : undefined,
      };

      const res = await api.get(endpoint, { params });

      if (res.data.success) {
        setItems(res.data.data.items || []);
        setPagination(
          res.data.data.pagination || {
            page: 1,
            limit: 12,
            total: 0,
            pages: 1
          }
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems(1);
  }, [type, category, search, color]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchItems(1);
  };

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setColor('');
  };

  return (
    <div className="discovery-page relative isolate min-h-[calc(100vh-80px)] overflow-hidden bg-[#030712]">

      <style>{`
        @keyframes discoveryEntrance {
          from {
            opacity: 0;
            transform: translateY(25px);
            filter: blur(6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0);
          }
        }

        @keyframes discoveryFloat {
          0%, 100% {
            transform: translate(0, 0);
          }
          50% {
            transform: translate(30px, -25px);
          }
        }

        @keyframes discoveryGlow {
          0%, 100% {
            opacity: .35;
          }
          50% {
            opacity: .75;
          }
        }

        @keyframes discoveryGradient {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .discovery-enter {
          animation: discoveryEntrance .8s cubic-bezier(.16,1,.3,1) both;
        }

        .discovery-delay-1 {
          animation-delay: .12s;
        }

        .discovery-delay-2 {
          animation-delay: .22s;
        }

        .discovery-delay-3 {
          animation-delay: .32s;
        }

        .discovery-orb {
          animation: discoveryFloat 12s ease-in-out infinite;
        }

        .discovery-glow {
          animation: discoveryGlow 5s ease-in-out infinite;
        }

        .discovery-title {
          background: linear-gradient(
            100deg,
            #ffffff,
            #67e8f9,
            #818cf8,
            #ffffff
          );
          background-size: 250% auto;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: discoveryGradient 7s ease infinite;
        }

        .discovery-glass {
          background: rgba(15, 23, 42, .65);
          border: 1px solid rgba(148, 163, 184, .13);
          backdrop-filter: blur(22px);
        }

        .discovery-filter {
          transition: all .25s ease;
        }

        .discovery-filter:hover {
          transform: translateY(-2px);
          border-color: rgba(34, 211, 238, .5);
          color: white;
        }

        .discovery-toggle {
          transition: all .3s ease;
        }

        .discovery-search {
          transition: all .3s ease;
        }

        .discovery-search:focus-within {
          border-color: rgba(34, 211, 238, .7);
          box-shadow: 0 0 0 3px rgba(34, 211, 238, .08),
                      0 0 30px rgba(34, 211, 238, .08);
        }

        .discovery-card {
          animation: discoveryEntrance .65s cubic-bezier(.16,1,.3,1) both;
          transition: transform .3s ease;
        }

        .discovery-card:hover {
          transform: translateY(-5px);
        }

        @media (prefers-reduced-motion: reduce) {
          .discovery-enter,
          .discovery-orb,
          .discovery-glow,
          .discovery-title,
          .discovery-card {
            animation: none !important;
          }
        }
      `}</style>

      {/* Animated Background */}

      <div className="absolute inset-0 -z-20 bg-[#030712]" />

      <div className="discovery-glow absolute -top-48 left-1/3 -z-10 h-[450px] w-[600px] rounded-full bg-cyan-500/15 blur-[140px]" />

      <div className="discovery-orb absolute -bottom-40 -left-32 -z-10 h-[450px] w-[450px] rounded-full bg-blue-600/15 blur-[130px]" />

      <div className="discovery-orb absolute right-[-120px] top-1/3 -z-10 h-[400px] w-[400px] rounded-full bg-purple-600/15 blur-[130px]" />

      <div className="absolute inset-0 -z-10 opacity-[0.045] [background-image:linear-gradient(rgba(148,163,184,.4)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.4)_1px,transparent_1px)] [background-size:55px_55px]" />

      {/* Main Content */}

      <div className="relative mx-auto w-full max-w-[1450px] px-4 py-5 sm:px-6 lg:px-10 lg:py-7">

        {/* Heading */}

        <div className="discovery-enter mb-6 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">

          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2 text-[10px] font-bold tracking-[.2em] text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI POWERED DISCOVERY
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
            </div>

            <h1 className="discovery-title text-3xl font-black tracking-tight sm:text-4xl lg:text-[42px]">
              Discover Lost & Found.
            </h1>

            <p className="mt-2 max-w-xl text-xs leading-6 text-slate-400 sm:text-sm">
              Explore reported items, discover potential matches, and help belongings find their way home.
            </p>
          </div>

          {/* Lost / Found Toggle */}

          <div className="discovery-glass flex w-full shrink-0 rounded-2xl p-1.5 sm:w-auto">

            <button
              onClick={() => setType('lost')}
              className={`discovery-toggle flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold sm:flex-none ${
                type === 'lost'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <PackageSearch className="h-4 w-4" />
              Lost Reports
            </button>

            <button
              onClick={() => setType('found')}
              className={`discovery-toggle flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold sm:flex-none ${
                type === 'found'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              Found Items
            </button>

          </div>
        </div>

        {/* Search and Filters */}

        <form
          onSubmit={handleSearchSubmit}
          className="discovery-enter discovery-delay-1 discovery-glass mb-7 rounded-2xl p-4 sm:p-5"
        >

          <div className="flex flex-col gap-3 md:flex-row">

            <div className="discovery-search relative flex-1 rounded-xl border border-white/10 bg-slate-950/70">

              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-cyan-400" />

              <input
                type="text"
                placeholder="Search title, description, brand or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent py-3.5 pl-12 pr-4 text-sm text-white outline-none placeholder:text-slate-600"
              />

            </div>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition-all hover:-translate-y-1 hover:shadow-cyan-500/40"
            >
              <Search className="h-4 w-4" />
              Search Items
            </button>

          </div>

          {/* Category Filters */}

          <div className="mt-5">

            <div className="mb-3 flex items-center justify-between">

              <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <SlidersHorizontal className="h-4 w-4 text-cyan-400" />
                FILTER BY CATEGORY
              </div>

              <button
                type="button"
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 transition hover:text-cyan-300"
              >
                <RefreshCcw className="h-3 w-3" />
                Clear filters
              </button>

            </div>

            <div className="flex flex-wrap gap-2">

              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`discovery-filter rounded-lg border px-3 py-2 text-[11px] font-semibold ${
                    category === cat
                      ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,.10)]'
                      : 'border-white/10 bg-slate-950/50 text-slate-400'
                  }`}
                >
                  {cat}
                </button>
              ))}

            </div>
          </div>
        </form>

        {/* Results Heading */}

        <div className="discovery-enter discovery-delay-2 mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-lg font-bold text-white">
              {type === 'lost' ? 'Recently Lost Items' : 'Recently Found Items'}
            </h2>
            <p className="mt-1 text-[11px] text-slate-500">
              {loading ? 'Searching listings...' : `${pagination.total} items available`}
            </p>
          </div>

          <div className={`rounded-full border px-3 py-1.5 text-[10px] font-bold ${
            type === 'lost'
              ? 'border-rose-400/20 bg-rose-400/10 text-rose-300'
              : 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
          }`}>
            {type === 'lost' ? 'LOST LISTINGS' : 'FOUND LISTINGS'}
          </div>

        </div>

        {/* Loading State */}

        {loading ? (

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={n}
                className="h-[320px] animate-pulse rounded-2xl border border-white/10 bg-slate-900/70"
              />
            ))}

          </div>

        ) : items.length === 0 ? (

          /* Empty State */

          <div className="discovery-enter discovery-glass rounded-3xl px-5 py-16 text-center">

            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 shadow-[0_0_35px_rgba(34,211,238,.10)]">
              <Search className="h-9 w-9 text-cyan-300" />
            </div>

            <h3 className="text-xl font-bold text-white">
              No Items Found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-400">
              No active {type} reports match your search. Try another keyword or choose a different category.
            </p>

            <button
              onClick={clearFilters}
              className="mt-6 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 text-xs font-bold text-white transition hover:-translate-y-1"
            >
              Clear All Filters
            </button>

          </div>

        ) : (

          /* Items Grid */

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {items.map((item, index) => (
              <div
                key={item._id}
                className="discovery-card min-w-0"
                style={{ animationDelay: `${Math.min(index * 70, 500)}ms` }}
              >
                <ItemCard item={item} type={type} />
              </div>
            ))}

          </div>
        )}

        {/* Pagination */}

        {pagination.pages > 1 && !loading && (

          <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">

            <span className="text-xs text-slate-400">
              Page <span className="font-bold text-white">{pagination.page}</span> of{' '}
              <span className="font-bold text-white">{pagination.pages}</span>
              <span className="ml-2 text-slate-500">
                ({pagination.total} total items)
              </span>
            </span>

            <div className="flex items-center gap-2">

              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchItems(pagination.page - 1)}
                className="rounded-xl border border-white/10 bg-slate-900/80 p-3 text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                disabled={pagination.page >= pagination.pages}
                onClick={() => fetchItems(pagination.page + 1)}
                className="rounded-xl border border-white/10 bg-slate-900/80 p-3 text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
