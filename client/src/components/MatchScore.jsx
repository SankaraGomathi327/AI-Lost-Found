import React from 'react';
import { Sparkles, Image, FileText, MapPin, Clock, Tag } from 'lucide-react';

export default function MatchScore({ match }) {
  if (!match) return null;

  const finalPct = Math.round((match.finalScore || 0) * 100);
  const imgPct = Math.round((match.imageScore || 0) * 100);
  const textPct = Math.round((match.textScore || 0) * 100);
  const locPct = Math.round((match.locationScore || 0) * 100);
  const timePct = Math.round((match.timeScore || 0) * 100);
  const attrPct = Math.round((match.attributeScore || 0) * 100);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
      {/* Header & Confidence Banner */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {match.isAlgorithmicFallback ? 'Algorithmic Match Confidence' : 'AI Match Confidence'}
          </span>
          <h3 className="text-2xl font-extrabold text-white flex items-center gap-2 mt-0.5">
            {finalPct}%
            <span className="text-sm font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              {match.confidenceLevel}
            </span>
          </h3>
        </div>

        <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-cyan-500/20">
          <Sparkles className="w-6 h-6" />
        </div>
      </div>

      {/* Signal Scores Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1 text-xs">
        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <Image className="w-3.5 h-3.5 text-purple-400" />
            <span>Image</span>
          </div>
          <p className="text-sm font-bold text-slate-200">{imgPct}%</p>
        </div>

        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span>Text</span>
          </div>
          <p className="text-sm font-bold text-slate-200">{textPct}%</p>
        </div>

        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>Location</span>
          </div>
          <p className="text-sm font-bold text-slate-200">{locPct}%</p>
        </div>

        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Time</span>
          </div>
          <p className="text-sm font-bold text-slate-200">{timePct}%</p>
        </div>

        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 col-span-2 sm:col-span-1">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <Tag className="w-3.5 h-3.5 text-indigo-400" />
            <span>Attributes</span>
          </div>
          <p className="text-sm font-bold text-slate-200">{attrPct}%</p>
        </div>
      </div>

      {/* Why This Match Explanation */}
      {match.matchingFactors && match.matchingFactors.length > 0 && (
        <div className="pt-2">
          <p className="text-xs font-semibold text-slate-300 mb-2">Why this match?</p>
          <div className="flex flex-wrap gap-1.5">
            {match.matchingFactors.map((factor, idx) => (
              <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-800 text-cyan-300 text-xs font-medium border border-slate-700 flex items-center gap-1">
                ✓ {factor}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
