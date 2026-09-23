import React from 'react';
import { Sparkles, CheckCircle2, Clock, ShieldAlert, AlertCircle, RefreshCw } from 'lucide-react';

export default function StatusBadge({ status, type = 'status' }) {
  if (type === 'confidence') {
    const scorePct = typeof status === 'number' ? Math.round(status * 100) : null;
    let badgeStyle = 'bg-slate-800 text-slate-300 border-slate-700';
    let icon = <Sparkles className="w-3.5 h-3.5" />;

    if (status === 'Very High Match' || (scorePct && scorePct >= 90)) {
      badgeStyle = 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border-emerald-500/40';
      icon = <Sparkles className="w-3.5 h-3.5 text-emerald-400" />;
    } else if (status === 'High Match' || (scorePct && scorePct >= 75)) {
      badgeStyle = 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border-cyan-500/40';
      icon = <Sparkles className="w-3.5 h-3.5 text-cyan-400" />;
    } else if (status === 'Possible Match' || (scorePct && scorePct >= 60)) {
      badgeStyle = 'bg-purple-500/20 text-purple-300 border-purple-500/40';
    }

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badgeStyle}`}>
        {icon}
        {scorePct !== null ? `${scorePct}% Confidence` : status}
      </span>
    );
  }

  // Standard Item or Claim Status
  let style = 'bg-slate-800 text-slate-300 border-slate-700';
  let icon = <Clock className="w-3.5 h-3.5" />;
  let label = status;

  switch (status) {
    case 'active':
      style = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      icon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
      label = 'Active Listing';
      break;
    case 'matched':
      style = 'bg-purple-500/10 text-purple-300 border-purple-500/30';
      icon = <Sparkles className="w-3.5 h-3.5 text-purple-400" />;
      label = 'AI Matched';
      break;
    case 'verification_pending':
    case 'pending':
    case 'under_review':
      style = 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      icon = <RefreshCw className="w-3.5 h-3.5 text-amber-400 animate-spin" />;
      label = status === 'under_review' ? 'Under Review' : 'Verification Pending';
      break;
    case 'claimed':
    case 'approved':
      style = 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30';
      icon = <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />;
      label = status === 'approved' ? 'Claim Approved' : 'Claimed';
      break;
    case 'recovered':
      style = 'bg-teal-500/20 text-teal-200 border-teal-500/40 font-bold';
      icon = <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" />;
      label = 'Item Recovered 🎉';
      break;
    case 'rejected':
    case 'cancelled':
    case 'removed':
    case 'suspended':
      style = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      icon = <AlertCircle className="w-3.5 h-3.5 text-rose-400" />;
      label = status.charAt(0).toUpperCase() + status.slice(1);
      break;
    default:
      break;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {icon}
      {label}
    </span>
  );
}
