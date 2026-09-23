import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { Sparkles, MapPin, Calendar, CheckCircle2, ArrowRight } from 'lucide-react';

export default function MatchCard({ match }) {
  if (!match) return null;

  const lostItem = match.lostItemId || {};
  const foundItem = match.foundItemId || {};

  const defaultImg =
    'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop';
  const lostImg = lostItem.images && lostItem.images.length > 0 ? lostItem.images[0].url : defaultImg;
  const foundImg = foundItem.images && foundItem.images.length > 0 ? foundItem.images[0].url : defaultImg;

  const scorePct = Math.round((match.finalScore || 0) * 100);

  return (
    <div className="bg-slate-900 border border-slate-800 hover:border-purple-500/40 rounded-2xl p-5 space-y-4 shadow-lg transition-all">
      {/* Header Match Badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">AI Potential Match</h4>
            <p className="text-[11px] text-slate-400">
              {match.isAlgorithmicFallback ? 'Algorithmic Feature Match' : 'AI Multi-Signal Match'}
            </p>
          </div>
        </div>

        <StatusBadge status={match.finalScore} type="confidence" />
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80">
        {/* Lost Item Side */}
        <div className="space-y-2">
          <div className="relative aspect-video rounded-lg overflow-hidden bg-slate-900">
            <img src={lostImg} alt={lostItem.title} className="w-full h-full object-cover" />
            <span className="absolute top-1.5 left-1.5 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded">
              LOST
            </span>
          </div>
          <div>
            <h5 className="text-xs font-bold text-slate-200 truncate">{lostItem.title || 'Lost Item'}</h5>
            <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
              <span className="truncate">{lostItem.location || 'Unknown'}</span>
            </p>
          </div>
        </div>

        {/* Found Item Side */}
        <div className="space-y-2">
          <div className="relative aspect-video rounded-lg overflow-hidden bg-slate-900">
            <img src={foundImg} alt={foundItem.title} className="w-full h-full object-cover" />
            <span className="absolute top-1.5 left-1.5 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded">
              FOUND
            </span>
          </div>
          <div>
            <h5 className="text-xs font-bold text-slate-200 truncate">{foundItem.title || 'Found Item'}</h5>
            <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
              <span className="truncate">{foundItem.location || 'Unknown'}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Matching Factors Signals */}
      {match.matchingFactors && match.matchingFactors.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {match.matchingFactors.slice(0, 3).map((factor, i) => (
            <span
              key={i}
              className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700 flex items-center gap-1"
            >
              <CheckCircle2 className="w-3 h-3 text-cyan-400" />
              {factor}
            </span>
          ))}
        </div>
      )}

      {/* Review Match CTA */}
      <Link
        to={`/matches/${match._id}`}
        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 transition-all"
      >
        <span>Review Match & Verify Ownership</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
