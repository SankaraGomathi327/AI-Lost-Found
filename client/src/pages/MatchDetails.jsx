import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import MatchScore from '../components/MatchScore';
import MapView from '../components/MapView';
import { Sparkles, MapPin, Calendar, ArrowLeft, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function MatchDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatch = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/matches/${id}`);
        if (res.data.success) {
          setMatch(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMatch();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-400">
        Match record not found.
      </div>
    );
  }

  const lostItem = match.lostItemId || {};
  const foundItem = match.foundItemId || {};

  const defaultImg =
    'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop';
  const lostImg = lostItem.images && lostItem.images.length > 0 ? lostItem.images[0].url : defaultImg;
  const foundImg = foundItem.images && foundItem.images.length > 0 ? foundItem.images[0].url : defaultImg;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link to="/matches" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-400">
        <ArrowLeft className="w-4 h-4" /> Back to Matches
      </Link>

      {/* Match Confidence Score Component */}
      <MatchScore match={match} />

      {/* Side-by-Side Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Lost Item Details */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold">
              REPORTED LOST ITEM
            </span>
            <span className="text-xs text-slate-400">{new Date(lostItem.dateLost).toLocaleDateString()}</span>
          </div>

          <div className="aspect-video rounded-xl overflow-hidden bg-slate-950">
            <img src={lostImg} alt={lostItem.title} className="w-full h-full object-cover" />
          </div>

          <div>
            <h3 className="text-xl font-bold text-white">{lostItem.title}</h3>
            <p className="text-slate-300 text-xs mt-2 leading-relaxed">{lostItem.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 pt-2 border-t border-slate-800">
            <div>
              <span className="text-slate-500">Category:</span> {lostItem.category}
            </div>
            <div>
              <span className="text-slate-500">Brand:</span> {lostItem.brand || 'N/A'}
            </div>
            <div>
              <span className="text-slate-500">Color:</span> {lostItem.color || 'N/A'}
            </div>
            <div>
              <span className="text-slate-500">Location:</span> {lostItem.location}
            </div>
          </div>
        </div>

        {/* Found Item Details */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
              REPORTED FOUND ITEM
            </span>
            <span className="text-xs text-slate-400">{new Date(foundItem.dateFound).toLocaleDateString()}</span>
          </div>

          <div className="aspect-video rounded-xl overflow-hidden bg-slate-950">
            <img src={foundImg} alt={foundItem.title} className="w-full h-full object-cover" />
          </div>

          <div>
            <h3 className="text-xl font-bold text-white">{foundItem.title}</h3>
            <p className="text-slate-300 text-xs mt-2 leading-relaxed">{foundItem.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 pt-2 border-t border-slate-800">
            <div>
              <span className="text-slate-500">Category:</span> {foundItem.category}
            </div>
            <div>
              <span className="text-slate-500">Brand:</span> {foundItem.brand || 'N/A'}
            </div>
            <div>
              <span className="text-slate-500">Color:</span> {foundItem.color || 'N/A'}
            </div>
            <div>
              <span className="text-slate-500">Location:</span> {foundItem.location}
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-base font-bold text-white">Think this item is yours?</h4>
          <p className="text-slate-400 text-xs">
            Submit ownership proof to verify your claim and unlock safe direct communication.
          </p>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <Link
            to={`/claims?matchId=${match._id}&itemId=${foundItem._id}&itemType=FoundItem`}
            className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            Submit Ownership Evidence
          </Link>
        </div>
      </div>
    </div>
  );
}
