import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import MapView from '../components/MapView';
import MatchCard from '../components/MatchCard';
import {
  MapPin,
  Calendar,
  Clock,
  Tag,
  ShieldCheck,
  Sparkles,
  User,
  Phone,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';

export default function ItemDetails() {
  const { id } = useParams();
  const location = useLocation();
  const isLostRoute = location.pathname.startsWith('/lost-items');
  const { user, isAuthenticated } = useAuth();

  const [item, setItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('fake_item');
  const [reportDesc, setReportDesc] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);

  useEffect(() => {
    const fetchItemAndMatches = async () => {
      setLoading(true);
      try {
        const endpoint = isLostRoute ? `/lost-items/${id}` : `/found-items/${id}`;
        const res = await api.get(endpoint);
        if (res.data.success) {
          const itemData = res.data.data;
          setItem(itemData);
          if (itemData.images && itemData.images.length > 0) {
            setSelectedImg(itemData.images[0].url);
          }

          // If authenticated user is owner/finder, fetch potential AI matches
          if (isAuthenticated) {
            const matchParam = isLostRoute ? `lostItemId=${id}` : `foundItemId=${id}`;
            const matchRes = await api.get(`/matches?${matchParam}`);
            if (matchRes.data.success) {
              setMatches(matchRes.data.data || []);
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchItemAndMatches();
  }, [id, isLostRoute, isAuthenticated]);

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reports', {
        itemId: item._id,
        itemType: isLostRoute ? 'LostItem' : 'FoundItem',
        reason: reportReason,
        description: reportDesc,
      });
      setReportSuccess(true);
      setTimeout(() => setReportModalOpen(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex justify-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-400">
        Item details not found.
      </div>
    );
  }

  const defaultImg =
    'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop';
  const mainImage = selectedImg || defaultImg;
  const isOwner = user && (item.ownerId?._id === user.id || item.finderId?._id === user.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Back Link */}
      <Link to="/discovery" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-400">
        <ArrowLeft className="w-4 h-4" /> Back to Discovery
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-800">
            <img src={mainImage} alt={item.title} className="w-full h-full object-cover" />
            <div className="absolute top-4 left-4">
              <span
                className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                  isLostRoute ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'
                }`}
              >
                {isLostRoute ? 'LOST ITEM' : 'FOUND ITEM'}
              </span>
            </div>
            <div className="absolute top-4 right-4">
              <StatusBadge status={item.status} />
            </div>
          </div>

          {/* Thumbnail strip */}
          {item.images && item.images.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto">
              {item.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImg(img.url)}
                  className={`w-20 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImg === img.url ? 'border-cyan-500 scale-95' : 'border-slate-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Map View */}
          <MapView latitude={item.latitude} longitude={item.longitude} label={`Approximate Location: ${item.location}`} />
        </div>

        {/* Right Column: Item Information & Actions */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 mb-2">
              <Tag className="w-4 h-4" />
              <span>{item.category}</span>
              {item.brand && <span>• {item.brand}</span>}
              {item.color && <span>• {item.color}</span>}
            </div>

            <h1 className="text-3xl font-extrabold text-white">{item.title}</h1>
            <p className="text-slate-300 text-sm mt-4 leading-relaxed bg-slate-900 border border-slate-800/80 p-4 rounded-xl">
              {item.description}
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <div>
              <span className="text-slate-500 font-medium">Date Occurred</span>
              <p className="text-slate-200 font-semibold mt-0.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                {new Date(item.dateLost || item.dateFound).toLocaleDateString()}
              </p>
            </div>

            <div>
              <span className="text-slate-500 font-medium">Approximate Location</span>
              <p className="text-slate-200 font-semibold mt-0.5 flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="truncate">{item.location}</span>
              </p>
            </div>

            <div>
              <span className="text-slate-500 font-medium">Item Condition</span>
              <p className="text-slate-200 font-semibold mt-0.5">{item.condition || 'Good'}</p>
            </div>

            <div>
              <span className="text-slate-500 font-medium">Identifying Features</span>
              <p className="text-slate-200 font-semibold mt-0.5">{item.identifyingFeatures || 'None specified'}</p>
            </div>
          </div>

          {/* Ownership Verification Question Info for Found Item */}
          {!isLostRoute && item.sensitiveDetails?.question && (
            <div className="bg-gradient-to-r from-indigo-950/40 to-slate-900 border border-indigo-500/30 p-4 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <span>Verification Question Set by Finder</span>
              </div>
              <p className="text-xs text-slate-300">
                "{item.sensitiveDetails.question}"
              </p>
              <p className="text-[11px] text-slate-400 italic">
                (Claimants must submit correct evidence answer to unlock finder contact)
              </p>
            </div>
          )}

          {/* Primary Action Buttons */}
          <div className="space-y-3 pt-2">
            {!isLostRoute && !isOwner && isAuthenticated && (
              <Link
                to={`/claims?itemId=${item._id}&itemType=FoundItem`}
                className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all"
              >
                <ShieldCheck className="w-5 h-5" />
                Claim Ownership of This Found Item
              </Link>
            )}

            <button
              onClick={() => setReportModalOpen(true)}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-medium text-slate-400 bg-slate-900 border border-slate-800 hover:text-rose-400 hover:border-rose-500/30 flex items-center justify-center gap-1.5 transition-colors"
            >
              <AlertTriangle className="w-4 h-4" />
              Report Listing as Fraudulent / Suspicious
            </button>
          </div>
        </div>
      </div>

      {/* AI Matches Section (if owner or matches exist) */}
      {matches.length > 0 && (
        <div className="border-t border-slate-800 pt-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-purple-400" />
                AI Potential Matches ({matches.length})
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Candidate items evaluated by multi-signal weighted algorithms
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map((m) => (
              <MatchCard key={m._id} match={m} />
            ))}
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Report Listing</h3>
            {reportSuccess ? (
              <div className="p-4 bg-emerald-500/20 text-emerald-300 rounded-xl text-xs text-center font-semibold">
                Report submitted successfully to admin moderators.
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Reason</label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  >
                    <option value="fake_item">Fake Item Listing</option>
                    <option value="scam">Scam / Fraud</option>
                    <option value="incorrect_information">Incorrect Information</option>
                    <option value="harassment">Harassment / Abuse</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-300 mb-1">Details</label>
                  <textarea
                    rows="3"
                    value={reportDesc}
                    onChange={(e) => setReportDesc(e.target.value)}
                    required
                    placeholder="Describe why this listing is suspicious..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
