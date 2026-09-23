import React, { useState, useEffect } from 'react';
import api from '../services/api';
import MatchCard from '../components/MatchCard';
import { Sparkles, RefreshCw } from 'lucide-react';

export default function MatchDashboard() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const res = await api.get('/matches');
      if (res.data.success) {
        setMatches(res.data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-semibold">
            AI Engine Dashboard
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-2">Potential AI Matches</h1>
          <p className="text-slate-400 text-xs mt-1">
            Calculated multi-signal item recommendations based on image, text, location, time & attributes
          </p>
        </div>

        <button
          onClick={fetchMatches}
          className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-semibold flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4 text-cyan-400" />
          Refresh Matches
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-slate-900 border border-slate-800 rounded-2xl h-80 animate-pulse" />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white">No Potential Matches Yet</h3>
          <p className="text-slate-400 text-xs max-w-sm mx-auto">
            When a new lost or found item is reported matching your items above the confidence threshold, it will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map((m) => (
            <MatchCard key={m._id} match={m} />
          ))}
        </div>
      )}
    </div>
  );
}
